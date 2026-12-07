/* ===== Daten + Demo/URC/Update ===== */
const DETECTORS=[{"id":1,"name":"353-600021","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"P41MR","mount":"flushMountingBox"},{"id":2,"name":"353-600121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42MR","mount":"flushMountingBox"},{"id":3,"name":"353-601021","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"P41MR","mount":"flushMounting"},{"id":4,"name":"353-601121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42MR","mount":"flushMounting"},{"id":5,"name":"353-601221","fam":"230VDectector","type":"detectorTypeMaster","out":"twoChannel","short":"P42MR","mount":"flushMounting"},{"id":6,"name":"353-602021","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"P41MR","mount":"surfaceMounting"},{"id":7,"name":"353-602121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42MR","mount":"surfaceMounting"},{"id":8,"name":"353-602221","fam":"230VDectector","type":"detectorTypeMaster","out":"twoChannel","short":"P42MR","mount":"surfaceMounting"},{"id":9,"name":"353-650021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46MR","mount":"flushMountingBox"},{"id":10,"name":"353-650321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47MR","mount":"flushMountingBox"},{"id":11,"name":"353-651021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46MR","mount":"flushMounting"},{"id":12,"name":"353-651321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47MR","mount":"flushMounting"},{"id":13,"name":"353-651421","fam":"dali2Detector","type":"detectorTypeMaster","out":"daliComfort","short":"P48MR","mount":"flushMounting"},{"id":14,"name":"353-652021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46MR","mount":"surfaceMounting"},{"id":15,"name":"353-652321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47MR","mount":"surfaceMounting"},{"id":16,"name":"353-652421","fam":"dali2Detector","type":"detectorTypeMaster","out":"daliComfort","short":"P48MR","mount":"surfaceMounting"},{"id":17,"name":"353-700021","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"P41LR","mount":"flushMountingBox"},{"id":18,"name":"353-700121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42LR","mount":"flushMountingBox"},{"id":19,"name":"353-701021","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"P41LR","mount":"flushMounting"},{"id":20,"name":"353-701121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42LR","mount":"flushMounting"},{"id":21,"name":"353-701221","fam":"230VDectector","type":"detectorTypeMaster","out":"twoChannel","short":"P42LR","mount":"flushMounting"},{"id":22,"name":"353-702021","fam":"230VDectector","type":"detectorTypeSlave","out":"oneChannel","short":"P41LR","mount":"surfaceMounting"},{"id":23,"name":"353-702121","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"P42LR","mount":"surfaceMounting"},{"id":24,"name":"353-702221","fam":"230VDectector","type":"detectorTypeMaster","out":"twoChannel","short":"P42LR","mount":"surfaceMounting"},{"id":25,"name":"353-750021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46LR","mount":"flushMountingBox"},{"id":26,"name":"353-750321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47LR","mount":"flushMountingBox"},{"id":27,"name":"353-751021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46LR","mount":"flushMounting"},{"id":28,"name":"353-751321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47LR","mount":"flushMounting"},{"id":29,"name":"353-751421","fam":"dali2Detector","type":"detectorTypeMaster","out":"daliComfort","short":"P48LR","mount":"flushMounting"},{"id":30,"name":"353-752021","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P46LR","mount":"surfaceMounting"},{"id":31,"name":"353-752321","fam":"dali2Detector","type":"detectorTypeMaster","out":"standard","short":"P47LR","mount":"surfaceMounting"},{"id":32,"name":"353-752421","fam":"dali2Detector","type":"detectorTypeMaster","out":"daliComfort","short":"P48LR","mount":"surfaceMounting"},{"id":33,"name":"353-802011","fam":"230VDectector","type":"detectorTypeSlave","out":"","short":"M41HC","mount":"surfaceMounting"},{"id":34,"name":"353-802111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42HC","mount":"surfaceMounting"},{"id":35,"name":"353-852011","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"M46HC","mount":"surfaceMounting"},{"id":36,"name":"353-852411","fam":"dali2Detector","type":"detectorTypeMaster","out":"daliComfort","short":"M48HC","mount":"surfaceMounting"},{"id":37,"name":"353-602111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42MR","mount":"surfaceMounting"},{"id":38,"name":"353-702111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42LR","mount":"surfaceMounting"},{"id":39,"name":"353-600111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42MR","mount":"flushMountingBox"},{"id":40,"name":"353-601111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42MR","mount":"flushMounting"},{"id":41,"name":"353-700111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42LR","mount":"flushMountingBox"},{"id":42,"name":"353-701111","fam":"230VDectector","type":"detectorTypeMaster","out":"oneChannel","short":"M42LR","mount":"flushMounting"},{"id":43,"name":"353-650521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49MR","mount":"flushMountingBox"},{"id":44,"name":"353-651521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49MR","mount":"flushMountingBox"},{"id":45,"name":"353-652521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49MR","mount":"surfaceMounting"},{"id":46,"name":"353-750521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49LR","mount":"flushMountingBox"},{"id":47,"name":"353-751521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49LR","mount":"flushMountingBox"},{"id":48,"name":"353-752521","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"P49LR","mount":"surfaceMounting"},{"id":49,"name":"353-852511","fam":"dali2DetectorBMS","type":"detectorTypeDaliBMS","out":"","short":"M49HC","mount":"surfaceMounting"}];
const SG360=[{"type":30,"nr":26003,"grp":"Detectors Ceiling","color":"812d00","de":"SG360 DALI Master 16m"},{"type":31,"nr":41657,"grp":"Detectors Ceiling","color":"812d00","de":"SG360 DALI Master A-Basic"},{"type":32,"nr":41751,"grp":"Detectors Ceiling","color":"812d00","de":"SG360 DALI Master A-Comfort AP"},{"type":33,"nr":41721,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master Duo 24m"},{"type":0,"nr":25475,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Dualtec Master"},{"type":3,"nr":25466,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master 30m"},{"type":4,"nr":25467,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master RA 30m"},{"type":5,"nr":25456,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master 16m"},{"type":6,"nr":25457,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master RA 16m"},{"type":7,"nr":25451,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master PF 16m"},{"type":8,"nr":25463,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz Master PF RA 16m"},{"type":10,"nr":25465,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz RA 30m"},{"type":9,"nr":25470,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz 30m"},{"type":11,"nr":25450,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Plus Präsenz 16m"},{"type":12,"nr":25460,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Plus Präsenz RA 16m"},{"type":14,"nr":25471,"grp":"Detectors Ceiling","color":"0090d7","de":"Hokuspokus Präsenz DA"},{"type":13,"nr":25478,"grp":"Detectors Ceiling","color":"0090d7","de":"Hokuspokus Präsenz"},{"type":15,"nr":25170,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz EB"},{"type":36,"nr":25468,"grp":"Detectors Ceiling","color":"0090d7","de":"SG360 Präsenz 24V, 16 m"},{"type":19,"nr":25050,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Premium AP"},{"type":17,"nr":25060,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Premium UP"},{"type":18,"nr":25065,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Premium UP RA"},{"type":20,"nr":25000,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Plus"},{"type":21,"nr":25340,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Plus RA"},{"type":22,"nr":25005,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Korridor"},{"type":16,"nr":25480,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Mini"},{"type":37,"nr":25500,"grp":"Detectors Ceiling","color":"0069b3","de":"SG360 Plus 24V, 16 m"},{"type":34,"nr":25380,"grp":"Wall Switch","color":"4faee4","de":"SG180 Präsenz Master"},{"type":35,"nr":25384,"grp":"Wall Switch","color":"4faee4","de":"SG180 Zero Standbyy"},{"type":24,"nr":25210,"grp":"Detectors Wall","color":"4faee4","de":"SG300 Präsenz UP"},{"type":23,"nr":25395,"grp":"Detectors Wall","color":"4faee4","de":"SG300 Präsenz UP Max"},{"type":28,"nr":25100,"grp":"Detectors Wall","color":"4faee4","de":"SG300 WM IR"},{"type":26,"nr":25230,"grp":"Detectors Wall","color":"4faee4","de":"SG300 UP IP55"},{"type":27,"nr":25235,"grp":"Detectors Wall","color":"4faee4","de":"SG300 AP IP55"},{"type":25,"nr":25290,"grp":"Detectors Wall","color":"4faee4","de":"SG300 UP"},{"type":29,"nr":25490,"grp":"Detectors Wall","color":"4faee4","de":"SG300 Mini-Wall"},{"type":38,"nr":25393,"grp":"Detectors Wall","color":"4faee4","de":"SG300 Präsenz UP PMI"},{"type":39,"nr":26250,"grp":"Detectors Outdoor","color":"01737e","de":"SG2100 IR"},{"type":2,"nr":26450,"grp":"Detectors Outdoor","color":"01737e","de":"SG3100"},{"type":40,"nr":24110,"grp":"Detectors Outdoor","color":"01737e","de":"SG3100 24V"},{"type":1,"nr":26550,"grp":"Detectors Outdoor","color":"01737e","de":"SG4000-120"},{"type":1,"nr":26560,"grp":"Detectors Outdoor","color":"01737e","de":"SG4000-240"},{"type":1,"nr":26570,"grp":"Detectors Outdoor","color":"01737e","de":"SG4000-300"}];

