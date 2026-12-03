/* ============ Native-Bridge + Protokoll ============ */
const NATIVE = !!(window.NikoNative && window.NikoNative.startScan);

/* ---- Protokoll (exakt wie Niko detector tool) ---- */
const PROTO = {
  svc:'0003cdd0-0000-1000-8000-00805f9b0131',
  notify:'0003cdd1-0000-1000-8000-00805f9b0131',
  write:'0003cdd2-0000-1000-8000-00805f9b0131',
  urcSvc:'0000ad00-0200-11e4-984a-0002a5d5c51b',
  urcRc3:'0000ad06-0200-11e4-984a-0002a5d5c51b',
};
const TG = {Login:16,LoginReply:17,FactoryReset:261,FactoryResetReply:262,
  SetRelay:263,SetRelayReply:264,
  GetSensorProfile:265,GetSensorProfileReply:266,
  GetUserConfig:267,GetUserConfigReply:268,SetUserConfig:269,SetUserConfigReply:270,
  LEDPing:277,LEDPingReply:278,GetSensorSwVersion:297,GetSensorSwVersionReply:298,
  GetActorSwVersion:299,GetSensorErrorState:315,GetSensorErrorStateReply:316,
  GetDLCDaylightAtDesk:328,GetDLCDaylightAtDeskReply:329,
  GetHWRevision:538,GetHWRevisionReply:539,ActorBootStateRequest:23,
  CheckPinCode:305,RestartDetector:1555,RestartDetectorReply:1556,
  DaliCommissioning:1024,DaliAutoScan:1025,DaliAssignDeviceToZone:1026,
  DaliZoneControl:1030,DaliQueryControlGear:1033,DaliAutoScanReply:1059,
  DaliZoneControlReply:1064,DaliStatusResult:1057,
  DaliGetZoneAssignmentCount:1088,DaliGetZoneAssignmentCountReply:1089,
  DaliHvacControl:1032,DaliCutOffControl:1031,
  DaliQueryControlGear:1033,DaliQueryControlGearReply:1067,
  DaliDeviceControl:1029,DaliDeviceControlReply:1063,
  DaliGetDeviceDatabaseCount102:1039,DaliGetDeviceDatabaseCount102Reply:1055,
  DaliGetDeviceDatabaseCount103:1047,DaliGetDeviceDatabaseCount103Reply:1076,
  DaliGetDeviceDataType:1036,DaliGetDeviceDataTypeReply:1052,
  DaliCommissioningReply:1058,
  GetWiredPushButtonList:275,GetWiredPushButtonListReply:276,
  GetBLEPushButtonList:289,GetBLEPushButtonListReply:290,
  GetDaliPushButtonList:319,GetDaliPushButtonListReply:320,
  SetDetectorName:563,SetDetectorNameReply:564,
  UnixTime:336,UnixTimeReply:337,
  CheckPinCodeReply:306,ClrPinCode:309,ClrPinCodeReply:310,SetPinCode:307,SetPinCodeReply:308};
// DALI-Steuerbefehle (DaliControlCommand)
const DALI={OFF:0,ON:1,UP:2,DOWN:3,IDENTIFY:4,DIRECT:5};
const le32=v=>[v&0xFF,(v>>8)&0xFF,(v>>16)&0xFF,(v>>24)&0xFF];
const LOGIN_VALUE=285; // LoginModel.loginValue (ushort) – fest in der Original-App
const TG_NAME = Object.fromEntries(Object.entries(TG).map(([k,v])=>[v,k]));

function crc16(bytes){ // init 0x8005, CCITT, MSB-first (BlePacketExtensions.ComputeCrc)
  let crc=0x8005;
  for(const b of bytes){ let x=((crc>>8)^b)&0xFF; x^=x>>4; crc=((crc<<8)^(x<<12)^(x<<5)^x)&0xFFFF; }
  return crc&0xFFFF;
}
// Frame = [Ver:1][Type:2 LE][Length:2 LE][CRC16:2 LE][Payload]; Length = 7+payload; CRC over first 5 bytes.
function buildTelegram(type,payload=[]){
  const len=7+payload.length;
  const pre=[1, type&0xFF,(type>>8)&0xFF, len&0xFF,(len>>8)&0xFF];
  const c=crc16(pre);
  return pre.concat([c&0xFF,(c>>8)&0xFF]).concat(payload);
}
function parseTelegram(bytes){
  if(bytes.length<7)return null;
  const type=bytes[1]|(bytes[2]<<8), len=bytes[3]|(bytes[4]<<8);
  const payload=bytes.slice(7, len>=7?len:undefined);
  return {type, name:TG_NAME[type]||('0x'+type.toString(16)), len, payload};
}
const hex = a => Array.from(a).map(b=>b.toString(16).padStart(2,'0')).join('');
const unhex = h => { const o=[]; for(let i=0;i<h.length;i+=2)o.push(parseInt(h.substr(i,2),16)); return o; };

