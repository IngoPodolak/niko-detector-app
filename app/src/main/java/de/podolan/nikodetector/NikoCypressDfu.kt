package de.podolan.nikodetector

import android.annotation.SuppressLint
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothGatt
import android.bluetooth.BluetoothGattCallback
import android.bluetooth.BluetoothGattCharacteristic
import android.bluetooth.BluetoothGattDescriptor
import android.bluetooth.BluetoothManager
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanFilter
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.Context
import android.os.Build
import android.os.ParcelUuid
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import org.json.JSONObject
import java.io.File
import java.util.UUID
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.zip.ZipInputStream

/**
 * Nativer **Cypress-PSoC-Bootloader-Flasher (CyBtldr)** für die Niko-Melder.
 * Aus einem echten HCI-Snoop verifiziertes Protokoll (siehe tools/firmware-protocol.md):
 *
 *  - Bootloader-Service  00060000-f8ce-11e4-abf4-0002a5d5c51b
 *  - Command/Notify-Char 00060001-f8ce-11e4-abf4-0002a5d5c51b (Write-Request + Notify)
 *  - EnterBootloader(Key 49A134B6C779) → GetFlashSize → pro Zeile
 *    SendData(243) + ProgramRow(arrayId,rowNum,+13) + VerifyRow → VerifyChecksum → ExitBootloader
 *
 * Voraussetzung: der Melder ist bereits **im Bootloader-Modus** (JumpToBoot vorher).
 * Fortschritt/Fehler als window.nikoEvent({type:'dfu', ...}) – nutzt dieselbe UI-Timeline.
 */
class NikoCypressDfu(private val ctx: Context, private val post: (String) -> Unit) {

    private val SERVICE = UUID.fromString("00060000-f8ce-11e4-abf4-0002a5d5c51b")
    private val CHAR    = UUID.fromString("00060001-f8ce-11e4-abf4-0002a5d5c51b")
    private val CCCD    = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb")
    // 6-Byte Security-Key aus dem Mitschnitt verifiziert
    private val SECURITY_KEY = byteArrayOf(0x49, 0xA1.toByte(), 0x34, 0xB6.toByte(), 0xC7.toByte(), 0x79)

    // ---- App-Modus (vor dem Reboot): unverschlüsselter Firmware-/Wartungskanal ----
    // Aus echtem Snoop verifiziert (Service 0003cdd0, Char cdd2=Write, cdd1=Indicate).
    private val APP_SERVICE = UUID.fromString("0003cdd0-0000-1000-8000-00805f9b0131")
    private val APP_NOTIFY  = UUID.fromString("0003cdd1-0000-1000-8000-00805f9b0131") // Antworten (Indication)
    private val APP_WRITE   = UUID.fromString("0003cdd2-0000-1000-8000-00805f9b0131") // Befehle (Write ohne Antwort)
    // Telegramme byte-genau aus dem Mitschnitt (replay-sicher, in beiden Verbindungen identisch):
    private val TELE_HELLO = byteArrayOf(0x01, 0x10, 0x00, 0x09, 0x00, 0xFB.toByte(), 0x95.toByte(), 0x1D, 0x01)
    private val TELE_JUMP  = byteArrayOf(0x01, 0x01, 0x00, 0x08, 0x00, 0xD9.toByte(), 0xCB.toByte(), 0x01)
    // Vollständige Vor-Jump-Abfolge aus dem Snoop (Versions-/Konfig-Reads), byte-genau als Replay.
    private fun hx(s: String) = s.chunked(2).map { it.toInt(16).toByte() }.toByteArray()
    private val TELE_HANDSHAKE = listOf(
        hx("01290107005a5e"), // Version
        hx("011a0207003fb0"),
        hx("013b01070095a8"),
        hx("01090107001469"),
        hx("010b0107007c84"),
        hx("0113010700181a")
    )

    private val mgr get() = ctx.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
    @Volatile private var gatt: BluetoothGatt? = null
    @Volatile private var ch: BluetoothGattCharacteristic? = null
    @Volatile private var cancelled = false
    @Volatile private var worker: Thread? = null

