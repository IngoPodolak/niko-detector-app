/* ============ Niko Detector+ · native App-UI ============ */
const IC = {
  det:'<svg viewBox="0 0 30 30"><path d="M3 20h24M6 20a9 9 0 0 1 18 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="15" cy="20" r="3.3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  remote:'<svg viewBox="0 0 30 30"><rect x="9" y="4" width="12" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M15 22v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="15" cy="9" r="2" fill="currentColor"/></svg>',
  flask:'<svg viewBox="0 0 30 30"><path d="M12 4v8l-5 10a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-5-10V4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 4h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  dl:'<svg viewBox="0 0 30 30"><path d="M15 5v12M11 13l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 20v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  bulb:'<svg viewBox="0 0 30 30"><path d="M15 5a7 7 0 0 1 4 12c-1 1-1 2-1 3h-6c0-1 0-2-1-3a7 7 0 0 1 4-12z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 24h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  moon:'<svg viewBox="0 0 30 30"><path d="M20 16a7 7 0 1 1-6-9 5.5 5.5 0 0 0 6 9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  auto:'<svg viewBox="0 0 30 30"><path d="M8 20a9 9 0 1 1 14 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 15l5-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  test:'<svg viewBox="0 0 30 30"><rect x="7" y="4" width="16" height="22" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M11 10h8M11 15h8M11 20h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  gear:'<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M15 4v3M15 23v3M4 15h3M23 15h3M7 7l2 2M21 21l2 2M23 7l-2 2M9 21l-2 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  gauge:'<svg viewBox="0 0 30 30"><path d="M6 20a9 9 0 1 1 18 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 20l5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  wrench:'<svg viewBox="0 0 30 30"><path d="M21 6a5 5 0 0 1-6 6l-6 6 3 3 6-6a5 5 0 0 0 6-6l-3 3-3-1-1-3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  bell:'<svg viewBox="0 0 30 30"><path d="M15 5a6 6 0 0 1 6 6c0 5 2 7 2 7H7s2-2 2-7a6 6 0 0 1 6-6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 23a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  book:'<svg viewBox="0 0 30 30"><path d="M6 6h7a2 2 0 0 1 2 2 2 2 0 0 1 2-2h7v16h-7a2 2 0 0 0-2 2 2 2 0 0 0-2-2H6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  star:'<svg viewBox="0 0 30 30"><path d="M15 5l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  reset:'<svg viewBox="0 0 30 30"><path d="M8 15a7 7 0 1 1 2 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M10 14l-2 6-6-2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const $ = s => document.querySelector(s);
const el = (t,c,h) => { const e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e; };
const NIKO_OUI = '10:b9:f7';

const state = { mode:null, dev:null, scan:{}, demo:null, tab:0 };

function toast(m){ const t=$('#toast'); t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2400); }
function nav(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on')); $('#'+id).classList.add('on'); window.scrollTo(0,0); }
function confirmOverlay(msg,onYes,danger){
  const ov=el('div'); ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.42);z-index:120;display:flex;align-items:center;justify-content:center;padding:26px';
  const c=el('div'); c.style.cssText='background:#fff;border-radius:16px;padding:20px;max-width:300px;width:100%;box-shadow:0 12px 34px rgba(0,0,0,.3)';
  c.innerHTML='<div style="font-size:15px;font-weight:600;color:#1b1b1b;line-height:1.4;margin-bottom:16px">'+msg+'</div>';
  const bar=el('div'); bar.style.cssText='display:flex;gap:10px';
  const no=el('button','btnline','Abbrechen'); no.style.flex='1'; no.onclick=()=>ov.remove();
  const yes=el('button','btnline','Bestätigen'); yes.style.flex='1';
  if(danger){ yes.style.borderColor='#d9534f'; yes.style.color='#d9534f'; }
  yes.onclick=()=>{ ov.remove(); onYes(); };
  bar.appendChild(no); bar.appendChild(yes); c.appendChild(bar); ov.appendChild(c);
  document.body.appendChild(ov);
}

function topBar(title,{x,sub,tabs,activeTab,onTab}={}){
  const w=el('div','top'); const tb=el('div','topbar');
  if(x){ const b=el('button','x','✕'); b.onclick=x; tb.appendChild(b); const h=el('div','h1',title); h.style.margin='0'; tb.appendChild(h); }
  else { const bg=el('div','burger','<i></i><i></i><i></i>'); bg.onclick=()=>{nav('s-start');}; tb.appendChild(bg); }
  w.appendChild(tb);
  if(!x) w.appendChild(el('div','h1',title));
  if(tabs){ const tr=el('div','tabs'); tabs.forEach((t,i)=>{ const b=el('button','tab'+(i===activeTab?' on':''),t); b.onclick=()=>onTab(i); tr.appendChild(b); }); w.appendChild(tr); }
  if(sub) w.appendChild(el('div','sub',sub));
  return w;
}
function row(icon,name,meta,right,onclick,sel){
  const c=el('div','card'+(sel?' sel':'')+(onclick?'':' flat'));
  c.innerHTML=`<div class="ico">${icon}</div><div class="gr"><div class="nm">${name}</div>${meta?`<div class="meta">${meta}</div>`:''}</div>`;
  if(right) c.appendChild(typeof right==='string'?el('div','chev',right):right);
  if(onclick) c.onclick=onclick;
  return c;
}

/* =================== Konto (Cloud) =================== */
function loadAccount(){ try{return JSON.parse(localStorage.getItem('niko_account')||'null');}catch(e){return null;} }
function saveAccount(a){ try{localStorage.setItem('niko_account',JSON.stringify(a));}catch(e){} state.account=a; }
function loggedIn(){ return state.account && state.account.mode==='account'; }

/* Einfaches In-App-Modal (Abbrechen/Bestätigen) – kein Browser-Dialog */
function modal(title,msg,okLabel,onOk,cancelLabel){
  const ov=el('div','modalov'); const bx=el('div','modalbx');
  bx.innerHTML=`<div class="mt">${title}</div><div class="mm">${msg}</div>`;
  const row=el('div','mrow');
  const cc=el('button','mbtn', cancelLabel||'Abbrechen'); cc.onclick=()=>ov.remove();
  const ok=el('button','mbtn ok', okLabel||'Fortfahren'); ok.onclick=()=>{ ov.remove(); onOk&&onOk(); };
  row.appendChild(cc); row.appendChild(ok); bx.appendChild(row); ov.appendChild(bx);
  document.body.appendChild(ov);
}
/* Eingabe-Dialog (Textfeld) im Modal-Stil */
function modalPrompt(title,placeholder,defVal,okLabel,onOk){
  const ov=el('div','modalov'); const bx=el('div','modalbx');
  bx.innerHTML=`<div class="mt">${title}</div>`;
  const inp=document.createElement('input'); inp.type='text'; inp.placeholder=placeholder||''; inp.value=defVal||'';
  inp.style.cssText='border:1.5px solid #e3e3e3;border-radius:10px;padding:11px;font-size:14px;width:100%;margin:12px 0 4px';
  bx.appendChild(inp);
  const row=el('div','mrow');
  const cc=el('button','mbtn','Abbrechen'); cc.onclick=()=>ov.remove();
  const ok=el('button','mbtn ok',okLabel||'Speichern'); ok.onclick=()=>{ const v=inp.value.trim(); if(!v){inp.style.borderColor='#e8503a';return;} ov.remove(); onOk&&onOk(v); };
  row.appendChild(cc); row.appendChild(ok); bx.appendChild(row); ov.appendChild(bx);
  document.body.appendChild(ov); setTimeout(()=>{inp.focus();},50);
}
/* Reiner Info-Dialog (nur OK) */
function modalInfo(title,html,okLabel){
  const ov=el('div','modalov'); const bx=el('div','modalbx');
  bx.innerHTML=`<div class="mt">${title}</div><div class="mm">${html}</div>`;
  const row=el('div','mrow');
  const ok=el('button','mbtn ok',okLabel||'OK'); ok.onclick=()=>ov.remove();
  row.appendChild(ok); bx.appendChild(row); ov.appendChild(bx);
  document.body.appendChild(ov);
}
/* Fehler-/Statusmeldungen vom Melder lesen und direkt anzeigen */
function showErrorState(d){
  const show=e=>{ const ok=(!e||e==='Kein Fehler'); modalInfo('Fehler-/Statusmeldungen',
    '<div style="font-size:15px;font-weight:600;color:'+(ok?'#2fb457':'#e8503a')+'">'+(ok?'✓ Kein Fehler':('⚠︎ '+e))+'</div>'+
    (ok?'<div style="font-size:12.5px;color:#8c8c8c;margin-top:6px">Der Melder meldet keine aktiven Fehler.</div>':'<div style="font-size:12.5px;color:#8c8c8c;margin-top:6px">Rohwert des Melders. Details kläre ich bei Bedarf.</div>')); };
  if(d.demo){ show(d.live&&d.live.error); return; }
  toast('Status wird gelesen …');
  d.request(TG.GetSensorErrorState,[],TG.GetSensorErrorStateReply,2500).then(r=>{
    if(!r){ modalInfo('Fehler-/Statusmeldungen','<div style="font-size:15px;font-weight:600;color:#e8503a">Keine Antwort vom Melder</div>'); return; }
    const e=(r.payload&&r.payload.every(x=>x===0))?'Kein Fehler':(r.payload?hex(r.payload):'Kein Fehler');
    show(e);
  });
}
/* Aktuelle Vorlage benennen und lokal speichern */
function saveTemplatePrompt(d){
  const short=manualShort(manualArt(d))||d.pn||'Melder';
  const def=short+' '+new Date().toLocaleDateString('de-DE');
  modalPrompt('Als Vorlage speichern','Name der Vorlage',def,'Speichern',name=>{
    const tpl={ name:name, pn:d.pn||null, short:short, cfg:(d.userCfg?hex(d.userCfg):null), ts:Date.now() };
    try{ const arr=JSON.parse(localStorage.getItem('niko_templates')||'[]'); arr.unshift(tpl); localStorage.setItem('niko_templates',JSON.stringify(arr.slice(0,100))); }catch(_){}
    toast('Vorlage „'+name+'" gespeichert');
  });
}

/* =================== Login (wie Original) =================== */
function screenLogin(){
  const s=$('#s-login'); s.innerHTML='';
  const b=el('div','body login');
  b.appendChild(el('div','brand','<span class="nk">niko</span><span class="bar"></span><span class="prod">Niko Detector Tool</span>'));
  b.appendChild(el('div','logintxt','Bitte melden Sie sich mit Ihrem Konto an.'));
  const mkField=(lab,type,ph)=>{ const w=el('div','field'); w.innerHTML=`<label>${lab}</label>`;
    const i=document.createElement('input'); i.type=type; i.placeholder=ph; i.autocapitalize='none'; i.autocomplete='off'; w.appendChild(i); return {w,i}; };
  const u=mkField('Benutzername','text','Name@e-mail.com');
  const p=mkField('Passwort','password','••••••');
  b.appendChild(u.w); b.appendChild(p.w);
  const fp=el('div','linklt','Passwort vergessen?'); fp.onclick=()=>toast('Passwort-Reset läuft über detectortoolportal.niko.eu'); b.appendChild(fp);
  const go=el('button','done','Anmelden'); go.onclick=()=>doLogin(u.i.value.trim(),p.i.value);
  b.appendChild(go);
  b.appendChild(el('div','reglt','Noch kein Konto? Registrieren Sie sich auf der <b>detectortoolportal.niko.eu</b> Website.'));
  const wo=el('div','linkc','Weiter ohne Anmeldung'); wo.onclick=()=>{
    modal('Weiter ohne Anmeldung','Wenn Sie fortfahren, ohne sich anzumelden, können Sie keine Meldervorlagen erstellen und diese wiederverwenden.','Fortfahren',()=>{ saveAccount({mode:'none'}); screenStart(); nav('s-start'); });
  };
  b.appendChild(wo);
  s.appendChild(b);
}
function doLogin(user,pass){
  if(!user||!pass){ toast('Bitte Benutzername und Passwort eingeben'); return; }
  if(window.NikoCloud && NikoCloud.isConfigured && NikoCloud.isConfigured()){ toast('Anmelden …'); NikoCloud.login(user,pass); return; }
  // Cloud-Client vorhanden, aber Endpunkte noch nicht aus dem Mitschnitt eingetragen
  modal('Cloud-Anmeldung','Die Konto-Anmeldung an das Niko-Portal ist noch nicht angebunden (API-Zugang nötig). Du kannst vorerst ohne Anmeldung fortfahren – alle Melder-Funktionen über Bluetooth stehen zur Verfügung.','Ohne Anmeldung fortfahren',()=>{ saveAccount({mode:'none'}); screenStart(); nav('s-start'); }, 'Zurück');
}
// Rückmeldung vom nativen Cloud-Client (später)
on('cloudLogin',o=>{ if(o.ok){ saveAccount({mode:'account',user:o.user||''}); toast('Angemeldet'); screenStart(); nav('s-start'); } else { toast('Anmeldung fehlgeschlagen: '+(o.error||'')); } });