/* ---- Advertisement parsen (Niko-Manufacturer-Record 0xFF + Flags 0xAA) ---- */
// Manufacturer-Daten: [MAC 0-5][DetectorId 6][Name/ProductNr ab 7, ASCII][IsLocked 16]
function parseAdv(rawHex){
  if(!rawHex) return null;
  const b=unhex(rawHex); let i=0; let mfg=null, aa=null;
  while(i<b.length){ const len=b[i]; if(len===0)break; const type=b[i+1];
    const data=b.slice(i+2, i+1+len);
    if(type===0xFF) mfg=data; if(type===0xAA) aa=data; i+=len+1; }
  if(!mfg) return null;
  const ascii=mfg.map(x=>(x>=32&&x<127)?String.fromCharCode(x):' ').join('');
  const pn=(ascii.match(/\d{3}-\d{6}/)||[])[0]||null;
  return { detectorId: mfg.length>6?mfg[6]:null, productNumber: pn,
           locked: mfg.length>16?mfg[16]===1:false,
           connectable: aa? (aa[0]===0) : true, mfg };
}

/* ---- Native-Event-Bus + Diagnose-Log ---- */
const bus = {}; // type -> [handlers]
function on(type,fn){ (bus[type]=bus[type]||[]).push(fn); }
const DIAG = []; // Ringpuffer aller BLE-Ereignisse (für Diagnose-Ansicht)
function diag(line){ const t=new Date().toLocaleTimeString(); DIAG.unshift(t+'  '+line); if(DIAG.length>120)DIAG.pop();
  const bx=document.getElementById('diagbox'); if(bx)bx.textContent=DIAG.join('\n'); }
function logEvent(o){
  if(o.type==='connected'){
    const svcs=(o.services||[]).map(s=>{
      const sid=(s.uuid||'').slice(0,8);
      const cs=(s.chars||[]).map(c=>(c.uuid||'').slice(4,8)+'/p'+c.props).join(',');
      return sid+'['+cs+']';
    }).join('  ');
    diag('CONNECTED bond='+o.bond+'  svc: '+svcs);
  }
  else if(o.type==='notifyReady') diag('NOTIFY-ready status='+o.status);
  else if(o.type==='writeResult') diag('WRITE '+(o.char||'').slice(4,8)+' status='+o.status);
  else if(o.type==='notify') diag('◀ NOTIFY '+(o.char||'').slice(4,8)+'  '+o.hex);
  else if(o.type==='disconnected') diag('DISCONNECTED status='+o.status);
  else if(o.type==='mtu') diag('MTU='+o.mtu+' status='+o.status);
  else if(o.type==='scanFailed') diag('SCAN-FAILED code='+o.code);
}
window.nikoEvent = function(o){ try{logEvent(o);}catch(e){} (bus[o.type]||[]).forEach(fn=>{try{fn(o);}catch(e){console.error(e);}}); };

/* ---- NativeBleDevice: ein Melder ----
 * Ablauf wie in der Original-App: verbinden → Notify (cdd1) abonnieren →
 * Login (Typ 16, loginValue=285) senden. Erst NACH der LoginReply (Typ 17)
 * verarbeitet der Melder Befehle – dann LEDPing (Typ 277) = Linse grün. */
const DEVREG = {}; // address -> NativeDevice (globales Routing für connected/notify)