    // Synchronisation
    private var connLatch: CountDownLatch? = null
    @Volatile private var connOk = false
    private var mtuLatch: CountDownLatch? = null
    private var writeLatch: CountDownLatch? = null
    @Volatile private var writeOk = false
    private var notifyLatch: CountDownLatch? = null
    @Volatile private var notifyValue: ByteArray? = null
    @Volatile private var cksumType = CyBtldr.CHECKSUM_SUM

    private fun ev(state: String) = JSONObject().put("type", "dfu").put("state", state)
    private fun emit(o: JSONObject) = post(o.toString())
    private fun err(msg: String, code: Int = -1) { emit(ev("error").put("code", code).put("message", msg)) }

    @JavascriptInterface
    fun abort() { cancelled = true; stopScan() }

    // ---- Bootloader-Scan: findet Melder, die den Cypress-Bootloader-Service anbieten ----
    private var scanCb: ScanCallback? = null
    private val mainH = Handler(Looper.getMainLooper())

    /**
     * Android cached die GATT-Services pro MAC. Der Melder bleibt im Bootloader unter
     * DERSELBEN MAC, bietet dann aber andere Services an (00060000 statt 0003cdd0).
     * Ohne Cache-Refresh sieht Android weiter die alten App-Services → "Bootloader-Service
     * nicht gefunden". Daher vor jeder Service-Discovery den Cache leeren (versteckte API,
     * per Reflection – genau wie CySmart/Nordic-DFU) und kurz warten.
     */
    @SuppressLint("MissingPermission")
    private fun refreshAndDiscover(g: BluetoothGatt, then: (BluetoothGatt) -> Unit = { it.discoverServices() }) {
        try {
            val m = g.javaClass.getMethod("refresh")
            m.invoke(g)
        } catch (_: Exception) {}
        mainH.postDelayed({ try { then(g) } catch (_: Exception) {} }, 600)
    }
    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun scanBootloader() {
        stopScan()
        val scanner = mgr.adapter?.bluetoothLeScanner ?: run { post(JSONObject().put("type","cyscan").put("done",true).put("error","Bluetooth aus").toString()); return }
        // KEIN Service-Filter: der Cypress-Bootloader sendet seine 128-Bit-UUID oft nicht
        // im Advertisement, sondern nur den Namen (… "Boot" …). Daher breit scannen und
        // Bootloader-Kandidaten per Name/Service-Record markieren.
        val settings = ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build()
        val seen = HashSet<String>()
        val cb = object : ScanCallback() {
            override fun onScanResult(type: Int, r: ScanResult) {
                val a = r.device.address
                if (!seen.add(a)) return
                val nm = r.device.name ?: (r.scanRecord?.deviceName ?: "")
                val hasSvc = r.scanRecord?.serviceUuids?.any { it.uuid == SERVICE } == true
                val isBoot = hasSvc || nm.contains("boot", true)
                post(JSONObject().put("type","cyscan").put("address",a).put("name",nm).put("rssi",r.rssi).put("boot",isBoot).toString())
            }
        }
        scanCb = cb
        scanner.startScan(null, settings, cb)
        mainH.postDelayed({ stopScan(); post(JSONObject().put("type","cyscan").put("done",true).toString()) }, 9000)
    }
    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun stopScan() {
        try { scanCb?.let { mgr.adapter?.bluetoothLeScanner?.stopScan(it) } } catch (_: Exception) {}
        scanCb = null
    }

    // ---- GATT-Inspektor: zeigt ALLE Services + Characteristics eines Geräts ----
    @Volatile private var iGatt: BluetoothGatt? = null
    private var iLatch: CountDownLatch? = null
    @Volatile private var iJson: String = "[]"