/* =================== Start =================== */
function screenStart(){
  const s=$('#s-start'); s.innerHTML='';
  s.appendChild(topBar('Niko Detector+',{sub: loggedIn()?('Angemeldet · '+(state.account.user||'Konto')):'Ohne Anmeldung · nur Bluetooth-Funktionen'}));
  const b=el('div','body');
  b.appendChild(row(IC.det,'Bluetooth®-Melder','P40 · M40 · P4x · koppeln &amp; konfigurieren','›',()=>startScan('det')));
  b.appendChild(row(IC.remote,'Universal RC Sender','SG360 über IR-Dongle','›',()=>startScan('urc')));
  b.appendChild(row(IC.flask,'Demo-Modus','Ohne Gerät ausprobieren','›',()=>{screenDemoPick();nav('s-demopick');}));
  b.appendChild(row(IC.gear,'Einstellungen &amp; Update','Version, App aktualisieren','›',()=>{screenUpdate();nav('s-update');}));
  if(!loggedIn()) b.appendChild(row(IC.bulb,'Anmelden','Firmware-Download, Templates &amp; PIN-Cloud (Konto nötig)','›',()=>{screenLogin();nav('s-login');}));
  else {
    b.appendChild(row(IC.dl,'Niko Cloud','Projekte, Templates &amp; Firmware-Download','›',()=>{screenCloud();nav('s-cloud');}));
    b.appendChild(row(IC.bulb,'Abmelden',state.account.user||'Konto','›',()=>{ modal('Abmelden','Vom Niko-Konto abmelden?','Abmelden',()=>{ if(window.NikoCloud&&NikoCloud.logout)NikoCloud.logout(); saveAccount({mode:'none'}); screenStart(); }); }));
  }
  if(!NATIVE){ const w=el('div','banner r'); w.style.marginTop='8px'; w.innerHTML='⚠︎ Native Bluetooth-Bridge nicht verfügbar (läuft diese Seite außerhalb der App?). Demo funktioniert trotzdem.'; b.appendChild(w); }
  s.appendChild(b);
}

/* =================== Scan =================== */
function startScan(mode){
  // evtl. noch verbundene Geräte freigeben, sonst advertisen sie nicht mehr → Suche findet nichts
  try{ if(state.urc){state.urc.disconnect();state.urc=null;} }catch(e){}
  try{ if(state.dev){state.dev.disconnect();state.dev=null;} }catch(e){}
  try{ if(state.pending){state.pending.disconnect();state.pending=null;} }catch(e){}
  state.selAddr=null; state.selState=null;
  state.mode=mode; state.scan={};
  const s=$('#s-scan'); s.innerHTML='';
  s.appendChild(topBar(mode==='urc'?'Sender suchen':'Melder suchen',{x:()=>{stopScan();nav('s-start');},sub:'Suche läuft … Gerät in der Nähe einschalten'}));
  const b=el('div','body'); b.id='scanbody'; s.appendChild(b);
  nav('s-scan');
  renderScan();
  if(NATIVE){ try{NikoNative.startScan();}catch(e){toast('Scan-Fehler: '+e);} }
  else { // Demo-Fallback: Fake-Geräte
    setTimeout(()=>{ nikoEvent({type:'scan',address:'10:B9:F7:11:C8:CE',name:'',rssi:-62,uuids:[]}); nikoEvent({type:'scan',address:'10:B9:F7:0F:57:3E',name:'',rssi:-74,uuids:[]}); },600);
  }
}
function stopScan(){ if(NATIVE){ try{NikoNative.stopScan();}catch(e){} } }
function typeInfo(pn){ const e=(typeof DETECTORS!=='undefined')?DETECTORS.find(x=>x.name===pn):null;
  if(!e)return null; const typ=(e.short||'')+(e.out&&e.out!=='oneChannel'?' · '+(e.out==='twoChannel'?'2-Kanal':e.out):''); return typ||e.short; }
/* Produktnummer je MAC merken: nach dem ersten Verbinden sendet der Melder das
   Hersteller-Werbepaket nicht mehr mit (bis stromlos) → sonst nur „Niko-Melder“. */
let PNC={}; try{PNC=JSON.parse(localStorage.getItem('niko_pncache')||'{}');}catch(e){}
function pnRemember(addr,pn,locked){ if(!addr||!pn)return; PNC[addr.toUpperCase()]={pn,locked:!!locked}; try{localStorage.setItem('niko_pncache',JSON.stringify(PNC));}catch(e){} }
function pnLookup(addr){ return addr?PNC[addr.toUpperCase()]:null; }
on('scan',o=>{
  if(!$('#s-scan').classList.contains('on'))return;
  if(state.mode==='urc'){
    const isUrc=(o.uuids||[]).includes(PROTO.urcSvc) || /rc|urc|universal/i.test(o.name||'');
    if(!isUrc)return;
    state.scan[o.address]={address:o.address,name:o.name||'Universal RC',rssi:o.rssi};
  } else {
    const adv=parseAdv(o.raw);
    const niko = (adv&&adv.productNumber) || (o.address||'').toLowerCase().startsWith(NIKO_OUI) || (o.uuids||[]).includes(PROTO.svc);
    if(!niko)return; // nur Niko-Melder anzeigen
    if(adv&&adv.productNumber) pnRemember(o.address, adv.productNumber, adv.locked);
    const cached = pnLookup(o.address);
    const pn = (adv&&adv.productNumber) || (cached&&cached.pn) || null;
    const locked = (adv&&adv.productNumber)?!!adv.locked : (cached?cached.locked:false);
    const label = pn?typeInfo(pn):null;
    state.scan[o.address]={address:o.address, rssi:o.rssi, pn:pn, locked:locked,
      type: label||'Niko-Melder', name: label||pn||'Niko-Melder'};
  }
  renderScan();
});
function renderScan(){
  const b=$('#scanbody'); if(!b)return; b.innerHTML='';
  const list=Object.values(state.scan).sort((a,c)=>c.rssi-a.rssi); // nächster (stärkstes Signal) oben
  if(!list.length){ b.appendChild(el('div','center','<div class="spin"></div>')); b.appendChild(el('div','hint','Noch nichts gefunden – Melder kurz stromlos/wieder an schalten.')); return; }
  list.forEach(d=>{
    const selected = state.selAddr===d.address;
    if(selected && state.mode!=='urc'){
      const lit = state.selState==='lit';
      const c=el('div','card sel');
      c.innerHTML=`<div class="ico${lit?' lit':''}">${IC.det}</div>`+
        `<div class="gr"><div class="nm">${d.name}</div>`+
        `<div class="meta">${d.address}${d.locked?' · 🔒':''}<br>`+
        `${lit?'<span class="litlbl">Melder leuchtet grün</span>':'verbindet …'}</div></div>`;
      if(lit){ const btn=el('button','pilly wht','Verbinden'); btn.onclick=e=>{e.stopPropagation();confirmConnect();}; c.appendChild(btn); }
      else { c.appendChild(el('div','spin sm')); }
      b.appendChild(c);
    } else {
      const meta = state.mode==='urc' ? d.address
        : `${d.address}${d.locked?' · 🔒':''}`;
      const rr=row(IC.det, d.name, meta, '›', ()=>selectDevice(d));
      // Direkt-Jump: als ALLERERSTE Verbindung nach dem Einschalten (Status 0x01 nötig)
      if(state.mode!=='urc' && window.NikoCyDfu && NikoCyDfu.jumpToBoot){
        const jb=el('button','pilly'); jb.textContent='⚡Boot'; jb.title='Direkt in Bootloader (frisch eingeschaltet)';
        jb.style.cssText='margin-left:8px;flex:0 0 auto';
        jb.onclick=e=>{ e.stopPropagation(); try{stopScan();}catch(_){}; state.cyjump={state:'connecting',fromScan:true,d:{address:d.address},key:fwKey(FW_DEFAULT_VER)}; toast('JumpToBoot (frisch) …'); NikoCyDfu.jumpToBoot(d.address); };
        rr.appendChild(jb);
      }
      b.appendChild(rr);
    }
  });
}

/* =================== Antippen → grün leuchten (inline) → Verbinden =================== */
async function selectDevice(d){
  if(state.mode==='urc'){
    stopScan();
    nav('s-connecting'); $('#s-connecting .nm').textContent=d.name;
    try{ const u=new NativeUrc(d.address,d.name); await u.connect(); state.urc=u; screenUrcPick(); nav('s-urcpick'); }
    catch(e){ toast('Fehlgeschlagen: '+(e.message||e)); backToScan(); }
    return;
  }
  // bereits ausgewählten Melder trennen
  if(state.pending && state.pending.address!==d.address){ try{state.pending.disconnect();}catch(e){} state.pending=null; }
  stopScan();
  state.selAddr=d.address; state.selState='connecting'; renderScan();
  const dev=new NativeDevice(d.address, d.type||('Melder '+d.address.slice(-5)));
  dev.pn=d.pn; dev.channels = (d.pn && is2ch(d.pn))?2:1;
  const ent=(d.pn && typeof DETECTORS!=='undefined')?DETECTORS.find(x=>x.name===d.pn):null;
  dev.fam = ent?ent.fam:null; dev.isDali = !!(dev.fam && /dali/i.test(dev.fam));
  try{
    await dev.connect();            // verbindet + Linse grün (LEDCommand) über die Queue
    state.pending=dev; state.selState='lit'; renderScan();
  }catch(e){
    toast('Verbindung fehlgeschlagen: '+(e.message||e));
    state.selAddr=null; state.selState=null; state.pending=null;
    nav('s-scan'); renderScan(); if(NATIVE){try{NikoNative.startScan();}catch(_){}}
  }
}
function is2ch(pn){ const e=(typeof DETECTORS!=='undefined')?DETECTORS.find(x=>x.name===pn):null; return e&&(e.out==='twoChannel'||e.out==='2'); }

function confirmConnect(){
  const dev=state.pending; if(!dev)return;
  state.dev=dev; state.tab=0; state.chan=null;
  dev.cfg.lux=dev.cfg.lux??7; dev.cfg.time=dev.cfg.time??5; dev.cfg.sens=dev.cfg.sens??3;
  nav('s-connecting'); $('#s-connecting .nm').textContent='Mit dem Melder verbinden …';
  screenDetector(); nav('s-detector');
  // Melderdaten nacheinander auslesen (einzeln, mit Warten auf Antwort)
  dev.readAll().then(()=>{ if(state.dev===dev && $('#s-detector').classList.contains('on')) screenDetector(); });
}
function backToScan(){ if(state.demoMode){ state.demoMode=false; state.dev=null; state.chan=null; nav('s-demopick'); screenDemoPick(); return; }
  state.selAddr=null; state.selState=null; state.pending=null; state.dev=null; state.chan=null;
  state.scan={}; nav('s-scan'); renderScan(); if(NATIVE){ try{NikoNative.startScan();}catch(e){} } }

/* Notify/Bond/Disconnect global */
on('notify',o=>{ const d=state.dev; if(!d||o.address!==d.address)return;
  const bytes=unhex(o.hex); d.frames.unshift(o.hex); if(d.frames.length>30)d.frames.pop();
  const p=parseTelegram(bytes);
  if(p){
    if(p.type===298){ d.sw=String.fromCharCode(...p.payload.filter(x=>x)).trim()||hex(p.payload); }
    else if(p.type===316){ d.live.error = p.payload.every(x=>x===0)?'Kein Fehler':hex(p.payload); }
    else if(p.type===268){ d.userCfg=p.payload.slice(); }   // UserConfig (Rohdaten)
    else if(p.type===266){ d.profile=p.payload.slice(); }   // SensorProfile (Rohdaten)
    else if(p.type===329){ d.lux=(p.payload[1]|(p.payload[2]<<8))>>>0; } // gemessene Helligkeit
    else if(p.type===1089){ d.daliZones=p.payload.slice(1,6); }         // Zonen-Belegung: Byte0=Kopf, Zone1..5 = payload[1..5]
    else if(p.type===1057){ d.daliStatus=p.payload[0]; }                // DaliStatusResult
    else if(p.type===539){ d.hw=hex(p.payload); }           // HW-Revision
  }
  if($('#s-detector').classList.contains('on')) screenDetector();
});
on('bond',o=>{ const d=state.dev; if(d&&o.address===d.address){ d.bond=o.state; if($('#s-detector').classList.contains('on'))screenDetector(); } });
on('disconnected',o=>{
  // Abbruch während der Auswahl (vor „Verbinden“) → Zeile zurücksetzen
  if(state.pending && o.address===state.pending.address && state.dev!==state.pending){
    state.pending=null; state.selAddr=null; state.selState=null;
    if($('#s-scan').classList.contains('on')){ toast('Verbindung verloren'); renderScan(); if(NATIVE){try{NikoNative.startScan();}catch(e){}} }
    return;
  }
  const d=state.dev;
  if(d&&o.address===d.address){ d.connected=false; if($('#s-detector').classList.contains('on'))screenDetector(); }
});

