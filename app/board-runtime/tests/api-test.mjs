import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
process.env.BOARD_DB_PATH=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../data/api-test.sqlite');
import { createRuntime } from '../server.mjs';
await rm(process.env.BOARD_DB_PATH,{force:true});
const rt=createRuntime({port:4191,quiet:true});await rt.ready;rt.listen();await new Promise(r=>setTimeout(r,80));
const base='http://127.0.0.1:4191',jar={};
const setCookies=r=>{for(const x of r.headers.getSetCookie?.()||[]){const [pair]=x.split(';'),[k,v]=pair.split('=');jar[k]=decodeURIComponent(v||'')}};
const cookie=()=>Object.entries(jar).filter(([,v])=>v).map(([k,v])=>`${k}=${encodeURIComponent(v)}`).join('; ');
async function call(path,opts={}){const r=await fetch(base+path,{...opts,headers:{...(opts.body?{'Content-Type':'application/json'}:{}),...(cookie()?{Cookie:cookie()}:{}),...(opts.method&&opts.method!=='GET'?{Origin:base,'X-CSRF-Token':jar.board_csrf||''}:{}),...(opts.headers||{})}});setCookies(r);return {r,d:await r.json().catch(()=>null)}}
try{
 let x=await call('/api/public/issues');assert.equal(x.r.status,200);assert.equal(x.d.issues.length,14,'seed count');
 x=await call('/api/issues/none/posts',{method:'POST',body:JSON.stringify({kind:'질문',body:'x'.repeat(2)})});assert.equal(x.r.status,401);
 const adminInvite=rt.bootstrapTestOperator();
 x=await call(`/invite/${adminInvite.token}`);assert.equal(x.r.status,200);
 x=await call(`/api/invitations/${adminInvite.token}/accept`,{method:'POST'});assert.equal(x.r.status,201);assert.ok(jar.board_session&&jar.board_csrf);
 x=await call('/api/session');assert.equal(x.d.session.role,'operator');
 x=await call('/api/issues',{method:'POST',body:JSON.stringify({area:'교육과정',title:'유형 없는 쟁점',content:'유형을 고르지 않아도 등록됩니다.'})});assert.equal(x.r.status,201);
 x=await call('/api/admin/invitations',{method:'POST',body:JSON.stringify({display_name:'가상 교수 A',department:'지구과학교육',role:'professor'})});assert.equal(x.r.status,201);const professorInvite=x.d;
 const opJar={...jar};jar.board_session='';jar.board_csrf='';
 x=await call(`/invite/${professorInvite.token}`);assert.equal(x.r.status,200);
 x=await call(`/api/invitations/${professorInvite.token}/accept`,{method:'POST'});assert.equal(x.r.status,201);
 x=await call('/api/public/issues');const issue=x.d.issues[0];
 x=await call(`/api/issues/${issue.id}/posts`,{method:'POST',body:JSON.stringify({kind:'학과 상황',body:'가상 교수 A의 테스트 의견입니다.'})});assert.equal(x.r.status,201);const post=x.d.id;
 x=await call(`/api/issues/${issue.id}/status`,{method:'PATCH',body:JSON.stringify({status:'해결'})});assert.equal(x.r.status,403);
 x=await call(`/api/posts/${post}`,{method:'DELETE'});assert.equal(x.r.status,204);
 Object.assign(jar,opJar);
 x=await call(`/api/issues/${issue.id}/status`,{method:'PATCH',body:JSON.stringify({status:'방안 제안'})});assert.equal(x.r.status,200);
 x=await call('/api/admin/audit');assert.equal(x.r.status,200);assert.ok(x.d.logs.length>=4);
 x=await call(`/api/invitations/${adminInvite.token}/accept`,{method:'POST'});assert.equal(x.r.status,201,'reusable invitation');
 console.log('PASS api-test: seed, public/auth, invitation, roles, post/delete, status, audit');
}finally{rt.close();await rm(process.env.BOARD_DB_PATH,{force:true})}
