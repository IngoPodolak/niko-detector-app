# Niko-Melder Firmware-Update — Protokoll (aus HCI-Snoop verifiziert)

Chip: **Cypress/Infineon PSoC BLE**. Firmware: **`.cyacd`**-Dateien.
Paket (version=5) enthält `353AP1..AP6` (Application-Images je Meldertyp) +
`353BL1` (Bootloader). **Pro Melder wird genau EIN AP-Image geflasht.**

## BLE
- Cypress-Bootloader-Service: `00060000-f8ce-11e4-abf4-0002a5d5c51b`
- Command/Response-Characteristic: `00060001-f8ce-11e4-abf4-0002a5d5c51b`
  (im Mitschnitt Handle `0x000E`, Properties Write+Notify; CCCD `0x000F` = `0100`)
- Kommandos als **ATT Write Request**, Antworten als **Notification** auf derselben Characteristic.
- Der normale Niko-App-Kanal ist **verschlüsselt**; der Bootloader-Kanal ist **Klartext** (CyBtldr).

## Ablauf (verifiziert)
1. **JumpToBoot** über den Niko-App-Kanal (Telegramm `ActorBootPacket`, Nutzlast = Ziel-Application).
   Melder trennt, resettet in den Bootloader, re-advertised mit reinem Bootloader-GATT.
   (Lesen des Boot-Status = `ActorBootStateRequest` = Telegramm 23.)
2. Neu verbinden, Service-Discovery, Notify auf `0x000F` aktivieren (`0100`).
3. **EnterBootloader** `01 38 06 00 49A134B6C779 ADFC 17`
   - 6-Byte-Security-Key: **`49 A1 34 B6 C7 79`**
   - Antwort `01 00 08 00 <SiliconId:4><Rev:1><BlVer:3> cs 17`
     Beispiel: SiliconId `1A1411AA`, Rev `00`, BlVer `3C0101`.
4. **GetFlashSize** je Array: `01 32 01 00 <arrayId> cs 17` → Antwort `… <startRow:2><endRow:2> …`
   (Array 1: Zeilen 0–511.)
5. Pro Flash-Zeile (256 Byte):
   - **SendData** `01 37 F3 00 <243 Byte Zeilendaten[0:243]> cs 17`
   - **ProgramRow** `01 39 10 00 <arrayId:1><rowNum:2 LE><13 Byte Zeilendaten[243:256]> cs 17`
   - **VerifyRow** `01 3A 03 00 <arrayId:1><rowNum:2 LE> cs 17` → Antwort enthält Zeilen-Checksumme
6. Am Ende (noch zu verifizieren, war im Mitschnitt abgeschnitten):
   **VerifyChecksum** `01 31 …`, **ExitBootloader** `01 3B …` → Melder startet App neu.

## Paket-/Checksummen-Format
- CyBtldr-Paket: `[01 SOP][cmd][len:2 LE][data…][checksum:2 LE][17 EOP]`
- Checksumme = **SUM** (`(1 + ~sum(SOP..data)) & 0xFFFF`), LE. Verifiziert an EnterBootloader (`ADFC`).
- `.cyacd`: Kopf `[SiliconId:4][Rev:1][ChecksumType:1]`; Zeilen `:[arrayId:1][rowNum:2 BE][len:2 BE][data][rowChecksum:1]`.
- Zeile = 256 Byte → SendData(243) + ProgramRow(13). Daten sind ARM-Cortex-M (Vektortabelle: SP `20008000`).

## Offen
- `JumpToBoot`-Telegrammnummer (ActorBootPacket) final bestätigen (Code-RE oder sicherer In-App-Test).
- AP-Image-Auswahl je Meldertyp (welche AP-Nummer für welches Modell).
- Exit/VerifyChecksum-Bytes (Tail des nächsten Mitschnitts).
