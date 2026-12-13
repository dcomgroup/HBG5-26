const assert=require("node:assert/strict"),E=require("../latein/test-03/engine.js");
const words=Array.from({length:20},(_,i)=>({id:"w"+i,latin:"l"+i,german:"g"+i,grammar:"f"+i})),cs=E.cards(words),s=E.empty(),now=Date.parse("2026-12-13T20:00:00+01:00"),a=cs[0];
assert.equal(E.day(new Date("2026-12-13T23:05:00Z")),"2026-12-14");
assert.equal(E.choose(cs,s,{},"2026-12-13",()=>0).length,8);
E.record(s,a,true,{},now);const first=s.today.pct;E.record(s,a,true,{},now+1);assert.equal(s.today.pct,first);E.record(s,a,false,{},now+2);assert.equal(s.today.pct,first);assert.equal(s.history[a.key].streak,0);assert.equal(s.history[cs[1].key],undefined);
for(const c of cs)E.record(s,c,true,{},now+3);assert.equal(s.today.pct,100);s.started=true;
for(const d of ["2026-12-14","2026-12-15","2026-12-20"]){assert.equal(E.daily(s,d).pct,0);for(const c of cs)E.record(s,c,true,{},Date.parse(d+"T12:00:00Z"));assert.equal(s.today.pct,100)}
assert.deepEqual(E.badges(s),[true,true,true,true]);const r=JSON.parse(JSON.stringify(s));assert.deepEqual(E.badges(r),E.badges(s));assert.equal(E.daily(E.empty(),"2026-12-20").pct,0);
const fresh=E.empty(),known=E.empty(),prior={};for(const c of cs)prior[c.key]={streak:3,interval:7,seen:now-86400000};for(const c of cs.filter(c=>c.dir!=="grammar").slice(0,16)){E.record(fresh,c,true,{},now);E.record(known,c,true,prior,now)}assert.ok(known.today.pct>=fresh.today.pct);assert.ok(Object.values(known.today.credits).reduce((a,b)=>a+b,0)>Object.values(fresh.today.credits).reduce((a,b)=>a+b,0));console.log("Latein Test 03: Tageswechsel, Lernfortschritt, Richtungstrennung, Wiederholung, Auszeichnungen OK");

assert.equal(E.state({history:{[a.key]:{seen:1,streak:1}}},a,{[a.key]:{seen:2,streak:2}}).streak,2);
