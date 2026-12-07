package de.podolan.nikodetector

import android.app.Activity
import android.content.Context
import android.net.Uri
import android.webkit.JavascriptInterface
import no.nordicsemi.android.dfu.DfuBaseService
import no.nordicsemi.android.dfu.DfuProgressListenerAdapter
import no.nordicsemi.android.dfu.DfuServiceController
import no.nordicsemi.android.dfu.DfuServiceInitiator
import no.nordicsemi.android.dfu.DfuServiceListenerHelper
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/**
 * Firmware-Update der Melder über **Nordic Secure DFU** (Buttonless).
 * Die Melder haben einen Nordic-nRF-Chip; die aus der Cloud geladene ZIP ist
 * ein Nordic-DFU-Paket (manifest.json + .dat + .bin). Die Nordic-DFU-Bibliothek
 * übernimmt Enter-Bootloader, Reconnect und den gesicherten Übertragungsablauf.
 *
 * JS-Schnittstelle `NikoDfu`:
 *   NikoDfu.start(address, name, zipPath)  -> startet das Flashen
 *   NikoDfu.abort()
 * Fortschritt kommt per window.nikoEvent({type:'dfu', state, percent, ...}).
 */
class NikoDfu(private val ctx: Context, private val post: (String) -> Unit) {

    private var controller: DfuServiceController? = null

    private fun emit(o: JSONObject) = post(o.toString())
    private fun ev(state: String) = JSONObject().put("type", "dfu").put("state", state)

    private val listener = object : DfuProgressListenerAdapter() {
        override fun onDeviceConnecting(a: String) = emit(ev("connecting"))
        override fun onDfuProcessStarting(a: String) = emit(ev("starting"))
        override fun onEnablingDfuMode(a: String) = emit(ev("bootloader"))
        override fun onFirmwareValidating(a: String) = emit(ev("validating"))
        override fun onProgressChanged(a: String, percent: Int, speed: Float, avgSpeed: Float, part: Int, total: Int) =
            emit(ev("progress").put("percent", percent).put("part", part).put("total", total).put("speed", avgSpeed.toDouble()))
        override fun onDfuCompleted(a: String) = emit(ev("completed"))
        override fun onDfuAborted(a: String) = emit(ev("aborted"))
        override fun onError(a: String, error: Int, errorType: Int, message: String?) =
            emit(ev("error").put("code", error).put("message", message ?: ""))
    }

    init {
        DfuServiceListenerHelper.registerProgressListener(ctx, listener)
        DfuServiceInitiator.createDfuNotificationChannel(ctx)
    }

    @JavascriptInterface
    fun start(address: String, name: String?, zipPath: String) {
        val f = File(zipPath)
        if (!f.exists()) { emit(ev("error").put("code", -1).put("message", "ZIP nicht gefunden: $zipPath")); return }
        val starter = DfuServiceInitiator(address)
            .setDeviceName(name ?: "Niko")
            .setKeepBond(false)
            .setForceDfu(false)
            .setPacketsReceiptNotificationsEnabled(true)
            .setPacketsReceiptNotificationsValue(12)
            .setUnsafeExperimentalButtonlessServiceInSecureDfuEnabled(true)
            // Nur den Dateipfad übergeben: eine file://-URI kann die Lib ab Android 7
            // nicht über den ContentResolver öffnen (-> ERROR 4097 FILE NOT FOUND).
            .setZip(f.absolutePath)
        controller = starter.start(ctx, DfuService::class.java)
    }

    @JavascriptInterface
    fun abort() { controller?.abort() }

    // ---- Persistente, validierte Offline-Ablage der Firmware-ZIP ----
    private fun fwDir() = File(ctx.filesDir, "firmware").apply { mkdirs() }

    @JavascriptInterface
    fun offlineHas(key: String): Boolean { val f = File(fwDir(), "$key.zip"); return f.exists() && f.length() > 100 }

    @JavascriptInterface
    fun offlinePath(key: String): String { val f = File(fwDir(), "$key.zip"); return if (f.exists()) f.absolutePath else "" }

    @JavascriptInterface
    fun offlineDelete(key: String) { File(fwDir(), "$key.zip").delete() }

    /** Diagnose: Einträge + manifest.json der geladenen ZIP anzeigen. */
    @JavascriptInterface
    fun inspectZip(key: String): String {
        val f = File(fwDir(), "$key.zip")
        if (!f.exists()) return JSONObject().put("error", "nicht gefunden").toString()
        return try {
            val entries = StringBuilder(); var manifest = ""
            java.util.zip.ZipInputStream(f.inputStream().buffered()).use { zis ->
                var e = zis.nextEntry
                while (e != null) {
                    entries.append(e.name).append("; ")
                    if (e.name.endsWith("manifest.json")) manifest = zis.readBytes().toString(Charsets.UTF_8).take(600)
                    e = zis.nextEntry
                }
            }
            JSONObject().put("entries", entries.toString()).put("manifest", manifest).put("bytes", f.length()).toString()
        } catch (ex: Exception) { JSONObject().put("error", ex.message ?: "Fehler").toString() }
    }

    @JavascriptInterface
    fun listOffline(): String {
        val arr = JSONArray()
        fwDir().listFiles()?.filter { it.name.endsWith(".zip") && !it.name.startsWith("tmp_") }?.forEach {
            arr.put(JSONObject().put("key", it.name.removeSuffix(".zip")).put("bytes", it.length()))
        }
        return arr.toString()
    }

    /** Kopiert die (heruntergeladene) Datei validiert als {key}.zip in den App-Speicher. */
    @JavascriptInterface
    fun store(srcPath: String, key: String) {
        try {
            val src = File(srcPath)
            if (!src.exists() || src.length() < 100) {
                emit(JSONObject().put("type", "fw").put("state", "error").put("message", "Download leer/fehlgeschlagen")); return
            }
            val head = src.inputStream().use { val b = ByteArray(4); it.read(b); b }
            if (!(head[0].toInt() == 0x50 && head[1].toInt() == 0x4B)) { // "PK" = ZIP
                emit(JSONObject().put("type", "fw").put("state", "error").put("message", "Keine gültige Firmware-ZIP (evtl. Anmeldung/Download-Fehler)")); return
            }
            val dest = File(fwDir(), "$key.zip")
            src.copyTo(dest, overwrite = true)
            emit(JSONObject().put("type", "fw").put("state", "stored").put("key", key).put("path", dest.absolutePath).put("bytes", dest.length()))
        } catch (e: Exception) {
            emit(JSONObject().put("type", "fw").put("state", "error").put("message", e.message ?: "Fehler"))
        }
    }

    fun cleanup() {
        try { DfuServiceListenerHelper.unregisterProgressListener(ctx, listener) } catch (_: Exception) {}
    }
}

/** Von der Nordic-DFU-Bibliothek benötigter Vordergrund-Service. */
class DfuService : DfuBaseService() {
    override fun getNotificationTarget(): Class<out Activity> = MainActivity::class.java
    override fun isDebug(): Boolean = false
}