on('connected',o=>{ const d=DEVREG[o.address]; if(!d)return;
  d.connected=true; d.bond=({10:'none',11:'bonding',12:'bonded'}[o.bond]||o.bond); d.gatt=o.services;
  // Boot-Modus: wenn der normale Mess-Service (0003cdd0) fehlt, ist der Melder im Bootloader.
  d.bootMode = !(o.services||[]).some(s=>(s.uuid||'').toLowerCase().startsWith('0003cdd0'));
  NikoNative.enableNotify(o.address, PROTO.notify);   // zuerst abonnieren
  d.send(TG.Login,[LOGIN_VALUE&0xFF,(LOGIN_VALUE>>8)&0xFF]); // dann Login (u2, little-endian)
});
on('notify',o=>{ const d=DEVREG[o.address]; if(!d)return;
  const p=parseTelegram(unhex(o.hex)); if(!p)return;
  if(p.type===TG.LoginReply){ d.loginResult=p.payload[0]; diag('LOGIN result='+d.loginResult);
    d.ledGreen();                 // Linse grün nach erfolgreichem Login
    d.mtu(300);                   // große MTU anfordern (→ ~192) – erst danach antwortet der Melder auf Datenabfragen
    if(d._onLogin){const f=d._onLogin;d._onLogin=null;f();} }
});