    @JavascriptInterface
    fun inspectGatt(address: String) {
        Thread {
            try {
                post(JSONObject().put("type","cygatt").put("state","connecting").put("address",address).toString())
                val dev = mgr.adapter.getRemoteDevice(address)
                iLatch = CountDownLatch(1); iJson = "[]"
                iGatt = if (Build.VERSION.SDK_INT >= 23) dev.connectGatt(ctx, false, icb, BluetoothDevice.TRANSPORT_LE) else dev.connectGatt(ctx, false, icb)
                iLatch!!.await(15, TimeUnit.SECONDS)
                try { iGatt?.disconnect(); iGatt?.close() } catch (_: Exception) {}
                iGatt = null
                post(JSONObject().put("type","cygatt").put("address",address).put("services", org.json.JSONArray(iJson)).toString())
            } catch (e: Exception) {
                post(JSONObject().put("type","cygatt").put("address",address).put("error", e.message ?: "Fehler").toString())
            }
        }.apply { isDaemon = true; start() }
    }

    private val icb = object : BluetoothGattCallback() {
        @SuppressLint("MissingPermission")
        override fun onConnectionStateChange(g: BluetoothGatt, status: Int, newState: Int) {
            if (newState == BluetoothGatt.STATE_CONNECTED) refreshAndDiscover(g)
            else if (newState == BluetoothGatt.STATE_DISCONNECTED) iLatch?.countDown()
        }
        @SuppressLint("MissingPermission")
        override fun onServicesDiscovered(g: BluetoothGatt, status: Int) {
            val arr = org.json.JSONArray()
            for (s in g.services) {
                val chs = org.json.JSONArray()
                for (c in s.characteristics) chs.put(JSONObject().put("uuid", c.uuid.toString()).put("props", c.properties))
                arr.put(JSONObject().put("service", s.uuid.toString()).put("chars", chs))
            }
            iJson = arr.toString()
            iLatch?.countDown()
        }
    }

    /**
     * **JumpToBoot** – versetzt den Melder aus dem normalen App-Modus selbst in den
     * Cypress-Bootloader. Danach rebootet der Melder und bietet den Bootloader-Service an.
     * Ablauf (aus echtem Snoop): verbinden zu 0003cdd0 → Indication auf cdd1 → Hello + Jump
     * auf cdd2 schreiben → trennen. Fortschritt als window.nikoEvent({type:'cyjump', ...}).
     */
    @JavascriptInterface
    fun jumpToBoot(address: String) {
        cancelled = false
        worker = Thread { runJump(address) }.apply { isDaemon = true; start() }
    }

    @Volatile private var jGatt: BluetoothGatt? = null
    @Volatile private var jWrite: BluetoothGattCharacteristic? = null
    private var jConnLatch: CountDownLatch? = null
    @Volatile private var jReady = false
    private var jWriteLatch: CountDownLatch? = null
    private var jNotifyLatch: CountDownLatch? = null
    @Volatile private var jNotify: ByteArray? = null

    private fun cyjump(o: JSONObject) = post(o.put("type", "cyjump").toString())

    @SuppressLint("MissingPermission")
    private fun connectApp(address: String): Boolean {
        val dev = mgr.adapter.getRemoteDevice(address)
        jConnLatch = CountDownLatch(1); jReady = false; jWrite = null
        jGatt = if (Build.VERSION.SDK_INT >= 23)
            dev.connectGatt(ctx, false, jcb, BluetoothDevice.TRANSPORT_LE)
        else dev.connectGatt(ctx, false, jcb)
        jConnLatch!!.await(15, TimeUnit.SECONDS)
        return jReady && jWrite != null
    }

