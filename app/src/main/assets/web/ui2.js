/* ===== Daten + Demo/URC/Update ===== */
const DETECTORS=[{"id":1,"name":"353-600021","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"P41MR","mount":"flushMountingBox"},{"id":2,"name":"353-600121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42MR","mount":"flushMountingBox"},{"id":3,"name":"353-601021","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"P41MR","mount":"flushMounting"},{"id":4,"name":"353-601121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42MR","mount":"flushMounting"},{"id":5,"name":"353-601221","fam":"230VDectector","type":"detectorTypeMaster","out":"twoChannel","short":"P42MR","mount":"flushMounting"},{"id":6,"name":"353-602021","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"P41MR","mount":"surfaceMounting"},{"id":7,"name":"353-602121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42MR","mount":"surfaceMounting"},{"id":8,"name":"353-602221","fam":"230VDectector","type":"detectorTypeMaster","out":"twoChannel","short":"P42MR","mount":"surfaceMounting"},{"id":9,"name":"353-650021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46MR","mount":"flushMountingBox"},{"id":10,"name":"353-650321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47MR","mount":"flushMountingBox"},{"id":11,"name":"353-651021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46MR","mount":"flushMounting"},{"id":12,"name":"353-651321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47MR","mount":"flushMounting"},{"id":13,"name":"353-651421","fam":"dali2Detector","type":"detectorTypeMaster","out":"daliComfort","short":"P48MR","mount":"flushMounting"},{"id":14,"name":"353-652021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46MR","mount":"surfaceMounting"},{"id":15,"name":"353-652321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47MR","mount":"surfaceMounting"},{"id":16,"name":"353-652421","fam":"dali2Detector","type":"detectorTypeMaster","out":"daliComfort","short":"P48MR","mount":"surfaceMounting"},{"id":17,"name":"353-700021","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"P41LR","mount":"flushMountingBox"},{"id":18,"name":"353-700121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42LR","mount":"flushMountingBox"},{"id":19,"name":"353-701021","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"P41LR","mount":"flushMounting"},{"id":20,"name":"353-701121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42LR","mount":"flushMounting"},{"id":21,"name":"353-701221","fam":"230VDectector","type":"detectorTypeMaster","out":"twoChannel","short":"P42LR","mount":"flushMounting"},{"id":22,"name":"353-702021","fam":"230VDectector","type":"detectorTypeSlave","out":"oneChannel","short":"P41LR","mount":"surfaceMounting"},{"id":23,"name":"353-702121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42LR","mount":"surfaceMounting"},{"id":24,"name":"353-702221","fam":"230VDectector","type":"detectorTypeMaster","out":"twoChannel","short":"P42LR","mount":"surfaceMounting"},{"id":25,"name":"353-750021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46LR","mount":"flushMountingBox"},{"id":26,"name":"353-750321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47LR","mount":"flushMountingBox"},{"id":27,"name":"353-751021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46LR","mount":"flushMounting"},{"id":28,"name":"353-751321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47LR","mount":"flushMounting"},{"id":29,"name":"353-751421","fam":"dali2Detector","type":"detectorTypeMaster","out":"daliComfort","short":"P48LR","mount":"flushMounting"},{"id":30,"name":"353-752021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46LR","mount":"surfaceMounting"},{"id":31,"name":"353-752321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47LR","mount":"surfaceMounting"},{"id":32,"name":"353-752421","fam":"dali2Detector","type":"detectorTypeMaster","out":"daliComfort","short":"P48LR","mount":"surfaceMounting"},{"id":33,"name":"353-802011","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"M41HC","mount":"surfaceMounting"},{"id":34,"name":"353-802111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42HC","mount":"surfaceMounting"},{"id":35,"name":"353-852011","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"M46HC","mount":"surfaceMounting"},{"id":36,"name":"353-852411","fam":"dali2Detector","type":"detectorTypeMaster","out":"daliComfort","short":"M48HC","mount":"surfaceMounting"},{"id":37,"name":"353-602111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42MR","mount":"surfaceMounting"},{"id":38,"name":"353-702111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42LR","mount":"surfaceMounting"},{"id":39,"name":"353-600111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42MR","mount":"flushMountingBox"},{"id":40,"name":"353-601111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42MR","mount":"flushMounting"},{"id":41,"name":"353-700111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42LR","mount":"flushMountingBox"},{"id":42,"name":"353-701111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42LR","mount":"flushMounting"},{"id":43,"name":"353-650521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49MR","mount":"flushMountingBox"},{"id":44,"name":"353-651521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49MR","mount":"flushMountingBox"},{"id":45,"name":"353-652521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49MR","mount":"surfaceMounting"},{"id":46,"name":"353-750521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49LR","mount":"flushMountingBox"},{"id":47,"name":"353-751521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49LR","mount":"flushMountingBox"},{"id":48,"name":"353-752521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49LR","mount":"surfaceMounting"},{"id":49,"name":"353-852511","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"M49HC","mount":"surfaceMounting"}];
const SG360=[{"type":30,"nr":26003,"grp":"Detectors Ceiling","color":"812d00","de":"SG360 DALI Master 16m"},{"type":31,"nr":41657,"grp":"Detectors Ceiling","color":"812d00","de":"SG360 DALI Master A-Basic"},{"type":32,"nr":41751,"grp":"Detectors Ceiling","color":"812d00","de":"SG360 DALI Master A-Comfort AP"},{"type":33,"nr":41721,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master Duo 24m"},{"type":0,"nr":25475,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Dualtec Master"},{"type":3,"nr":25466,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master 30m"},{"type":4,"nr":25467,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master RA 30m"},{"type":5,"nr":25456,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master 16m"},{"type":6,"nr":25457,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master RA 16m"},{"type":7,"nr":25451,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master PF 16m"},{"type":8,"nr":25463,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master PF RA 16m"},{"type":10,"nr":25465,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz RA 30m"},{"type":9,"nr":25470,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz 30m"},{"type":11,"nr":25450,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Plus Präsenz 16m"},{"type":12,"nr":25460,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Plus Präsenz RA 16m"},{"type":14,"nr":25471,"grp":"Detectors Ceiling","color":"0090d7","de":"Hokuspokus Präsenz DA"},{"type":13,"nr":25478,"grp":"Detectors Ceiling","color":"0090d7","de":"Hokuspokus Präsenz"},{"type":15,"nr":25170,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz EB"},{"type":36,"nr":25468,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz 24V, 16 m"},{"type":19,"nr":25050,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Premium AP"},{"type":17,"nr":25060,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Premium UP"},{"type":18,"nr":25065,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Premium UP RA"},{"type":20,"nr":25000,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Plus"},{"type":21,"nr":25340,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Plus RA"},{"type":22,"nr":25005,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Korridor"},{"type":16,"nr":25480,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Mini"},{"type":37,"nr":25500,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Plus 24V, 16 m"},{"type":34,"nr":25380,"grp":"Wall Switch","color":"4faee4","de":"SG180 Präsenz Master"},{"type":35,"nr":25384,"grp":"Wall Switch","color":"4faee4","de":"SG180 Zero Standbyy"},{"type":24,"nr":25210,"grp":"Detectors Wall","color":"4faee4","de":"SG300 Präsenz UP"},{"type":23,"nr":25395,"grp":"Detectors Wall","color":"4faee4","de":"SG300 Präsenz UP Max"},{"type":28,"nr":25100,"grp":"Detectors Wall","color":"4faee4","de":"SG300 WM IR"},{"type":26,"nr":25230,"grp":"Detectors Wall","color":"4faee4","de":"SG300 UP IP55"},{"type":27,"nr":25235,"grp":"Detectors Wall","color":"4faee4","de":"SG300 AP IP55"},{"type":25,"nr":25290,"grp":"Detectors Wall","color":"4faee4","de":"SG300 UP"},{"type":29,"nr":25490,"grp":"Detectors Wall","color":"4faee4","de":"SG300 Mini-Wall"},{"type":38,"nr":25393,"grp":"Detectors Wall","color":"4faee4","de":"SG300 Präsenz UP PMI"},{"type":39,"nr":26250,"grp":"Detectors Outdoor","color":"01737e","de":"SG2100 IR"},{"type":2,"nr":26450,"grp":"Detectors Outdoor","color":"01737e","de":"SG3100"},{"type":40,"nr":24110,"grp":"Detectors Outdoor","color":"01737e","de":"SG3100 24V"},{"type":1,"nr":26550,"grp":"Detectors Outdoor","color":"01737e","de":"SG4000-120"},{"type":1,"nr":26560,"grp":"Detectors Outdoor","color":"01737e","de":"SG4000-240"},{"type":1,"nr":26570,"grp":"Detectors Outdoor","color":"01737e","de":"SG4000-300"}];

