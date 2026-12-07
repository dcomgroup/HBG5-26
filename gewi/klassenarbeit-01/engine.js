// Lernlogik, bewusst ohne Cloud-Speicherung bis zur UX-Abnahme.
const GewiEngine=(()=>{
const day=(date=new Date())=>new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
const fresh=()=>({version:1,items:{},date:"",today:{},days:[],badges:[],rounds:0});
function roll(s,d){if(s.date!==d){s.date=d;s.today={};}return s;}
function percent(s,items){if(!items.length)return 0;return Math.min(100,Math.floor(100*items.reduce((sum,q)=>sum+Math.min(1,s.today[q.id]||0),0)/items.length));}
function badge(s,b){if(!s.badges.includes(b))s.badges.push(b);}
function record(s,id,ok,items,d=day(),now=Date.now()){
 roll(s,d); const old=s.items[id]||{streak:0,last:0,attempts:0,errors:0};
 const days=Math.max(0,(now-old.last)/86400000);
 const previouslySafe=old.streak>=2&&old.lastDay!==d;
 const recall=old.last?Math.exp(-days/(2+4*old.streak)):0;
 if(ok){const gain=previouslySafe?(recall>=0.1?1:.75):.5;s.today[id]=Math.min(1,(s.today[id]||0)+gain);}
 s.items[id]={streak:ok?Math.min(2,old.streak+1):0,last:now,lastDay:d,attempts:old.attempts+1,errors:old.errors+(ok?0:1)};
 if(percent(s,items)===100&&!s.days.includes(d)){s.days.push(d);badge(s,"🏆");if(s.days.length>=3)badge(s,"🏅");if(s.days.some(x=>(new Date(d)-new Date(x))/86400000>=7))badge(s,"👑");}
 return s;
}
function complete(s){s.rounds++;badge(s,"🌱");return s;}
function summary(s,items){let safe=0,once=0;for(const q of items){const n=s.items[q.id]?.streak||0;if(n>=2)safe++;else if(n===1)once++;}return {safe,once,open:items.length-safe-once};}
function select(s,items,n=8,random=Math.random,now=Date.now()){
 return items.map(q=>{const x=s.items[q.id]||{},age=(now-(x.last||0))/86400000;return {q,score:(1-(s.today[q.id]||0))*8+(2-(x.streak||0))*3+Math.min(age,10)*.2+(x.errors||0)/(1+(x.attempts||0))+random()};}).sort((a,b)=>b.score-a.score).slice(0,n).map(x=>x.q);
}
return {day,fresh,roll,record,percent,complete,summary,select};
})();
