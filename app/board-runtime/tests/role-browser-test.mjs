import assert from 'node:assert/strict';
import path from 'node:path';
import { rm, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import playwright from '../../test-tools/playwright-core/index.js';
process.env.BOARD_DB_PATH=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../data/role-browser-test.sqlite');
import { createRuntime } from '../server.mjs';
await rm(process.env.BOARD_DB_PATH,{force:true});const rt=createRuntime({port:4193,quiet:true});await rt.ready;rt.listen();await new Promise(r=>setTimeout(r,80));
const base='http://127.0.0.1:4193',evidence=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../test-evidence');await mkdir(evidence,{recursive:true});
const browser=await playwright.chromium.launch({executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true});const errs=[];
async function context(){const c=await browser.newContext({viewport:{width:1440,height:900}}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));return {c,p}}
async function accept(p,t){await p.goto(`${base}/invite/${t}`,{waitUntil:'domcontentloaded'});await p.locator('#a').click();await p.waitForURL(`${base}/board/`)}
async function invite(p,name,department){const result=await p.evaluate(async({name,department})=>{const session=await fetch('/api/session').then(r=>r.json());const response=await fetch('/api/admin/invitations',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':session.csrf},body:JSON.stringify({display_name:name,department,role:'professor'})});return response.json()},{name,department});return result.token}
try{
 console.log('role test: accepting operator');const admin=await context();await accept(admin.p,rt.bootstrapTestOperator().token);assert.equal(await admin.p.locator('#admin').count(),0,'operator management panel is hidden');
 console.log('role test: accepting professor A');const tokenA=await invite(admin.p,'가상 교수 A','지구과학교육'), professorA=await context();await accept(professorA.p,tokenA);assert.match(await professorA.p.locator('#session').textContent(),/가상 교수 A/);
 await professorA.p.locator('[data-open]').first().click();assert.equal(await professorA.p.locator('select[name="kind"]').count(),0,'post kind control is hidden');await professorA.p.locator('.compose textarea').fill('가상 교수 A의 브라우저 의견입니다.');await professorA.p.locator('.compose button').click();await professorA.p.waitForSelector('.post');
 await professorA.p.locator('#newIssue summary').click();await professorA.p.locator('#issueForm [name="title"]').fill('가상 브라우저 새 쟁점');await professorA.p.locator('#issueForm [name="content"]').fill('가상 계정으로 만든 신규 쟁점 내용입니다.');await professorA.p.locator('#issueForm button').click();await professorA.p.waitForFunction(()=>document.body.textContent.includes('가상 브라우저 새 쟁점'));
 console.log('role test: accepting professor B');const tokenB=await invite(admin.p,'가상 교수 B','물리교육'), professorB=await context();await accept(professorB.p,tokenB);assert.equal(await professorB.p.locator('.delete').count(),0,'other professor cannot delete A post');assert.equal(await professorB.p.locator('#type,#status,[data-status]').count(),0,'status and type controls are hidden');
 await admin.p.reload({waitUntil:'networkidle'});assert.equal(await admin.p.locator('#admin,#type,#status,[data-status]').count(),0,'operator management, status, and type controls are hidden');
 await admin.p.locator('[data-open]').first().click();await admin.p.waitForSelector('.post');assert.ok(await admin.p.locator('.delete').count()>0,'operator may delete others');await admin.p.screenshot({path:path.join(evidence,'roles-operator.png')});
 await admin.c.close();await professorA.c.close();await professorB.c.close();assert.deepEqual(errs,[]);console.log('PASS role-browser-test: separate operator/professor contexts, issue and post permissions, hidden management/status/type controls');
}finally{await browser.close();rt.close();await rm(process.env.BOARD_DB_PATH,{force:true})}