/* =================== Demo =================== */
// Beispiel-UserConfig (echte P48MR-Rohdaten aus dem Test)
const DEMO_CFG='0dff00000a090000010101e803e803e02e317578005802580271000084038403ffff1e00080701003d019a0296007e02553c142071000084038403ffff5802000001005a002503f401b9002814146471000084038403ffff5802000000003b002f03f40178002814146471000084038403ffff58020000000032003903f4013c002814146470000084038403ffff580200000000c8000100f401000028141464';
function demoButtons(){ let s='03'; for(let g=0;g<4;g++){ s+='0000000000ff'.repeat(3)+'0000000000ffff'; } return unhex(s); }
function demoDetector(ent){
  const dev=new NativeDevice('DEMO-'+ent.name, ent.short);
  dev.demo=true; dev.fam=ent.fam; dev.isDali=/dali/i.test(ent.fam||'');
  dev.pn=ent.name; dev.channels=(ent.out==='twoChannel'?2:1);
  dev.connected=true; dev.bond='demo';
  dev.sw='pp: 02.18 Boot: 6.02 BLE: 3.6.6.393'; dev.hw='DEMO 01 00 05 0a';
  dev.userCfg=unhex(DEMO_CFG); dev.live={error:'Kein Fehler'}; dev.buttons=demoButtons();
  // no-op Sendeweg
  dev.send=()=>{}; dev.write=()=>{}; dev.request=()=>Promise.resolve(null);
  dev.connect=()=>{}; dev.disconnect=()=>{}; dev.closeWithLedOff=()=>{}; dev.readAll=()=>Promise.resolve();
  if(dev.isDali){ dev.daliZones=[1,1,0,0,0]; dev.dbRaw=[0,0,2];
    dev.gearList=[{addr:0,type:'Farbsteuerung'},{addr:1,type:'Farbsteuerung'}];
    dev.daliDbCount=()=>Promise.resolve({payload:[0,0,2]});
    dev.daliDeviceType=()=>Promise.resolve({payload:[0,8,0xfe]}); }
  return dev;
}
function demoUrc(){
  const u=new NativeUrc('DEMO-URC','Universal RC'); u.demo=true; u.connected=true; u.log=[];
  u.sendCommand=(c,p)=>{ const t=new Date().toTimeString().slice(0,8);
    u.log.unshift(t+'  DEMO cmd='+c+(p?'/'+p:'')); if(u.log.length>30)u.log.pop();
    try{const l=document.getElementById('urclog'); if(l)l.textContent=u.log.join('\n');}catch(e){} };
  u.disconnect=()=>{}; return u;
}
function screenDemoPick(){
  const s=$('#s-demopick'); s.innerHTML='';
  s.appendChild(topBar('Demo-Modus',{x:()=>{state.demoMode=false;nav('s-start');},sub:'Melder wählen · wie am echten Gerät, nur simuliert'}));
  const b=el('div','body');
  b.appendChild(el('div','banner','🧪 Dieselben Menüs wie bei echter Verbindung'));
  const groups={'230VDectector':'230-V-Melder','dali2Detector':'DALI-2-Melder','dali2DetectorBMS':'DALI-2 BMS'};
  const seen=new Set();
  Object.keys(groups).forEach(g=>{
    const list=DETECTORS.filter(d=>d.fam===g); if(!list.length)return;
    b.appendChild(el('div','grp',groups[g]));
    list.forEach(ent=>{ const key=ent.short+ent.out; if(seen.has(key))return; seen.add(key);
      const typ=ent.type.replace('detectorType','')+(ent.out?' · '+ent.out:'');
      b.appendChild(row(IC.det,ent.short+' · '+typ,ent.name,'›',()=>{
        state.demoMode=true; state.dev=demoDetector(ent); state.tab=0; state.chan=null;
        nav('s-detector'); screenDetector(); }));
    });
  });
  // Universal RC (SG360/SG300) – im Demo nötig, da hier Verbinden mit dem Dongle erforderlich ist
  const URCG={'Detectors Ceiling':'Universal RC · Decke','Wall Switch':'Universal RC · Wandschalter','Detectors Wall':'Universal RC · Wand','Detectors Outdoor':'Universal RC · Außen'};
  let lastg=null;
  SG360.forEach(pr=>{ if(pr.grp!==lastg){ lastg=pr.grp; b.appendChild(el('div','grp',URCG[pr.grp]||pr.grp)); }
    const tech=pr.color==='812d00'?'DALI':'RC';
    b.appendChild(row(IC.remote,pr.de,pr.nr+' · '+tech,'›',()=>{
      state.demoMode=true; state.urc=demoUrc(); state.urcProduct=pr; state.urcTab=0;
      nav('s-urcctl'); screenUrcCtl(); })); });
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
// ServodanCommandValues (aus Original-DLL extrahiert)
const SCMD={On:0,Auto:2,Off:4,Vacational:5,Lock:7,Unlock:8,LuxLearn:9,
  DimMinusAll:29,DimPlusAll:30,TestOn:33,TestOff:34,LightCh1:20,LightCh2:21,
  SaveScene1:38,SaveScene2:39,SaveScene3:40,SaveScene4:41,
  RecallScene1:42,RecallScene2:43,RecallScene3:44,RecallScene4:45,
  StatusTime1:65,StatusTime2:66,StatusTime3:67,StatusTime4:68,
  StatusBurnIn:69,StatusLuxLevel:70,StatusMode:71,StatusZone:74,StatusVersion:77,
  // DALI-Zonen (BroadcastCommandValues, über RC3 an den Master)
  DimMinus:31,DimPlus:32,LightOnOffAll:36,LightOnOff:37,
  AssignZonesStart:49,ChangeZonesStart:50,AssignZone:51,AssignZoneMulti:52,AssignHlk:53,AssignCutOf:54,AssignNext:55,AssignZonesFinish:56,
  // Dualtec-Technologie + Reboot
  TechReset:11,TechNext:10};
// Dualtec-Technologiewerte (TechnologyValues)
const TECH=[['PIR',0],['HF',2],['HF + PIR',4],['HF oder PIR',3]];
function isDaliProd(p){ return p && p.color==='812d00'; }
function isDualtec(p){ return p && /dualtec/i.test(p.de); }
// Status-Referenztabellen (LED-Blink → Wert), aus dem Original-Video
const T_TIME=[['1×','5 min'],['2×','10 min'],['3×','15 min'],['4×','30 min'],['5×','45 min'],['6×','60 min'],['7×','∞']];
const T_LUX=[['1×','20 lx'],['2×','50 lx'],['3×','100 lx'],['4×','200 lx'],['5×','300 lx'],['6×','400 lx'],['7×','500 lx'],['8×','700 lx'],['9×','1000 lx'],['10×','∞'],['11×','benutzerdef.']];
const T_MODE=[['1×','Auto'],['2×','Semi-Auto'],['3×','Nur Präsenz']];
const T_ZONE=[['2×','Zonen 1+2'],['3×','Zonen 1+2+3']];
const URC_STATUS=[
  {cmd:SCMD.StatusTime1,n:'Licht-Timer',t:T_TIME},
  {cmd:SCMD.StatusTime2,n:'HLK-Timer',t:T_TIME},
  {cmd:SCMD.StatusTime3,n:'Cut-Off-Timer',t:T_TIME},
  {cmd:SCMD.StatusTime4,n:'Standby-Licht',t:T_TIME},
  {cmd:SCMD.StatusLuxLevel,n:'Lux-Wert',t:T_LUX},
  {cmd:SCMD.StatusMode,n:'Mode',t:T_MODE},
  {cmd:SCMD.StatusZone,n:'Tageslicht-Zonen',t:T_ZONE},
  {cmd:SCMD.StatusBurnIn,n:'Burn-In',t:null},
  {cmd:SCMD.StatusVersion,n:'Version',t:null}];
const URC_LUX=[20,25,50,75,100,150,200,250,300,400,500,600,700,800,900,1000,2000];
const URC_TIME=[['Aus',0],['1 min',1],['2 min',2],['3 min',3],['5 min',5],['10 min',10],['15 min',15],['30 min',30],['60 min',60],['∞',255]];

function urcTile(ic,name,cls,onclick){ const t=el('button','urctile'+(cls?' '+cls:''));
  t.innerHTML='<div class="ut-ic">'+ic+'</div><div class="ut-n">'+name+'</div>'; t.onclick=onclick; return t; }
function selRow(label,value,options,onChange){ const c=el('div','selrow');
  const sel=document.createElement('select'); sel.className='selctl';
  options.forEach(o=>{ const op=document.createElement('option'); op.value=o; op.textContent=o; if(o===value)op.selected=true; sel.appendChild(op); });
  sel.onchange=()=>onChange(sel.value);
  c.innerHTML='<span class="sl-l">'+label+'</span>'; c.appendChild(sel); return c; }
function sliderCard(label,valueFn,value,min,max,onInput){ const c=el('div','sldcard');
  const head=el('div','sl-head'); head.innerHTML='<span>'+label+'</span><span class="sl-v">'+valueFn()+'</span>';
  const r=document.createElement('input'); r.type='range'; r.min=min; r.max=max; r.value=value; r.className='rng';
  r.oninput=()=>{ onInput(+r.value); head.querySelector('.sl-v').textContent=valueFn(); };
  c.appendChild(head); c.appendChild(r); return c; }

function screenUrcPick(){
  const s=$('#s-urcpick'); s.innerHTML='';
  s.appendChild(topBar('Produktwahl',{x:()=>{if(state.urc)state.urc.disconnect();nav('s-start');},sub:'SG360-/SG300-Melder wählen'}));
  const b=el('div','body');
  const search=el('div','card flat'); search.style.padding='10px 14px';
  const inp=document.createElement('input'); inp.placeholder='Suchen …'; inp.style.cssText='border:none;outline:none;font-size:13px;flex:1;background:none';
  search.appendChild(inp); b.appendChild(search);
  const list=el('div'); list.style.cssText='display:flex;flex-direction:column;gap:10px';
  const GRP={'Detectors Ceiling':'Decke','Wall Switch':'Wandschalter','Detectors Wall':'Wand','Detectors Outdoor':'Außen'};
  const render=f=>{ list.innerHTML=''; let lastg=null;
    SG360.filter(p=>!f||p.de.toLowerCase().includes(f)||(''+p.nr).includes(f)).forEach(p=>{
      if(p.grp!==lastg){ lastg=p.grp; list.appendChild(el('div','grp',GRP[p.grp]||p.grp)); }
      const tech=p.color==='812d00'?'DALI':(p.de.includes('Dualtec')?'Dualtec':'RC');
      const c=el('div','card'); c.innerHTML='<div class="pdot" style="background:#'+p.color+'"></div>'+
        '<div class="gr"><div class="nm">'+p.de+'</div><div class="meta">'+p.nr+' · '+tech+'</div></div><div class="chev">›</div>';
      c.onclick=()=>{ state.urcProduct=p; state.urcTab=0; screenUrcCtl(); nav('s-urcctl'); };
      list.appendChild(c); }); };
  inp.oninput=()=>render(inp.value.toLowerCase()); render('');
  b.appendChild(list); s.appendChild(b);
}

function screenUrcCtl(){
  const p=state.urcProduct; const s=$('#s-urcctl'); s.innerHTML='';
  const tabs=['Bedienung','Konfiguration','Status'];
  s.appendChild(topBar(p.de,{x:()=>{ if(state.demoMode){state.demoMode=false;nav('s-demopick');screenDemoPick();} else nav('s-urcpick'); },tabs,activeTab:state.urcTab||0,onTab:i=>{state.urcTab=i;screenUrcCtl();}}));
  const b=el('div','body');
  if(state.demoMode) b.appendChild(el('div','banner','🧪 Demo · Senden ohne Dongle, nur zum Ausprobieren'));
  const send=(cmd,n,param)=>{ if(state.urc){ state.urc.sendCommand(cmd,param); toast('Gesendet: '+n); } else toast('Kein Sender verbunden'); };
  const tab=state.urcTab||0;

  if(tab===0){ // Bedienung
    b.appendChild(el('div','sub2','Richte den Dongle auf den Melder und tippe eine Aktion'));
    const dali=isDaliProd(p);
    if(dali){
      if(state.urcZone==null) state.urcZone=0; // 0 = Alle Zonen
      const seg=el('div','urcseg');
      ['Alle',' Z1',' Z2',' Z3',' Z4'].forEach((z,i)=>{ const btn=el('button','segbtn'+(state.urcZone===i?' on':'')); btn.textContent=z.trim(); btn.onclick=()=>{state.urcZone=i;screenUrcCtl();}; seg.appendChild(btn); });
      b.appendChild(seg);
      const zn=state.urcZone; const all=zn===0;
      b.appendChild(el('div','grp',all?'Alle Zonen':'Zone '+zn));
      const gz=el('div','urcgrid');
      gz.appendChild(urcTile(IC.bulb,'Ein','g',()=>send(all?SCMD.LightOnOffAll:SCMD.LightOnOff,(all?'Alle':'Zone '+zn)+' ein/aus')));
      gz.appendChild(urcTile('−','Dim −','',()=>send(all?SCMD.DimMinusAll:SCMD.DimMinus,'Dim − '+(all?'alle':'Z'+zn))));
      gz.appendChild(urcTile('+','Dim +','',()=>send(all?SCMD.DimPlusAll:SCMD.DimPlus,'Dim + '+(all?'alle':'Z'+zn))));
      b.appendChild(gz);
      if(all){
        const gz2=el('div','urcgrid');
        gz2.appendChild(urcTile(IC.auto,'Automatik','b',()=>send(SCMD.Auto,'Automatik')));
        gz2.appendChild(urcTile(IC.test,'Testmodus','y',()=>send(SCMD.TestOn,'Testmodus')));
        gz2.appendChild(urcTile('🗂','Zonen einrichten','',()=>{ state.urcTab=1; state.urcZoneWiz=1; screenUrcCtl(); }));
        b.appendChild(gz2);
      }
      b.appendChild(el('div','grp','Szenen abrufen'));
      const g3=el('div','urcgrid');
      [SCMD.RecallScene1,SCMD.RecallScene2,SCMD.RecallScene3,SCMD.RecallScene4].forEach((c,i)=>
        g3.appendChild(urcTile(''+(i+1),'Szene '+(i+1),'',()=>send(c,'Szene '+(i+1)))));
      b.appendChild(g3);
      b.appendChild(el('div','hint','Einbahn-Funk — Reaktion nur am Melder sichtbar. Dim/Ein-Aus je Zone sind erster Entwurf; am echten SG360 DALI prüfen wir, ob die Zonenadressierung greift (Diagnose unten).'));
      b.appendChild(urcDiag());
      s.appendChild(b); return;
    }
    b.appendChild(el('div','grp','Alle Zonen'));
    const g1=el('div','urcgrid');
    g1.appendChild(urcTile(IC.bulb,'Ein','g',()=>send(SCMD.On,'Ein')));
    g1.appendChild(urcTile(IC.power||IC.moon,'Aus','r',()=>send(SCMD.Off,'Aus')));
    g1.appendChild(urcTile(IC.auto,'Automatik','b',()=>send(SCMD.Auto,'Automatik')));
    g1.appendChild(urcTile('−','Dim −','',()=>send(SCMD.DimMinusAll,'Dim −')));
    g1.appendChild(urcTile('+','Dim +','',()=>send(SCMD.DimPlusAll,'Dim +')));
    g1.appendChild(urcTile(IC.test,'Testmodus','y',()=>send(SCMD.TestOn,'Testmodus ein')));
    g1.appendChild(urcTile('🏖','Urlaub','',()=>send(SCMD.Vacational,'Urlaubsmodus')));
    g1.appendChild(urcTile('🔒','Sperren','',()=>send(SCMD.Lock,'Sperren')));
    g1.appendChild(urcTile(IC.gauge,'Lux lernen','',()=>send(SCMD.LuxLearn,'Lux lernen')));
    b.appendChild(g1);
    b.appendChild(el('div','grp','Kanäle'));
    const g2=el('div','urcgrid');
    g2.appendChild(urcTile('1','Kanal 1','',()=>send(SCMD.LightCh1,'Kanal 1')));
    g2.appendChild(urcTile('2','Kanal 2','',()=>send(SCMD.LightCh2,'Kanal 2')));
    g2.appendChild(urcTile('🔓','Entsperren','',()=>send(SCMD.Unlock,'Entsperren')));
    b.appendChild(g2);
    b.appendChild(el('div','grp','Szenen abrufen'));
    const g3=el('div','urcgrid');
    [SCMD.RecallScene1,SCMD.RecallScene2,SCMD.RecallScene3,SCMD.RecallScene4].forEach((c,i)=>
      g3.appendChild(urcTile(''+(i+1),'Szene '+(i+1),'',()=>send(c,'Szene '+(i+1)))));
    b.appendChild(g3);
    b.appendChild(el('div','hint','Einbahn-Funk: der Melder antwortet nicht. Ob er reagiert, siehst du am Melder. Welche Codes der Dongle korrekt sendet, kalibrieren wir am echten SG360 (Diagnose unten).'));
    b.appendChild(urcDiag());
  }
  else if(tab===1){ // Konfiguration
    // --- DALI-Zonen-Assistent ---
    if(isDaliProd(p) && state.urcZoneWiz){
      if(!state.urcPhase) state.urcPhase='address';
      // Schritt-Anzeige
      const steps=el('div','urcseg');
      [['1 Adressieren','address'],['2 Zuordnen','assign']].forEach(([t,ph])=>{ const x=el('button','segbtn'+(state.urcPhase===ph?' on':'')); x.textContent=t; x.onclick=()=>{state.urcPhase=ph;screenUrcCtl();}; steps.appendChild(x); });
      b.appendChild(steps);

      if(state.urcPhase==='address'){
        b.appendChild(el('div','grp','Schritt 1 · Melder adressieren'));
        b.appendChild(el('div','hint','Vergibt neue Adressen (bestehende Zuordnungen werden gelöscht). Die Leuchten gehen nacheinander aus; wenn wieder alle leuchten, sind alle adressiert.'));
        const ad=el('button','done','🔄 Melder adressieren');
        ad.onclick=()=>{ send(SCMD.AssignZonesStart,'Adressierung gestartet'); toast('Adressierung läuft – warte, bis alle wieder leuchten'); };
        b.appendChild(ad);
        const nx=el('button','btnline','Weiter zur Zuordnung ›'); nx.onclick=()=>{ state.urcPhase='assign'; screenUrcCtl(); };
        b.appendChild(nx);
      } else {
        b.appendChild(el('div','grp','Schritt 2 · Leuchten den Zonen zuordnen'));
        b.appendChild(el('div','hint','„Nächste Leuchte" schaltet jeweils genau eine Leuchte ein. Diese einer Zone (oder Relais) zuweisen, dann weiter. Wenn wieder ALLE Leuchten an sind, sind alle zugeordnet – dann aufhören.'));
        const nx=el('button','done','💡 Nächste Leuchte'); nx.onclick=()=>send(SCMD.AssignNext,'Nächste Leuchte'); b.appendChild(nx);
        b.appendChild(el('div','grp','Aktuelle Leuchte zuweisen'));
        const zg=el('div','urcgrid');
        [1,2,3,4].forEach(z=>zg.appendChild(urcTile(''+z,'Zone '+z,'',()=>send(SCMD.AssignZone,'→ Zone '+z,z))));
        zg.appendChild(urcTile('M','Multizone','',()=>send(SCMD.AssignZoneMulti,'→ Multizone')));
        zg.appendChild(urcTile('♨','HLK','',()=>send(SCMD.AssignHlk,'→ HLK-Relais')));
        zg.appendChild(urcTile('✂','Cut-Off','',()=>send(SCMD.AssignCutOf,'→ Cut-Off-Relais')));
        b.appendChild(zg);
        const fin=el('button','btnline','Fertig – Zonen speichern'); fin.onclick=()=>{ send(SCMD.AssignZonesFinish,'Zonen fertig'); state.urcZoneWiz=0; state.urcPhase=null; screenUrcCtl(); }; b.appendChild(fin);
      }
      b.appendChild(el('div','hint','Entwurf (AssignZonesStart/Next/Zone/HLK/CutOff/Finish; Zone als Parameter). Am echten SG360 DALI kalibrieren: leuchten die Lampen der Reihe nach, sitzt die Zuordnung?'));
      b.appendChild(urcDiag());
      s.appendChild(b); return;
    }
    b.appendChild(el('div','sub2','Parameter einstellen und per „Senden" an den Melder übertragen'));
    // --- Dualtec-Technologie ---
    if(isDualtec(p)){
      if(!state.urcTech) state.urcTech='PIR';
      b.appendChild(el('div','grp','Technologie (Dualtec)'));
      const tg=el('div','urcgrid');
      TECH.forEach(([n,v])=>tg.appendChild(urcTile(n==='PIR'?'📡':(n==='HF'?'〰':'⚡'),n,state.urcTech===n?'y':'',()=>{ state.urcTech=n; send(v,'Technologie '+n); screenUrcCtl(); })));
      b.appendChild(tg);
      b.appendChild(row(IC.gauge,'Reboot PIR-Technologie','Nach Technologiewechsel neu starten',(()=>{const x=el('button','pilly');x.textContent='Reboot';x.onclick=()=>send(SCMD.TechReset,'Reboot PIR-Technologie');return x;})()));
      b.appendChild(el('div','hint','Technologie-Umschaltung PIR/HF/beides (TechnologyValues). Sendecode am echten Dualtec-Melder verifizieren.'));
    }
    // --- DALI-Zonen-Einstieg ---
    if(isDaliProd(p)){
      b.appendChild(el('div','grp','Zonen (DALI Comfort)'));
      const zc=el('div','rowwrap'); zc.style.gap='10px';
      const ez=el('button','btnline','Zonen erstellen'); ez.onclick=()=>{ state.urcZoneWiz=1; state.urcPhase='address'; screenUrcCtl(); };
      const cz=el('button','btnline','Zonen ändern'); cz.onclick=()=>{ state.urcZoneWiz=1; state.urcPhase='assign'; if(state.urc)state.urc.sendCommand(SCMD.ChangeZonesStart); screenUrcCtl(); };
      zc.appendChild(ez); zc.appendChild(cz); b.appendChild(zc);
    }
    if(!state.urcCfg) state.urcCfg={mode:'Auto',lux:8,time:3,sens:4,standby:0,r11:false};
    const c=state.urcCfg;
    // Mode
    b.appendChild(selRow('Mode',c.mode,['Auto','Semi-Auto','Nur Präsenz'],v=>{c.mode=v;}));
    b.appendChild(sliderCard('Lux-Wert',()=>URC_LUX[c.lux]+' lx',c.lux,0,URC_LUX.length-1,i=>{c.lux=i;}));
    b.appendChild(sliderCard('Zeit',()=>URC_TIME[c.time][0],c.time,0,URC_TIME.length-1,i=>{c.time=i;}));
    b.appendChild(sliderCard('Empfindlichkeit',()=>['Aus','Min','Niedrig','Hoch','Max'][c.sens],c.sens,0,4,i=>{c.sens=i;}));
    b.appendChild(sliderCard('Standby',()=>c.standby?c.standby+' %':'Aus',c.standby,0,50,i=>{c.standby=i;}));
    // R11
    const r=el('div','card flat'); r.innerHTML='<div class="gr"><div class="nm">R11-Funktionen</div><div class="meta">Zusatzfunktionen ab Melder-Version R11</div></div>';
    const tg=el('div','toggle'+(c.r11?' on':'')); tg.onclick=()=>{c.r11=!c.r11;screenUrcCtl();}; r.appendChild(tg); b.appendChild(r);
    if(c.r11){
      b.appendChild(selRow('Funktion',c.func||'Raum-Steuerung',['Raum-Steuerung','Zonen-Steuerung'],v=>{c.func=v;}));
      b.appendChild(selRow('Relais',c.relais||'no change',['no change','Cut-Off','HLK','Licht Zone 1','Licht Zone 2','Licht Zone 3','Licht Zone 4'],v=>{c.relais=v;}));
      b.appendChild(selRow('Tageslicht-Gruppe',c.dlc||'1+2',['1+2','1+2+3','1+2+3+4'],v=>{c.dlc=v;}));
    }
    const rw=el('div','rowwrap'); rw.style.gap='10px';
    const sv=el('button','btnline','💾 Speichern'); sv.onclick=()=>{ localStorage.setItem('urccfg_'+p.nr,JSON.stringify(c)); toast('Gespeichert'); };
    const ld=el('button','btnline','📂 Laden'); ld.onclick=()=>{ const j=localStorage.getItem('urccfg_'+p.nr); if(j){state.urcCfg=JSON.parse(j);screenUrcCtl();toast('Geladen');}else toast('Nichts gespeichert'); };
    rw.appendChild(sv); rw.appendChild(ld); b.appendChild(rw);
    const snd=el('button','done','Senden'); snd.onclick=()=>{ urcSendConfig(c); }; b.appendChild(snd);
    b.appendChild(el('div','hint','Die genaue Parameter-Kodierung ist je Produkt eigene IR-Logik — zum Testen senden wir die Einzelbefehle; am echten SG360 verifizieren wir, was ankommt, und ich kalibriere final.'));
  }
  else { // Status
    b.appendChild(el('div','sub2','Abfrage wählen und senden – der Melder gibt den Wert durch Blinken der grünen LED aus'));
    if(state.urcStat==null) state.urcStat=0;
    b.appendChild(selRow('Abfrage',URC_STATUS[state.urcStat].n,URC_STATUS.map(x=>x.n),v=>{ state.urcStat=URC_STATUS.findIndex(x=>x.n===v); screenUrcCtl(); }));
    const st=URC_STATUS[state.urcStat];
    if(st.t){ const card=el('div','card col'); let h='<table class="urctbl"><tr><th>LED grün</th><th>Wert</th></tr>';
      st.t.forEach(r=>h+='<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>'); h+='</table>'; card.innerHTML=h; b.appendChild(card);
    } else b.appendChild(el('div','hint','Der Melder blinkt den Wert – Anzahl entsprechend Handbuch ablesen.'));
    const snd=el('button','done','Status abfragen (senden)'); snd.onclick=()=>send(st.cmd,st.n+' abfragen'); b.appendChild(snd);
    b.appendChild(urcDiag());
  }
  s.appendChild(b);
}
function urcDiag(){ const d=el('div','card col'); d.innerHTML='<div class="nm">Diagnose (gesendete Daten)</div>';
  const log=el('div','log'); log.id='urclog'; log.textContent=(state.urc&&state.urc.log?state.urc.log.join('\n'):'—'); d.appendChild(log); return d; }
function urcSendConfig(c){ if(!state.urc){toast('Kein Sender');return;}
  // Erster Testweg: Lux-Lernen + Einzelbefehle. Finale Kodierung nach Hardware-Test.
  toast('Konfiguration gesendet (Testweg)'); state.urc.sendCommand(SCMD.LuxLearn); }

/* =================== Update =================== */
function screenUpdate(){
  const s=$('#s-update'); s.innerHTML='';
  s.appendChild(topBar('Einstellungen & Update',{x:()=>nav('s-start')}));
  const b=el('div','body');
  const ver = (window.NikoUpdater&&NikoUpdater.currentVersion)?NikoUpdater.currentVersion():'(Web-Vorschau)';
  b.appendChild(row(IC.gear,'Installierte Version',ver,'',null,false));
  // ---- Sprache / Language ----
  if(window.setLang&&window.getLang){
    b.appendChild(el('div','grp','Sprache'));
    const lc=el('div','card'); lc.style.cssText='display:flex;align-items:center;gap:8px';
    lc.appendChild(el('div','nm','Sprache / Language'));
    const seg=el('div'); seg.style.cssText='margin-left:auto;display:flex;gap:6px';
    [['de','Deutsch'],['en','English']].forEach(([code,label])=>{
      const cur=getLang()===code;
      const btn=el('button', cur?'pilly':'pilly wht', label);
      btn.onclick=()=>{ if(!cur) setLang(code); };
      seg.appendChild(btn);
    });
    lc.appendChild(seg); b.appendChild(lc);
  }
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