/* =================== Melder (Kanäle | Taster | Feinabstimmung | Info) =================== */
function screenDetector(){
  const d=state.dev; const s=$('#s-detector'); s.innerHTML='';
  const tabs = d.isDali ? ['Zonen','Taster','DALI','Info'] : ['Kanäle','Taster','Feinabstimmung','Info'];
  const unit = d.isDali ? 'Zone' : 'Kanal';
  s.appendChild(topBar(d.name,{x:()=>{d.disconnect();backToScan();},tabs,activeTab:state.tab,
    onTab:i=>{state.tab=i; state.chan=null; screenDetector();}}));
  const b=el('div','body');
  if(state.demoMode) b.appendChild(el('div','banner','🧪 Demo · simulierte Werte, Senden ohne Wirkung'));
  else if(!d.connected) b.appendChild(el('div','banner r','Verbindung getrennt – zurück zur Übersicht'));

  if(state.tab===0){            // Kanäle
    if(state.chan==null){
      b.appendChild(el('div','sub2','Wählen Sie eine '+unit+' aus, um die Einstellungen zu ändern'));
      const n=d.isDali?(d.wz&&d.wz.zoneCount?d.wz.zoneCount:(d.channels||5)):(d.channels||1);
      for(let i=1;i<=n;i++){
        const zb=zbase(i); const have=!!d.userCfg;
        const luxTxt=have?u16r(d.userCfg,zb+ZC.setpoint)+' lx':'…';
        const timeTxt=have?durLabel(u16r(d.userCfg,zb+ZC.offpir)):'…';
        const c=el('div','card');
        c.innerHTML=`<div class="gr"><div class="nm">${unit} ${i}</div>`+
          `<div class="meta">Luxwert : ${luxTxt}<br>Timer : ${timeTxt}<br>`+
          `Melder wird verwendet für : Wenn Bewegung erkannt wird</div></div>`;
        c.appendChild(el('div','chev','›'));
        c.onclick=(j=>()=>{state.chan=j;screenDetector();})(i);
        b.appendChild(c);
      }
    } else {
      const bk=el('button','btnline','‹ Zurück zu den '+(d.isDali?'Zonen':'Kanälen')); bk.onclick=()=>{state.chan=null;screenDetector();};
      b.appendChild(bk);
      b.appendChild(el('div','grp',unit+' '+state.chan));
      buildFine(b,d,state.chan);
    }
  } else if(state.tab===1){     // Taster (Kategorien wie Original, Screen 8)
    b.appendChild(el('div','sub2','Einstellungen für die Taster festlegen'));
    // DaliComfortDali2PushButtonFunctionEnum (aus DLL)
    const PBF=['Ein/Aus & Dimmen','Ein & Dimmen','Wärmer dimmen','Kühler dimmen','Tunable-White-Preset','Lichtszene','Tageslichtregelung','Fester Lichtpegel'];
    // Liste in 4×4 Taster (je 6 Byte, Gruppen durch 0xff getrennt) zerlegen
    const parseList=p=>{ if(!p||!p.length)return null; const out=[]; let idx=1,n=0;
      if((p.length-1)%25!==0) return {raw:p, slots:null};
      const ng=(p.length-1)/25;
      for(let g=0;g<ng;g++){ for(let e=0;e<4;e++){ const ent=p.slice(idx,idx+6); idx+=6;
        const empty=ent.slice(0,5).every(x=>x===0); out.push({n:++n,empty,raw:ent}); } idx+=1; }
      return {raw:p, slots:out}; };
    const cat=(key,icon,name,readFn,hint)=>{
      const box=el('div'); const render=()=>{ box.innerHTML='';
        const data=d.btn&&d.btn[key];
        let meta=data?((data.slots?data.slots.filter(s=>!s.empty).length:0)+' belegt / '+(data.slots?data.slots.length:'?')+' Slots'):'noch nicht gelesen';
        box.appendChild(row(icon,name,meta,'↻',()=>{ toast('Lese …'); readFn().then(r=>{ if(r){ if(!d.btn)d.btn={}; d.btn[key]=parseList(r.payload); } render(); if(!r)toast('keine Antwort'); }); }));
        if(data&&data.slots){ data.slots.forEach(s=>{ if(s.empty)return;
          const fn=PBF[s.raw[0]]||('Fn '+s.raw[0]);
          box.appendChild(row(IC.remote,'Taster '+s.n,'Funktion: '+fn+' · '+hex(s.raw),'',null,false)); });
          if(!data.slots.some(s=>!s.empty)) box.appendChild(el('div','hint','Alle Slots leer – kein Taster angelernt.'));
          box.appendChild(el('div','log',hex(data.raw))); }
      }; render(); return box; };
    b.appendChild(cat('wired',IC.gear,'230-V-Eingänge (T1–T4)',()=>d.readWired(),''));
    b.appendChild(cat('ble',IC.remote,'Bluetooth®-Eingänge',()=>d.readBleBtn(),''));
    b.appendChild(cat('dali',IC.remote,'DALI-2-Taster',()=>d.readDaliBtn(),''));
    b.appendChild(el('div','hint','Funktion wird aus Byte 0 abgeleitet (Enum aus der Original-DLL). Zum editierbaren Taster: in der Original-App eine Taste konfigurieren, hier „DALI-2-Taster" lesen und mir das Log schicken – dann mappe ich die restlichen 5 Byte (Ziel/Zone/Szene) und mache es editierbar.'));
  } else if(state.tab===2){     // Feinabstimmung ODER DALI
    if(d.isDali){ buildDali(b,d); }
    else { b.appendChild(el('div','sub2','Feinabstimmung des Melders')); buildFine(b,d,1); }
  } else {                      // Info / Diagnose
    const mk=(n,v)=>{ const c=el('div','card flat'); c.innerHTML=`<div class="gr"><div class="nm">${n}</div></div><div class="val">${v||'—'}</div>`; return c; };
    b.appendChild(mk('Produkt', d.pn||'—'));
    b.appendChild(mk('MAC', d.address));
    b.appendChild(mk('Firmware', d.sw));
    b.appendChild(mk('HW-Revision', d.hw));
    b.appendChild(mk('Fehlerstatus', d.live.error));
    b.appendChild(mk('Empfangene Telegramme', d.frames.length));

    const rd=el('button','done','Alle Werte auslesen'); rd.onclick=()=>{ toast('Lese aus …');
      d.readAll().then(()=>{ if($('#s-detector').classList.contains('on'))screenDetector(); }); };
    b.appendChild(rd);

    // ---- Messwerte & manuelles Schalten (Test) ----
    b.appendChild(el('div','grp','Messwerte & Schalten (Test)'));
    const luxCard=el('div','card flat'); luxCard.innerHTML=`<div class="gr"><div class="nm">Tageslicht am Arbeitsplatz (DLC)</div></div><div class="val" id="luxval">${d.lux!=null?d.lux+' lx':'—'}</div>`;
    b.appendChild(luxCard);
    const rd1=el('button','btnline','DLC-Wert auslesen'); rd1.onclick=()=>{ d.readLux(1).then(v=>{ const e=$('#luxval'); if(e)e.textContent=(v!=null?v+' lx':'keine Antwort'); toast(v!=null?('Wert: '+v+' lx'):'keine Antwort'); }); };
    b.appendChild(rd1);
    const blk=el('button','btnline','Ausblinken (identifizieren)'); blk.onclick=()=>{ d.blink(6); toast('Melder blinkt'); }; b.appendChild(blk);
    b.appendChild(el('div','hint','Hinweis: Das Niko-Protokoll liefert keine roh gemessene Umgebungshelligkeit – nur diesen DLC-Regelwert (Konstantlicht). Bei einem einfachen Bewegungsmelder ist er 0, solange keine Konstantlichtregelung aktiv ist.'));

    const n=d.channels||1;
    for(let i=1;i<=n;i++){
      const sw=el('div','card'); sw.innerHTML=`<div class="gr"><div class="nm">Kanal ${i} manuell</div><div class="meta">Relais direkt schalten (Testüberbrückung)</div></div>`;
      const on=el('button','pilly','Ein'); on.onclick=(j=>()=>{d.setRelay(j,1);toast('Kanal '+j+' ein');})(i);
      const off=el('button','pilly','Aus'); off.style.marginLeft='6px'; off.style.background='#eee'; off.onclick=(j=>()=>{d.setRelay(j,0);toast('Kanal '+j+' aus');})(i);
      const wrap=el('div','rowwrap'); wrap.style.gap='0'; wrap.appendChild(on); wrap.appendChild(off); sw.appendChild(wrap);
      b.appendChild(sw);
    }
    b.appendChild(el('div','hint','Helligkeit = am Melder gemessener Tageslichtwert. „Ein/Aus" überbrückt das Relais manuell zum Testen; der Melder kehrt danach in seinen Automatikbetrieb zurück. Werte/Kanäle kalibriere ich bei Bedarf nach.'));

    b.appendChild(el('div','grp','Aktionen'));
    // Melder umbenennen
    const nm=el('div','card col'); nm.innerHTML='<div class="nm">Melder umbenennen</div><div class="meta" style="margin-top:4px">Max. 14 Zeichen (z. B. zum Markieren nach dem Firmware-Update).</div>';
    const ni=document.createElement('input'); ni.type='text'; ni.maxLength=14; ni.value=(d.name&&d.name.length<=14?d.name:''); ni.placeholder='Name'; ni.style.cssText='border:1.5px solid #e3e3e3;border-radius:10px;padding:10px;font-size:14px;width:100%;margin-top:8px';
    const nb=el('button','btnline','Namen speichern'); nb.style.marginTop='8px'; nb.onclick=()=>{ if(!ni.value.trim()){toast('Bitte Namen eingeben');return;} d.rename(ni.value.trim()); toast('Name gesendet'); };
    nm.appendChild(ni); nm.appendChild(nb); b.appendChild(nm);
    b.appendChild(dangerBtn('Melder neu starten','Neustart bestätigen',()=>{ d.send(TG.RestartDetector); toast('Neustart gesendet'); }));
    b.appendChild(dangerBtn('Auf Werkseinstellung zurücksetzen','Wirklich zurücksetzen?',()=>{ d.send(TG.FactoryReset,[5]); toast('Zurücksetzen gesendet'); }));
    const fw=el('button','btnline','Firmware-Update (Melder) …'); fw.onclick=()=>{ openFirmware(); };
    b.appendChild(fw);

    b.appendChild(el('div','grp','Handbuch'));
    b.appendChild(manualCard(d));

    // PIN & Uhrzeit
    b.appendChild(el('div','grp','PIN &amp; Uhrzeit'));
    const tb=el('button','btnline','Uhrzeit auf jetzt stellen'); tb.onclick=()=>{ const e=d.setTime(); toast('Zeit gesendet: '+new Date(e*1000).toLocaleString()); };
    b.appendChild(tb);
    const pc=el('div','card col'); pc.innerHTML='<div class="nm">PIN</div><div class="meta" style="margin-top:4px">„Prüfen" ändert nichts am Melder. „Setzen/Löschen" sind Entwürfe – nur mit Testmelder nutzen; ein falscher PIN ist nur per Werksreset lösbar.</div>';
    const pi=document.createElement('input'); pi.type='number'; pi.inputMode='numeric'; pi.placeholder='PIN (z. B. 1234)'; pi.style.cssText='border:1.5px solid #e3e3e3;border-radius:10px;padding:10px;font-size:14px;width:100%;margin-top:8px';
    pc.appendChild(pi);
    const pck=el('button','btnline','PIN prüfen'); pck.style.marginTop='8px'; pck.onclick=()=>{ toast('Prüfe …'); d.checkPin(parseInt(pi.value||'0',10)).then(r=>{ if(!r){toast('keine Antwort');return;} const code=r.payload[r.payload.length-1]; toast('PIN-Ergebnis: Code '+code+(code===0?' (OK)':'')); }); };
    pc.appendChild(pck);
    pc.appendChild(dangerBtn('PIN setzen (Entwurf)','Wirklich PIN setzen?',()=>{ d.setPin(parseInt(pi.value||'0',10)); toast('PIN setzen gesendet'); }));
    pc.appendChild(dangerBtn('PIN löschen (Entwurf)','PIN wirklich löschen?',()=>{ d.clearPin(); toast('PIN löschen gesendet'); }));
    b.appendChild(pc);

    b.appendChild(el('div','grp','Test-Befehle (Antworten unten im Log)'));
    const cmds=[
      ['LED grün an',()=>d.ledGreen()],
      ['LED aus',()=>d.ledOff()],
      ['MTU 300 anfordern',()=>d.mtu(300)],
      ['MTU 185 anfordern',()=>d.mtu(185)],
      ['Firmware lesen',()=>d.send(TG.GetSensorSwVersion)],
      ['Profil lesen',()=>d.send(TG.GetSensorProfile)],
      ['UserConfig lesen',()=>d.send(TG.GetUserConfig)],
      ['Fehlerstatus lesen',()=>d.send(TG.GetSensorErrorState)],
      ['HW-Revision',()=>d.send(TG.GetHWRevision)],
    ];
    cmds.forEach(([n,fn])=>{ const btn=el('button','pilly','Senden'); btn.onclick=()=>{fn();toast('Gesendet: '+n);};
      b.appendChild(row(IC.gauge,n,null,btn)); });

    b.appendChild(el('div','grp','BLE-Diagnose (Live)'));
    const dbx=el('div','log'); dbx.id='diagbox'; dbx.textContent=(typeof DIAG!=='undefined'&&DIAG.length)?DIAG.join('\n'):'(warte auf Ereignisse …)';
    b.appendChild(dbx);
    const cp=el('button','btnline','Diagnose kopieren'); cp.onclick=()=>{ try{navigator.clipboard.writeText(DIAG.join('\n'));toast('Diagnose kopiert');}catch(e){toast('Kopieren nicht möglich');} };
    b.appendChild(cp);
  }
  s.appendChild(b);
  buildDetectorFab(d,s);
}

/* Produkt-Handbuch (Online-Handbuch von guide.niko.eu) im nativen Viewer öffnen.
 * Artikelnummer = d.pn (z. B. 353-651421). Sprache aus dem Gerät abgeleitet. */
function manualLang(){ const l=(navigator.language||'en').slice(0,2).toLowerCase();
  return ['en','de','nl','fr','da','sk','sv','pl'].includes(l)?l:'en'; }