/* =================== Demo =================== */
function screenDemoPick(){
  const s=$('#s-demopick'); s.innerHTML='';
  s.appendChild(topBar('Demo-Modus',{x:()=>nav('s-start'),sub:'Meldertyp wählen · kein Gerät nötig'}));
  const b=el('div','body');
  b.appendChild(el('div','banner','🧪 Alles simuliert wie am echten Melder'));
  const groups={'230VDectector':'230 V Melder','dali2Detector':'DALI-2 Melder','dali2DetectorBMS':'DALI-2 BMS'};
  const seen=new Set();
  Object.keys(groups).forEach(g=>{
    const list=DETECTORS.filter(d=>d.fam===g); if(!list.length)return;
    b.appendChild(el('div','grp',groups[g]));
    list.forEach(d=>{ const key=d.short+d.out; if(seen.has(key))return; seen.add(key);
      const typ=d.type.replace('detectorType','');
      b.appendChild(row(IC.det,d.short+' · '+typ,d.name+(d.out?' · '+d.out:''),'›',()=>{ state.demo={det:d,cfg:{lux:5,time:6,sens:3},live:{active:true,lux:410}}; state.tab=0; screenDemoCfg(); nav('s-democfg'); }));
    });
  });
  s.appendChild(b);
}
function screenDemoCfg(){
  const m=state.demo; const s=$('#s-democfg'); s.innerHTML='';
  const tabs=['Status','Feintuning'];
  s.appendChild(topBar(m.det.short+' · Demo',{x:()=>nav('s-demopick'),tabs,activeTab:state.tab,onTab:i=>{state.tab=i;screenDemoCfg();}}));
  const b=el('div','body');
  b.appendChild(el('div','banner','🧪 Demo · Werte wie bei echtem Melder'));
  if(state.tab===0){
    const pct=m.live.active?72:8, col=m.live.active?'var(--green)':'#c9c9c9';
    const ring=el('div','card col center'); ring.innerHTML=`<div class="ring" style="background:conic-gradient(${col} ${pct}%,#e7e7e7 0)"><b>${m.live.active?'Aktiv':'Ruhe'}</b></div><div class="meta" style="margin-top:4px">${m.live.active?'Präsenz erkannt':'Keine Präsenz'}</div>`;
    b.appendChild(ring);
    const mk=(n,v)=>{ const c=el('div','card flat'); c.innerHTML=`<div class="gr"><div class="nm">${n}</div></div><div class="val">${v}</div>`; return c; };
    b.appendChild(mk('Gemessener Lux', m.live.lux+' lx'));
    b.appendChild(mk('Relais', m.live.active?'EIN':'AUS'));
    b.appendChild(mk('Firmware','v2.09'));
    const t=el('button','btnline','Präsenz umschalten (Demo)'); t.onclick=()=>{ m.live.active=!m.live.active; m.live.lux=350+Math.floor(Math.random()*120); screenDemoCfg(); };
    b.appendChild(t);
  } else {
    b.appendChild(slider('Luxwert',m.cfg.lux,0,LUX.length-1,i=>LUX[i]+(LUX[i]==='∞'?'':' lx'),'20 lx','2000 · ∞',i=>{m.cfg.lux=i;}));
    b.appendChild(slider('Nachlaufzeit',m.cfg.time,0,DUR.length-1,i=>DUR[i][0],'0 s','2 h',i=>{m.cfg.time=i;}));
    b.appendChild(slider('Empfindlichkeit',m.cfg.sens,0,4,i=>SENS[i],'Aus','Max',i=>{m.cfg.sens=i;}));
  }
  s.appendChild(b);
}

