(()=>{"use strict";
if(window.HBG_FEEDBACK)return;
let current=null, previous=null;
const profile=new URLSearchParams(location.search).get("p");
const cleanText=s=>{let out=s.replace(/([?&]p=)[^&#\s]+/gi,"$1[entfernt]").replace(/#sync=[^&\s]+/gi,"#sync=[entfernt]");if(profile&&/^[a-z0-9][a-z0-9-]{2,63}$/.test(profile))out=out.split(profile).join("[Profil entfernt]");return out;};
function clean(value){if(typeof value==="string")return cleanText(value).slice(0,4000);if(Array.isArray(value))return value.map(clean);if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,clean(v)]));return value;}
window.HBG_FEEDBACK={task(data){previous=current?.assessment!=null?current:previous;current=JSON.parse(JSON.stringify(data));},answer(answer,assessment){if(current)current={...current,answer,assessment,answeredAt:new Date().toISOString()};}};

function mount(){
if(document.getElementById("hbg-feedback-button"))return;
const css=document.createElement("style");css.textContent=`
body{padding-bottom:76px !important}
#hbg-feedback-button{position:fixed;right:16px;bottom:16px;z-index:2147483000;border:0;border-radius:30px;background:#244fba;color:white;padding:12px 17px;font:600 14px system-ui;box-shadow:0 3px 15px #0003;cursor:pointer}
#hbg-feedback-overlay{position:fixed;inset:0;background:#0008;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;overflow:auto}
#hbg-feedback-panel{width:min(100%,440px);max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;box-sizing:border-box;background:white;color:#172235;padding:22px;border-radius:16px;font:16px system-ui;box-shadow:0 8px 40px #0003}
#hbg-feedback-panel textarea{display:block;width:100%;min-height:110px;box-sizing:border-box;padding:12px;font:inherit;border:1px solid #abb7ca;border-radius:9px;margin:12px 0}
#hbg-feedback-panel button{font:inherit;border:1px solid #bbc4d3;border-radius:9px;padding:10px;cursor:pointer;background:white;color:#172235}
#hbg-feedback-panel button.primary{background:#244fba;color:white;border-color:#244fba}
#hbg-feedback-panel .small{font-size:12px;color:#586478}
`;document.head.append(css);
const btn=document.createElement("button");btn.id="hbg-feedback-button";btn.type="button";btn.textContent="🐞 Fehler melden";document.body.append(btn);
btn.onclick=()=>{
 let context=current?JSON.parse(JSON.stringify(current)):null;
 const prior=previous?JSON.parse(JSON.stringify(previous)):null;
 const overlay=document.createElement("div");overlay.id="hbg-feedback-overlay";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");
 overlay.innerHTML='<div id="hbg-feedback-panel"><h2>Fehler melden</h2><p>Was funktioniert nicht? (optional)</p><textarea id="hbg-feedback-text" maxlength="4000" placeholder="Beschreibe kurz, was passiert ist."></textarea><p class="small">Die App-Seite, Version und verfügbare Aufgabendaten werden mitgesendet. Bitte keine Namen oder persönlichen Daten eintragen.</p><button class="primary" id="hbg-feedback-send">Fehler melden</button> <button id="hbg-feedback-close">Abbrechen</button><p class="small" id="hbg-feedback-status">Die Meldung wird direkt übermittelt. Kein Konto erforderlich.</p></div>';
 document.body.append(overlay);
 const panel=overlay.querySelector("#hbg-feedback-panel"),preview=document.createElement("p");preview.className="small";preview.setAttribute("aria-live","polite");const showContext=()=>{preview.textContent=context?"Aufgabe: "+String(context.prompt||context.id||"Aktuelle Aufgabe"):"Allgemeine Meldung ohne Aufgabendaten"};showContext();panel.insertBefore(preview,panel.querySelector("textarea"));
 if(prior){const last=document.createElement("button");last.textContent="Vorherige Aufgabe melden";last.type="button";last.onclick=()=>{context=prior;showContext();last.textContent="Vorherige Aufgabe ausgewählt";};panel.insertBefore(last,preview);}
 if(context){const general=document.createElement("button");general.textContent="Allgemeinen Fehler melden";general.type="button";general.onclick=()=>{context=null;showContext();};panel.insertBefore(general,preview);}
 const area=overlay.querySelector("textarea");area.focus();
 overlay.querySelector("#hbg-feedback-close").onclick=()=>overlay.remove();
 overlay.onclick=e=>{if(e.target===overlay)overlay.remove()};
 overlay.querySelector("#hbg-feedback-send").onclick=async()=>{
  const comment=cleanText(area.value.trim()).slice(0,4000),description=comment.length>=8?comment:((context?"Fehler bei einer Aufgabe":"Allgemeine Fehlermeldung")+(comment?": "+comment:"")),status=overlay.querySelector("#hbg-feedback-status"),send=overlay.querySelector("#hbg-feedback-send");
  const version=document.querySelector('meta[name="app-version"]')?.content||"nicht angegeben";
  send.disabled=true;status.textContent="Meldung wird gesendet …";
  try{
   const response=await fetch("https://velspjtxenbvvwgptahh.supabase.co/rest/v1/hbg_feedback_reports",{
    method:"POST",referrerPolicy:"no-referrer",headers:{"apikey":"sb_publishable_PupDfjNg0FdAGU6yJsxeBg_kGYhgMAS","Content-Type":"application/json","Prefer":"return=minimal"},
    body:JSON.stringify({description,page_path:location.pathname,app_version:version,task_context:context?{...clean(context),reportedAt:new Date().toISOString()}:null})
   });
   if(!response.ok)throw Error("HTTP "+response.status);
   status.textContent="Danke, die Fehlermeldung wurde gespeichert.";
   send.textContent="Gesendet";area.disabled=true;
  }catch(error){status.textContent="Senden fehlgeschlagen. Bitte später erneut versuchen.";send.disabled=false}
 }
};
}
if(document.body)mount();else document.addEventListener("DOMContentLoaded",mount,{once:true});
})();