function manualArt(d){ return (d&&d.pn&&/^\d{3}-\d+$/.test(d.pn))?d.pn:null; }
function manualShort(art){ try{ if(art&&typeof DETECTORS!=='undefined'){ const e=DETECTORS.find(x=>x.name===art); if(e)return e.short; } }catch(_){} return null; }
function manualHasOffline(art,lang){ try{ return !!(window.NikoManual&&NikoManual.hasManual&&art&&NikoManual.hasManual(art,lang)); }catch(_){ return false; } }
function openManual(d){
  const art=manualArt(d), lang=manualLang();
  const short=manualShort(art);
  const title='Handbuch'+(short?(' · '+short):(art?(' · '+art):''));
  // Offline-Kopie bevorzugen (funktioniert ohne Internet)
  if(manualHasOffline(art,lang)){ NikoManual.openLocal(art,lang,title); return; }
  const url=art?('https://guide.niko.eu/'+lang+'/hmdet/lv/'+art):('https://guide.niko.eu/'+lang+'/hmdet/lv');
  if(window.NikoManual&&NikoManual.open){ NikoManual.open(url,title); }
  else { try{ window.open(url,'_blank'); }catch(e){} toast('Handbuch: '+url); }
}
/* Handbuch-Karte (Öffnen + offline speichern/löschen) für den Info-Tab */
function manualCard(d){
  const art=manualArt(d), lang=manualLang();
  const has=manualHasOffline(art,lang);
  const c=el('div','card col');
  let meta;
  if(!art) meta='Kein Artikel erkannt – Melder neu verbinden.';
  else if(has) meta='Artikel '+art+' · <b style="color:#2fb457">offline verfügbar ✓</b>';
  else meta='Artikel '+art+' · online';
  c.innerHTML='<div class="nm">Produkt-Handbuch</div><div class="meta" style="margin-top:4px">'+meta+'</div>';
  const bar=el('div'); bar.style.cssText='display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';
  const openB=el('button','pilly','Öffnen'); openB.onclick=()=>openManual(d); bar.appendChild(openB);
  if(window.NikoManual&&NikoManual.download&&art){
    if(has){ const del=el('button','pilly','Offline-Kopie löschen'); del.style.background='#eee'; del.onclick=()=>{ NikoManual.deleteManual(art,lang); toast('Offline-Kopie gelöscht'); setTimeout(()=>{ if($('#s-detector').classList.contains('on'))screenDetector(); },150); }; bar.appendChild(del); }
    else { const dl=el('button','pilly','Für offline speichern'); dl.onclick=()=>{ toast('Lade Handbuch …'); NikoManual.download(art,lang); }; bar.appendChild(dl); }
  }
  c.appendChild(bar);
  if(art && !(window.NikoManual&&NikoManual.download)) c.appendChild(el('div','hint','Offline-Speichern ist nur in der App möglich.'));
  return c;
}

/* Schwebendes Speed-Dial unten rechts – wie in der Original-App
 * (Test · Wartung · Benachrichtigungen · Handbuch · Als Vorlage speichern · Werksreset) */
function buildDetectorFab(d,s){
  const scrim=el('div','sd-scrim'); s.appendChild(scrim);
  const wrap=el('div','sd-wrap');
  const items=el('div','sd-items'); wrap.appendChild(items);
  const close=()=>{ wrap.classList.remove('on'); scrim.classList.remove('on'); fab.innerHTML=IC.gear; };
  const act=fn=>()=>{ close(); fn(); };
  const defs=[
    ['Test',IC.test,false, act(()=>{ d.ledGreen&&d.ledGreen(); setTimeout(()=>{d.ledOff&&d.ledOff();},1600); toast('Test: LED blinkt grün'); })],
    ['Wartung',IC.wrench,false, act(()=>{ confirmOverlay('Melder neu starten?',()=>{ d.send(TG.RestartDetector); toast('Neustart gesendet'); }); })],
    ['Benachrichtigungen',IC.bell,false, act(()=>{ showErrorState(d); })],
    ['Handbuch',IC.book,false, act(()=>{ openManual(d); })],
    ['Als Vorlage speichern',IC.star,false, act(()=>{ saveTemplatePrompt(d); })],
    ['Werksreset',IC.reset,true, act(()=>{ confirmOverlay('Melder wirklich auf Werkseinstellung zurücksetzen?',()=>{ d.send(TG.FactoryReset,[5]); toast('Zurücksetzen gesendet'); },true); })],
  ];
  defs.forEach(([label,icon,danger,fn],i)=>{
    const it=el('div','sd-item'); it.style.transitionDelay=(0.03*(defs.length-i))+'s';
    const lb=el('div','sd-lbl',label);
    const bt=el('button','sd-btn'+(danger?' danger':''),icon); bt.onclick=fn;
    it.appendChild(lb); it.appendChild(bt); items.appendChild(it);
  });
  const fab=el('button','fab',IC.gear);
  fab.onclick=()=>{ const open=wrap.classList.toggle('on'); scrim.classList.toggle('on',open); fab.innerHTML=open?'<span class="fab-x">✕</span>':IC.gear; };
  scrim.onclick=close;
  wrap.appendChild(fab);
  s.appendChild(wrap);
}
/* ---- UserConfig-Dekodierung (aus dem Original-Bytecode verifiziert) ----
 * Payload-Aufbau: 25 Byte System-Header, dann 5 Zonen à 27 Byte.
 *  System: [0]Version [1]ConfigState [2]NetId [3..5]Func0/1/2 [6..7]Reserved
 *          [8..10]PIR-Empfindlichkeit A/B/C [11..24]Timer T_SP..T_STDBY (u16)
 *  Zone n (Offset 25+(n-1)*27): +3 T_OFFPIR_DELAY(u16, Nachlaufzeit),
 *          +13 ZONE_TYPE, +19 V_SETPOINT(u16, Luxwert). */
const LUX=[20,50,100,150,200,300,400,500,750,1000,1500,2000,'∞'];
const LUXV=[20,50,100,150,200,300,400,500,750,1000,1500,2000,65535];
const DUR=[['0 s',0],['15 s',15],['30 s',30],['1 min',60],['2 min',120],['5 min',300],['10 min',600],['15 min',900],['30 min',1800],['1 h',3600],['2 h',7200]];
const SENS=['Aus','Min','Niedrig','Hoch','Max'];
const ZC={base:25,size:27,offpir:3,ztype:13,setpoint:19};
function u16r(a,o){ return (a[o]|(a[o+1]<<8))>>>0; }
function u16w(a,o,v){ a[o]=v&0xFF; a[o+1]=(v>>8)&0xFF; }
function zbase(ch){ return ZC.base+(Math.max(1,ch)-1)*ZC.size; }
function nearest(arr,v){ let bi=0,bd=1e12; arr.forEach((x,i)=>{const dd=Math.abs(x-v); if(dd<bd){bd=dd;bi=i;}}); return bi; }
function durLabel(s){ const f=DUR.find(x=>x[1]===s); return f?f[0]:(s+' s'); }
function slider(title,val,min,max,fmt,lo,hi,onchange){
  const c=el('div','card col'); c.innerHTML=`<div class="rowwrap"><div class="nm">${title}</div><div class="val">${fmt(val)}</div></div>`;
  const sl=el('div','slider'); const inp=document.createElement('input'); inp.type='range'; inp.min=min; inp.max=max; inp.step=1; inp.value=val;
  inp.oninput=()=>{ c.querySelector('.val').textContent=fmt(+inp.value); };
  inp.onchange=()=>onchange(+inp.value);
  sl.appendChild(inp); c.appendChild(sl); c.appendChild(el('div','rng',`<span>${lo}</span><span>${hi}</span>`));
  return c;
}
function buildFine(b,d,ch){
  ch=ch||1;
  if(!d.userCfg){
    b.appendChild(el('div','hint','Einstellungen werden aus dem Melder gelesen …'));
    const r=el('button','done','Jetzt auslesen'); r.onclick=()=>{ toast('Lese aus …');
      d.readAll().then(()=>{ if($('#s-detector').classList.contains('on'))screenDetector(); }); };
    b.appendChild(r); return;
  }
  const zb=zbase(ch);
  const lux=u16r(d.userCfg, zb+ZC.setpoint);
  const tsec=u16r(d.userCfg, zb+ZC.offpir);
  const sens=Math.min(d.userCfg[8]||0,4);
  b.appendChild(slider('Luxwert', nearest(LUXV,lux), 0, LUX.length-1,
    i=>LUX[i]==='∞'?'∞':LUX[i]+' lx', '20 lx','2000 · ∞',
    i=>{ u16w(d.userCfg, zb+ZC.setpoint, LUXV[i]); sendCfg(d); }));
  b.appendChild(slider('Nachlaufzeit', nearest(DUR.map(x=>x[1]),tsec), 0, DUR.length-1,
    i=>DUR[i][0], '0 s','2 h',
    i=>{ u16w(d.userCfg, zb+ZC.offpir, DUR[i][1]); sendCfg(d); }));
  b.appendChild(slider('Empfindlichkeit', sens, 0, 4, i=>SENS[i], 'Aus','Max',
    i=>{ d.userCfg[8]=i; d.userCfg[9]=i; d.userCfg[10]=i; sendCfg(d); }));

  // Erweitert: Dimmlevel (0–100 %) und zusätzliche Zeiten pro Zone
  b.appendChild(el('div','grp','Erweitert · Dimmlevel & Zeiten'));
  const lvl=(name,off)=>{ const v=Math.min(d.userCfg[zb+off]||0,100);
    b.appendChild(slider(name, v, 0,100, i=>i+' %','0 %','100 %', i=>{ d.userCfg[zb+off]=i; sendCfg(d); })); };
  lvl('Präsenz-Dimmlevel', 23);
  lvl('Nicht-Präsenz-Level', 24);
  lvl('Orientierungs-Level', 25);
  lvl('Einschalt-Level', 26);
  const dly=(name,off)=>{ const sec=u16r(d.userCfg, zb+off);
    b.appendChild(slider(name, nearest(DUR.map(x=>x[1]),sec), 0,DUR.length-1, i=>DUR[i][0],'0 s','2 h', i=>{ u16w(d.userCfg, zb+off, DUR[i][1]); sendCfg(d); })); };
  dly('Orientierungszeit', 9);
  dly('Einschaltverzögerung', 11);

  b.appendChild(el('div','hint','Werte werden live aus dem Melder gelesen und beim Ändern per SetUserConfig geschrieben. Dimmlevel wirken v. a. bei DALI-Meldern.'));
}
function sendCfg(d){ if(!d.userCfg)return; d.send(TG.SetUserConfig, d.userCfg.slice());
  toast('Einstellung gespeichert'); setTimeout(()=>d.request(TG.GetUserConfig,[],TG.GetUserConfigReply,2500).then(()=>{ if($('#s-detector').classList.contains('on'))screenDetector(); }),400); }

/* =================== DALI (nur DALI-2 Melder) =================== */
/* Geräte aus der Melder-Datenbank enumerieren: Anzahl (1047) → je Adresse Typ (1036). */
function daliEnumerate(d, done){
  d.daliDbCount().then(p=>{
    let count=0; if(p&&p.payload){ d.dbRaw=p.payload.slice(); count=p.payload[2]||0; if(count>64)count=0; }
    d.gearCount=count; const list=[]; let i=0;
    const step=()=>{ if(i>=count){ d.gearList=list; done&&done(); return; }
      const addr=i++;
      d.daliDeviceType(addr).then(r=>{ let type='Gerät';
        if(r&&r.payload){ const dt0=r.payload[1], dt1=r.payload[2];
          if(dt0===8||dt1===8) type='Farbsteuerung'; else if(dt0!=null&&dt0!==255) type='DT'+dt0; }
        list.push({addr,type}); step(); });
    };
    step();
  });
}

