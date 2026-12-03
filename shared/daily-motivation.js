/* Daily adaptive progress and durable badges, scoped per app and profile. */
(function(global){
 "use strict";
 const DAY=86400000,cache=new Map();let activePanel=null;
 const berlinDay=(date=new Date())=>new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
 const dayNumber=day=>{const [y,m,d]=day.split("-").map(Number);return Math.floor(Date.UTC(y,m-1,d)/DAY)};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const fresh=()=>({version:1,started:false,perfectDays:[],today:{date:berlinDay(),credits:{},attempts:{}}});
 function keyFor(appId,profile){return "hbg5-26:daily-v1:"+encodeURIComponent(String(appId))+":"+encodeURIComponent(String(profile||"local"))}
 function ensure(data){if(!data||typeof data!=="object")data=fresh();data.version=1;data.started=!!data.started;data.perfectDays=Array.isArray(data.perfectDays)?data.perfectDays.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)):[];data.today=data.today&&typeof data.today==="object"?data.today:{date:berlinDay(),credits:{},attempts:{}};if(data.today.date!==berlinDay())data.today={date:berlinDay(),credits:{},attempts:{}};data.today.credits||={};data.today.attempts||={};return data}
 function tracker(appId,profile){
  const key=keyFor(appId,profile);let data;
  try{data=ensure(JSON.parse(localStorage.getItem(key)||"null"))}catch{data=fresh()}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{}};
  const score=()=>Math.min(100,Object.values(data.today.credits).reduce((a,b)=>a+(Number(b)||0),0));
  const attempts=()=>Object.values(data.today.attempts);
  const markPerfect=()=>{if(score()>=100&&!data.perfectDays.includes(data.today.date)){data.perfectDays.push(data.today.date);data.perfectDays.sort()}};
  const masteryBadges=()=>{const days=data.perfectDays;return{started:data.started,first100:days.length>0,threeDays:new Set(days).size>=3,afterWeek:days.some((d,i)=>days.slice(0,i).some(prev=>dayNumber(d)-dayNumber(prev)>=7))}};
  function merge(snapshot){
   if(!snapshot||snapshot.version!==1)return;
   if(data.today.date!==berlinDay())data.today={date:berlinDay(),credits:{},attempts:{}};
   data.started=data.started||!!snapshot.started;
   data.perfectDays=[...new Set([...data.perfectDays,...(snapshot.perfectDays||[]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x))])].sort();
   if(snapshot.today?.date===berlinDay()){
    for(const [id,value] of Object.entries(snapshot.today.credits||{}))data.today.credits[id]=Math.max(Number(data.today.credits[id])||0,Number(value)||0);
    for(const [id,value] of Object.entries(snapshot.today.attempts||{}))data.today.attempts[id]??=value;
   }
   markPerfect();save();if(activePanel)activePanel.innerHTML=html();return view();
  }
  function record(cardId,correct,priorLevel=0,memory={},cardState){
   const date=berlinDay();if(data.today.date!==date)data.today={date,credits:{},attempts:{}};
   const id=String(cardId),errors=attempts().filter(x=>!x.correct).length;
   const eventId=global.crypto?.randomUUID?.()||date+"-"+Date.now()+"-"+Math.random().toString(36).slice(2);
   data.today.attempts[eventId]={cardId:id,correct:!!correct};
   if(correct&&!Object.prototype.hasOwnProperty.call(data.today.credits,id)){
    const gap=memory.lastAt?Math.max(0,dayNumber(date)-dayNumber(berlinDay(new Date(memory.lastAt)))):0;
    const stability=Math.max(1,Number(memory.stability)||1),retention=priorLevel>0?(memory.lastAt?Math.pow(.9,gap/stability):.9):.35;
    const base=priorLevel>=2?21:priorLevel===1?15:8;
    const recall=priorLevel>0?(retention>=.75?4:retention>=.45?2:0):0;
    const spacing=Math.min(6,Math.floor(gap/3)),penalty=Math.min(base-2,errors*3);
    data.today.credits[id]=Math.max(2,Math.min(26,base+recall+spacing-penalty));
   }
   markPerfect();save();if(cardState)cardState._hbgDaily=snapshot();if(activePanel)activePanel.innerHTML=html();return view();
  }
  function snapshot(){return clone(data)}
  function completeRound(cardId,cardState,recordCloud){
   const first=!data.started;data.started=true;save();
   if(cardState){cardState._hbgDaily=snapshot();if(first&&typeof recordCloud==="function")recordCloud(cardId,cardState)}
   if(activePanel)activePanel.innerHTML=html();return view();
  }
  function view(){
   if(data.today.date!==berlinDay()){data.today={date:berlinDay(),credits:{},attempts:{}};save()}
   const pct=Math.round(score()),entries=attempts(),badges=masteryBadges();
   return{date:data.today.date,pct,answers:entries.length,correct:entries.filter(x=>x.correct).length,errors:entries.filter(x=>!x.correct).length,badges,perfectDays:[...data.perfectDays],started:data.started};
  }
  function html(){
   const v=view(),items=[["🌱","Losgelegt","Erste Trainingsrunde abgeschlossen",v.badges.started],["🏆","100 % geschafft","Zum ersten Mal 100 % an einem Tag",v.badges.first100],["🏅","Drangeblieben","100 % an drei verschiedenen Tagen",v.badges.threeDays],["👑","Wissensprofi","Nach mindestens sieben Tagen erneut 100 %",v.badges.afterWeek]];
   return '<section class="hbg-daily"><h2>'+v.pct+' % heute geschafft</h2><div class="hbg-daily-track" role="progressbar" aria-label="Tagesfortschritt" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+v.pct+'"><span style="width:'+v.pct+'%"></span></div><p>Heute: '+v.answers+' Antworten · '+v.correct+' gewusst · '+v.errors+' Fehler</p><p class="muted">Der Balken startet täglich neu. Der langfristige Lernstand bleibt erhalten.</p><div class="hbg-daily-badges"><strong>Auszeichnungen</strong><div>'+items.map(x=>'<article class="'+(x[3]?'earned':'locked')+'"><b>'+(x[3]?x[0]:"🔒")+' '+x[1]+'</b><small>'+(x[3]?"Freigeschaltet":x[2])+'</small></article>').join("")+'</div></div></section>';
  }
  function mount(selector){if(!document.getElementById("hbg-daily-style")){const style=document.createElement("style");style.id="hbg-daily-style";style.textContent=".hbg-daily{margin:14px 0;padding:16px;background:#fff;border:1px solid #e4e9f1;border-radius:16px;color:#172235}.hbg-daily h2{margin:0 0 10px}.hbg-daily-track{height:12px;border-radius:8px;overflow:hidden;background:#e5e9ef}.hbg-daily-track span{display:block;height:100%;background:#36a269;transition:width .25s}.hbg-daily p{line-height:1.4}.hbg-daily-badges>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}.hbg-daily-badges article{display:flex;flex-direction:column;gap:4px;padding:10px;border:1px solid #e1e6ee;border-radius:10px}.hbg-daily-badges small{color:#637084;font-size:12px}.hbg-daily-badges .locked{opacity:.55}";document.head.append(style)}let el=typeof selector==="string"?document.querySelector(selector):selector;if(!el){el=document.getElementById("hbg-daily-panel");if(!el){el=document.createElement("div");el.id="hbg-daily-panel";const target=document.getElementById("app")||document.getElementById("A")||document.getElementById("stats")||document.querySelector("main");if(target?.parentNode)target.parentNode.insertBefore(el,target);else document.body.prepend(el)}}if(el){activePanel=el;el.innerHTML=html()}return view()}
  return{record,merge,snapshot,completeRound,view,html,mount};
 }
 global.HBG_DAILY_MOTIVATION=Object.freeze({
  create(appId,profile){const key=keyFor(appId,profile);if(!cache.has(key))cache.set(key,tracker(appId,profile));return cache.get(key)},
  merge(appId,profile,snapshot){return this.create(appId,profile).merge(snapshot)}
 });
})(window);