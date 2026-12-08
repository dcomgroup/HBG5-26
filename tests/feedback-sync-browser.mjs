import assert from "node:assert/strict";
import fs from "node:fs";
import {createServer} from "node:http";
import {resolve,extname,sep} from "node:path";
import {chromium} from "playwright";
import {randomUUID} from "node:crypto";

const root=process.cwd(),host="http://127.0.0.1:8765";
const types={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".json":"application/json",".jpg":"image/jpeg",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml",".css":"text/css"};
const server=createServer((req,res)=>{
 let path=resolve(root,"."+decodeURIComponent(new URL(req.url,host).pathname.replace(/^\/HBG5-26(?=\/|$)/,"")));
 if(!path.startsWith(root+sep)&&path!==root){res.writeHead(403).end();return}
 try{
  if(fs.statSync(path).isDirectory())path=resolve(path,"index.html");
  res.writeHead(200,{"Content-Type":types[extname(path)]||"application/octet-stream"});
  fs.createReadStream(path).pipe(res);
 }catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(8765,"127.0.0.1",r));
const source=fs.readFileSync("shared/cloud-transport.js","utf8");
const api=source.match(/const API = "([^"]+)"/)[1],key=source.match(/const KEY = "([^"]+)"/)[1];
const run=process.env.GITHUB_RUN_ID||randomUUID().replaceAll("-","").slice(0,12);
const slug="qa-feedback-sync-20261208-"+run;
const marker="QA-HBG-FEEDBACK-SYNC-20261208-"+run;
async function rpc(name,body){
 const res=await fetch(api+name,{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({p_slug:slug,...body})});
 assert.ok(res.ok,"RPC "+name+" failed: "+res.status);return res.json();
}
const browser=await chromium.launch({headless:true});
const A=await browser.newContext(),B=await browser.newContext();
const a=await A.newPage(),b=await B.newPage();
const url=path=>host+"/HBG5-26/"+path+"?p="+encodeURIComponent(slug);
const errors=[];for(const p of [a,b])p.on("pageerror",e=>errors.push(new URL(p.url()).pathname+": "+e.stack));
const wait=async(p,id)=>p.waitForFunction(id=>document.querySelector(id)?.textContent.includes("Cloud synchronisiert"),id,{timeout:30000});
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
async function report(p,path,task=true,graded=false,previous=false){
 await p.locator("#hbg-feedback-button").click();
 if(previous)await p.getByRole("button",{name:"Vorherige Aufgabe melden",exact:true}).click();
 await p.locator("#hbg-feedback-text").fill(marker+":"+path);
 const request=p.waitForRequest(r=>r.method()==="POST"&&r.url().includes("/rest/v1/hbg_feedback_reports"));
 const response=p.waitForResponse(r=>r.request().method()==="POST"&&r.url().includes("/rest/v1/hbg_feedback_reports"));
 await p.locator("#hbg-feedback-send").click();
 const payload=(await request).postDataJSON(),resp=await response;
 assert.ok(resp.ok(),"Feedback API "+path+" HTTP "+resp.status());
 await p.waitForFunction(()=>document.querySelector("#hbg-feedback-status")?.textContent.includes("gespeichert"));
 assert.equal(payload.page_path,"/HBG5-26/"+path);
 assert.ok(payload.app_version);
 assert.ok(!JSON.stringify(payload).includes(slug),"Profile leaked into bug report");
 if(task){assert.ok(payload.task_context?.prompt,path+" missing question");assert.ok(payload.task_context.expected!==undefined,path+" missing solution");if(graded)assert.equal(typeof payload.task_context.assessment,"boolean",path+" missing grade");}
 await p.locator("#hbg-feedback-close").click();
 console.log("FEEDBACK_OK",path,graded?"graded":"task");
}
async function germanAnswer(p){
 const q=await p.evaluate(()=>{const q=round[pos];return {t:q.t,a:q.a,c:q.c}});
 if(q.t==="type")await p.locator("#answer").fill(q.a);
 else if(q.t==="choice"||q.t==="seq"){for(const v of (q.t==="choice"?[q.a]:q.a))await p.locator("#opts").getByRole("button",{name:v,exact:true}).filter({visible:true}).and(p.locator("button:enabled")).first().click();}
 else if(q.t==="mark"){for(const i of q.a)await p.locator("#opts button").nth(i).click()}
 else {for(const [i,v] of Object.entries(q.a)){await p.locator("#opts button").nth(Number(i)).click();await p.locator("#f"+i).fill(v)}}
 await p.locator("#check").click();
 await p.waitForFunction(()=>document.querySelector("#feedback")?.textContent.includes("Richtig"));
 return q.c;
}
async function gewiAnswer(p){
 const q=await p.evaluate(()=>{const q=queue[pos];return {id:q.id,kind:q.kind,a:q.a}});
 if(q.kind==="open"){await p.getByRole("button",{name:"Musterlösung aufdecken"}).click();await p.getByRole("button",{name:"Gewusst",exact:true}).click();}
 else if(q.kind==="order"){for(const v of q.a)await p.locator("#choices").getByRole("button",{name:v,exact:true}).click();}
 else await p.locator("#choices").getByRole("button",{name:q.a,exact:true}).click();
 await p.waitForFunction(()=>document.querySelector("#feedback")?.textContent.includes("Richtig"));
 return q.id;
}
try{
 await rpc("hbg_reserve_profile",{});
 const de="deutsch/klassenarbeit-01/index.html",ge="gewi/klassenarbeit-01/index.html";
 const deKey="hbg5-26:deutsch:klassenarbeit-01:"+slug,geKey="hbg5-26:gewi:klassenarbeit-01:v1:"+slug;
 await a.goto(host+"/HBG5-26/");
 await a.evaluate(({deKey,geKey,day})=>{
  const at=Date.now()-86400000;
  localStorage.setItem(deKey,JSON.stringify({stats:{Genus:{level:1,at,last:0}},days:{[day]:1},badges:["🌱 Erstes Training"]}));
  localStorage.setItem(geKey,JSON.stringify({version:1,items:{quelle:{streak:1,last:at,lastDay:"2026-12-07",attempts:1,errors:0}},date:day,today:{},days:[],badges:["🌱"],rounds:1}));
 },{deKey,geKey,day});
 await a.goto(url(de));await wait(a,"#cloudStatus");
 await b.goto(url(de));await wait(b,"#cloudStatus");
 assert.equal(await b.evaluate(k=>JSON.parse(localStorage.getItem(k)).stats.Genus.level,deKey),1);
 assert.ok(await a.evaluate(k=>!!localStorage.getItem(k+":pre-cloud-v1"),deKey));
 await A.route("**/rest/v1/rpc/**",r=>r.abort());
 await a.locator("#start").click();const c=await germanAnswer(a);
 await report(a,de,true,true);
 await a.reload();
 assert.ok(await a.evaluate(({k,c})=>JSON.parse(localStorage.getItem(k)).stats[c].level>0,{k:deKey,c}));
 await A.unroute("**/rest/v1/rpc/**");
 await a.reload();await wait(a,"#cloudStatus");
 await b.reload();await wait(b,"#cloudStatus");
 assert.equal(await b.evaluate(({k,c})=>JSON.parse(localStorage.getItem(k)).stats[c].level,{k:deKey,c}),await a.evaluate(({k,c})=>JSON.parse(localStorage.getItem(k)).stats[c].level,{k:deKey,c}));
 console.log("SYNC_OK Deutsch local migration, offline reload and separate browser contexts");

 await a.goto(url(ge));await wait(a,"#profile");await b.goto(url(ge));await wait(b,"#profile");
 assert.equal(await b.evaluate(k=>JSON.parse(localStorage.getItem(k)).items.quelle.streak,geKey),1);
 await a.locator("#all").click();const id=await gewiAnswer(a);
 await report(a,ge,true,true);
 await a.waitForFunction(()=>pos>0);await report(a,ge,true,true,true);
 await wait(a,"#profile");await b.reload();await wait(b,"#profile");
 assert.equal(await b.evaluate(({k,id})=>JSON.parse(localStorage.getItem(k)).items[id].streak,{k:geKey,id}),await a.evaluate(({k,id})=>JSON.parse(localStorage.getItem(k)).items[id].streak,{k:geKey,id}));
 console.log("SYNC_OK Gewi local migration and separate browser contexts");

 const modules=[
  ["mathe/test-01/index.html","#start","#next"],
  ["mathe/test-01/schnellcheck.html","#start","[data-answer]"],
  ["deutsch/test-01/index.html","#start","#action"],
  ["biologie/klassenarbeit-01/index.html","#bio-new-round","#pic"],
  ["latein/klassenarbeit-01/index.html","#start","#reveal, #check"],
  ["latein/test-01/index.html",null,"#reveal"],
  ["latein/test-02/index.html",null,"#reveal"],
  ["englisch/test-01/index.html","#start","#reveal"],
  ["englisch/test-02/index.html","text=Runde starten","text=Lösung aufdecken"],
  ["englisch/test-03/index.html","text=Runde starten","text=Lösung aufdecken"],
  ["englisch/klassenarbeit-01/index.html","#start",".choices button"]
 ];
 for(const [path,start,ready] of modules){
  await a.goto(url(path));if(start)await a.locator(start).first().click({timeout:30000});
  await a.locator(ready).first().waitFor({state:"visible",timeout:30000});
  await report(a,path);
  let previous=false;
  if(path==="mathe/test-01/index.html"){await a.locator(".option").first().click();await a.locator("#next").click()}
  else if(path==="mathe/test-01/schnellcheck.html")await a.locator("[data-answer]").first().click();
  else if(path==="deutsch/test-01/index.html"){
   if(await a.locator(".option").count())await a.locator(".option").first().click();else await a.locator("#typed").fill("Testantwort");
   await a.locator("#action").click();
  }else if(path.startsWith("biologie/")){
   await a.locator("#typed").fill("Testantwort");
   await a.getByRole("button",{name:"Lösung zeigen",exact:true}).click();
   await a.getByRole("button",{name:"Gut",exact:true}).click();previous=true;
  }else if(path==="latein/klassenarbeit-01/index.html"){
   if(await a.locator("#reveal").count()){
    await a.locator("#reveal").click();await a.locator("#yes").click();await a.locator("#yes").waitFor({state:"detached"});previous=true;
   }else{await a.locator(".option").first().click();await a.locator("#check").click()}
  }else if(path.startsWith("latein/test-")){
   await a.locator("#reveal").click();await a.locator("#yes").click();await a.locator("#reveal").waitFor({state:"visible"});previous=true;
  }else if(path==="englisch/test-01/index.html"){
   await a.locator("#reveal").click();await a.locator("#known").click();
  }else if(path==="englisch/test-02/index.html"||path==="englisch/test-03/index.html"){
   await a.getByRole("button",{name:"Lösung aufdecken",exact:true}).click();await a.getByRole("button",{name:"Gewusst",exact:true}).click();await a.getByRole("button",{name:"Lösung aufdecken",exact:true}).waitFor({state:"visible"});previous=true;
  }else if(path==="englisch/klassenarbeit-01/index.html")await a.locator(".choices button").first().click();
  await report(a,path,true,true,previous);
 }
 for(const path of ["index.html","englisch/index.html","physik/klassenarbeit-01/index.html"]){await a.goto(url(path));await report(a,path,false);}
 assert.deepEqual(errors,[],"Browser JavaScript errors");
 console.log("QA_REPORT_MARKER",marker);
}finally{await browser.close();await new Promise(r=>server.close(r))}