function buildDali(b,d){
  b.appendChild(el('div','sub2','DALI-Zonen & Leuchten ('+(d.fam||'DALI')+')'));

  // Inbetriebnahme-Wizard (Verhalten → Zonen → Geräte zuweisen mit Identify)
  const wz=el('button','done','Inbetriebnahme · Zonen einrichten'); wz.onclick=()=>openDaliWizard(d);
  b.appendChild(wz);
  b.appendChild(el('div','hint','Geführter Ablauf wie im Original: Verhalten wählen, Zonenanzahl, Geräte je Zone zuweisen – beim Antippen leuchtet die jeweilige Leuchte zum Identifizieren.'));
  b.appendChild(el('div','grp','Direkte Tests'));

  // Zonen-Belegung
  const zbox=el('div'); b.appendChild(zbox);
  const renderZones=()=>{ zbox.innerHTML='';
    if(d.daliZones){ const names=['Zone 1','Zone 2','Zone 3','Zone 4','Zone 5'];
      names.forEach((nm,i)=>{ const c=el('div','card flat'); c.innerHTML=`<div class="gr"><div class="nm">${nm}</div></div><div class="val">${d.daliZones[i]||0} Leuchten</div>`; zbox.appendChild(c); });
    } else { zbox.appendChild(el('div','hint','Zonen-Belegung noch nicht gelesen.')); } };
  renderZones();
  const rd=el('button','done','Zonen-Belegung lesen'); rd.onclick=()=>{ toast('Lese …'); d.daliReadZones().then(()=>renderZones()); };
  b.appendChild(rd);

  // Zonen steuern (Test)
  b.appendChild(el('div','grp','Zone steuern (Test)'));
  for(let z=1;z<=5;z++){
    const c=el('div','card'); c.innerHTML=`<div class="gr"><div class="nm">Zone ${z}</div></div>`;
    const wrap=el('div','rowwrap'); wrap.style.gap='6px';
    const on=el('button','pilly','Ein'); on.onclick=(j=>()=>{d.daliZone(j,0+1,0);toast('Zone '+j+' ein');})(z); // DALI_ON=1
    const off=el('button','pilly','Aus'); off.style.background='#eee'; off.onclick=(j=>()=>{d.daliZone(j,0,0);toast('Zone '+j+' aus');})(z); // DALI_OFF=0
    const id=el('button','pilly','Blinken'); id.style.background='#eee'; id.onclick=(j=>()=>{d.daliZone(j,4,0);toast('Zone '+j+' identifizieren');})(z); // DALI_IDENTIFY=4
    wrap.appendChild(on); wrap.appendChild(off); wrap.appendChild(id); c.appendChild(wrap); b.appendChild(c);
  }

  // Bus-Scan + Leuchte zuweisen
  b.appendChild(el('div','grp','Inbetriebnahme (Test)'));
  b.appendChild(dangerBtn('DALI-Bus scannen / adressieren','Scan starten?',()=>{ d.daliScan(1); toast('DALI-Scan gestartet'); }));
  // Geräte-Datenbank lesen (Anzahl + Typen) – daraus die A0/A1-Liste
  const ql=el('button','btnline','Geräte-Datenbank lesen (Anzahl/Typen)'); ql.onclick=()=>{ toast('Lese Datenbank …'); daliEnumerate(d,()=>{ toast('Gefunden: '+(d.gearList?d.gearList.length:0)+' Gerät(e)'); if($('#s-detector').classList.contains('on'))screenDetector(); }); };
  b.appendChild(ql);
  if(d.dbRaw){ b.appendChild(el('div','log','DBCount-Reply: '+hex(d.dbRaw)+(d.gearList?(' · '+d.gearList.map(g=>'A'+g.addr+' '+g.type).join(', ')):''))); }
  // Einzel-Gerät identifizieren (Lampe leuchtet) – DaliDeviceControl 1029 (bestätigtes Format)
  const idc=el('div','card col'); idc.innerHTML='<div class="nm">Gerät identifizieren (Lampe leuchtet)</div><div class="meta" style="margin-top:4px">Kurzadresse eingeben → die Leuchte reagiert. Wirkt nur bei bereits adressierten Geräten (sonst erst „Neu kommissionieren").</div>';
  const ia=document.createElement('input'); ia.type='number'; ia.placeholder='Kurzadresse (z. B. 0)'; ia.style.cssText='border:1.5px solid #e3e3e3;border-radius:10px;padding:9px;font-size:13px;width:100%;margin-top:8px';
  idc.appendChild(ia);
  const iw=el('div','rowwrap'); iw.style.gap='6px'; iw.style.marginTop='8px';
  const ib=el('button','pilly','Identifizieren'); ib.onclick=()=>{ const s=parseInt(ia.value); if(isNaN(s)){toast('Kurzadresse?');return;} d.daliDeviceCtrl(s,4,0); toast('Identify an A'+s); };
  const ion=el('button','pilly','Ein'); ion.style.background='#eee'; ion.onclick=()=>{ const s=parseInt(ia.value); if(isNaN(s)){toast('Kurzadresse?');return;} d.daliDeviceCtrl(s,1,254); toast('Ein an A'+s); };
  const iof=el('button','pilly','Aus'); iof.style.background='#eee'; iof.onclick=()=>{ const s=parseInt(ia.value); if(isNaN(s)){toast('Kurzadresse?');return;} d.daliDeviceCtrl(s,0,0); toast('Aus an A'+s); };
  iw.appendChild(ib); iw.appendChild(ion); iw.appendChild(iof); idc.appendChild(iw); b.appendChild(idc);
  b.appendChild(dangerBtn('DALI neu kommissionieren (adressiert ALLE Geräte neu)','Wirklich neu kommissionieren? Alle Kurzadressen werden neu vergeben.',()=>{ toast('Kommissionierung läuft …'); d.daliCommission(1).then(()=>{ toast('Fertig – jetzt Datenbank lesen'); }); }));
  const asg=el('div','card col'); asg.innerHTML='<div class="nm">Leuchte einer Zone zuweisen</div><div class="meta" style="margin-top:4px">Kurzadresse (0–63) und Zone (1–5).</div>';
  const sa=document.createElement('input'); sa.type='number'; sa.placeholder='Kurzadresse'; sa.style.cssText='border:1.5px solid #e3e3e3;border-radius:10px;padding:9px;font-size:13px;width:100%;margin-top:8px';
  const zn=document.createElement('input'); zn.type='number'; zn.placeholder='Zone (1-5)'; zn.style.cssText=sa.style.cssText;
  asg.appendChild(sa); asg.appendChild(zn);
  const ab=el('button','btnline','Zuweisen'); ab.onclick=()=>{ const s=parseInt(sa.value),z=parseInt(zn.value); if(isNaN(s)||isNaN(z)){toast('Bitte Adresse und Zone');return;} d.daliAssign(s,z,false); toast('Zugewiesen: '+s+' → Zone '+z); };
  asg.appendChild(ab); b.appendChild(asg);

  // HLK / Abschalt-Relais
  b.appendChild(el('div','grp','HLK & Abschalt-Relais (Test)'));
  const relayRow=(name,fn)=>{ const c=el('div','card'); c.innerHTML=`<div class="gr"><div class="nm">${name}</div></div>`;
    const w=el('div','rowwrap'); w.style.gap='6px';
    const on=el('button','pilly','Ein'); on.onclick=()=>{fn(1);toast(name+' ein');};
    const off=el('button','pilly','Aus'); off.style.background='#eee'; off.onclick=()=>{fn(0);toast(name+' aus');};
    w.appendChild(on); w.appendChild(off); c.appendChild(w); b.appendChild(c); };
  relayRow('HLK-Relais', r=>d.daliHvac(r));
  relayRow('Abschalt-Relais', r=>d.daliCutOff(r));

  b.appendChild(el('div','hint','Erster DALI-Entwurf aus dem Protokoll. Bitte vorsichtig an deinem DALI-2-Melder testen – Zonen-Steuerung, Zuweisung und Relais wirken auf echte Leuchten/Geräte. Antworten stehen im Diagnose-Log (Info-Tab). Werte justiere ich per „Neu laden" nach.'));
}

/* Zweistufiger „Gefahr"-Button (ohne Browser-Dialog) */
function dangerBtn(label,confirmLabel,fn){
  const b=el('button','btnline'); b.textContent=label; let armed=false;
  b.onclick=()=>{ if(!armed){ armed=true; b.textContent=confirmLabel; b.style.borderColor='#d9534f'; b.style.color='#d9534f';
      setTimeout(()=>{ if(armed){armed=false;b.textContent=label;b.style.borderColor='';b.style.color='';} },4000); }
    else { armed=false; b.textContent=label; b.style.borderColor=''; b.style.color=''; fn(); } };
  return b;
}

/* =================== Niko Cloud (Konto) =================== */
function screenCloud(){
  const s=$('#s-cloud'); s.innerHTML='';
  s.appendChild(topBar('Niko Cloud',{x:()=>nav('s-start')}));
  const b=el('div','body'); s.appendChild(b);
  if(!loggedIn()){ b.appendChild(el('div','hint','Bitte zuerst anmelden.')); return; }
  b.appendChild(row(IC.bulb,'Konto', state.account.user||'', '', null, false));

  // Projekte
  b.appendChild(el('div','grp','Projekte'));
  const projBox=el('div'); projBox.innerHTML='<div class="center"><div class="spin"></div></div>'; b.appendChild(projBox);
  cloudRequest('GET','/api/Project/GetAll?uploadedAfter=0&includeSettings=False&includeDeleted=True').then(o=>{
    projBox.innerHTML=''; const arr=cloudJson(o);
    if(o&&o.status===200&&Array.isArray(arr)){
      if(!arr.length) projBox.appendChild(el('div','hint','Keine Projekte.'));
      arr.slice(0,25).forEach(p=>projBox.appendChild(row(IC.flask, p.name||p.Name||'Projekt', (p.detectors||p.Detectors||[]).length+' Melder', '', null,false)));
    } else projBox.appendChild(el('div','hint','Fehler beim Laden ('+(o?o.status:'—')+').'));
  });

  // Templates
  b.appendChild(el('div','grp','Vorlagen (Templates)'));
  const tplBox=el('div'); tplBox.innerHTML='<div class="center"><div class="spin"></div></div>'; b.appendChild(tplBox);
  cloudRequest('GET','/api/Template?uploadedAfter=0&includeDeleted=True').then(o=>{
    tplBox.innerHTML=''; const arr=cloudJson(o);
    if(o&&o.status===200&&Array.isArray(arr)){
      if(!arr.length) tplBox.appendChild(el('div','hint','Keine Vorlagen.'));
      arr.slice(0,25).forEach(t=>tplBox.appendChild(row(IC.gear, t.name||t.Name||'Vorlage', t.detectorType||t.DetectorType||'', '', null,false)));
    } else tplBox.appendChild(el('div','hint','Fehler beim Laden ('+(o?o.status:'—')+').'));
  });

  // Firmware-Download
  b.appendChild(el('div','grp','Firmware herunterladen'));
  const fw=el('div','card col'); fw.innerHTML='<div class="nm">Firmware-Version</div><div class="meta" style="margin-top:4px">Version eingeben und die signierte Download-URL abrufen bzw. die ZIP laden.</div>';
  const vin=document.createElement('input'); vin.type='number'; vin.value='5'; vin.style.cssText='border:1.5px solid #e3e3e3;border-radius:10px;padding:10px;font-size:14px;width:100%;margin-top:8px';
  fw.appendChild(vin); b.appendChild(fw);
  const fwStat=el('div','hint'); fwStat.id='fwstat'; b.appendChild(fwStat);
  const getUrl=el('button','btnline','Download-Info abrufen'); getUrl.onclick=()=>{ fwStat.textContent='Abrufen …';
    cloudRequest('GET','/api/firmware/download?version='+(parseInt(vin.value)||5)).then(o=>{ const j=cloudJson(o);
      if(j&&j.url){ state.fwUrl=j.url; state.fwName=j.fileName; fwStat.innerHTML='Datei: <b>'+(j.fileName||'?')+'</b> – bereit zum Laden.'; }
      else fwStat.textContent='Fehler ('+(o?o.status:'—')+').'; }); };
  b.appendChild(getUrl);
  const dl=el('button','done','Firmware-ZIP laden'); dl.onclick=()=>{ if(!state.fwUrl){toast('Erst Download-Info abrufen');return;} fwStat.textContent='Lade ZIP …';
    cloudRequest('GET',state.fwUrl,null,true).then(o=>{ if(o&&o.file){ state.fwFileBin=o.file; fwStat.innerHTML='Geladen: <b>'+(state.fwName||'firmware.zip')+'</b> ('+Math.round((o.bytes||0)/1024)+' KB). Bereit fürs Offline-Flashen.'; toast('Firmware geladen'); }
      else fwStat.textContent='Download fehlgeschlagen ('+(o?o.status:'—')+').'; }); };
  b.appendChild(dl);
  b.appendChild(el('div','hint','Die ZIP ist ein Nordic-DFU-Paket. Nach dem Laden kannst du es unter „Firmware-Update (Melder)" per Nordic Secure DFU einspielen.'));
}

/* =================== Firmware-Update (Melder · Nordic Secure DFU) =================== */
/* ---- Cypress-Flash: AP-Image wählen und flashen (für eine MAC) ---- */
function cypressFlash(addr,key){
  const zip=(window.NikoDfu&&NikoDfu.offlinePath)?NikoDfu.offlinePath(key):'';
  if(!zip){ toast('Firmware nicht gefunden'); return; }
  let imgs=[]; try{ imgs=JSON.parse(NikoCyDfu.listImages(zip)||'[]'); }catch(_){}
  const aps=imgs.filter(x=>/AP/i.test(x));
  if(!aps.length){ toast('Keine AP-Images im Paket'); return; }
  const ov=el('div','modalov'); const bx=el('div','modalbx'); bx.style.cssText='max-height:80vh;overflow:auto';
  bx.innerHTML='<div class="mt">AP-Image wählen</div><div class="mm" style="color:#e8503a;font-size:12.5px">Nur Opfer-Melder! Falsches Image macht den Melder vorübergehend funktionslos – mit dem richtigen Image erneut flashbar.</div>';
  aps.forEach(name=>{ const r=el('div','card'); r.style.cssText='margin:8px 0;cursor:pointer;display:block'; r.innerHTML='<div class="nm">'+name+'</div>';
    r.onclick=()=>{ ov.remove(); modal('Jetzt flashen','„'+name+'" auf '+addr+' schreiben? Strom nicht trennen.','Flashen',()=>{ state.dfu={state:'starting'}; state.dfuLog=[]; screenFirmware(); NikoCyDfu.start(addr, zip, name); }); };
    bx.appendChild(r); });
  const row=el('div','mrow'); const cc=el('button','mbtn','Abbrechen'); cc.onclick=()=>ov.remove(); row.appendChild(cc); bx.appendChild(row);
  ov.appendChild(bx); document.body.appendChild(ov);
}
/* Bootloader-Scan: findet Melder, die im Bootloader stehen (Cypress-Service) */
function cyScanStart(d,key){
  if(!(window.NikoCyDfu&&NikoCyDfu.scanBootloader)){ toast('Bootloader-Scan nicht verfügbar'); return; }
  const ov=el('div','modalov'); const bx=el('div','modalbx'); bx.style.cssText='max-height:80vh;overflow:auto';
  bx.innerHTML='<div class="mt">Melder im Bootloader suchen</div><div class="mm" id="cyscanmsg">Suche läuft … Bootloader-Kandidaten (🔧) sind grün markiert.</div><div id="cyscanlist"></div>';
  const row=el('div','mrow'); const cc=el('button','mbtn','Schließen'); cc.onclick=()=>{ try{NikoCyDfu.stopScan();}catch(_){}; ov.remove(); state.cyScan=null; }; row.appendChild(cc); bx.appendChild(row);
  ov.appendChild(bx); document.body.appendChild(ov);
  state.cyScan={key:key, list:[], ov:ov};
  NikoCyDfu.scanBootloader();
}
on('cyscan',o=>{
  if(!state.cyScan||!o)return;
  if(o.done){ const m=$('#cyscanmsg'); if(m)m.textContent=state.cyScan.list.length?('Fertig – '+state.cyScan.list.length+' gefunden. Erneut suchen: Fenster schließen und neu öffnen.'):('Keiner im Bootloader gefunden.'+(o.error?(' ('+o.error+')'):'')); return; }
  if(!o.address||state.cyScan.list.includes(o.address))return;
  state.cyScan.list.push(o.address);
  const lst=$('#cyscanlist'); if(!lst)return;
  const r=el('div','card'); r.style.cssText='display:block;margin:8px 0;padding:12px 14px'+(o.boot?';border:1px solid #2fb457':'');
  r.innerHTML='<div class="nm" style="font-weight:600">'+(o.boot?'🔧 ':'')+(o.name||'(ohne Name)')+(o.boot?' · Bootloader':'')+'</div><div class="meta" style="font-size:12px;opacity:.6;white-space:nowrap">'+o.address+' · RSSI '+(o.rssi||'?')+'</div>';
  const bar=el('div'); bar.style.cssText='display:flex;gap:8px;margin-top:8px';
  const tb=el('button','pilly','Testen'); tb.onclick=()=>{ toast('Teste Bootloader …'); NikoCyDfu.testConnect(o.address); };
  const fb=el('button','pilly','Flashen'); fb.onclick=()=>{ try{NikoCyDfu.stopScan();}catch(_){}; const k=state.cyScan.key; state.cyScan.ov.remove(); state.cyScan=null; cypressFlash(o.address, k); };
  bar.appendChild(tb); bar.appendChild(fb);
  if(window.NikoCyDfu&&NikoCyDfu.inspectGatt){ const gb=el('button','pilly','GATT'); gb.onclick=()=>{ toast('Lese GATT …'); NikoCyDfu.inspectGatt(o.address); }; bar.appendChild(gb); }
  r.appendChild(bar); if(o.boot&&lst.firstChild) lst.insertBefore(r,lst.firstChild); else lst.appendChild(r);
  // Nach JumpToBoot: ersten Bootloader-Kandidaten automatisch (sicher) testen
  if(o.boot&&state.autoTestBoot){ state.autoTestBoot=false; try{NikoCyDfu.stopScan();}catch(_){}; if(state.cyScan){state.cyScan.ov.remove();state.cyScan=null;} toast('Bootloader gefunden – teste …'); NikoCyDfu.testConnect(o.address); }
});
on('cytest',o=>{
  if(!o)return;
  if(o.ok){
    const aj=state.afterJump; state.afterJump=null;
    let html='<div style="font-size:14px;line-height:1.7">✓ Verbindung steht, Security-Key akzeptiert<br>Silicon-ID: <b>'+(o.silicon||'?')+'</b><br>Bootloader: <b>'+(o.blVer||'?')+'</b><br>Flash-Zeilen (Array 1): <b>'+(o.rows||'?')+'</b></div>';
    if(aj){ modal('Im Bootloader ✓','JumpToBoot hat funktioniert – der Melder ist im Bootloader.<br><br>'+html+'<br>Jetzt flashen?','Flashen (Cypress)',()=>cypressFlash(aj.d.address,aj.key)); }
    else modalInfo('Bootloader-Test OK ✓',html);
  }
  else if(o.state==='connecting'){ toast('Verbinde mit Bootloader …'); }
  else if(o.message){
    const aj=state.afterJump; state.afterJump=null;
    if(aj){ modal('Noch nicht im Bootloader','Nach dem Jump war an derselben MAC kein Bootloader-Service erreichbar. Der Melder meldet sich evtl. mit neuer Adresse/Namen – breiter Scan?','Bootloader suchen',()=>cyScanStart(aj.d,aj.key)); }
    else modalInfo('Bootloader-Test fehlgeschlagen','<div style="font-size:13.5px;color:#e8503a">'+o.message+'</div>');
  }
});