/* =================== Universal RC =================== */
const URC_CMD={On:0,Off:1,Auto:2,VacationalMode:5,Test:4,Lock:7,LuxLearning:9};
function screenUrcPick(){
  const s=$('#s-urcpick'); s.innerHTML='';
  s.appendChild(topBar('Produktwahl',{x:()=>{if(state.urc)state.urc.disconnect();nav('s-start');},sub:'SG360-Melder wählen'}));
  const b=el('div','body');
  const search=el('div','card flat'); search.style.padding='10px 14px';
  const inp=document.createElement('input'); inp.placeholder='Suchen …'; inp.style.cssText='border:none;outline:none;font-size:13px;flex:1;background:none';
  search.appendChild(inp); b.appendChild(search);
  const list=el('div'); list.style.cssText='display:flex;flex-direction:column;gap:10px';
  const render=f=>{ list.innerHTML=''; SG360.filter(p=>!f||p.de.toLowerCase().includes(f)||(''+p.nr).includes(f)).forEach(p=>{
    const tech=p.color==='812d00'?'DALI':(p.de.includes('Dualtec')?'Dualtec':'PIR');
    list.appendChild(row(IC.det,p.de,p.nr+' · '+tech,'›',()=>{ state.urcProduct=p; screenUrcCtl(); nav('s-urcctl'); })); }); };
  inp.oninput=()=>render(inp.value.toLowerCase()); render('');
  b.appendChild(list); s.appendChild(b);
}
function screenUrcCtl(){
  const p=state.urcProduct; const s=$('#s-urcctl'); s.innerHTML='';
  s.appendChild(topBar(p.de,{x:()=>nav('s-urcpick'),sub:'Richte den Dongle auf den Melder und tippe Senden'}));
  const b=el('div','body');
  b.appendChild(el('div','banner','🛰 Universal RC · Infrarot über den Dongle'));
  const send=(cmd,n)=>{ if(state.urc){ state.urc.sendCommand(cmd); toast('Gesendet: '+n); } else toast('Kein Sender'); };
  [[IC.bulb,'Licht EIN','Dauerlicht',URC_CMD.On],[IC.moon,'Licht AUS','Ausschalten',URC_CMD.Off],[IC.auto,'Automatik','Normalbetrieb',URC_CMD.Auto],[IC.test,'Testmodus','Erfassung sichtbar',URC_CMD.Test],[IC.gauge,'Lux lernen','Schwelle übernehmen',URC_CMD.LuxLearning]].forEach(([ic,n,m,cmd])=>{
    const btn=el('button','pilly','Senden'); btn.onclick=()=>send(cmd,n); b.appendChild(row(ic,n,m,btn));
  });
  s.appendChild(b);
}