    private fun runJump(address: String) {
        try {
            // Aus dem Snoop: der Jump funktioniert nur, wenn der Melder FRISCH eingeschaltet
            // und update-bereit ist. Status-Byte der Hello-Antwort: 0x01 = bereit, 0x03 = App
            // lief schon (dann vorher stromlos machen).
            cyjump(JSONObject().put("state", "connecting"))
            if (!connectApp(address)) {
                cyjump(JSONObject().put("ok", false).put("message", "App-Service nicht gefunden – Melder eingeschaltet? (oder schon im Bootloader – dann unten suchen/testen)"))
                cleanupJump(); return
            }
            cyjump(JSONObject().put("state", "handshake"))
            jWriteCmd(TELE_HELLO)
            jNotifyLatch?.await(2500, TimeUnit.MILLISECONDS)
            val st = jNotify?.let { if (it.isNotEmpty()) it[it.size - 1].toInt() and 0xFF else -1 } ?: -1
            cyjump(JSONObject().put("state", "status").put("st", st))
            // Vollständige Vor-Jump-Abfolge wie im Snoop abspielen (Version + Konfig-Reads),
            // bevor der Jump gesendet wird – evtl. verlangt der Melder diese Sequenz.
            for (t in TELE_HANDSHAKE) {
                jWriteCmd(t)
                jNotifyLatch?.await(1500, TimeUnit.MILLISECONDS)
            }
            // Jump senden
            cyjump(JSONObject().put("state", "jumping").put("st", st))
            jWriteCmd(TELE_JUMP)   // löst Reboot in den Cypress-Bootloader aus
            Thread.sleep(500)
            cleanupJump()
            Thread.sleep(4500)   // Reboot abwarten
            // Prüfen, ob der App-Service weg ist (= im Bootloader)
            val still = connectApp(address)
            cleanupJump()
            if (!still) cyjump(JSONObject().put("ok", true).put("state", "done").put("st", st).put("note", "App-Service weg – im Bootloader"))
            else        cyjump(JSONObject().put("ok", true).put("state", "done").put("st", st).put("note", "App-Service noch da – prüfe per Scan"))
        } catch (e: Exception) {
            cyjump(JSONObject().put("ok", false).put("message", e.message ?: "JumpToBoot-Fehler")); cleanupJump()
        }
    }

    @SuppressLint("MissingPermission")
    private fun jWriteCmd(packet: ByteArray): Boolean {
        val g = jGatt ?: return false; val c = jWrite ?: return false
        jWriteLatch = CountDownLatch(1); jNotifyLatch = CountDownLatch(1); jNotify = null
        val ok = if (Build.VERSION.SDK_INT >= 33) {
            g.writeCharacteristic(c, packet, BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE) == BluetoothGatt.GATT_SUCCESS
        } else {
            @Suppress("DEPRECATION")
            run { c.writeType = BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE; c.value = packet; g.writeCharacteristic(c) }
        }
        if (!ok) return false
        jWriteLatch!!.await(3, TimeUnit.SECONDS)
        return true
    }

    @SuppressLint("MissingPermission")
    private fun cleanupJump() {
        try { jGatt?.disconnect(); jGatt?.close() } catch (_: Exception) {}
        jGatt = null; jWrite = null
    }

    private val jcb = object : BluetoothGattCallback() {
        @SuppressLint("MissingPermission")
        override fun onConnectionStateChange(g: BluetoothGatt, status: Int, newState: Int) {
            if (newState == BluetoothGatt.STATE_CONNECTED) refreshAndDiscover(g)
            else if (newState == BluetoothGatt.STATE_DISCONNECTED) { if (!jReady) jConnLatch?.countDown() }
        }
        @SuppressLint("MissingPermission")
        override fun onServicesDiscovered(g: BluetoothGatt, status: Int) {
            val svc = g.getService(APP_SERVICE)
            val w = svc?.getCharacteristic(APP_WRITE)
            val n = svc?.getCharacteristic(APP_NOTIFY)
            if (w == null || n == null) { jReady = false; jConnLatch?.countDown(); return }
            jWrite = w
            g.setCharacteristicNotification(n, true)
            val d = n.getDescriptor(CCCD)
            if (d != null) {
                // cdd1 liefert Antworten per Indication (0x0200)
                if (Build.VERSION.SDK_INT >= 33) g.writeDescriptor(d, BluetoothGattDescriptor.ENABLE_INDICATION_VALUE)
                else { @Suppress("DEPRECATION") run { d.value = BluetoothGattDescriptor.ENABLE_INDICATION_VALUE; g.writeDescriptor(d) } }
            } else { jReady = true; jConnLatch?.countDown() }
        }
        override fun onDescriptorWrite(g: BluetoothGatt, d: BluetoothGattDescriptor, status: Int) { jReady = true; jConnLatch?.countDown() }
        override fun onCharacteristicWrite(g: BluetoothGatt, c: BluetoothGattCharacteristic, status: Int) { jWriteLatch?.countDown() }
        override fun onCharacteristicChanged(g: BluetoothGatt, c: BluetoothGattCharacteristic, value: ByteArray) { jNotify = value; jNotifyLatch?.countDown() }
        @Deprecated("Deprecated in Java")
        override fun onCharacteristicChanged(g: BluetoothGatt, c: BluetoothGattCharacteristic) {
            @Suppress("DEPRECATION") val v = c.value; if (v != null) { jNotify = v; jNotifyLatch?.countDown() }
        }
    }