/* GATT-Inspektor: zeigt echte Services/Characteristics eines Geräts */
on('cygatt',o=>{
  if(!o)return;
  if(o.state==='connecting'){ toast('Verbinde …'); return; }
  if(o.error){ modalInfo('GATT-Fehler','<div style="color:#e8503a">'+o.error+'</div>'); return; }
  const svcs=o.services||[]; let h='<div style="font-size:12px;line-height:1.6;max-height:60vh;overflow:auto;font-family:monospace">';
  if(!svcs.length)h+='(keine Services)';
  svcs.forEach(s=>{ h+='<div style="margin-top:8px;color:#2fb457;word-break:break-all">'+s.service+'</div>'; (s.chars||[]).forEach(c=>{ h+='<div style="padding-left:10px;word-break:break-all">• '+c.uuid+' <span style="color:#888">props 0x'+(c.props||0).toString(16)+'</span></div>'; }); });
  h+='</div>'; modalInfo('GATT '+(o.address||''),h);
});

/* JumpToBoot: App versetzt den Melder selbst in den Bootloader; danach automatisch Scan */
on('cyjump',o=>{
  if(!o||!state.cyjump)return;
  const fromScan=state.cyjump.fromScan;
  if(o.round!=null)state.cyjump.round=o.round; if(o.st!=null)state.cyjump.st=o.st;
  // Status-Byte immer sichtbar machen (Liste hat keine renderFw-Anzeige)
  if(o.state==='status'&&o.st!=null){ toast('Status 0x'+(o.st>=0?o.st.toString(16):'?')+(o.st===1?' – update-bereit ✓':(o.st===3?' – nicht bereit':''))); }
  if(o.state&&!o.ok&&o.ok!==false){ state.cyjump.state=o.state; if(!fromScan)renderFw(); return; }
  if(o.ok===false){ state.cyjump.state='error'; state.cyjump.err=o.message||'Fehlgeschlagen'; if(fromScan){ modalInfo('JumpToBoot', '<div style="font-size:13.5px;line-height:1.6">'+(o.message||'Fehlgeschlagen')+'</div>'); state.cyjump=null; } else renderFw(); return; }
  if(o.ok===true){
    state.cyjump.state='done'; if(!fromScan)renderFw();
    const ctx=state.cyjump;
    // Melder rebootet ~3–6 s in den Bootloader und meldet sich als "Niko Boot".
    state.afterJump=ctx;
    toast('Jump gesendet – suche Bootloader …');
    setTimeout(()=>{ state.cyjump=null; if(window.NikoCyDfu&&NikoCyDfu.scanBootloader){ state.autoTestBoot=true; cyScanStart(ctx.d,ctx.key); } }, 5000);
  }
});

/* ---- Einfacher Firmware-Flow: Prüfen → Laden (+offline) → Installieren ---- */
const FW_DEFAULT_VER = 5;
function fwKey(ver){ return 'fw'+ver; }
function renderFw(){ if($('#s-firmware').classList.contains('on'))screenFirmware(); }
function openFirmware(){
  state.dfu=null; state.dfuLog=null;
  state.fw={ ver:FW_DEFAULT_VER, offline:true, step:'check' };
  screenFirmware(); nav('s-firmware');
}
function fwRealLabel(){ const n=state.fw&&state.fw.realName; if(!n)return null; const m=String(n).match(/(\d+[._]\d+(?:[._]\d+)*)/); return m?('v'+m[1].replace(/_/g,'.')):String(n).replace(/\.(zip|dfu|pkg)$/i,''); }
function fwCheck(){
  if(!state.fw) state.fw={ver:FW_DEFAULT_VER,offline:true};
  const ver=state.fw.ver||FW_DEFAULT_VER, key=fwKey(ver);
  if(window.NikoDfu&&NikoDfu.offlineHas&&NikoDfu.offlineHas(key)){ state.fw.step='ready'; renderFw(); return; }
  if(typeof loggedIn==='function' && !loggedIn()){ state.fw.step='error'; state.fw.msg='Zum Laden der Firmware bitte in „Niko Cloud" anmelden.'; renderFw(); return; }
  state.fw.step='checking'; renderFw();
  if(window.NikoCloud&&NikoCloud.fwInfo){ NikoCloud.fwInfo(ver); }
  else { state.fw.step='need'; renderFw(); }
}
on('fwinfo',o=>{ if(!state.fw)return; if(o&&o.fileName)state.fw.realName=o.fileName; state.fw.step='need'; renderFw(); });
function fwDownload(){
  const ver=state.fw.ver||FW_DEFAULT_VER, key=fwKey(ver);
  if(!(window.NikoCloud&&NikoCloud.fwDownload)){ state.fw.step='error'; state.fw.msg='Bitte App aktualisieren (Firmware-Download fehlt).'; renderFw(); return; }
  state.fw.step='downloading'; renderFw();
  NikoCloud.fwDownload(ver, key); // Metadaten + Blob nativ; Ergebnis als 'fw'-Event
}
/* Versionswähler: Online (Cloud) + Offline (bereits geladen) */
function fwVersionPicker(){
  let offline=[]; try{ if(window.NikoDfu&&NikoDfu.listOffline) offline=JSON.parse(NikoDfu.listOffline()||'[]'); }catch(_){}
  const keep=(state.fw?state.fw.offline!==false:true);
  const ov=el('div','modalov'); const bx=el('div','modalbx'); bx.style.cssText='max-height:80vh;overflow:auto';
  bx.innerHTML='<div class="mt">Firmware-Version</div>';
  const add=(label,sub,fn)=>{ const r=el('div','card'); r.style.cssText='margin:8px 0;cursor:pointer;display:block'; r.innerHTML='<div class="nm">'+label+'</div>'+(sub?'<div class="meta" style="margin-top:2px">'+sub+'</div>':''); r.onclick=()=>{ ov.remove(); fn(); }; bx.appendChild(r); };
  bx.appendChild(el('div','grp','Online (Cloud)'));
  const onlineLabel=fwRealLabel()?('Neueste Version · '+fwRealLabel()):'Neueste Version';
  add(onlineLabel,'Aus der Niko-Cloud laden',()=>{ state.fw={ver:FW_DEFAULT_VER,offline:keep,step:'check'}; fwCheck(); });
  if(offline.length){
    bx.appendChild(el('div','grp','Offline (geladen)'));
    offline.forEach(o=>{ const v=parseInt(String(o.key||'').replace('fw','')); if(isNaN(v))return;
      add('Version v'+v+' · offline ✓', Math.round((o.bytes||0)/1024)+' KB · sofort installierbar', ()=>{ state.fw={ver:v,offline:true,step:'ready'}; renderFw(); }); });
  }
  const row=el('div','mrow'); const cc=el('button','mbtn','Schließen'); cc.onclick=()=>ov.remove(); row.appendChild(cc); bx.appendChild(row);
  ov.appendChild(bx); document.body.appendChild(ov);
}
on('fw',o=>{
  if(!state.fw)return;
  if(o.state==='stored'){ state.fw.step='ready'; toast('Firmware geladen ('+Math.round((o.bytes||0)/1024)+' KB)'); }
  else if(o.state==='error'){ state.fw.step='error'; state.fw.msg=o.message||'Firmware-Datei ungültig.'; }
  renderFw();
});

