# Universal RC – IR-Codierung: Reverse-Engineering-Stand

## Dongle (Arendi UniversalRemoteControlLibrary)
Service 0000ad00-…, Characteristics: ControlPoint, Rc3Tx (…ad06), Rc3Config,
DaliTx, DaliConfig, PowerLevel, DeviceName, AmbientValue, Battery.
SG360-DALI-Master wird vom URC per **RC3 (IR/RF)** gesteuert; die DALI-Seite
macht der Melder selbst.

## Befehls-Enums (dll/021_35.dll)
- ServodanCommandValues (RC-Produkte): On=0, Auto=2, Off=4, Vacational=5,
  Lock=7, Unlock=8, LuxLearn=9, DimMinusAll=29, DimPlusAll=30, DimMinus=31,
  DimPlus=32, TestOn=33, TestOff=34, LightOnOffAll=36, LightOnOff=37,
  Save/RecallScene1-4=38-45, StatusTime1-4=65-68, StatusBurnIn=69,
  StatusLuxLevel=70, StatusMode=71, StatusZone=74, StatusVersion=77.
- BroadcastCommandValues (DALI): + AssignZonesStart=49, ChangeZonesStart=50,
  AssignZone=51, AssignZoneWithMultizone=52, AssignHlk=53, AssignCutOf=54,
  AssignNext=55, AssignZonesFinish=56. FactoryReset=46.
- TechnologyValues (Dualtec): PIR=0, HF=2, HForPIR=3, HFandPIR=4. TechReset=11.
- LuxValues, TimeValues, ModeValues, ZonesValues, StandbyValues.
- CommissioningSearchType: 0=Zone1-all, 1=TotalNew-all-gear, 2=not-addressed,
  3=TotalNew-all-input, 4=not-addressed-input.

## IR-Frame-Pipeline (dll/252_252.dll, Niko.ServiceModule.IRService)
Produkt-Code-String → CodeTypeHelper.GetIndexType → Tabellen-Familie
(RB/RC/F/L/S/T/c932/c934) → GetCodeBits(code,cmd) → GetBitsArray → Bit-Array →
CommandHelper<typ>.PrepareIrData baut daraus den IR-Frame → WriteRc3Tx.
- GetIndexType sucht im Produkt-Code-String ab Pos. 4 nach "RB"/"RC"/"F"/"L"/
  "S"/"T"/"c932"/"c934".
- Die 9 statischen Code-Tabellen (Feld-Token 0x0400C4–CC) sind extrahierbar
  (clrtables.py), aber überwiegend strukturell/uniform — die eigentliche
  Differenzierung kommt aus dem Produkt-Code-String + GetCodeBits + PrepareIrData.
- Offen (für Snoop zu verankern): die produktspezifischen Code-Strings
  (Birg.Data) und das exakte Frame-/Timing-Byteformat von PrepareIrData/WriteRc3Tx.

## Werkzeuge
- clrdis.py  <dll> <Typ> <Methode>   – IL-Disassembler mit Token-Auflösung
- clrtables.py <dll>                 – extrahiert die Code-Bit-Tabellen
- clrenum.py / clrenumtype.py        – Enum-Werte
- clrsig.py / clril.py               – Felder/Signaturen, roh-IL

## Nächster Schritt
Snoop-Log (scrcpy): je Button/Produkt die realen Rc3Tx-Bytes → damit Frame-
Format verankern, dann PrepareIrData generisch nachbilden statt 40 Algorithmen
blind zu portieren.
