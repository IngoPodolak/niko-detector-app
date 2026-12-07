/* ===== i18n: Deutsch (Quelle) → Englisch =====
 * Die App ist in Deutsch verdrahtet. Diese Schicht übersetzt beim Rendern
 * automatisch nach Englisch (MutationObserver), wenn die Sprache EN ist.
 * Produktnamen (SG…, Dualtec, Niko Boot), Zahlen/Einheiten bleiben unverändert.
 */
(function(){
  const KEY='niko_lang';
  let LANG = (function(){ try{return localStorage.getItem(KEY);}catch(e){return null;} })()
             || ((navigator.language||'de').toLowerCase().indexOf('de')===0 ? 'de' : 'en');
  window.getLang = ()=>LANG;
  window.setLang = function(l){ if(l!==LANG){ try{localStorage.setItem(KEY,l);}catch(e){} LANG=l; try{location.reload();}catch(e){} } };

  // Exakte Übersetzungen (getrimmter Text → EN). Fehlt ein Eintrag, bleibt der Text deutsch.
  const DICT = {
    // --- Navigation / Grundaktionen ---
    "Abbrechen":"Cancel","Schließen":"Close","Zurück":"Back","Weiter":"Next","Fertig":"Done",
    "Speichern":"Save","Senden":"Send","Öffnen":"Open","Bestätigen":"Confirm","Fortfahren":"Continue",
    "Erneut versuchen":"Try again","Suchen …":"Searching …","wählen":"select","Alle wählen":"Select all",
    "Alle":"All","Wert":"Value","Zeit":"Time","Status":"Status","Info":"Info","Mode":"Mode","Test":"Test",
    "Aktionen":"Actions","Konfiguration":"Configuration","Funktion":"Function","Parameter":"Parameter",
    "Abfrage":"Query","Ablauf":"Sequence","Problem":"Problem","Gerät":"Device","Geladen":"Loaded",
    "Entsperren":"Unlock","Sperren":"Lock","Testen":"Test","Blinken":"Blink","Identifizieren":"Identify",
    "Zuweisen":"Assign","Reboot":"Reboot","Relais":"Relay","Standby":"Standby","Urlaub":"Holiday","Ruhe":"Idle",
    "Hoch":"High","Niedrig":"Low","Außen":"Outdoor","Decke":"Ceiling","Wand":"Wall","Wandschalter":"Wall switch",
    "Wall Switch":"Wall switch","Broadcast":"Broadcast","Automatik":"Auto","Aktiv":"Active","Basic":"Basic",

    // --- Scan / Verbinden ---
    "Melder suchen":"Search detectors","Melder":"Detector","Verbinden":"Connect","verbindet …":"connecting …",
    "Verbinde …":"Connecting …","Verbinde mit Melder …":"Connecting to detector …",
    "Mit dem Melder verbinden …":"Connecting to the detector …",
    "Suche läuft … Gerät in der Nähe einschalten":"Scanning … switch on a device nearby",
    "Melder leuchtet grün":"Detector lights up green","Verfügbare Geräte":"Available devices",
    "Keine Geräte":"No devices","Kein Sender":"No transmitter","Kein Sender verbunden":"No transmitter connected",
    "Verbindung fehlgeschlagen:":"Connection failed:","Verbindung verloren":"Connection lost",
    "Verbindung getrennt – zurück zur Übersicht":"Disconnected – back to overview",
    "Keine Antwort vom Melder":"No response from detector","keine Antwort":"no response",

    // --- Detektor-Screens ---
    "Kanäle":"Channels","Kanal":"Channel","Kanal":"Channel","Kanal 1":"Channel 1","Kanal 2":"Channel 2",
    "Taster":"Push buttons","Feinabstimmung":"Fine tuning","Feinabstimmung des Melders":"Detector fine tuning",
    "Feintuning":"Fine tuning","Konto":"Account","Zeit gesendet:":"Time sent:","Name gesendet":"Name sent",
    "Melder umbenennen":"Rename detector","Namen speichern":"Save name","Bitte Namen eingeben":"Please enter a name",
    "Alle Werte auslesen":"Read all values","Jetzt auslesen":"Read now","Lese aus …":"Reading …","Lese …":"Reading …",
    "Einstellung gespeichert":"Setting saved","Gespeichert":"Saved","gespeichert ✓":"saved ✓","Nichts gespeichert":"Nothing saved",
    "Einstellungen werden aus dem Melder gelesen …":"Reading settings from the detector …",
    "Einstellungen für die Taster festlegen":"Configure the push-button settings",
    "Empfindlichkeit":"Sensitivity","Nachlaufzeit":"Hold time","Einschaltverzögerung":"Switch-on delay",
    "Orientierungszeit":"Orientation time","Fester Lichtpegel":"Fixed light level","Lichtszene":"Light scene",
    "Präsenz erkannt":"Presence detected","Keine Präsenz":"No presence","Nur Präsenz":"Presence only",
    "Präsenz-Dimmlevel":"Presence dim level","Nicht-Präsenz-Level":"Non-presence level","Nicht genutzt":"Not used",
    "Gemessener Lux":"Measured lux","Luxwert":"Lux value","Tageslichtregelung":"Daylight control",
    "DLC-Wert auslesen":"Read DLC value","Standby-Minimierung":"Standby minimisation","Standby":"Standby",
    "HF + PIR":"HF + PIR","HF oder PIR":"HF or PIR","Nur Präsenz":"Presence only","Farbsteuerung":"Colour control",
    "Wärmer dimmen":"Dim warmer","Kühler dimmen":"Dim cooler","Ein & Dimmen":"On & dim","Dim +":"Dim +","Dim −":"Dim −",
    "Lichtpegel":"Light level","Szenen abrufen":"Recall scenes","R11-Funktionen":"R11 functions",
    "Zusatzfunktionen ab Melder-Version R11":"Additional functions from detector version R11",
    "Rohwert des Melders. Details kläre ich bei Bedarf.":"Raw value from the detector. Details on request.",
    "Diagnose (gesendete Daten)":"Diagnostics (sent data)","Diagnose kopieren":"Copy diagnostics",
    "Profil lesen":"Read profile","UserConfig lesen":"Read UserConfig","Firmware lesen":"Read firmware",
    "Uhrzeit auf jetzt stellen":"Set clock to now","MTU 185 anfordern":"Request MTU 185","MTU 300 anfordern":"Request MTU 300",

    // --- Menü (FAB) / Wartung / Benachrichtigungen / Werksreset ---
    "Wartung":"Maintenance","Benachrichtigungen":"Notifications","Fehlerstatus lesen":"Read error status",
    "Kein Fehler":"No fault","✓ Kein Fehler":"✓ No fault","Der Melder meldet keine aktiven Fehler.":"The detector reports no active faults.",
    "Handbuch":"Manual","Produkt-Handbuch":"Product manual","Handbuch nicht gefunden":"Manual not found",
    "Lade Handbuch …":"Loading manual …","Als Vorlage speichern":"Save as template","Vorlage":"Template",
    "Name der Vorlage":"Template name","Werksreset":"Factory reset","Auf Werkseinstellung zurücksetzen":"Reset to factory settings",
    "Melder wirklich auf Werkseinstellung zurücksetzen?":"Really reset the detector to factory settings?",
    "Wirklich zurücksetzen?":"Really reset?","Zurücksetzen gesendet":"Reset sent","Melder neu starten":"Restart detector",
    "Melder neu starten?":"Restart detector?","Neustart bestätigen":"Confirm restart","Neustart gesendet":"Restart sent",
    "Der Melder startet neu. Danach kann er wieder verbunden werden.":"The detector restarts. You can reconnect afterwards.",
    "Melder blinkt":"Detector blinking","Test: LED blinkt grün":"Test: LED blinks green","LED grün":"LED green",
    "LED grün an":"LED green on","LED aus":"LED off","Der Melder blinkt den Wert – Anzahl entsprechend Handbuch ablesen.":"The detector blinks the value – count as per the manual.",

    // --- Firmware / Bootloader ---
    "Firmware":"Firmware","Firmware-Version":"Firmware version","Firmware prüfen":"Check firmware",
    "Firmware herunterladen":"Download firmware","Firmware wird geladen …":"Loading firmware …",
    "Firmware wird geprüft …":"Checking firmware …","Version wird geprüft …":"Checking version …","wird geprüft …":"checking …",
    "Firmware übertragen":"Transfer firmware","Firmware geladen":"Firmware loaded","✓ Firmware geladen":"✓ Firmware loaded",
    "Firmware-Update fertig":"Firmware update finished","✓ Firmware erfolgreich eingespielt":"✓ Firmware installed successfully",
    "✕ Fehler beim Update":"✕ Update error","Jetzt installieren":"Install now","Jetzt flashen":"Flash now","Flashen":"Flash",
    "DFU starten":"Start DFU","DFU wird gestartet …":"Starting DFU …","DFU abgebrochen":"DFU aborted","DFU abbrechen":"Abort DFU",
    "Update abbrechen":"Cancel update","Update abgebrochen":"Update cancelled","Abbruch angefordert …":"Abort requested …",
    "Nach Update suchen":"Check for update","Du hast die neueste Version.":"You have the latest version.",
    "Neueste Version":"Latest version","Andere Version …":"Other version …","Installierte Version":"Installed version",
    "Firmware-Datei nicht gefunden – erneut herunterladen.":"Firmware file not found – download again.",
    "Firmware-Datei ungültig.":"Firmware file invalid.","Firmware-ZIP fehlt lokal – erneut laden.":"Firmware ZIP missing locally – download again.",
    "Firmware-ZIP laden":"Download firmware ZIP","Keine AP-Images im Paket":"No AP images in the package",
    "AP-Image wählen":"Choose AP image","Offline speichern":"Save offline","Für offline speichern":"Save for offline",
    "offline verfügbar ✓":"available offline ✓","Offline-Kopie löschen":"Delete offline copy","Offline-Kopie gelöscht":"Offline copy deleted",
    "Damit du es nicht jedes Mal neu laden musst.":"So you don't have to download it every time.",
    "Download-Info abrufen":"Fetch download info","Erst Download-Info abrufen":"Fetch download info first",
    // Bootloader / Cypress
    "Bootloader aktivieren":"Activate bootloader","① Melder in Bootloader versetzen":"① Put detector into bootloader",
    "Bootloader suchen":"Search bootloader","Melder im Bootloader suchen":"Search detector in bootloader",
    "Bootloader-Scan nicht verfügbar":"Bootloader scan not available","Bootloader gefunden – teste …":"Bootloader found – testing …",
    "Teste Bootloader …":"Testing bootloader …","Verbinde mit Bootloader …":"Connecting to bootloader …",
    "Bootloader-Test OK ✓":"Bootloader test OK ✓","Bootloader-Test fehlgeschlagen":"Bootloader test failed",
    "✓ Verbindung steht, Security-Key akzeptiert":"✓ Connected, security key accepted","Keiner im Bootloader gefunden.":"None found in bootloader.",
    "Noch nicht im Bootloader":"Not in bootloader yet","Handshake …":"Handshake …","Status gelesen":"Status read",
    "Sende JumpToBoot …":"Sending JumpToBoot …","Jump gesendet – suche Bootloader …":"Jump sent – searching bootloader …",
    "Melder rebootet in den Bootloader …":"Detector rebooting into bootloader …","Melder wechselt in den Bootloader …":"Detector switching to bootloader …",
    "Lese GATT …":"Reading GATT …","Niko Boot":"Niko Boot","Oder per Scan":"Or by scan","Dateien:":"Files:","Größe:":"Size:",
    "Lade Update …":"Loading update …","Lade ZIP …":"Loading ZIP …","⚠︎ Cypress-Flasher im Test – nur Opfer-Melder, Strom nicht trennen.":"⚠︎ Cypress flasher in test – sacrificial detector only, don't cut power.",

    // --- Login / Cloud ---
    "Anmelden":"Sign in","Anmelden …":"Signing in …","Abmelden":"Sign out","Benutzername":"Username","Passwort":"Password",
    "Passwort vergessen?":"Forgot password?","Bitte Benutzername und Passwort eingeben":"Please enter username and password",
    "Bitte melden Sie sich mit Ihrem Konto an.":"Please sign in with your account.","Bitte zuerst anmelden.":"Please sign in first.",
    "Weiter ohne Anmeldung":"Continue without signing in","Ohne Anmeldung fortfahren":"Continue without signing in",
    "Aus der Niko-Cloud laden":"Load from the Niko cloud","Vom Niko-Konto abmelden?":"Sign out of the Niko account?",
    "Passwort-Reset läuft über detectortoolportal.niko.eu":"Password reset runs via detectortoolportal.niko.eu",
    "Zum Laden der Firmware bitte in „Niko Cloud\" anmelden.":"Sign in to \"Niko Cloud\" to load firmware.",
    "Projekt":"Project","Projekte":"Projects","Keine Projekte.":"No projects.","Vorlagen (Templates)":"Templates",
    "Keine Vorlagen.":"No templates.","Token speichern":"Save token","Token gespeichert":"Token saved",
    "Entwickler: Server-Oberfläche":"Developer: server UI","Lade Server-UI …":"Loading server UI …",

    // --- Einstellungen / Update ---
    "Version":"Version","Version, App aktualisieren":"Version, update app","App aktualisieren":"Update app",
    "Nach Update suchen":"Check for update","Aktuelle Oberfläche":"Current interface","Umgeschaltet – lädt neu …":"Switched – reloading …",
    "Sprache":"Language","Deutsch":"German","Englisch":"English",

    // --- DALI / Zonen-Wizard ---
    "Inbetriebnahme · Zonen einrichten":"Commissioning · set up zones","Zonen einrichten":"Set up zones","Zonen erstellen":"Create zones",
    "Zonen ändern":"Change zones","Zonen fertig":"Zones done","Anzahl der Zonen":"Number of zones","Geräte zuweisen":"Assign devices",
    "Geräte für":"Devices for","Dieser Zone zuweisen":"Assign to this zone","Aktuelle Leuchte zuweisen":"Assign current light",
    "Leuchte einer Zone zuweisen":"Assign light to a zone","Nächste Leuchte":"Next light","💡 Nächste Leuchte":"💡 Next light",
    "Zugewiesen":"Assigned","Keine Geräte in dieser Zone":"No devices in this zone","Gerät per Kurzadresse":"Device by short address",
    "Bitte Adresse und Zone":"Address and zone required","Schritt 1 · Melder adressieren":"Step 1 · address detector",
    "Schritt 2 · Leuchten den Zonen zuordnen":"Step 2 · assign lights to zones","🔄 Melder adressieren":"🔄 Address detector",
    "Weiter zur Zuordnung ›":"Continue to assignment ›","Adressierung gestartet":"Addressing started",
    "Adressierung läuft – warte, bis alle wieder leuchten":"Addressing … wait until all light up again",
    "1 Adressieren":"1 Address","2 Zuordnen":"2 Assign","DALI neu kommissionieren":"Recommission DALI",
    "DALI-Scan gestartet":"DALI scan started","Geräte am Bus suchen / Liste lesen":"Scan devices on the bus / read list",
    "Lese Datenbank …":"Reading database …","Lese Geräte-Datenbank …":"Reading device database …","Fertig – jetzt Datenbank lesen":"Done – now read database",
    "Kommissionierung läuft …":"Commissioning …","Wirklich neu kommissionieren? Alle Kurzadressen werden neu vergeben.":"Really recommission? All short addresses will be reassigned.",
    "Legen Sie das grundlegende Verhalten von Melder und Licht fest":"Define the basic behaviour of detector and light",
    "Alle Geräte haben dasselbe Verhalten":"All devices behave the same","Jede Zone hat ein eigenes Verhalten":"Each zone behaves individually",
    "Wie viele Tageslichtzonen möchten Sie mit diesem Melder steuern?":"How many daylight zones do you want to control with this detector?",
    "Zonen-Belegung lesen":"Read zone assignment","Zonen-Belegung noch nicht gelesen.":"Zone assignment not read yet.",
    "Zonen speichern":"Save zones","Fertig – Zonen speichern":"Done – save zones","Fertig – Neustart":"Done – restart",
    "Multizone":"Multi-zone","Alle Zonen":"All zones","Zone":"Zone","Zonen":"Zones","Leuchten":"lights",
    "Licht Zone 1":"Light zone 1","Licht Zone 2":"Light zone 2","Licht Zone 3":"Light zone 3","Licht Zone 4":"Light zone 4",
    "Zonen 1+2":"Zones 1+2","Zonen 1+2+3":"Zones 1+2+3","HVAC":"HVAC","Abschaltung":"Cut-off",

    // --- Universal RC ---
    "Universal RC":"Universal RC","Sender suchen":"Search transmitter","Richte den Dongle auf den Melder und tippe eine Aktion":"Point the dongle at the detector and tap an action",
    "tippen → Leuchte leuchtet auf":"tap → light turns on","Nach Technologiewechsel neu starten":"Restart after technology change",
    "Reboot PIR-Technologie":"Reboot PIR technology","Direkte Tests":"Direct tests","Ein an A":"On at A","Aus an A":"Off at A","Identify an A":"Identify at A",

    // --- PIN ---
    "PIN":"PIN","PIN prüfen":"Check PIN","PIN löschen gesendet":"PIN clear sent","PIN wirklich löschen?":"Really clear PIN?","Wirklich PIN setzen?":"Really set PIN?",

    // --- Demo ---
    "Ohne Gerät ausprobieren":"Try without a device","🧪 Demo · Senden ohne Dongle, nur zum Ausprobieren":"🧪 Demo · send without dongle, just to try",
    "🧪 Demo · simulierte Werte, Senden ohne Wirkung":"🧪 Demo · simulated values, send has no effect",
    "🧪 Demo · Werte wie bei echtem Melder":"🧪 Demo · values like a real detector","🧪 Dieselben Menüs wie bei echter Verbindung":"🧪 Same menus as a real connection",
    "💾 Speichern":"💾 Save","📂 Laden":"📂 Load","· Demo":"· Demo","· online":"· online",

    // --- Diverses ---
    "Alle Slots leer – kein Taster angelernt.":"All slots empty – no push button taught in.","Kein Artikel erkannt – Melder neu verbinden.":"No article detected – reconnect the detector.",
    "Artikel":"Article","Silicon-ID:":"Silicon ID:","Bootloader:":"Bootloader:","Bitte kurz warten":"Please wait a moment",
    "Nur in der App":"In the app only","Nur in der App verfügbar":"Available in the app only","Offline-Speichern ist nur in der App möglich.":"Offline saving is only possible in the app.",
    "Fehlgeschlagen":"Failed","Prüfe …":"Checking …","Abrufen …":"Fetching …","Lese Datenbank …":"Reading database …",
    "Gerät per Kurzadresse":"Device by short address","Zeit":"Time","Niko Detector Tool":"Niko Detector Tool"
  };

  // Dynamische Muster (zusammengesetzte Texte).
  const RULES = [
    [/^Firmware übertragen … (\d+)%$/, (m,p)=>"Transferring firmware … "+p+"%"],
    [/^Firmware übertragen$/, ()=>"Transferring firmware"],
    [/^Teil (\d+)\/(\d+)/, (m,a,b)=>"Part "+a+"/"+b],
    [/^(\d+) Melder$/, (m,n)=>n+" detectors"],
    [/^(\d+) Leuchten$/, (m,n)=>n+" lights"],
    [/^(\d+) Geräte$/, (m,n)=>n+" devices"],
    [/^Fehler beim Laden \((.*)\)\.$/, (m,x)=>"Error loading ("+x+")."],
    [/^Neueste Version · (.*)$/, (m,x)=>"Latest version · "+x],
    [/^Server-UI geladen · (.*)$/, (m,x)=>"Server UI loaded · "+x],
    [/^Vorlage „(.*)" gespeichert$/, (m,x)=>"Template “"+x+"” saved"],
    [/ gespeichert$/, (s)=>s.replace(/ gespeichert$/," saved")],
    [/ gesendet$/, (s)=>s.replace(/ gesendet$/," sent")],
    [/^Lade (.*) …$/, (m,x)=>"Loading "+x+" …"],
    [/^Verbinde mit (.*) …$/, (m,x)=>"Connecting to "+x+" …"]
  ];

  function tr(s){
    if(!s) return s;
    const key = s.trim();
    if(!key) return s;
    if(Object.prototype.hasOwnProperty.call(DICT,key)){
      // führende/abschließende Leerzeichen erhalten
      return s.replace(key, DICT[key]);
    }
    for(let i=0;i<RULES.length;i++){
      const r=RULES[i];
      if(r[0].test(key)){
        try{ const out=(typeof r[1]==='function') ? (r[1].length>1 ? key.replace(r[0], (...a)=>r[1](...a)) : r[1](key)) : key; return s.replace(key, out); }catch(e){}
      }
    }
    return s;
  }
  window.i18nTr = tr;

  function walk(root){
    if(LANG!=='en' || !root) return;
    if(root.nodeType===3){ const nv=tr(root.nodeValue); if(nv!==root.nodeValue) root.nodeValue=nv; return; }
    if(root.nodeType!==1) return;
    const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const nodes=[]; let n; while(n=w.nextNode()) nodes.push(n);
    nodes.forEach(t=>{ const nv=tr(t.nodeValue); if(nv!==t.nodeValue) t.nodeValue=nv; });
    try{
      root.querySelectorAll('[placeholder]').forEach(e=>{ const nv=tr(e.getAttribute('placeholder')); if(nv!==e.getAttribute('placeholder')) e.setAttribute('placeholder',nv); });
    }catch(e){}
  }
  window.translateDOM = walk;

  function start(){
    const target=document.body||document.documentElement;
    walk(target);
    try{
      const obs=new MutationObserver(muts=>{
        if(LANG!=='en') return;
        for(const m of muts){
          if(m.type==='characterData'){ const nv=tr(m.target.nodeValue); if(nv!==m.target.nodeValue) m.target.nodeValue=nv; }
          else if(m.addedNodes) m.addedNodes.forEach(nd=>walk(nd));
        }
      });
      obs.observe(target,{childList:true,subtree:true,characterData:true});
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start);
  else start();
})();