function screenFirmware(){
  const d=state.dev; const s=$('#s-firmware'); s.innerHTML='';
  s.appendChild(topBar('Firmware-Update',{x:()=>{ state.tab=3; screenDetector(); nav('s-detector'); }}));
  const b=el('div','body');
  const mk=(n,v)=>{ const c=el('div','card flat'); c.innerHTML=`<div class="gr"><div class="nm">${n}</div></div><div class="val">${v||'—'}</div>`; return c; };
  b.appendChild(mk('Melder', d?d.name:'—'));
  b.appendChild(mk('Aktuelle Firmware', d?d.sw:'—'));

  const prog=state.dfu;
  const running = prog && ['connecting','starting','bootloader','progress','validating'].includes(prog.state);

  if(prog && prog.state){
    b.appendChild(el('div','grp','Status'));

    // Fortschrittsbalken + Prozent + Geschwindigkeit (nur während Übertragung)
    if(prog.state==='progress'){
      const pct=prog.percent||0; const spd=prog.speed?(Math.round(prog.speed/1024*10)/10+' kB/s'):'';
      const pcard=el('div','card col');
      pcard.innerHTML='<div style="display:flex;justify-content:space-between;align-items:baseline"><div class="nm">Firmware übertragen … '+pct+'%</div>'+
        '<div class="meta">'+(prog.total>1?'Teil '+prog.part+'/'+prog.total+'  ·  ':'')+spd+'</div></div>'+
        '<div style="height:10px;background:#eee;border-radius:6px;margin-top:10px;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:var(--yellowln,#f5b100);transition:width .25s"></div></div>';
      b.appendChild(pcard);
    } else if(prog.state!=='error'&&prog.state!=='aborted'&&prog.state!=='completed'){
      // Vorbereitungsphase: unbestimmter Balken
      const map={connecting:'Verbinde mit Melder …',starting:'DFU wird gestartet …',bootloader:'Melder wechselt in den Bootloader …',validating:'Firmware wird geprüft …'};
      const pcard=el('div','card col');
      pcard.innerHTML='<div class="nm">'+(map[prog.state]||prog.state)+'</div>'+
        '<div style="height:10px;background:#eee;border-radius:6px;margin-top:10px;overflow:hidden"><div class="dfu-indet"></div></div>';
      b.appendChild(pcard);
    } else if(prog.state==='completed'){
      b.appendChild(el('div','card col','<div class="nm" style="color:#2fb457">✓ Firmware erfolgreich eingespielt</div><div class="meta" style="margin-top:4px">Der Melder startet neu. Danach kann er wieder verbunden werden.</div>'));
    }

    // Fehler/Abbruch – prominent mit Klartext-Hinweis
    if(prog.state==='error'){
      const ec=el('div','card col'); ec.style.border='1.5px solid #e8503a';
      ec.innerHTML='<div class="nm" style="color:#e8503a">✕ Fehler beim Update</div>'+
        '<div class="meta" style="margin-top:6px"><b>Code '+prog.code+'</b>'+(prog.message?': '+prog.message:'')+'</div>'+
        '<div class="meta" style="margin-top:6px;color:#444">'+dfuErrorHint(prog.code)+'</div>';
      b.appendChild(ec);
    }
    if(prog.state==='aborted') b.appendChild(el('div','card col','<div class="nm" style="color:#e8503a">Update abgebrochen</div><div class="meta" style="margin-top:4px">Der Melder kann unvollständig sein – Update erneut starten, nicht stromlos lassen.</div>'));

    // Schritt-Timeline – zeigt, wo es gerade steht bzw. hängt
    b.appendChild(el('div','grp','Ablauf'));
    const done=new Set((state.dfuLog||[]).map(x=>x.state));
    const order=DFU_STEPS.map(s=>s[0]);
    const curIdx=order.indexOf(prog.state);
    const tl=el('div','card col');
    DFU_STEPS.forEach(([st,lbl],i)=>{
      let icon,col;
      if(prog.state==='error'||prog.state==='aborted'){ if(i<curIdx||done.has(st)){icon='✓';col='#2fb457';} else if(order.indexOf(prog.state)===-1&&i===curIdx){icon='●';col='#e8503a';} else {icon='○';col='#bbb';} }
      else if(st===prog.state){ icon=(st==='completed')?'✓':'◐'; col=(st==='completed')?'#2fb457':'#f5b100'; }
      else if(done.has(st)||(curIdx>-1&&i<curIdx)){ icon='✓'; col='#2fb457'; }
      else { icon='○'; col='#bbb'; }
      const extra=(st==='progress'&&(done.has('progress')||st===prog.state))?(' · '+(prog.state==='progress'?prog.percent+'%':'100%')):'';
      const r=el('div'); r.style.cssText='display:flex;align-items:center;gap:10px;padding:5px 0';
      r.innerHTML='<span style="width:18px;text-align:center;color:'+col+';font-weight:700">'+icon+'</span><span style="font-size:14px;color:'+(col==='#bbb'?'#aaa':'#1b1b1b')+'">'+lbl+extra+'</span>';
      tl.appendChild(r);
    });
    b.appendChild(tl);

    if(running){ const ab=el('button','btnline','Update abbrechen'); ab.onclick=()=>{ if(window.NikoDfu)NikoDfu.abort(); toast('Abbruch angefordert …'); }; b.appendChild(ab); }
    if(prog.state==='completed'){ const ok=el('button','done','Fertig'); ok.onclick=()=>{ state.dfu=null; state.dfuLog=null; state.tab=3; screenDetector(); nav('s-detector'); }; b.appendChild(ok); }
    if(prog.state==='error'||prog.state==='aborted'){ const rt=el('button','btnline','Zurück'); rt.onclick=()=>{ state.dfu=null; state.dfuLog=null; screenFirmware(); }; b.appendChild(rt); }
  }

  if(!running){
    if(!state.fw) state.fw={ver:FW_DEFAULT_VER,offline:true,step:'check'};
    const ver=state.fw.ver||FW_DEFAULT_VER, key=fwKey(ver);
    const hasOff=!!(window.NikoDfu&&NikoDfu.offlineHas&&NikoDfu.offlineHas(key));
    let step=state.fw.step||(hasOff?'ready':'check');

    const fwNative = window.NikoCloud && NikoCloud.fwDownload && window.NikoDfu && NikoDfu.offlineHas && NikoDfu.offlinePath;
    if(!window.NikoDfu){
      b.appendChild(el('div','card col','<div class="nm">Nur in der App</div><div class="meta" style="margin-top:4px">Firmware-Update ist nur in der App verfügbar (nicht in der Web-Vorschau).</div>'));
      s.appendChild(b); return;
    }
    if(!fwNative){
      b.appendChild(el('div','card col','<div class="nm">App aktualisieren</div><div class="meta" style="margin-top:4px">Der neue Firmware-Ablauf braucht die aktuelle App-Version. Bitte die neueste APK installieren.</div>'));
      s.appendChild(b); return;
    }

    b.appendChild(el('div','grp','Firmware'));
    const verLabel=fwRealLabel()||(step==='checking'?'wird geprüft …':'neueste');
    const vc=el('div','card flat'); vc.innerHTML='<div class="gr"><div class="nm">Firmware-Version</div></div><div class="val">'+verLabel+(hasOff?'  ·  offline ✓':'')+'</div>'; b.appendChild(vc);

    if(step==='checking'||step==='check'){
      b.appendChild(el('div','card col','<div class="nm">Version wird geprüft …</div><div style="height:10px;background:#eee;border-radius:6px;margin-top:10px;overflow:hidden"><div class="dfu-indet"></div></div>'));
    }
    else if(step==='downloading'){
      b.appendChild(el('div','card col','<div class="nm">Firmware wird geladen …</div><div style="height:10px;background:#eee;border-radius:6px;margin-top:10px;overflow:hidden"><div class="dfu-indet"></div></div>'));
    }
    else if(step==='error'){
      const ec=el('div','card col'); ec.style.border='1.5px solid #e8503a';
      ec.innerHTML='<div class="nm" style="color:#e8503a">Problem</div><div class="meta" style="margin-top:6px">'+(state.fw.msg||'Unbekannter Fehler')+'</div>';
      b.appendChild(ec);
      const rb=el('button','btnline','Erneut versuchen'); rb.onclick=()=>fwCheck(); b.appendChild(rb);
    }
    else if(step==='need'){
      const oc=el('label','card'); oc.style.cssText='display:flex;align-items:center;gap:12px;cursor:pointer';
      const cb=document.createElement('input'); cb.type='checkbox'; cb.checked=(state.fw.offline!==false); cb.style.cssText='width:20px;height:20px;flex:0 0 auto';
      cb.onchange=()=>{ state.fw.offline=cb.checked; };
      const lbl=el('div','','<div class="nm">Offline speichern</div><div class="meta">Damit du es nicht jedes Mal neu laden musst.</div>');
      oc.appendChild(cb); oc.appendChild(lbl); b.appendChild(oc);
      const dlb=el('button','done','Firmware herunterladen'); dlb.onclick=()=>fwDownload(); b.appendChild(dlb);
    }
    else if(step==='ready'){
      b.appendChild(el('div','card col','<div class="nm" style="color:#2fb457">✓ Firmware geladen</div><div class="meta" style="margin-top:4px">'+verLabel+' liegt offline bereit.</div>'));
      b.appendChild(el('div','banner','<span>⚠︎ Cypress-Flasher im Test – nur Opfer-Melder, Strom nicht trennen.</span>'));
      // Komfortweg: die App versetzt den Melder selbst in den Bootloader (JumpToBoot)
      if(window.NikoCyDfu&&NikoCyDfu.jumpToBoot){
        b.appendChild(el('div','grp','Einfach (App macht alles)'));
        const jb=el('button','done','① Melder in Bootloader versetzen'); jb.onclick=()=>{ state.cyjump={state:'connecting',d:d,key:key}; renderFw(); NikoCyDfu.jumpToBoot(d.address); }; b.appendChild(jb);
        if(state.cyjump){ const m={connecting:'Verbinde mit Melder …',handshake:'Handshake …',status:'Status gelesen',jumping:'Sende JumpToBoot …',done:'Melder rebootet in den Bootloader …'}; const sb=(state.cyjump.st!=null&&state.cyjump.st>=0)?(' · Status 0x'+state.cyjump.st.toString(16)):''; b.appendChild(el('div','hint',(m[state.cyjump.state]||state.cyjump.state)+sb+(state.cyjump.err?(' – '+state.cyjump.err):''))); }
        b.appendChild(el('div','hint','Wichtig: Melder vorher kurz STROMLOS machen und wieder einschalten, dann sofort ① antippen (nur frisch eingeschaltet = Status 0x01 ist der Jump möglich). Danach automatisch ② testen und ③ flashen – ohne Original-App.'));
      }
      if(window.NikoCyDfu&&NikoCyDfu.testConnect){
        b.appendChild(el('div','grp','Direkt (diese MAC: '+(d.address||'?')+')'));
        const tb=el('button','btnline','Bootloader testen (sicher – kein Schreiben)'); tb.onclick=()=>{ toast('Teste Bootloader …'); NikoCyDfu.testConnect(d.address); }; b.appendChild(tb);
        const fb=el('button','done','Flashen (Cypress)'); fb.onclick=()=>cypressFlash(d.address,key); b.appendChild(fb);
      }
      if(window.NikoCyDfu&&NikoCyDfu.scanBootloader){
        b.appendChild(el('div','grp','Oder per Scan'));
        const sb=el('button','btnline','Melder im Bootloader suchen'); sb.onclick=()=>cyScanStart(d,key); b.appendChild(sb);
      }
      b.appendChild(el('div','hint','Manuell: Melder ist schon im Bootloader (meldet sich als „Niko Boot“) → „Melder im Bootloader suchen“ → „Testen“ (sicher). Klappt die Verbindung + Silicon-ID, dann „Flashen“.'));
      if(hasOff){ const del=el('button','btnline','Offline-Kopie löschen'); del.onclick=()=>{ NikoDfu.offlineDelete(key); state.fw.step='need'; state.fw.info=null; fwCheck(); }; b.appendChild(del); }
    }

    const adv=el('div','linklt','Andere Version …'); adv.style.marginTop='10px';
    adv.onclick=()=>fwVersionPicker();
    b.appendChild(adv);

    if(window.NikoDfu&&NikoDfu.inspectZip&&hasOff){
      const insp=el('div','linklt','Firmware-Paket prüfen (Diagnose)'); insp.style.marginTop='6px';
      insp.onclick=()=>{ try{ const r=JSON.parse(NikoDfu.inspectZip(key)); modalInfo('Firmware-Paket','<div style="font-size:12px;word-break:break-all;line-height:1.5"><b>Größe:</b> '+(r.bytes||'—')+' B<br><b>Dateien:</b> '+(r.entries||r.error||'—')+'<br><br><b>manifest.json:</b><br>'+(r.manifest||'—')+'</div>'); }catch(e){ toast('Diagnose fehlgeschlagen'); } };
      b.appendChild(insp);
    }

    if(step==='check'){ setTimeout(()=>{ if(state.fw&&state.fw.step==='check')fwCheck(); },30); }
  }
  s.appendChild(b);
}
on('dfu',o=>{ state.dfu=Object.assign({},o); state.dfu.t=Date.now();
  if(!state.dfuLog)state.dfuLog=[];
  const last=state.dfuLog[state.dfuLog.length-1];
  if(o.state==='progress'){ if(last&&last.state==='progress'){ last.percent=o.percent; last.part=o.part; last.total=o.total; last.speed=o.speed; last.t=Date.now(); } else state.dfuLog.push(Object.assign({t:Date.now()},o)); }
  else if(!last||last.state!==o.state) state.dfuLog.push(Object.assign({t:Date.now()},o));
  if(['starting','connecting'].includes(o.state)&&(!last)) state.dfuStart=Date.now();
  if($('#s-firmware').classList.contains('on'))screenFirmware();
  if(o.state==='completed'){ toast('Firmware-Update fertig');
    // Offline-Kopie entfernen, wenn der Haken nicht gesetzt war
    if(state.fw && state.fw.offline===false && window.NikoDfu && NikoDfu.offlineDelete){ try{ NikoDfu.offlineDelete(fwKey(state.fw.ver||FW_DEFAULT_VER)); }catch(_){} }
  }
  if(o.state==='error')toast('DFU-Fehler: '+(o.message||o.code)); if(o.state==='aborted')toast('DFU abgebrochen'); });

on('manual',o=>{
  if(o.state==='done') toast('Handbuch offline gespeichert ('+Math.round((o.bytes||0)/1024)+' KB)');
  else if(o.state==='error') toast('Handbuch nicht gefunden'+(o.status&&o.status>0?(' (HTTP '+o.status+')'):''));
  if($('#s-detector').classList.contains('on'))screenDetector();
});

/* Nordic-DFU-Schritte in Reihenfolge + Klartext */
const DFU_STEPS=[['connecting','Verbinden'],['starting','DFU starten'],['bootloader','Bootloader aktivieren'],['progress','Firmware übertragen'],['validating','Firmware prüfen'],['completed','Fertig – Neustart']];
function dfuErrorHint(code){
  const c=parseInt(code);
  if(c===4097) return 'Firmware-Datei nicht gefunden – erneut herunterladen.';
  if(c===-1) return 'Firmware-ZIP fehlt lokal – erneut laden.';
  if(c===4098||c===4099) return 'Das Firmware-Paket passt nicht zu diesem Melder-Update-Verfahren (Formatfehler). Diese Melder nutzen Niko/Arendis eigenes DFU-Format – das Flashen muss darauf umgestellt werden (in Arbeit).';
  if(c===10||c===133) return 'Verbindung zum Melder verloren – näher herangehen, Störquellen vermeiden, erneut versuchen.';
  if(c>=0x2000&&c<0x4000) return 'Melder hat die Firmware abgelehnt (Remote-DFU-Fehler) – nur passende Niko-Firmware verwenden.';
  if(c===4096) return 'Gerät nicht gefunden – Melder evtl. schon im Bootloader; Strom kurz trennen und erneut.';
  return 'Erneut versuchen; bleibt es, Melder kurz stromlos machen.';
}

