import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import playwright from '../../test-tools/playwright-core/index.js';
const here=path.dirname(fileURLToPath(import.meta.url)), evidence=path.resolve(here,'../test-evidence');await mkdir(evidence,{recursive:true});
const browser=await playwright.chromium.launch({executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true});const errors=[];
try{for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844],['narrow',320,800]]){const context=await browser.newContext({viewport:{width,height}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4184/board/',{waitUntil:'networkidle'});assert.equal(await page.locator('.card').count(),14);assert.match(await page.locator('#session').textContent(),/비로그인/);await page.screenshot({path:path.join(evidence,`board-${name}.png`)});await page.goto('http://127.0.0.1:4184/dashboard/',{waitUntil:'networkidle'});assert.equal(await page.locator('.cta a').getAttribute('href'),'/board/');assert.match(await page.locator('#board-note').textContent(),/준비되었습니다/);await context.close()}assert.deepEqual(errors,[]);console.log('PASS browser-test: public board/dashboard links and 1440/390/320 layouts')}finally{await browser.close()}