    /**
     * Sicherer Live-Test OHNE Schreiben: verbinden → EnterBootloader(Key) →
     * GetFlashSize → ExitBootloader. Liefert Silicon-ID + Zeilenbereich.
     * Setzt voraus, dass der Melder im Bootloader-Modus ist.
     */
    @JavascriptInterface
    fun testConnect(address: String) {
        cancelled = false
        worker = Thread { runTest(address) }.apply { isDaemon = true; start() }
    }

    private fun cytestErr(msg: String) { post(JSONObject().put("type", "cytest").put("ok", false).put("message", msg).toString()); cleanup() }
    private fun runTest(address: String) {
        try {
            post(JSONObject().put("type", "cytest").put("ok", false).put("state", "connecting").toString())
            if (!connect(address)) { cytestErr("Bootloader-Service nicht gefunden – Melder nicht im Bootloader-Modus? (JumpToBoot nötig)"); return }
            val er = command(CyBtldr.enterBootloader(cksumType, SECURITY_KEY), 8000)
                ?: run { cytestErr("Keine Antwort auf EnterBootloader"); return }
            val erp = CyBtldr.parse(cksumType, er)
            if (erp.status != CyBtldr.SUCCESS) { cytestErr("EnterBootloader: " + CyBtldr.statusText(erp.status)); return }
            val sid = erp.data.copyOfRange(0, minOf(4, erp.data.size)).joinToString("") { "%02X".format(it) }
            val blv = if (erp.data.size >= 8) erp.data.copyOfRange(5, 8).joinToString("") { "%02X".format(it) } else "?"
            var rows = "?"
            val gf = command(CyBtldr.getFlashSize(cksumType, 1), 5000)
            if (gf != null) {
                val dd = CyBtldr.parse(cksumType, gf).data
                if (dd.size >= 4) {
                    val s = (dd[0].toInt() and 0xFF) or ((dd[1].toInt() and 0xFF) shl 8)
                    val e = (dd[2].toInt() and 0xFF) or ((dd[3].toInt() and 0xFF) shl 8)
                    rows = "$s..$e"
                }
            }
            command(CyBtldr.exitBootloader(cksumType), 2000)
            cleanup()
            post(JSONObject().put("type", "cytest").put("ok", true).put("silicon", sid).put("blVer", blv).put("rows", rows).toString())
        } catch (e: Exception) { cytestErr(e.message ?: "Testfehler") }
    }

    /**
     * @param address  MAC des Melders (im Bootloader-Modus)
     * @param zipPath  lokale Firmware-ZIP (Nordic-/Cypress-Paket mit .cyacd)
     * @param entry    Dateiname des zu flashenden AP-Images (z. B. "353AP10238.cyacd")
     */
    @JavascriptInterface
    fun start(address: String, zipPath: String, entry: String) {
        cancelled = false
        worker = Thread { runFlash(address, zipPath, entry) }.apply { isDaemon = true; start() }
    }

