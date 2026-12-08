import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {webcrypto} from "node:crypto";

const paths=["index.html","englisch/index.html","mathe/test-01/index.html","mathe/test-01/schnellcheck.html","deutsch/test-01/index.html","deutsch/klassenarbeit-01/index.html","biologie/klassenarbeit-01/index.html","latein/klassenarbeit-01/index.html","latein/test-01/index.html","latein/test-02/index.html","englisch/test-01/index.html","englisch/test-02/index.html","englisch/test-03/index.html","englisch/klassenarbeit-01/index.html","gewi/klassenarbeit-01/index.html","physik/klassenarbeit-01/index.html"];
for(const path of paths){
 const html=fs.readFileSync(path,"utf8");
 assert.match(html,/shared\/feedback\.js/,"Missing feedback: "+path);
 assert.match(html,/name="app-version"/,"Missing version: "+path);
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(!/\bsrc=/.test(m[1])&&!/type=["']application\//.test(m[1]))new vm.Script(m[2],{filename:path});
 }
}
const js=["shared/feedback.js","shared/cloud-transport.js","shared/learning-sync-v1.js","deutsch/test-01/app.js","deutsch/klassenarbeit-01/cloud-sync-v1.js","biologie/klassenarbeit-01/enhancements.js","latein/shared/app.js","gewi/klassenarbeit-01/cloud-sync-v1.js","gewi/klassenarbeit-01/engine.js"];
for(const path of js)new vm.Script(fs.readFileSync(path,"utf8"),{filename:path});
console.log("Syntax and feedback inclusion:",paths.length,"pages");

const window={crypto:webcrypto,location:{search:"?p=qa-profile"},addEventListener(){},setInterval(){},document:{hidden:false}};
const context=vm.createContext({window,console});
for(const path of ["shared/learning-sync-v1.js","deutsch/klassenarbeit-01/cloud-sync-v1.js","gewi/klassenarbeit-01/cloud-sync-v1.js","gewi/klassenarbeit-01/engine.js"])vm.runInContext(fs.readFileSync(path,"utf8"),context,{filename:path});
const E=vm.runInContext("GewiEngine",context),D=window.HBG_DEUTSCH_KA_SYNC,G=window.HBG_GEWI_KA_SYNC,A=window.HBG_LEARNING_SYNC_V1;
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const events=new Map();let online=true;
const client={async read(app){if(!online)throw Error("offline");return [...events.values()].filter(e=>e.appId===app).map(e=>({event_id:e.id,card_id:e.cardId,event_data:e.data,occurred_at:e.at}))},async append(e){if(!online)throw Error("offline");events.set(e.id,e);return true}};
const day=E.day(),prior=Date.now()-86400000,at=Date.now();
let aState,bState,aStatus;
const aStore=storage(),bStore=storage();
const initial={stats:{Genus:{level:1,at:prior,last:0}},days:{[day]:1},badges:["🌱 Erstes Training"],perfect:{}};
const createD=(store,key,initial,onState,onStatus)=>A.create({appId:"deutsch-klassenarbeit-01",key,initial,baseline:D.baseline,rebuild:D.rebuild,onState,onStatus,storage:store,client});
const a=createD(aStore,"de-a",initial,s=>aState=s,s=>aStatus=s);
assert.equal(aState.stats.Genus.level,1);
assert.ok(aStore.getItem("de-a:pre-cloud-v1"));
await a.sync();
const b=createD(bStore,"de-b",{stats:{},days:{},badges:[]},s=>bState=s,()=>{});
await b.sync();
assert.equal(bState.stats.Genus.level,1);
assert.equal(bState.days[day],1);
online=false;
assert.ok(a.record("Genus",{kind:"answer",ok:true,last:2},new Date(at).toISOString()));
assert.ok(a.record("__round__",{kind:"round",day,perfect:true,allSafe:false},new Date(at+1).toISOString()));
await a.sync();
assert.match(aStatus,/Cloud derzeit nicht erreichbar/);
const reloaded=createD(aStore,"de-a",initial,s=>aState=s,s=>aStatus=s);
assert.equal(aState.stats.Genus.level,2);
assert.equal(aState.days[day],2);
assert.ok(aState.badges.includes("🏆 Fehlerfreie Runde"));
online=true;
await reloaded.sync();await b.sync();
assert.equal(bState.stats.Genus.level,2);
assert.equal(bState.days[day],2);
const count=events.size;await reloaded.sync();assert.equal(events.size,count);
assert.ok(b.record("Genus",{kind:"answer",ok:false,last:3},new Date(at+2).toISOString()));
await b.sync();await reloaded.sync();
assert.equal(aState.stats.Genus.level,0);
console.log("Deutsch: legacy migration, offline reload, retry, second browser storage, newer error and idempotence");

const qs=[{id:"quelle"},{id:"muendung"}],g0=E.fresh();E.record(g0,"quelle",true,qs,E.day(new Date(prior)),prior);E.complete(g0);E.roll(g0,day);
const gStore=storage(),hStore=storage();let gState,hState;
const createG=(store,key,initial,onState)=>A.create({appId:"gewi-klassenarbeit-01",key,initial,baseline:G.baseline,rebuild:rows=>G.rebuild(rows,E,qs),onState,onStatus:()=>{},storage:store,client});
const g=createG(gStore,"gewi-a",g0,s=>gState=s);await g.sync();
const h=createG(hStore,"gewi-b",E.fresh(),s=>hState=s);await h.sync();
assert.equal(hState.items.quelle.streak,1);
assert.ok(hState.badges.includes("🌱"));
online=false;
g.record("quelle",{kind:"answer",ok:true,day},new Date(at+3).toISOString());
h.record("quelle",{kind:"answer",ok:false,day},new Date(at+4).toISOString());
await g.sync();await h.sync();
online=true;await g.sync();await h.sync();await g.sync();
assert.equal(gState.items.quelle.streak,0);
assert.equal(gState.items.quelle.attempts,3);
assert.equal(hState.items.quelle.errors,1);
assert.equal(hState.items.quelle.streak,0);
assert.ok(gState.today.quelle>0);
console.log("Gewi: migration, independent devices, simultaneous offline answers, conflict and badges");
