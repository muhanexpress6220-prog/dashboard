import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.BOARD_DB_PATH=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../data/public-join-test.sqlite');
import { createRuntime } from '../server.mjs';

await rm(process.env.BOARD_DB_PATH,{force:true});
const rt=createRuntime({port:4193,quiet:true});await rt.ready;rt.listen();await new Promise(r=>setTimeout(r,80));
const base='http://127.0.0.1:4193';
try{
  const page=await fetch(`${base}/join`),html=await page.text();assert.equal(page.status,200);
  assert.match(html,/src=\/join-image\.jpg/);const image=await fetch(`${base}/join-image.jpg`);assert.equal(image.status,200);assert.equal(image.headers.get('content-type'),'image/jpeg');
  const track=[...html.matchAll(/<option value="([^"]+)"/g)].map(x=>x[1]).find(Boolean);assert.ok(track);
  const joinCookie=(page.headers.getSetCookie?.()||[]).find(x=>x.startsWith('join_nonce='))?.split(';')[0];assert.ok(joinCookie);
  const joined=await fetch(`${base}/api/public/join`,{method:'POST',headers:{Origin:base,Cookie:joinCookie,'Content-Type':'application/json'},body:JSON.stringify({track})});assert.equal(joined.status,201);
  const sessionCookie=(joined.headers.getSetCookie?.()||[]).find(x=>x.startsWith('board_session='))?.split(';')[0];assert.ok(sessionCookie);
  const session=await fetch(`${base}/api/session`,{headers:{Cookie:sessionCookie}}).then(r=>r.json());assert.equal(session.session.role,'professor');assert.equal(session.session.department,track);
  console.log('PASS public-join-test: shared QR join selects a track and creates an editor session');
}finally{rt.close();await rm(process.env.BOARD_DB_PATH,{force:true})}