class NativeDevice {
  constructor(address,name){ this.address=address; this.name=name||address; this.cfg={}; this.live={};
    this.frames=[]; this.sw=null; this.bond='?'; this.gatt=[]; this.connected=false; this.loginResult=null; this._onLogin=null; }
  connect(){
    DEVREG[this.address]=this;
    return new Promise((res,rej)=>{
      let done=false;
      const finish=()=>{ if(done)return; done=true; clearTimeout(to); clearTimeout(fb); res(this); };
      const to=setTimeout(()=>{ if(!done){done=true;clearTimeout(fb);rej(new Error('Zeitüberschreitung'));} },20000);
      // Falls keine LoginReply kommt: nach 3 s trotzdem weitermachen (und LED versuchen)
      const fb=setTimeout(()=>{ if(!done){ diag('LOGIN-Reply fehlt – fahre fort'); this.ledGreen(); finish(); } },3000);
      this._onLogin=finish;
      NikoNative.connect(this.address); // kein Bonding – wie die Original-App
    });
  }
  send(type,payload=[]){ const h=hex(buildTelegram(type,payload)); diag('▶ SEND '+(TG_NAME[type]||type)+'  '+h); NikoNative.write(this.address, PROTO.write, h); }
  // Ein Telegramm senden und auf die passende Antwort warten (request/response, einzeln).
  request(type,payload=[],replyType=null,timeout=1800){
    return new Promise(res=>{
      let done=false;
      const arr=(bus['notify']=bus['notify']||[]);
      const h=o=>{ if(done||o.address!==this.address)return; const p=parseTelegram(unhex(o.hex)); if(!p)return;
        if(replyType==null||p.type===replyType){ finish(p); } };
      const finish=p=>{ if(done)return; done=true; clearTimeout(to); const i=arr.indexOf(h); if(i>=0)arr.splice(i,1); res(p); };
      const to=setTimeout(()=>finish(null),timeout);
      arr.push(h); this.send(type,payload);
    });
  }
  // Alle Melderdaten nacheinander auslesen (der Melder beantwortet nur einzeln).
  async readAll(){
    await this.request(TG.GetSensorSwVersion,[],TG.GetSensorSwVersionReply);
    await this.request(TG.GetSensorErrorState,[],TG.GetSensorErrorStateReply);
    await this.request(TG.GetUserConfig,[],TG.GetUserConfigReply,2500);
    await this.request(TG.GetSensorProfile,[],TG.GetSensorProfileReply,2500);
  }
  mtu(v){ try{NikoNative.requestMtu(this.address,v);}catch(e){} }
  // Helligkeit (Tageslicht am Melder) auslesen: GetDLCDaylightAtDesk{Zone} -> Reply{Zone, Lux}
  readLux(zone){ zone=zone||1; return this.request(TG.GetDLCDaylightAtDesk,[zone&0xFF],TG.GetDLCDaylightAtDeskReply,1800)
    .then(p=>p?((p.payload[1]|(p.payload[2]<<8))>>>0):null); }
  // Manuell schalten: SetRelay{Relay, Output}
  setRelay(relay,output){ this.send(TG.SetRelay,[relay&0xFF, output&0xFF]); }
  // ---- DALI ----
  daliReadZones(){ return this.request(TG.DaliGetZoneAssignmentCount,[],TG.DaliGetZoneAssignmentCountReply,2500); }
  daliScan(on){ this.send(TG.DaliAutoScan,[on?1:0]); }                 // Auto-Scan/Adressierung an/aus
  // DaliZoneControl{Zone(i4), Command(i4), DirectLevel(u1)}
  daliZone(zone,cmd,level){ this.send(TG.DaliZoneControl, le32(zone).concat(le32(cmd)).concat([level&0xFF])); }
  // DaliAssignDeviceToZone{ShortAddress(u1), Zone(u1), MultiZone(u1)}
  daliAssign(short,zone,multi){ this.send(TG.DaliAssignDeviceToZone,[short&0xFF, zone&0xFF, multi?1:0]); }
  // Melder umbenennen: DetectorNameModel{Version=1, Name[15]}
  rename(name){ const b=[]; const s=(name||'').slice(0,14); for(let i=0;i<s.length;i++)b.push(s.charCodeAt(i)&0xFF); while(b.length<15)b.push(0); this.send(TG.SetDetectorName,[1].concat(b)); this.name=s||this.name; }
  // Uhrzeit stellen: UnixTimeRequest{Version=1, UnixTime(u4 LE, Sekunden seit 1970)}
  // Risikoarm/reversibel. epoch = Sekunden (UTC). Standard: jetzt.
  setTime(epoch){ const e = (epoch|0) || Math.floor(Date.now()/1000); this.send(TG.UnixTime,[1].concat(le32(e))); return e; }
  // PIN PRÜFEN (keine Änderung am Melder): PinCodeRequest{Version=1, pinCodeValue(u2 LE)}
  checkPin(pin){ const p=(pin|0)&0xFFFF; return this.request(TG.CheckPinCode,[1,p&0xFF,(p>>8)&0xFF],TG.CheckPinCodeReply,2500); }
  // PIN SETZEN/LÖSCHEN – NUR mit Gerät zum Testen (Lockout-Risiko; Rettung = Werksreset). Entwurf.
  setPin(pin){ const p=(pin|0)&0xFFFF; return this.request(TG.SetPinCode,[1,p&0xFF,(p>>8)&0xFF],TG.SetPinCodeReply,2500); }
  clearPin(){ return this.request(TG.ClrPinCode,[1],TG.ClrPinCodeReply,2500); }
  // Anzahl BETRIEBSGERÄTE/Leuchten (DALI-102) in der Melder-Datenbank (1039 → 1055).
  // Reply {Result, Flag, Count} – Count = payload[2]. (103 = Eingabegeräte/Taster!)
  daliDbCount(){ return this.request(TG.DaliGetDeviceDatabaseCount102,[],TG.DaliGetDeviceDatabaseCount102Reply,3000); }
  // Gerätetyp je Kurzadresse (DaliGetDeviceDataType 1036 → 1052). Reply {Result, DeviceType0, DeviceType1}.
  daliDeviceType(addr){ return this.request(TG.DaliGetDeviceDataType,[addr&0xFF],TG.DaliGetDeviceDataTypeReply,2500); }
  // Vorhandensein je Kurzadresse (DaliQueryControlGear 1033 → 1067). {ShortAddress, Query}. Reply {Result, Data}.
  daliQueryGear(addr){ return this.request(TG.DaliQueryControlGear,[addr&0xFF,1],TG.DaliQueryControlGearReply,2500); }
  // Einzelgerät identifizieren/schalten (DaliDeviceControl 1029). Format bestätigt:
  // {ShortAddress:u1, Command:enum u4 LE, DirectLevel:u1}.
  daliDeviceCtrl(addr,cmd,level){ const c=cmd===undefined?DALI.IDENTIFY:cmd;
    this.send(TG.DaliDeviceControl,[addr&0xFF].concat(le32(c)).concat([level&0xFF])); }
  // Bus neu kommissionieren (DaliCommissioning 1024). SearchType – adressiert ALLE Geräte neu!
  daliCommission(searchType){ return this.request(TG.DaliCommissioning,[(searchType===undefined?1:searchType)&0xFF],TG.DaliCommissioningReply,8000); }
  daliHvac(relay){ this.send(TG.DaliHvacControl,[relay&0xFF]); }      // HLK-Relais
  daliCutOff(relay){ this.send(TG.DaliCutOffControl,[relay&0xFF]); }  // Abschalt-Relais
  // Taster-Liste lesen (je nach Familie)
  readButtons(){ const t = this.isDali ? [TG.GetDaliPushButtonList,TG.GetDaliPushButtonListReply]
      : [TG.GetBLEPushButtonList,TG.GetBLEPushButtonListReply];
    return this.request(t[0],[],t[1],2500); }
  readWired(){ return this.request(TG.GetWiredPushButtonList,[],TG.GetWiredPushButtonListReply,2500); }
  readBleBtn(){ return this.request(TG.GetBLEPushButtonList,[],TG.GetBLEPushButtonListReply,2500); }
  readDaliBtn(){ return this.request(TG.GetDaliPushButtonList,[],TG.GetDaliPushButtonListReply,2500); }
  ledGreen(){ this.send(TG.LEDPing,[2,1]); }   // LEDPing: ledColour=2 (Grün), ledCommand=1 (An)
  ledOff(){ this.send(TG.LEDPing,[2,0]); }      // Grün aus
  // Ausblinken zum Identifizieren: LED mehrfach aus/an, danach wieder grün
  blink(times){ times=times||6; let i=0; const t=setInterval(()=>{ this.send(TG.LEDPing,[2, i%2]); if(++i>=times){ clearInterval(t); setTimeout(()=>this.ledGreen(),350); } },350); }
  disconnect(){
    this.connected=false; delete DEVREG[this.address];
    if(this._luxTimer){clearInterval(this._luxTimer);this._luxTimer=null;}
    // Nativ: LED aus senden und erst nach dem Schreiben trennen (robust auch beim App-Schließen).
    try{
      if(NikoNative.closeWithLedOff) NikoNative.closeWithLedOff(this.address, PROTO.write, hex(buildTelegram(TG.LEDPing,[2,0])));
      else { this.ledOff(); const a=this.address; setTimeout(()=>{try{NikoNative.disconnect(a);}catch(e){}},450); }
    }catch(e){ try{NikoNative.disconnect(this.address);}catch(_){} }
  }
}