/* =================== Boot =================== */
function initScreens(){
  state.account=loadAccount();
  const first = state.account ? 's-start' : 's-login';
  const ids=['s-login','s-start','s-scan','s-connecting','s-confirm','s-detector','s-firmware','s-cloud','s-demopick','s-democfg','s-urcpick','s-urcctl','s-update'];
  const app=$('#app'); ids.forEach(id=>{ const d=el('div','screen'+(id===first?' on':'')); d.id=id; app.appendChild(d); });
  $('#s-connecting').innerHTML='<div class="body" style="justify-content:center;align-items:center;gap:16px;padding-bottom:120px"><div class="spin"></div><div class="nm">Mit dem Melder verbinden …</div><div class="hint">Bitte kurz warten</div></div>';
}
window.nikoBack = function(){
  if($('#s-login').classList.contains('on'))return false;
  if($('#s-start').classList.contains('on'))return false;
  if($('#s-detector').classList.contains('on')){ if(state.dev)state.dev.disconnect(); backToScan(); return true; }
  if($('#s-urcctl').classList.contains('on')){ if(state.demoMode){state.demoMode=false;nav('s-demopick');screenDemoPick();}else nav('s-urcpick'); return true; }
  if($('#s-urcpick').classList.contains('on')){ try{if(state.urc){state.urc.disconnect();state.urc=null;}}catch(e){} nav('s-start'); return true; }
  if($('#s-scan').classList.contains('on')){
    if(state.pending){ try{state.pending.disconnect();}catch(e){} state.pending=null; state.selAddr=null; state.selState=null; renderScan(); return true; }
    stopScan(); nav('s-start'); return true;
  }
  if($('#s-cloud').classList.contains('on')||$('#s-firmware').classList.contains('on')||$('#s-update').classList.contains('on')||$('#s-demopick').classList.contains('on')){ nav('s-start'); return true; }
  nav('s-start'); return true;
};

// Niko-Portal-API aus dem Mitschnitt verdrahtet (Basic-Auth, JSON-Login)
function configureCloud(){
  if(!window.NikoCloud||!NikoCloud.configure)return;
  try{ NikoCloud.configure(JSON.stringify({
    baseUrl:'https://detectortoolportal.niko.eu',
    loginPath:'/api/Account/Login',
    loginJson:true, authScheme:'Basic', tokenField:'jwt',
    userField:'email', passField:'password',
    userAgent:'RestSharp/112.1.0.0'
  })); }catch(e){}
}
// Beim Verlassen/Schließen der App Verbindung trennen → Melder-LED geht aus (wie im Original)
function disconnectAll(){
  try{ if(state.dev){state.dev.disconnect();} }catch(e){}
  try{ if(state.pending && state.pending!==state.dev){state.pending.disconnect();} }catch(e){}
}
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') disconnectAll(); });
window.addEventListener('pagehide',disconnectAll);

window.addEventListener('DOMContentLoaded',()=>{ configureCloud(); initScreens(); screenStart(); if(!state.account) screenLogin(); });

/* =================== DALI-Inbetriebnahme-Wizard =================== */
function openDaliWizard(d){
  if(!d.wz) d.wz={ step:'behaviour', behaviour:'zones', zoneCount:2, curZone:null,
    assign:{1:[],2:[],3:[],4:[],muz:[]} };
  const w=d.wz;
  let ov=$('#dz'); if(ov) ov.remove();
  ov=el('div','dz'); ov.id='dz'; document.body.appendChild(ov);
  const zoneKeys=()=>{ const a=[]; for(let i=1;i<=w.zoneCount;i++)a.push(String(i)); a.push('muz'); return a; };
  const zoneLabel=k=>k==='muz'?'Multi-Zone':'Zone '+k;
  const close=()=>{ ov.remove(); if($('#s-detector').classList.contains('on'))screenDetector(); };

  function head(title){ return `<div class="dz-hd"><span class="ic" id="dzback">‹</span><span class="ic" id="dzx">✕</span></div>`+
    `<div class="dz-pt">${d.name||'P48MR'} · DALI-2, Master</div><div class="dz-h1">${title}</div>`; }

  function render(){
    ov.innerHTML='';
    if(w.step==='behaviour'){
      ov.innerHTML=head('Melder- &amp; Lichtverhalten')+
        `<div class="dz-sub">Legen Sie das grundlegende Verhalten von Melder und Licht fest</div>`+
        `<div class="dz-body">
          <div class="dz-radio${w.behaviour==='zones'?' sel':''}" data-b="zones"><div class="dz-dot"></div><div><div class="dz-rt">Zonen</div><div class="dz-rm">Jede Zone hat ein eigenes Verhalten</div></div></div>
          <div class="dz-radio${w.behaviour==='broadcast'?' sel':''}" data-b="broadcast"><div class="dz-dot"></div><div><div class="dz-rt">Broadcast</div><div class="dz-rm">Alle Geräte haben dasselbe Verhalten</div></div></div>
        </div><button class="dz-btn" id="dznext">Weiter</button>`;
      ov.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{ w.behaviour=e.dataset.b; render(); });
      ov.querySelector('#dznext').onclick=()=>{ w.step = w.behaviour==='zones'?'zones':'assign'; if(w.behaviour==='broadcast')w.zoneCount=1; render(); };
    }
    else if(w.step==='zones'){
      let rows=''; [1,2,3,4].forEach(n=>{ rows+=`<div class="dz-radio${w.zoneCount===n?' sel':''}" data-z="${n}"><div class="dz-dot"></div><div class="dz-rt">${n} ${n===1?'Zone':'Zonen'}</div></div>`; });
      ov.innerHTML=head('Anzahl der Zonen')+
        `<div class="dz-sub">Wie viele Tageslichtzonen möchten Sie mit diesem Melder steuern?</div>`+
        `<div class="dz-body">${rows}</div><button class="dz-btn" id="dznext">Weiter</button>`;
      ov.querySelectorAll('[data-z]').forEach(e=>e.onclick=()=>{ w.zoneCount=+e.dataset.z; render(); });
      ov.querySelector('#dznext').onclick=()=>{ w.step='assign'; render(); };
    }
    else if(w.step==='assign'){
      let cards=''; zoneKeys().forEach(k=>{ const n=w.assign[k].length;
        cards+=`<div class="dz-card" data-zone="${k}"><div class="dz-pwr${n?' on':''}" data-pwr="${k}">⏻</div><div class="dz-cg"><div class="dz-cn">${zoneLabel(k)}</div><div class="dz-cm">${n?n+' Gerät'+(n>1?'e':'')+' zugewiesen':'Keine Geräte'}</div></div><div class="dz-chev">›</div></div>`; });
      cards+=`<div class="dz-card" data-cat="hvac"><div class="dz-ci">♨</div><div class="dz-cg"><div class="dz-cn">HVAC</div><div class="dz-cm">Nicht genutzt</div></div><div class="dz-chev">›</div></div>`;
      cards+=`<div class="dz-card" data-cat="standby"><div class="dz-ci">⏱</div><div class="dz-cg"><div class="dz-cn">Standby-Minimierung</div><div class="dz-cm">Nicht genutzt</div></div><div class="dz-chev">›</div></div>`;
      cards+=`<div class="dz-card" data-cat="230v"><div class="dz-ci">💡</div><div class="dz-cg"><div class="dz-cn">230-V-Beleuchtung</div><div class="dz-cm">Nicht genutzt</div></div><div class="dz-chev">›</div></div>`;
      ov.innerHTML=head('Geräte zuweisen')+
        `<div class="dz-sub">Wählen Sie eine Zone. Tippen Sie auf ⏻, um die zugewiesenen Geräte einzuschalten.</div>`+
        `<div class="dz-body">${cards}</div><button class="dz-btn" id="dndone">Fertig</button>`;
      ov.querySelectorAll('[data-zone]').forEach(e=>e.onclick=(ev)=>{ if(ev.target.dataset.pwr)return; w.curZone=e.dataset.zone; w.step='assignZone'; render(); });
      ov.querySelectorAll('[data-pwr]').forEach(e=>e.onclick=(ev)=>{ ev.stopPropagation(); const k=e.dataset.pwr; const list=w.assign[k];
        if(!list.length){ toast('Keine Geräte in dieser Zone'); return; } const zn=k==='muz'?6:+k; d.daliZone(zn,1,0); toast(zoneLabel(k)+' ein'); });
      ov.querySelector('#dndone').onclick=close;
    }
    else if(w.step==='assignZone'){
      const k=w.curZone; const zn=k==='muz'?6:+k; const list=w.assign[k];
      let dev='';
      if(d.gearList && d.gearList.length){
        dev=`<div class="dz-grp"><span>Verfügbare Geräte</span><span class="sel-all" id="selall">Alle wählen</span></div>`;
        d.gearList.forEach(g=>{ const on=list.indexOf(g.addr)>=0;
          dev+=`<div class="dz-card"><div class="dz-pwr" data-id="${g.addr}">⏻</div><div class="dz-cg"><div class="dz-cn">A${g.addr} · ${g.type||'Gerät'}</div><div class="dz-cm">tippen → Leuchte leuchtet auf</div></div><div class="dz-box${on?' on':''}" data-sel="${g.addr}">${on?'✓':''}</div></div>`; });
      } else {
        dev=`<div class="dz-grp"><span>Gerät per Kurzadresse</span></div>`+
          `<input class="dz-inp" id="adr" type="number" placeholder="Kurzadresse (0–63)">`+
          `<div style="display:flex;gap:8px;margin-top:8px"><button class="dz-btn" style="position:static;transform:none;padding:11px 0;flex:1;font-size:13px" id="idf">Identifizieren</button>`+
          `<button class="dz-btn" style="position:static;transform:none;padding:11px 0;flex:1;font-size:13px;background:#2a2a30;color:#fff" id="addz">Dieser Zone zuweisen</button></div>`;
      }
      let assigned=''; if(list.length){ assigned=`<div class="dz-grp">Zugewiesen</div>`;
        list.forEach(a=>{ assigned+=`<div class="dz-card"><div class="dz-pwr" data-id="${a}">⏻</div><div class="dz-cg"><div class="dz-cn">A${a}</div></div><div class="dz-box on" data-rem="${a}">✕</div></div>`; }); }
      ov.innerHTML=head('Geräte für '+zoneLabel(k)+' wählen')+
        `<div class="dz-body"><div class="dz-card" style="border-color:#F2C200"><div class="dz-ci" style="background:#2a2708">▦</div><div class="dz-cg"><div class="dz-cn">${zoneLabel(k)}</div></div></div>`+
        `<button class="dz-btn" style="position:static;transform:none;width:100%;margin:4px 0 2px;background:#1C1C20;color:#fff;border:1px solid #2C2C31;font-size:13px" id="scan">Geräte am Bus suchen / Liste lesen</button>`+
        ((d.dbRaw && (!d.gearList||!d.gearList.length))?`<div class="dz-note" style="color:#d9a53a">0 Geräte in der Datenbank – falls DALI-Leuchten angeschlossen sind, zuerst kommissionieren:</div><button class="dz-btn" style="position:static;transform:none;width:100%;margin:6px 0 2px;background:#3a2a0a;color:#F2C200;border:1px solid #5a4410;font-size:13px" id="commission">DALI neu kommissionieren</button>`:'')+
        (d.dbRaw?`<div class="dz-log">DB: ${hex(d.dbRaw)}${d.gearList?' · '+d.gearList.length+' Gerät(e)':''}</div>`:'')+
        dev+assigned+
        `<div class="dz-note">Über ⏻ leuchtet genau diese Leuchte – so sehen Sie im Raum, welche Lampe welche Adresse ist. Format der automatischen Liste bestätige ich anhand des „Liste lesen“-Logs.</div></div>`+
        `<button class="dz-btn" id="zdone">Fertig</button>`;
      ov.querySelector('#scan').onclick=()=>{ toast('Lese Geräte-Datenbank …'); daliEnumerate(d,()=>{ toast((d.gearList?d.gearList.length:0)+' Gerät(e) gefunden'); render(); }); };
      const cm=ov.querySelector('#commission'); if(cm) cm.onclick=()=>{ toast('Kommissionierung läuft (einige Sekunden) …'); d.daliCommission(1).then(()=>{ setTimeout(()=>daliEnumerate(d,()=>{ toast((d.gearList?d.gearList.length:0)+' Gerät(e)'); render(); }),4000); }); };
      const idEl=ov.querySelector('#idf'); if(idEl) idEl.onclick=()=>{ const s=parseInt(ov.querySelector('#adr').value); if(isNaN(s)){toast('Kurzadresse?');return;} d.daliDeviceCtrl(s,4,0); toast('Identify an A'+s); };
      const addEl=ov.querySelector('#addz'); if(addEl) addEl.onclick=()=>{ const s=parseInt(ov.querySelector('#adr').value); if(isNaN(s)){toast('Kurzadresse?');return;} if(list.indexOf(s)<0)list.push(s); d.daliAssign(s,zn,k==='muz'); toast('A'+s+' → '+zoneLabel(k)); render(); };
      ov.querySelectorAll('[data-id]').forEach(e=>e.onclick=()=>{ const s=+e.dataset.id; d.daliDeviceCtrl(s,4,0); toast('Identify an A'+s); });
      ov.querySelectorAll('[data-sel]').forEach(e=>e.onclick=()=>{ const s=+e.dataset.sel; const i=list.indexOf(s); if(i<0){list.push(s);d.daliAssign(s,zn,k==='muz');}else list.splice(i,1); render(); });
      ov.querySelectorAll('[data-rem]').forEach(e=>e.onclick=()=>{ const s=+e.dataset.rem; const i=list.indexOf(s); if(i>=0)list.splice(i,1); render(); });
      const sa=ov.querySelector('#selall'); if(sa) sa.onclick=()=>{ d.gearList.forEach(g=>{ if(list.indexOf(g.addr)<0){list.push(g.addr);d.daliAssign(g.addr,zn,k==='muz');} }); render(); };
      ov.querySelector('#zdone').onclick=()=>{ w.step='assign'; render(); };
    }
    // Zurück / Schließen
    const bk=ov.querySelector('#dzback'); if(bk) bk.onclick=()=>{
      if(w.step==='zones')w.step='behaviour';
      else if(w.step==='assign')w.step=(w.behaviour==='zones'?'zones':'behaviour');
      else if(w.step==='assignZone')w.step='assign';
      else { close(); return; } render(); };
    const xx=ov.querySelector('#dzx'); if(xx) xx.onclick=close;
  }
  render();
}
