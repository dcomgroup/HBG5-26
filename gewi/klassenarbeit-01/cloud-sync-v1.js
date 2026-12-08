/* Gewi Klassenarbeit 01: app-specific merge using the existing GewiEngine. */
(function(g){
"use strict";
const copy=x=>JSON.parse(JSON.stringify(x));
function baseline(s){
 const out=[];
 for(const [cardId,state] of Object.entries(s.items||{}))out.push({cardId,data:{kind:"baseline-item",state}});
 for(const [cardId,credit] of Object.entries(s.today||{}))out.push({cardId,data:{kind:"baseline-credit",day:s.date,credit}});
 out.push({cardId:"__legacy__",data:{kind:"baseline-summary",rounds:s.rounds||0,days:s.days||[],badges:s.badges||[]}});
 return out;
}
function rebuild(events,E,questions){
 const s=E.fresh(),known=new Set(questions.map(q=>q.id)),credits=new Map();
 const list=[...events].sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id));
 const badge=b=>{if(!s.badges.includes(b))s.badges.push(b)};
 const validDay=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d);
 for(const e of list){
  const d=e.data;if(!d)continue;
  if(d.kind==="baseline-summary"){
   s.rounds=Math.max(s.rounds,Number(d.rounds)||0);
   for(const day of d.days||[])if(validDay(day)&&!s.days.includes(day))s.days.push(day);
   for(const b of d.badges||[])badge(b);
  }else if(d.kind==="baseline-item"&&known.has(e.cardId)&&d.state){
   const old=s.items[e.cardId],v=d.state;
   if(!old)s.items[e.cardId]=copy(v);
   else {
    const latest=Number(v.last||0)>=Number(old.last||0)?v:old;
    s.items[e.cardId]={...latest,attempts:Math.max(old.attempts||0,v.attempts||0),errors:Math.max(old.errors||0,v.errors||0)};
   }
  }else if(d.kind==="baseline-credit"&&known.has(e.cardId)&&validDay(d.day)){
   if(!credits.has(d.day))credits.set(d.day,{});
   const c=credits.get(d.day);c[e.cardId]=Math.max(c[e.cardId]||0,Math.min(1,Math.max(0,Number(d.credit)||0)));
  }
 }
 const enterDay=day=>{
  if(s.date===day)return;
  E.roll(s,day);
  Object.assign(s.today,credits.get(day)||{});
 };
 const mark=()=>{
  if(questions.length&&E.percent(s,questions)===100&&!s.days.includes(s.date))s.days.push(s.date);
 };
 const operations=list.filter(e=>e.data?.kind==="answer"&&known.has(e.cardId)&&typeof e.data.ok==="boolean"&&validDay(e.data.day));
 const dates=[...new Set([...credits.keys(),...operations.map(e=>e.data.day),E.day()])].filter(validDay).sort();
 for(const date of dates){
  enterDay(date);
  for(const e of operations.filter(x=>x.data.day===date)){
   const old=s.items[e.cardId],at=Date.parse(e.at);
   if(old&&at<Number(old.last||0)){
    // An independently migrated legacy snapshot is more recent than this answer.
    // Keep the latest mastery, while retaining this additional answer in the totals.
    old.attempts=(old.attempts||0)+1;old.errors=(old.errors||0)+(e.data.ok?0:1);
    if(e.data.ok)s.today[e.cardId]=Math.min(1,(s.today[e.cardId]||0)+.5);
   }else E.record(s,e.cardId,e.data.ok,questions,date,at);
  }
  mark();
 }
 for(const e of list)if(e.data?.kind==="round")E.complete(s);
 s.days.sort();
 if(s.days.length)badge("🏆");
 if(s.days.length>=3)badge("🏅");
 if(s.days.some((d,i)=>s.days.slice(0,i).some(prev=>(new Date(d)-new Date(prev))/86400000>=7)))badge("👑");
 if(s.rounds)badge("🌱");
 if(s.date!==E.day())enterDay(E.day());
 return s;
}
g.HBG_GEWI_KA_SYNC=Object.freeze({baseline,rebuild});
})(window);
