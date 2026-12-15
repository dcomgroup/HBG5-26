import assert from "node:assert/strict";
import {chromium} from "playwright";
import {randomUUID} from "node:crypto";
import fs from "node:fs";
const source=fs.readFileSync("shared/cloud-transport.js","utf8"),api=source.match(/const API = "([^"]+)"/)[1],key=source.match(/const KEY = "([^"]+)"/)[1];
const slug="qa-latein03-"+randomUUID().replaceAll("-","").slice(0,20),url="http://127.0.0.1:8765/HBG5-26/latein/test-03/?p="+slug,k="hbg5-26:latein:test-03:local-v1:"+slug;
async function rpc(name,body={}){const r=await fetch(api+name,{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({p_slug:slug,...body})});assert.ok(r.ok,name+" HTTP "+r.status);return r.json()}
await rpc("hbg_reserve_profile");const browser=await chromium.launch(),A=await browser.newContext({viewport:{width:390,height:844}}),B=await browser.newContext(),a=await A.newPage(),b=await B.newPage(),errors=[];
for(const p of [a,b])p.on("pageerror",e=>errors.push(e.message));
const wait=async p=>{await p.waitForFunction(()=>document.querySelector("#cloudStatus")?.textContent==="Cloud synchronisiert",null,{timeout:30000});await p.locator("#reveal").waitFor({state:"visible"})};
const local=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
try{
 await a.goto("http://127.0.0.1:8765/HBG5-26/latein/test-03/?demo=1");
 await a.evaluate(({k,day})=>{const seen=Date.now()-86400000;localStorage.setItem(k,JSON.stringify({version:1,history:{"schola|translation":{seen,streak:1,interval:1,due:new Date(seen+86400000).toISOString(),last:"known"}},started:false,perfectDays:[],today:{date:day,credits:{},words:{},directions:{translation:{},reverse:{}},answers:0,correct:0,pct:0}}))},{k,day});
 await a.goto(url);await wait(a);await b.goto(url);await wait(b);assert.equal((await local(b)).history["schola|translation"].streak,1);
 assert.ok(await a.evaluate(k=>!!localStorage.getItem(k+":pre-cloud-v1"),k));
 await A.route("**/rest/v1/rpc/**",r=>r.abort());
 await a.locator("#reveal").click();await a.locator("#no").click();await a.locator("#reveal").click();await a.locator("#yes").click();
 await a.waitForFunction(()=>document.querySelector("#cloudStatus")?.textContent.includes("offline"));
 let off=await local(a);assert.ok(off.outbox.length>=2);await a.reload();await a.locator("#reveal").waitFor({state:"visible"});assert.deepEqual((await local(a)).history,off.history);
 await A.unroute("**/rest/v1/rpc/**");await a.reload();await wait(a);await b.reload();await wait(b);assert.deepEqual((await local(b)).history,(await local(a)).history);assert.equal((await local(b)).today.answers,2);
 await b.locator("#reveal").click();await b.locator("#yes").click();await wait(b);
 await a.reload();await wait(a);assert.equal((await local(a)).today.answers,3);
 await a.locator("#hbg-feedback-button").click();await a.locator("#hbg-feedback-text").fill("QA-LATEIN03-"+slug.replace("qa-latein03-",""));const req=a.waitForRequest(r=>r.method()==="POST"&&r.url().includes("hbg_feedback_reports"));
 await a.locator("#hbg-feedback-send").click();const payload=(await req).postDataJSON();assert.ok(payload.task_context.prompt);assert.ok(!JSON.stringify(payload).includes(slug));await a.waitForFunction(()=>document.querySelector("#hbg-feedback-status")?.textContent.includes("gespeichert"));await a.locator("#hbg-feedback-close").click();
 await a.goto("http://127.0.0.1:8765/HBG5-26/latein/test-03/?local=other");await a.locator("#reveal").waitFor({state:"visible"});assert.equal(await a.locator("#percent").innerText(),"0 % heute");
 assert.equal(await a.locator("#mode").inputValue(),"translation");assert.equal(await a.locator("#direction").innerText(),"Latein → Deutsch");for(let i=0;i<8;i++){await a.locator("#reveal").click();await a.locator("#yes").click()}await a.locator("#restart").waitFor({state:"visible"});await a.locator("#restart").click();await a.locator("#reveal").waitFor({state:"visible"});assert.ok(await a.evaluate(()=>new Promise(resolve=>{const r=indexedDB.open("hbg5-26-latein-v1",1);r.onsuccess=()=>{const t=r.result.transaction("progress"),q=t.objectStore("progress").get("other");q.onsuccess=()=>resolve(Object.keys(q.result||{}).length>0);q.onerror=()=>resolve(false)};r.onerror=()=>resolve(false)})));assert.equal(await a.locator("#percent").innerText(),"25 % heute");await a.reload();await a.locator("#reveal").waitFor({state:"visible"});assert.equal(await a.locator("#percent").innerText(),"25 % heute");const localKey="hbg5-26:latein:test-03:local-v1:other",old=await a.evaluate(k=>JSON.parse(localStorage.getItem(k)),localKey);await a.clock.setFixedTime(new Date(Date.now()+86400000));await a.waitForFunction(()=>document.querySelector("#percent").textContent==="0 % heute");const newer=await a.evaluate(k=>JSON.parse(localStorage.getItem(k)),localKey);assert.notEqual(newer.today.date,old.today.date);assert.deepEqual(newer.history,old.history);assert.equal(newer.started,true);await a.reload();await a.locator("#reveal").waitFor({state:"visible"});assert.equal(await a.locator("#percent").innerText(),"0 % heute");assert.deepEqual(errors,[]);const rows=await rpc("hbg_read_events",{p_app_id:"latein-test-03"});assert.equal(new Set(rows.map(r=>r.event_id)).size,rows.length);console.log("PASS real Supabase, two independent browsers, offline queue, migration, profile isolation, bug report QA-LATEIN03-"+slug.replace("qa-latein03-",""));
}finally{await browser.close()}
