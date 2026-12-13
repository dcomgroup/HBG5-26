(function(g){"use strict";
const day=d=>{const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d);return ["year","month","day"].map(k=>p.find(x=>x.type===k).value).join("-")};
const distance=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000);
const empty=()=>({version:1,history:{},started:false,perfectDays:[],today:null});
function daily(s,date){if(!s.today||s.today.date!==date)s.today={date,credits:{},words:{},directions:{translation:{},reverse:{}},answers:0,correct:0,pct:0};return s.today}
function state(s,card,prior={}){const a=s.history[card.key],b=prior[card.key];return a&&b?(Number(a.seen||0)>=Number(b.seen||0)?a:b):a||b||{}}
function choose(cards,s,prior,date,random=Math.random){const t=daily(s,date);return cards.map(c=>{const h=state(s,c,prior);let w=!h.seen?100:Date.parse(h.due||0)<=Date.parse(date+"T23:59:59Z")?70:20;if(!t.credits[c.key])w+=50;if(h.last==="missed")w+=35;return {c,w:w+random()*15}}).sort((a,b)=>b.w-a.w).slice(0,8).map(x=>x.c)}
function record(s,c,correct,prior,now){const date=day(new Date(now)),t=daily(s,date),h=state(s,c,prior),streak=correct?(h.streak||0)+1:0,interval=correct?[1,3,7,14,30,60,120][Math.min(streak-1,6)]:0;
s.history[c.key]={streak,interval,seen:now,due:new Date(now+interval*86400000).toISOString(),last:correct?"known":"missed"};
t.answers++;if(correct){t.correct++;if(!Object.hasOwn(t.credits,c.key)){const old=h.seen&&day(new Date(h.seen))!==date;const retention=old?Math.pow(.9,Math.max(0,distance(date,day(new Date(h.seen))))/Math.max(1,h.interval||1)):0;const base=old&&h.streak>=2?13:old&&h.streak===1?10:6;const penalty=Math.min(base-2,(t.answers-t.correct)*.75);t.credits[c.key]=Math.max(2,base+(retention>=.75?2:0)-penalty);t.words[c.id]=true;if(t.directions[c.dir])t.directions[c.dir][c.id]=true}}
const points=Object.values(t.credits).reduce((a,b)=>a+b,0);const coverage=Math.min(1,Object.keys(t.words).length/10,Object.keys(t.directions.translation).length/4,Object.keys(t.directions.reverse).length/4);
t.pct=Math.max(t.pct,Math.min(100,Math.floor(points),Math.floor(coverage*100)));
if(t.pct===100&&!s.perfectDays.includes(date)){s.perfectDays.push(date);s.perfectDays.sort()}return t}
function badges(s){return [s.started,s.perfectDays.length>=1,new Set(s.perfectDays).size>=3,s.perfectDays.some((a,i)=>s.perfectDays.slice(0,i).some(b=>distance(a,b)>=7))]}
const cards=(words)=>words.flatMap(w=>["translation","reverse",...(w.grammar?["grammar"]:[])].map(dir=>({...w,dir,key:w.id+"|"+dir,prompt:dir==="reverse"?w.german:w.latin,answer:dir==="reverse"?w.latin:dir==="grammar"?w.grammar:w.german})));
function mergeDay(s,remote,date){if(!remote||remote.date!==date)return;const t=daily(s,date);
for(const [k,v] of Object.entries(remote.credits||{}))t.credits[k]=Math.max(t.credits[k]||0,Number(v)||0);
Object.assign(t.words,remote.words||{});for(const d of ["translation","reverse"])Object.assign(t.directions[d],remote.directions?.[d]||{});
t.attempts||={};Object.assign(t.attempts,remote.attempts||{});
t.legacyAnswers=Math.max(t.legacyAnswers||0,remote.legacyAnswers||0);t.legacyCorrect=Math.max(t.legacyCorrect||0,remote.legacyCorrect||0);
t.answers=t.legacyAnswers+Object.keys(t.attempts).length;t.correct=t.legacyCorrect+Object.values(t.attempts).filter(Boolean).length;
const coverage=Math.min(1,Object.keys(t.words).length/10,Object.keys(t.directions.translation).length/4,Object.keys(t.directions.reverse).length/4);
t.pct=Math.max(t.pct,remote.pct||0,Math.min(100,Math.floor(Object.values(t.credits).reduce((a,b)=>a+b,0)),Math.floor(coverage*100)));
if(t.pct===100&&!s.perfectDays.includes(date)){s.perfectDays.push(date);s.perfectDays.sort()}}
const api={day,daily,empty,state,choose,record,badges,cards,mergeDay};if(typeof module!=="undefined"&&module.exports)module.exports=api;else g.HBG_LATIN03=api;
})(typeof window==="undefined"?globalThis:window);
