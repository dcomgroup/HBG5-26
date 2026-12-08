/* Deutsch Klassenarbeit 01: preserve old local state, replay new answers and rounds. */
(function(g){
"use strict";
const copy=x=>JSON.parse(JSON.stringify(x));
function dailyParts(d){
 if(!d||d.version!==1)return [];
 const attempts=Object.entries(d.today?.attempts||{}),parts=[];
 for(let i=0;i<Math.max(1,attempts.length);i+=50){
  parts.push({version:1,started:!!d.started,perfectDays:d.perfectDays||[],today:{date:d.today?.date,credits:d.today?.credits||{},attempts:Object.fromEntries(attempts.slice(i,i+50))}});
 }
 return parts;
}
function baseline(s){
 const out=[];
 for(const [cardId,v] of Object.entries(s.stats||{})){
  const {_hbgDaily,...state}=v;
  out.push({cardId,data:{kind:"baseline-card",state}});
 }
 out.push({cardId:"__legacy__",data:{kind:"baseline-summary",days:s.days||{},badges:s.badges||[],perfect:s.perfect||{}}});
 for(const d of dailyParts(s._hbgDaily))out.push({cardId:"__daily__",data:{kind:"daily",_hbgDaily:d}});
 return out;
}
function dailyDelta(before,after,cardId){
 const attempts=Object.fromEntries(Object.entries(after.today?.attempts||{}).filter(([id])=>!before?.today?.attempts?.[id]));
 const credits={};
 if(cardId!=null&&Object.hasOwn(after.today?.credits||{},cardId))credits[cardId]=after.today.credits[cardId];
 return {version:1,started:!!after.started,perfectDays:after.perfectDays||[],today:{date:after.today?.date,credits,attempts}};
}
function rebuild(events,mergeDaily){
 const s={stats:{},days:{},badges:[],perfect:{}},award=b=>{if(!s.badges.includes(b))s.badges.push(b)};
 const list=[...events].sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id));
 for(const e of list){
  const d=e.data;
  if(!d||typeof d!=="object")continue;
  if(d._hbgDaily)mergeDaily?.(d._hbgDaily);
  if(d.kind==="baseline-card"&&d.state&&Number.isFinite(d.state.level)){
   const old=s.stats[e.cardId];if(!old||Number(d.state.at||0)>=Number(old.at||0))s.stats[e.cardId]=copy(d.state);
  }else if(d.kind==="baseline-summary"){
   for(const [day,n] of Object.entries(d.days||{}))s.days[day]=Math.max(s.days[day]||0,Number(n)||0);
   for(const b of d.badges||[])award(b);
   for(const day of Object.keys(d.perfect||{}))if(d.perfect[day])s.perfect[day]=true;
  }
 }
 for(const e of list){
  const d=e.data;if(!d)continue;
  if(d.kind==="answer"&&typeof d.ok==="boolean"){
   const at=Date.parse(e.at),old=s.stats[e.cardId]||{level:0,at:0};
   if(at>=Number(old.at||0))s.stats[e.cardId]={level:d.ok?Math.min(2,old.level+1):0,at,last:d.last};
  }else if(d.kind==="round"&&/^\d{4}-\d{2}-\d{2}$/.test(d.day)){
   s.days[d.day]=(s.days[d.day]||0)+1;
   award("🌱 Erstes Training");
   if(d.perfect){award("🏆 Fehlerfreie Runde");s.perfect[d.day]=true}
   if(d.allSafe)award("👑 Alle Kompetenzen sicher");
  }
 }
 if(Object.keys(s.perfect).length>=3)award("🏅 Drei starke Tage");
 return s;
}
g.HBG_DEUTSCH_KA_SYNC=Object.freeze({baseline,rebuild,dailyDelta});
})(window);
