(function(g){"use strict";
const day=d=>{const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d);return ["year","month","day"].map(k=>p.find(x=>x.type===k).value).join("-")};
const distance=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000);
const empty=()=>({version:1,history:{},started:false,perfectDays:[],today:null});
const POLICY=2,WORD_COUNT=32,MIN_WORDS=24,UNIT=100,TARGET=WORD_COUNT*UNIT,REVIEW=new Set(["incipere","etiam"]);
const wordId=k=>k.slice(0,k.lastIndexOf("|"));
const oldCredit=v=>Math.max(0,Math.min(150,Math.round(v<=6?v*100/6:100+(v-6)*50/9)));
const validCredit=v=>Math.max(0,Math.min(150,Math.round(Number(v)||0)));
function wordCredits(t){const out=Object.create(null);for(const [k,v] of Object.entries(t.credits||{})){const id=wordId(k);if(!id||REVIEW.has(id)||!["translation","reverse","grammar"].includes(k.slice(k.lastIndexOf("|")+1)))continue;const n=validCredit(v);if(n>0)out[id]=Math.max(out[id]||0,n)}return out}
function score(t){const w=wordCredits(t),values=Object.values(w);return {count:values.length,pct:Math.min(100,Math.floor(values.reduce((a,b)=>a+b,0)*100/TARGET),Math.floor(values.length*100/MIN_WORDS))}}
function mark(s,t){const p=score(t);t.pct=p.pct;if(t.pct===100&&!s.perfectDays.includes(t.date)){s.perfectDays.push(t.date);s.perfectDays.sort()}return t}
function daily(s,date){
 if(!s.today||s.today.date!==date)s.today={policy:POLICY,date,credits:{},creditCaps:{},words:{},directions:{translation:{},reverse:{}},answers:0,correct:0,pct:0,attempts:{},legacyAnswers:0,legacyCorrect:0};
 const t=s.today;
 if(t.policy!==POLICY){const credits={};for(const [k,v] of Object.entries(t.credits||{}))credits[k]=oldCredit(Number(v)||0);t.credits=credits;t.creditCaps=Object.fromEntries(Object.entries(credits).map(([k,v])=>[k,Math.max(100,v)]));t.policy=POLICY;
  if(!t.attempts){t.attempts={};t.legacyAnswers=t.answers||0;t.legacyCorrect=t.correct||0}
 }
 t.creditCaps||={};t.credits||={};t.words||={};t.directions||={translation:{},reverse:{}};t.attempts||={};return mark(s,t)
}
function state(s,card,prior={}){const a=s.history[card.key],b=prior[card.key];return a&&b?(Number(a.seen||0)>=Number(b.seen||0)?a:b):a||b||{}}
function choose(cards,s,prior,date,random=Math.random){const t=daily(s,date),covered=wordCredits(t);return cards.map(c=>{const h=state(s,c,prior);let w=!h.seen?100:Date.parse(h.due||0)<=Date.parse(date+"T23:59:59Z")?70:20;if(!covered[c.id])w+=50;if(!t.credits[c.key])w+=15;if(t.credits[c.key]&&t.credits[c.key]<(t.creditCaps[c.key]||100))w+=30;if(h.last==="missed")w+=35;return {c,w:w+random()*15}}).sort((a,b)=>b.w-a.w).slice(0,8).map(x=>x.c)}
function record(s,c,correct,prior,now){const date=day(new Date(now)),t=daily(s,date),h=state(s,c,prior),streak=correct?(h.streak||0)+1:0,interval=correct?[1,3,7,14,30,60,120][Math.min(streak-1,6)]:0;
 s.history[c.key]={streak,interval,seen:now,due:new Date(now+interval*86400000).toISOString(),last:correct?"known":"missed"};
 t.answers++;if(correct){t.correct++;if(!c.review&&!REVIEW.has(c.id)){
  if(!Object.hasOwn(t.credits,c.key)){const previousDay=h.seen&&day(new Date(h.seen))!==date;const retention=previousDay?Math.pow(.9,Math.max(0,distance(date,day(new Date(h.seen))))/Math.max(1,h.interval||1)):0;
   const cap=previousDay&&h.streak>=2&&retention>=.75?150:previousDay&&h.streak>=1&&retention>=.45?135:100;
   const penalty=Math.min(45,(t.answers-t.correct)*5);t.creditCaps[c.key]=cap;t.credits[c.key]=Math.max(55,cap-penalty);
  }else if(h.last==="known"&&streak>=2){t.credits[c.key]=Math.max(t.credits[c.key],t.creditCaps[c.key]||100)}
  t.words[c.id]=true;if(t.directions[c.dir])t.directions[c.dir][c.id]=true;
 }}
 return mark(s,t)
}
function badges(s){return [s.started,s.perfectDays.length>=1,new Set(s.perfectDays).size>=3,s.perfectDays.some((a,i)=>s.perfectDays.slice(0,i).some(b=>distance(a,b)>=7))]}
const cards=(words)=>words.flatMap(w=>["translation","reverse",...(w.grammar?["grammar"]:[])].map(dir=>({...w,dir,key:w.id+"|"+dir,prompt:dir==="reverse"?w.german:w.latin,answer:dir==="reverse"?w.latin:dir==="grammar"?w.grammar:w.german})));
function mergeDay(s,remote,date){if(!remote||remote.date!==date)return;const t=daily(s,date);
 for(const [k,v] of Object.entries(remote.credits||{})){const n=remote.policy===POLICY?validCredit(v):oldCredit(Number(v)||0);t.credits[k]=Math.max(t.credits[k]||0,n);const cap=remote.policy===POLICY?validCredit(remote.creditCaps?.[k]||n):Math.max(100,n);t.creditCaps[k]=Math.max(t.creditCaps[k]||0,cap)}
 Object.assign(t.words,remote.words||{});for(const d of ["translation","reverse"])Object.assign(t.directions[d],remote.directions?.[d]||{});
 Object.assign(t.attempts,remote.attempts||{});
 t.legacyAnswers=Math.max(t.legacyAnswers||0,remote.legacyAnswers||(!remote.attempts?remote.answers||0:0));t.legacyCorrect=Math.max(t.legacyCorrect||0,remote.legacyCorrect||(!remote.attempts?remote.correct||0:0));
 t.answers=t.legacyAnswers+Object.keys(t.attempts).length;t.correct=t.legacyCorrect+Object.values(t.attempts).filter(Boolean).length;
 // Never trust a percentage from an earlier scoring policy or another day.
 return mark(s,t)
}
const api={day,daily,empty,state,choose,record,badges,cards,mergeDay,score,POLICY,WORD_COUNT,MIN_WORDS};if(typeof module!=="undefined"&&module.exports)module.exports=api;else g.HBG_LATIN03=api;
})(typeof window==="undefined"?globalThis:window);