    private fun runFlash(address: String, zipPath: String, entry: String) {
        try {
            emit(ev("starting"))
            val cyacdText = readCyacd(zipPath, entry) ?: run { err("Image " + entry + " nicht im Paket gefunden"); return }
            val fw = CyacdFile.parse(cyacdText)
            cksumType = fw.checksumType

            if (!connect(address)) { err("Verbindung zum Bootloader fehlgeschlagen"); return }
            emit(ev("bootloader"))

            // 1) EnterBootloader
            val er = command(CyBtldr.enterBootloader(cksumType, SECURITY_KEY), 8000)
                ?: run { err("Keine Antwort auf EnterBootloader", 0x38); return }
            val erp = CyBtldr.parse(cksumType, er)
            if (erp.status != CyBtldr.SUCCESS) { err("EnterBootloader: " + CyBtldr.statusText(erp.status), 0x38); return }
            // erp.data = siliconId(4)+rev(1)+blVer(3) – nur informativ

            // 2) Zeilen programmieren
            val rows = fw.rows
            var done = 0
            val maxChunk = (negMtu - 13).coerceIn(32, 240)   // Platz für CyBtldr+ATT-Overhead (wie Original ~243)
            for (r in rows) {
                if (cancelled) { err("Abgebrochen"); cleanup(); emit(ev("aborted")); return }
                val data = r.data
                // Alle Bytes außer dem letzten Chunk per SendData (in MTU-Häppchen),
                // letzter Chunk per ProgramRow (triggert das Programmieren der Zeile).
                var off = 0
                while (data.size - off > maxChunk) {
                    val chunk = data.copyOfRange(off, off + maxChunk)
                    val sd = command(CyBtldr.sendData(cksumType, chunk), 5000)
                        ?: run { err("Keine Antwort auf SendData (Zeile ${r.rowNum})", 0x37); return }
                    if (CyBtldr.parse(cksumType, sd).status != 0) { err("SendData: Zeile ${r.rowNum}", 0x37); return }
                    off += maxChunk
                }
                val tail = data.copyOfRange(off, data.size)
                val pr = command(CyBtldr.programRow(cksumType, r.arrayId, r.rowNum, tail), 6000)
                    ?: run { err("Keine Antwort auf ProgramRow (Zeile ${r.rowNum})", 0x39); return }
                if (CyBtldr.parse(cksumType, pr).status != 0) { err("ProgramRow: Zeile ${r.rowNum} – " + CyBtldr.statusText(CyBtldr.parse(cksumType, pr).status), 0x39); return }

                // VerifyRow
                val vr = command(CyBtldr.verifyRow(cksumType, r.arrayId, r.rowNum), 5000)
                if (vr != null && CyBtldr.parse(cksumType, vr).status != 0) { err("VerifyRow: Zeile ${r.rowNum}", 0x3a); return }

                done++
                if (done % 4 == 0 || done == rows.size)
                    emit(ev("progress").put("percent", done * 100 / rows.size).put("part", 1).put("total", 1))
            }

            // 3) Prüfen + Exit
            emit(ev("validating"))
            command(CyBtldr.verifyChecksum(cksumType), 5000)   // Ergebnis informativ
            command(CyBtldr.exitBootloader(cksumType), 3000)   // löst Reset aus → evtl. keine Antwort mehr

            cleanup()
            emit(ev("completed"))
        } catch (e: Exception) {
            err(e.message ?: "Flash-Fehler")
            cleanup()
        }
    }

    @Volatile private var negMtu = 23   // ausgehandelte ATT-MTU (Default 23)

    // ---- GATT ----
    @SuppressLint("MissingPermission")
    private fun connect(address: String): Boolean {
        val dev: BluetoothDevice = mgr.adapter.getRemoteDevice(address)
        emit(ev("connecting"))
        // bis zu 3 Versuche: direkt nach dem Reboot lehnt der Melder die erste Verbindung
        // gelegentlich ab bzw. liefert noch einen alten Service-Stand.
        for (attempt in 1..3) {
            connLatch = CountDownLatch(1); connOk = false; ch = null
            gatt = if (Build.VERSION.SDK_INT >= 23)
                dev.connectGatt(ctx, false, cb, BluetoothDevice.TRANSPORT_LE)
            else dev.connectGatt(ctx, false, cb)
            connLatch!!.await(15, TimeUnit.SECONDS)
            if (connOk && ch != null) return true
            cleanup()
            if (cancelled) return false
            Thread.sleep(800)
        }
        return false
    }