/* ---- Cloud-Request-Helfer (NikoCloud → Promise) ---- */
let _cloudSeq=0; const _cloudPending={};
on('cloudResult',o=>{ const p=_cloudPending[o.id]; if(p){ delete _cloudPending[o.id]; p(o); } });
function cloudRequest(method,path,body,wantFile){
  return new Promise(res=>{
    if(!window.NikoCloud||!NikoCloud.request){ res(null); return; }
    const id='c'+(++_cloudSeq); _cloudPending[id]=res;
    try{ NikoCloud.request(id,method,path, body?JSON.stringify(body):null, !!wantFile); }
    catch(e){ delete _cloudPending[id]; res(null); return; }
    setTimeout(()=>{ if(_cloudPending[id]){ delete _cloudPending[id]; res({status:-1,error:'Zeitüberschreitung'}); } },20000);
  });
}
function cloudJson(o){ if(!o||!o.body)return null; try{return JSON.parse(o.body);}catch(e){return null;} }

/* ---- URC-Gerät ---- */
// Command enum -> RC3-Code (CommandValues, Standard-Produkt). WriteRc3Tx: BE(code<<12)+rep(10).
const URC_CODE = {0:1,1:0,2:5,3:2,4:6,5:7,6:3,7:8,8:9,9:10,10:11,11:12,13:13,15:4,19:1,20:1,33:6,34:6,37:0};
class NativeUrc {
  constructor(address,name){ this.address=address; this.name=name||address; this.connected=false; }
  connect(){
    return new Promise((res,rej)=>{
      const to=setTimeout(()=>rej(new Error('Zeitüberschreitung')),20000);
      on('connected',o=>{ if(o.address!==this.address)return; this.connected=true; clearTimeout(to); res(this); });
      NikoNative.connect(this.address);
    });
  }
  sendCommand(cmd,param){
    const mapped=(URC_CODE[cmd]!=null); const code=(mapped?URC_CODE[cmd]:cmd);
    const p=(param|0)&0xFFF;
    const data=((code<<12)|p)&0xFFFF;
    const bytes=[(data>>8)&0xFF, data&0xFF, 10]; // Big-Endian + Repetition 10
    const h=hex(bytes);
    if(!this.log)this.log=[];
    const t=new Date().toTimeString().slice(0,8);
    this.log.unshift(t+'  cmd='+cmd+(p?'/'+p:'')+(mapped?'':' (ungemappt)')+' → RC3 '+h);
    if(this.log.length>30)this.log.pop();
    try{ const l=document.getElementById('urclog'); if(l)l.textContent=this.log.join('\n'); }catch(e){}
    NikoNative.write(this.address, PROTO.urcRc3, h);
  }
  disconnect(){ try{NikoNative.disconnect(this.address);}catch(e){} }
}