/* =================== Update =================== */
function screenUpdate(){
  const s=$('#s-update'); s.innerHTML='';
  s.appendChild(topBar('Einstellungen & Update',{x:()=>nav('s-start')}));
  const b=el('div','body');
  const ver = (window.NikoUpdater&&NikoUpdater.currentVersion)?NikoUpdater.currentVersion():'(Web-Vorschau)';
  b.appendChild(row(IC.gear,'Installierte Version',ver,'',null,false));
  const host=el('div'); host.id='updhost'; host.style.cssText='display:flex;flex-direction:column;gap:10px'; b.appendChild(host);
  const chk=el('button','done','Nach Update suchen');
  chk.onclick=()=>{ if(!window.NikoUpdater){toast('Nur in der App verfügbar');return;} host.innerHTML='<div class="center"><div class="spin"></div></div>'; NikoUpdater.checkForUpdate(); };
  b.appendChild(chk);
  // Token (für privates Repo)
  const tok=el('div','card col'); tok.innerHTML='<div class="nm">GitHub-Token (privates Repo)</div><div class="meta" style="margin-top:4px">Einmalig: feingranularer Read-only-Token für Updates aus dem privaten Repo.</div>';
  const inp=document.createElement('input'); inp.type='password'; inp.placeholder=(window.NikoUpdater&&NikoUpdater.hasToken&&NikoUpdater.hasToken())?'gespeichert ✓':'github_pat_…'; inp.style.cssText='border:1.5px solid #e3e3e3;border-radius:10px;padding:10px;font-size:13px;width:100%;margin-top:8px';
  const sv=el('button','btnline','Token speichern'); sv.style.marginTop='8px'; sv.onclick=()=>{ if(window.NikoUpdater&&inp.value){ NikoUpdater.setToken(inp.value); toast('Token gespeichert'); inp.value=''; inp.placeholder='gespeichert ✓'; } };
  tok.appendChild(inp); tok.appendChild(sv); b.appendChild(tok);
  b.appendChild(el('div','hint','Nach dem ersten Sideload erlaubt dein Handy der App „unbekannte Apps installieren" – danach laufen Updates per Tippen.'));

  // ---- Dev-Loop: Oberfläche vom Server laden ----
  if(window.NikoDev){
    b.appendChild(el('div','grp','Entwickler: Server-Oberfläche'));
    const built = window.__BUNDLE__?('Server-UI geladen · '+window.__BUNDLE__):'Eingebaute Oberfläche (App-Assets)';
    b.appendChild(row(IC.gear,'Aktuelle Oberfläche',built,'',null,false));
    const rl=el('button','done','Neu laden (Server-UI)'); rl.onclick=()=>{ toast('Lade Server-UI …'); NikoDev.reload(); };
    b.appendChild(rl);
    const isR=NikoDev.isRemote();
    const tg=el('button','btnline', isR?'Server-UI: AN (auf eingebaut umschalten)':'Server-UI: AUS (auf Server umschalten)');
    tg.onclick=()=>{ NikoDev.setRemote(!isR); toast('Umgeschaltet – lädt neu …'); setTimeout(()=>NikoDev.reload(),300); };
    b.appendChild(tg);
    b.appendChild(el('div','hint','Mit „Neu laden" holt die App die neueste Oberfläche aus dem Repo – so kann ich Änderungen und Tests einspielen, ohne dass du eine neue APK installierst.'));
  }
  s.appendChild(b);
}
on('update',o=>{
  const host=$('#updhost'); if(!host)return; host.innerHTML='';
  if(o.error){ host.appendChild(el('div','banner r','Fehler: '+o.error)); return; }
  if(o.available){
    host.appendChild(el('div','banner g',`Neue Version verfügbar: ${o.tag} (installiert #${o.current})`));
    if(o.notes){ const n=el('div','card flat'); n.innerHTML='<div class="meta">'+o.notes.replace(/</g,'&lt;')+'</div>'; host.appendChild(n); }
    const inst=el('button','done','Jetzt installieren'); inst.onclick=()=>{ toast('Lade Update …'); NikoUpdater.downloadAndInstall(o.apk); }; host.appendChild(inst);
  } else {
    host.appendChild(el('div','banner g','Du hast die neueste Version.'));
  }
});
on('updateError',o=>toast('Update-Fehler: '+(o.error||'')));
