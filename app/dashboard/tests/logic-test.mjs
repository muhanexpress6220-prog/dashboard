import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const appData=path.resolve(here,'..','data'), original=path.resolve(here,'..','..','..','1_report_dashboard','datasets');
function csv(text){const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(ch===','&&!quoted){row.push(cell);cell='';}else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v!==''))rows.push(row);row=[];cell='';}else cell+=ch;}if(cell||row.length){row.push(cell);rows.push(row);}const [head,...data]=rows;return data.map(values=>Object.fromEntries(head.map((key,i)=>[key,values[i]??''])));}
async function load(name){return csv(await readFile(path.join(appData,`${name}.csv`),'utf8'));}
const [courses,demos,issues]=await Promise.all(['courses','demos','issues'].map(load));
assert.equal(courses.length,51);assert.equal(demos.length,14);assert.equal(issues.length,14);
for(const name of ['courses','demos','issues'])assert.equal(createHash('sha256').update(await readFile(path.join(appData,`${name}.csv`))).digest('hex'),createHash('sha256').update(await readFile(path.join(original,`${name}.csv`))).digest('hex'),`${name}.csv hash differs from original`);
const kpi={depts:new Set(courses.map(r=>r.dept)).size,demoDepts:demos.length,fieldDepts:demos.filter(r=>r.has_field==='1').length,evalDepts:courses.filter(r=>r.subject==='평가').length,issues:issues.length};
assert.deepEqual(kpi,{depts:15,demoDepts:14,fieldDepts:7,evalDepts:7,issues:14});
const tracks=['수학·과학','사회과학','교육·특수·유아·국어·영어'],subjects=['교과교육론','논리및논술','교재연구및지도법','평가'];
const means=Object.fromEntries(tracks.map(track=>[track,Object.fromEntries(subjects.map(subject=>{const v=courses.filter(r=>r.track===track&&r.subject===subject).map(r=>Number(r.sem_idx));return[subject,v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:null]}))]));
assert.deepEqual(means,{'수학·과학':{'교과교육론':3.5,'논리및논술':5.8,'교재연구및지도법':4.7,'평가':6.5},'사회과학':{'교과교육론':3.3,'논리및논술':4.3,'교재연구및지도법':3.8,'평가':6},'교육·특수·유아·국어·영어':{'교과교육론':3.2,'논리및논술':3.3,'교재연구및지도법':5.4,'평가':5.5}});
assert.deepEqual(Object.fromEntries(['시간','사람','연결','외부 제도'].map(type=>[type,issues.filter(r=>r.type===type).length])),{시간:4,사람:3,연결:5,'외부 제도':2});
console.log(JSON.stringify({rows:{courses:courses.length,demos:demos.length,issues:issues.length},kpi,means,issueTypes:{시간:4,사람:3,연결:5,'외부 제도':2},hashes:'match'},null,2));
