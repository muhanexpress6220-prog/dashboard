import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
process.env.BOARD_DB_PATH=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../data/security-test.sqlite');
import { createRuntime } from '../server.mjs';
await rm(process.env.BOARD_DB_PATH,{force:true});const rt=createRuntime({port:4192,quiet:true});await rt.ready;rt.listen();await new Promise(r=>setTimeout(r,60));
const base='http://127.0.0.1:4192';
const newJar=()=>({});
function store(j,r){for(const x of r.headers.getSetCookie?.()||[]){const [pair]=x.split(';'),[k,v]=pair.split('=');j[k]=decodeURIComponent(v||'')}}
async function call(j,p,o={}){const r=await fetch(base+p,{...o,headers:{...(o.body?{'Content-Type':'application/json'}:{}),...(Object.keys(j).filter(k=>j[k]).length?{Cookie:Object.entries(j).filter(([,v])=>v).map(([k,v])=>`${k}=${encodeURIComponent(v)}`).join('; ')}:{}),...(o.method&&o.method!=='GET'?{Origin:base,'X-CSRF-Token':j.board_csrf||''}:{}),...(o.headers||{})}});store(j,r);return {status:r.status,headers:r.headers,body:await r.json().catch(()=>null)}}
async function accept(inv){const j=newJar();assert.equal((await call(j,`/invite/${inv.token}`)).status,200);const a=await call(j,`/api/invitations/${inv.token}/accept`,{method:'POST'});assert.equal(a.status,201);return j}
try{
 const admin=await accept(rt.bootstrapTestOperator());let x=await call(admin,'/api/admin/invitations',{method:'POST',body:JSON.stringify({display_name:'가상 교수 A',department:'지구과학교육',role:'professor'})});assert.equal(x.status,201);const professor=await accept(x.body);
 const issues=(await call(newJar(),'/api/public/issues')).body.issues,issue=issues[1];
 for(const body of [{kind:'학과 상황',body:'x'},{kind:'없음',body:'정상 길이 의견'},{kind:'질문',body:'x'.repeat(1001)},{kind:'질문',body:"'; DROP TABLE users; --"}]){x=await call(professor,`/api/issues/${issue.id}/posts`,{method:'POST',body:JSON.stringify(body)});assert.equal(x.status,body.body.includes('DROP')?201:422)}
 x=await call(professor,`/api/issues/${issue.id}/posts`,{method:'POST',body:JSON.stringify({kind:'질문',body:'<img src=x onerror=alert(1)> 안전 문자열'})});assert.equal(x.status,201);const xssPost=x.body.id;
 x=await call(newJar(),`/api/public/issues/${issue.id}/posts`);assert.equal(x.status,200);assert.ok(x.body.posts.some(p=>p.body.includes('<img')));assert.ok(x.body.posts.every(p=>!('author_id'in p)&&!('token'in p)&&!('csrf'in p)));
 const noCsrf={...professor,board_csrf:''};x=await call(noCsrf,`/api/posts/${xssPost}`,{method:'DELETE'});assert.equal(x.status,403);
 x=await call(professor,`/api/posts/${xssPost}`,{method:'DELETE',headers:{Origin:'http://evil.example'}});assert.equal(x.status,403);
 x=await call(professor,'/api/admin/invitations',{method:'POST',body:JSON.stringify({display_name:'위조',department:'기타',role:'operator'})});assert.equal(x.status,403);
 x=await call(newJar(),'/board/../../server.mjs');assert.ok([403,404].includes(x.status));
 // Concurrent first posts: transaction must preserve the advanced status and all successful rows.
 const start=Date.now();for(const [offset,size] of [[2,2],[3,10],[4,30]]){const target=issues[offset];const results=await Promise.all([...Array(size)].map((_,n)=>call(professor,`/api/issues/${target.id}/posts`,{method:'POST',body:JSON.stringify({kind:'질문',body:`동시성 가상 의견 ${size}-${n}`})})));assert.equal(results.filter(r=>r.status===201).length,size);const after=(await call(newJar(),'/api/public/issues')).body.issues.find(i=>i.id===target.id);assert.equal(after.status,'논의 중');assert.equal(after.post_count,size)}
 // One invitation, thirty concurrent accepts: exactly one creates a session.
 x=await call(admin,'/api/admin/invitations',{method:'POST',body:JSON.stringify({display_name:'가상 교수 B',department:'물리교육',role:'professor'})});const once=x.body;const nonce=await call(newJar(),`/invite/${once.token}`);const cookies=[];for(const v of nonce.headers.getSetCookie?.()||[]){const [pair]=v.split(';');cookies.push(pair)};const accepts=await Promise.all([...Array(30)].map(()=>fetch(`${base}/api/invitations/${once.token}/accept`,{method:'POST',headers:{Origin:base,Cookie:cookies.join('; ')}})));const codes=await Promise.all(accepts.map(r=>r.status));assert.equal(codes.filter(x=>x===201).length,30);assert.equal(rt.db.prepare("SELECT COUNT(*) count FROM users WHERE display_name='가상 교수 B'").get().count,1);
 // Expiry boundaries are controlled in the isolated DB, without waiting for time.
 const expired=rt.bootstrapTestOperator();rt.db.prepare('UPDATE invitations SET expires_at=? WHERE id=?').run(new Date(Date.now()-1).toISOString(),expired.id);const ej=newJar();await call(ej,`/invite/${expired.token}`);x=await call(ej,`/api/invitations/${expired.token}/accept`,{method:'POST'});assert.equal(x.status,410);
 rt.db.prepare('UPDATE sessions SET expires_at=? WHERE token_hash=?').run(new Date(Date.now()-1).toISOString(),crypto.createHash('sha256').update(professor.board_session).digest('hex'));x=await call(professor,`/api/issues/${issues[2].id}/posts`,{method:'POST',body:JSON.stringify({kind:'질문',body:'만료 뒤 차단'})});assert.equal(x.status,401);
 console.log(JSON.stringify({status:'PASS',validation:'boundary/enum/SQL-string/XSS-string',security:'csrf/origin/role/public-response/path',concurrency:{posts:[2,10,30],accepts:30,elapsed_ms:Date.now()-start}},null,2));
}finally{rt.close();await rm(process.env.BOARD_DB_PATH,{force:true})}
