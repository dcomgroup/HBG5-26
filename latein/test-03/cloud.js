(()=>{"use strict";
const E=window.HBG_LATIN03,transport=window.HBG_CLOUD_TRANSPORT,appId="latein-test-03",sharedId="latein";
const clone=v=>JSON.parse(JSON.stringify(v));
window.HBG_LATIN03_CLOUD=function(profile,key,s,cards,save,onChange){
 const cred=transport.credentials(location.search,location.hash,localStorage);if(!cred||cred.slug!==profile)return null;
 const client=transport.createClient(cred),status=document.getElementById("cloudStatus"),valid=new Set(cards.map(c=>c.key)),shared=new Set(cards.filter(c=>c.dir==="translation").map(c=>c.key));
 let running=null,dirty=false;
 const setStatus=x=>status.textContent=x;
 function enqueue(app,card,data,at=Date.now()){s.outbox||=[];s.outbox.push({id:crypto.randomUUID(),appId:app,cardId:card,data:clone(data),at:new Date(at).toISOString()})}
 function mergeCard(k,v){if(!valid.has(k)||!Number.isFinite(v?.seen))return;const old=s.history[k];if(!old||v.seen>old.seen)s.history[k]=clone(v)}
 function mergeExam(v){if(!v||typeof v.savedAt!=="string")return;const k=key+":exam";let old;try{old=JSON.parse(localStorage.getItem(k)||"null")}catch{}if(!old||v.savedAt>old.savedAt)localStorage.setItem(k,JSON.stringify(v))}
 function meta(m){if(!m)return;s.started=!!(s.started||m.started);s.perfectDays=[...new Set([...s.perfectDays,...(m.perfectDays||[])])].sort();E.mergeDay(s,m.today,E.day(new Date()));if(m.exam)mergeExam(m.exam)}
 function merge(rows){for(const r of rows){const d=r.event_data||{};mergeCard(r.card_id,d.state);meta(d.meta)}}
 function snapshot(){return {started:s.started,perfectDays:s.perfectDays,today:s.today}}
 function migrate(){
  if(s.cloudPrepared)return;
  const raw=localStorage.getItem(key);if(raw&&!localStorage.getItem(key+":pre-cloud-v1"))localStorage.setItem(key+":pre-cloud-v1",raw);
  for(const [k,v] of Object.entries(s.history))if(valid.has(k)&&Number.isFinite(v?.seen)){enqueue(appId,k,{state:v},v.seen);if(shared.has(k))enqueue(sharedId,k,{state:v},v.seen)}
  if(s.today||s.started||s.perfectDays.length)enqueue(appId,"meta",{meta:snapshot()});
  try{const x=JSON.parse(localStorage.getItem(key+":exam")||"null");if(x)enqueue(appId,"exam",{meta:{exam:x}})}catch{}
  s.cloudPrepared=true;save();
 }
 function record(c,correct){const t=s.today;t.attempts||={};const id=crypto.randomUUID();t.attempts[id]=!!correct;
  const state=s.history[c.key],m={started:s.started,perfectDays:s.perfectDays,today:{policy:E.POLICY,date:t.date,credits:{},creditCaps:{},words:{},directions:{translation:{},reverse:{}},attempts:{[id]:!!correct}}};
  if(t.credits[c.key]){m.today.credits[c.key]=t.credits[c.key];m.today.creditCaps[c.key]=t.creditCaps[c.key];m.today.words[c.id]=true;if(m.today.directions[c.dir])m.today.directions[c.dir][c.id]=true}
  enqueue(appId,c.key,{state,meta:m},state.seen);if(shared.has(c.key))enqueue(sharedId,c.key,{state},state.seen);save();void sync();
 }
 function exam(v){enqueue(appId,"exam",{meta:{exam:v}});save();void sync()}
 async function sync(){dirty=true;if(running)return running;
  running=(async()=>{try{do{dirty=false;setStatus("Cloud wird synchronisiert …");migrate();
   const a=await client.readAll(appId),b=await client.readAll(sharedId);
   merge(a);for(const r of b)if(shared.has(r.card_id))mergeCard(r.card_id,r.event_data?.state);
   while(s.outbox?.length){const ev=s.outbox[0];await client.append(ev);s.outbox=s.outbox.filter(x=>x.id!==ev.id);save()}
   save();onChange();setStatus("Cloud synchronisiert");
  }while(dirty)}catch{save();setStatus("Cloud offline · Lernstand lokal gespeichert; erneuter Versuch bei Verbindung.")}finally{running=null}})();return running}
 window.addEventListener("online",()=>void sync());return {sync,record,exam};
};
})();
