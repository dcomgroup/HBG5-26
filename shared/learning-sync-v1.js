/* V1 durable per-profile outbox for the two newly approved trainers.
 * Uses the existing URL-only RPCs; no new database tables or credentials.
 * The app-specific reducer, not this transport, owns the learning mechanics.
 */
(function(global){
"use strict";
const clone=x=>JSON.parse(JSON.stringify(x));
const byTime=(a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id);
function union(a,b){
 const map=new Map(a.map(e=>[e.id,e]));
 for(const e of b)if(!map.has(e.id)||!e.pending)map.set(e.id,e);
 return [...map.values()].sort(byTime);
}
function create({appId,key,initial,baseline,rebuild,onState,onStatus,storage=global.localStorage,client:injected}){
 const credential=global.HBG_CLOUD_TRANSPORT?.credentials(global.location.search);
 if(!credential&&!injected)return null;
 const journalKey=key+":cloud-v1",backupKey=key+":pre-cloud-v1";
 let journal=[],running=null,enabled=true,dirty=false;
 const status=t=>onStatus?.(t);
 const client=injected||global.HBG_CLOUD_TRANSPORT.createClient(credential);
 const load=()=>{const raw=storage.getItem(journalKey);if(raw===null)return null;const value=JSON.parse(raw);if(value.version!==1||!Array.isArray(value.events))throw Error("Invalid journal");return value.events};
 function persist(events){storage.setItem(journalKey,JSON.stringify({version:1,events}));journal=events}
 const make=(cardId,data,at=new Date().toISOString())=>({id:global.crypto.randomUUID(),appId,cardId:String(cardId),data:clone(data),at,pending:true});
 function local(){return union(journal,load()||[])}
 function publish(){onState(rebuild(clone(journal)))}
 try{
  const existing=load();
  if(existing===null){
   // Persist original local state before creating any cloud events.
   if(storage.getItem(backupKey)===null)storage.setItem(backupKey,JSON.stringify(initial));
   const original=JSON.parse(storage.getItem(backupKey));
   persist(baseline(original).map(e=>make(e.cardId,e.data,e.at)));
  }else journal=existing;
  publish();
 }catch{enabled=false;status("Cloud nicht aktiv: Lokaler Lernstand konnte nicht sicher übernommen werden.");return null}
 async function cycle(){
   try{
    status("Cloud wird synchronisiert …");
    let rows=await (client.readAll?client.readAll(appId):client.read(appId));
    if(!enabled)return false;
    if(!Array.isArray(rows)||rows.length>=10000)throw Error("Incomplete cloud history");
    const remote=rows.map(r=>({id:r.event_id,appId,cardId:r.card_id,data:r.event_data,at:r.occurred_at,pending:false})).map(e=>({...e,at:new Date(e.at).toISOString()}));
    let events=union(local(),remote);
    persist(events);publish();
    for(const e of events.filter(e=>e.pending)){
     if(await client.append(e)!==true)throw Error("Append not confirmed");
     if(!enabled)return false;
     persist(union(local(),[{...e,pending:false}]));
    }
    rows=await (client.readAll?client.readAll(appId):client.read(appId));
    if(!enabled)return false;
    if(!Array.isArray(rows)||rows.length>=10000)throw Error("Incomplete cloud history");
    events=union(local(),rows.map(r=>({id:r.event_id,appId,cardId:r.card_id,data:r.event_data,at:new Date(r.occurred_at).toISOString(),pending:false})));
    persist(events);publish();
    status(events.some(e=>e.pending)?"Lokal gesichert · Synchronisierung ausstehend":"Cloud synchronisiert");
    return true;
   }catch{status("Lokal gesichert · Cloud derzeit nicht erreichbar, erneuter Versuch bei Verbindung");return false}
 }
 function sync(){
  if(!enabled)return Promise.resolve(false);
  if(running){dirty=true;return running}
  running=(async()=>{
   let ok;
   do{dirty=false;ok=await cycle()}while(dirty&&enabled);
   return ok;
  })().finally(()=>{running=null});
  return running;
 }
 function record(cardId,data,at){
  if(!enabled)return false;
  try{persist(union(local(),[make(cardId,data,at)]));status("Lokal gesichert · Synchronisierung ausstehend");void sync();return true}
  catch{enabled=false;status("Cloud gestoppt: Zwischenspeicherung nicht möglich. Lokalen Lernstand sichern.");return false}
 }
 function start(){
  global.addEventListener("online",()=>void sync());
  global.addEventListener("focus",()=>void sync());
  global.addEventListener("storage",e=>{if(e.key===journalKey){try{journal=local();publish()}catch{}}});
  global.setInterval(()=>{if(!global.document.hidden)void sync()},30000);
  void sync();
 }
 return Object.freeze({record,sync,start});
}
global.HBG_LEARNING_SYNC_V1=Object.freeze({create,union});
})(window);