    @SuppressLint("MissingPermission")
    private fun command(packet: ByteArray, timeoutMs: Long): ByteArray? {
        val g = gatt ?: return null; val c = ch ?: return null
        notifyLatch = CountDownLatch(1); notifyValue = null
        writeLatch = CountDownLatch(1); writeOk = false
        val ok = if (Build.VERSION.SDK_INT >= 33) {
            g.writeCharacteristic(c, packet, BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT) == BluetoothGatt.GATT_SUCCESS
        } else {
            @Suppress("DEPRECATION")
            run { c.writeType = BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT; c.value = packet; g.writeCharacteristic(c) }
        }
        if (!ok) return null
        writeLatch!!.await(3, TimeUnit.SECONDS)
        notifyLatch!!.await(timeoutMs, TimeUnit.MILLISECONDS)
        return notifyValue
    }

    @SuppressLint("MissingPermission")
    private fun cleanup() {
        try { gatt?.disconnect(); gatt?.close() } catch (_: Exception) {}
        gatt = null; ch = null
    }

    private val cb = object : BluetoothGattCallback() {
        @SuppressLint("MissingPermission")
        override fun onConnectionStateChange(g: BluetoothGatt, status: Int, newState: Int) {
            if (newState == BluetoothGatt.STATE_CONNECTED) {
                refreshAndDiscover(g) { gg -> if (Build.VERSION.SDK_INT >= 21) gg.requestMtu(300) else gg.discoverServices() }
            } else if (newState == BluetoothGatt.STATE_DISCONNECTED) {
                connOk = false; connLatch?.countDown()
            }
        }
        @SuppressLint("MissingPermission")
        override fun onMtuChanged(g: BluetoothGatt, mtu: Int, status: Int) { negMtu = mtu; g.discoverServices() }
        @SuppressLint("MissingPermission")
        override fun onServicesDiscovered(g: BluetoothGatt, status: Int) {
            val svc = g.getService(SERVICE)
            val c = svc?.getCharacteristic(CHAR)
            if (c == null) { connOk = false; connLatch?.countDown(); return }
            ch = c
            g.setCharacteristicNotification(c, true)
            val d = c.getDescriptor(CCCD)
            if (d != null) {
                if (Build.VERSION.SDK_INT >= 33) g.writeDescriptor(d, BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE)
                else { @Suppress("DEPRECATION") run { d.value = BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE; g.writeDescriptor(d) } }
            } else { connOk = true; connLatch?.countDown() }
        }
        override fun onDescriptorWrite(g: BluetoothGatt, d: BluetoothGattDescriptor, status: Int) {
            connOk = true; connLatch?.countDown()
        }
        override fun onCharacteristicWrite(g: BluetoothGatt, c: BluetoothGattCharacteristic, status: Int) {
            writeOk = status == BluetoothGatt.GATT_SUCCESS; writeLatch?.countDown()
        }
        // Notify (Antworten)
        override fun onCharacteristicChanged(g: BluetoothGatt, c: BluetoothGattCharacteristic, value: ByteArray) {
            notifyValue = value; notifyLatch?.countDown()
        }
        @Deprecated("Deprecated in Java")
        override fun onCharacteristicChanged(g: BluetoothGatt, c: BluetoothGattCharacteristic) {
            @Suppress("DEPRECATION") val v = c.value
            if (v != null) { notifyValue = v; notifyLatch?.countDown() }
        }
    }

    // ---- .cyacd aus ZIP lesen ----
    private fun readCyacd(zipPath: String, entry: String): String? {
        val f = File(zipPath); if (!f.exists()) return null
        ZipInputStream(f.inputStream().buffered()).use { zis ->
            var e = zis.nextEntry
            while (e != null) {
                if (e.name == entry || e.name.endsWith("/$entry")) return zis.readBytes().toString(Charsets.US_ASCII)
                e = zis.nextEntry
            }
        }
        return null
    }

    /** Liste der .cyacd-Images im Paket (für die AP-Auswahl). */
    @JavascriptInterface
    fun listImages(zipPath: String): String {
        val arr = org.json.JSONArray()
        try {
            ZipInputStream(File(zipPath).inputStream().buffered()).use { zis ->
                var e = zis.nextEntry
                while (e != null) { if (e.name.endsWith(".cyacd")) arr.put(e.name.substringAfterLast('/')); e = zis.nextEntry }
            }
        } catch (_: Exception) {}
        return arr.toString()
    }
}
