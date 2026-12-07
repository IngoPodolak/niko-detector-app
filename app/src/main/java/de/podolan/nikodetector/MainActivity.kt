package de.podolan.nikodetector

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import android.view.Gravity
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.net.HttpURLConnection
import java.net.URL

class MainActivity : AppCompatActivity() {

    private lateinit var web: WebView
    private lateinit var root: FrameLayout
    private lateinit var ble: NikoBle
    private lateinit var updater: Updater
    private lateinit var cloud: NikoCloud
    private lateinit var dfu: NikoDfu
    private lateinit var cydfu: NikoCypressDfu
    private var manualOverlay: View? = null
    private var manualWeb: WebView? = null
    private val repo = "IngoPodolak/niko-detector-app"
    private val prefs by lazy { getSharedPreferences("niko", Context.MODE_PRIVATE) }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        web = WebView(this)
        root = FrameLayout(this)
        root.addView(web, FrameLayout.LayoutParams(-1, -1))
        setContentView(root)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.webViewClient = WebViewClient()
        web.setBackgroundColor(0xFFF1F1F2.toInt())

        // Edge-to-edge (Android 15+): pad the WebView by the system bars so the
        // status bar and navigation bar don't cover the content.
        ViewCompat.setOnApplyWindowInsetsListener(web) { v, insets ->
            val bars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        ble = NikoBle(this) { json -> post(json) }
        updater = Updater(this, lifecycleScope) { json -> post(json) }
        cloud = NikoCloud(this, lifecycleScope) { json -> post(json) }
        dfu = NikoDfu(this) { json -> post(json) }
        cydfu = NikoCypressDfu(this) { json -> post(json) }

        web.addJavascriptInterface(ble, "NikoNative")
        web.addJavascriptInterface(updater, "NikoUpdater")
        web.addJavascriptInterface(Dev(), "NikoDev")
        web.addJavascriptInterface(cloud, "NikoCloud")
        web.addJavascriptInterface(dfu, "NikoDfu")
        web.addJavascriptInterface(cydfu, "NikoCyDfu")
        web.addJavascriptInterface(Manual(), "NikoManual")

        requestBlePermissions()
        loadUi()
    }

    /**
     * Dev-Loop: Oberfläche kann statt aus den App-Assets direkt aus dem Repo
     * geladen werden (web-bundle/index.html). So lassen sich UI/Logik/Tests
     * ohne neue APK ändern – in der App nur „Neu laden“ tippen. Fällt auf die
     * eingebaute Oberfläche zurück, wenn kein Token da ist oder der Abruf scheitert.
     */
    private fun loadUi() {
        val token = prefs.getString("gh_token", "")
        val remote = prefs.getBoolean("remote_ui", true)
        if (remote && !token.isNullOrBlank()) {
            lifecycleScope.launch {
                val html = try { withContext(Dispatchers.IO) { fetchRemoteUi(token) } } catch (e: Exception) { null }
                if (!html.isNullOrBlank())
                    web.loadDataWithBaseURL("https://niko.app/", html, "text/html", "utf-8", null)
                else
                    web.loadUrl("file:///android_asset/web/index.html")
            }
        } else {
            web.loadUrl("file:///android_asset/web/index.html")
        }
    }

    private fun fetchRemoteUi(token: String): String {
        val c = URL("https://api.github.com/repos/$repo/contents/web-bundle/index.html?ref=main")
            .openConnection() as HttpURLConnection
        c.setRequestProperty("Accept", "application/vnd.github.raw")
        c.setRequestProperty("User-Agent", "NikoDetector")
        c.setRequestProperty("Authorization", "Bearer $token")
        c.setRequestProperty("Cache-Control", "no-cache")
        c.connectTimeout = 15000; c.readTimeout = 15000
        return c.inputStream.bufferedReader().use { it.readText() }
    }

    /** JS-Schnittstelle `NikoDev` für den Dev-Loop. */
    inner class Dev {
        @JavascriptInterface fun reload() { runOnUiThread { loadUi() } }
        @JavascriptInterface fun setRemote(on: Boolean) { prefs.edit().putBoolean("remote_ui", on).apply() }
        @JavascriptInterface fun isRemote(): Boolean = prefs.getBoolean("remote_ui", true)
    }

    /**
     * JS-Schnittstelle `NikoManual`: Produkt-Handbücher online (guide.niko.eu)
     * oder offline (lokale PDF, wie die Firmware heruntergeladen) anzeigen.
     * - open(url,title)        … Online-Handbuch im Vollbild-WebView
     * - download(art,lang)     … Handbuch-PDF von cdn.niko.eu lokal speichern
     * - hasManual/listManuals/deleteManual … Offline-Verwaltung
     * - openLocal(art,lang,t)  … lokale PDF im nativen PDF-Viewer (PdfRenderer)
     */
    @SuppressLint("SetJavaScriptEnabled")
    inner class Manual {
        private fun dir(): File = File(filesDir, "manuals").apply { mkdirs() }
        private fun fileFor(art: String, lang: String) = File(dir(), "${art}_${lang}.pdf")
        private fun culture(lang: String) = when (lang) {
            "de" -> "de-DE"; "nl" -> "nl-NL"; "fr" -> "fr-FR"; "da" -> "da-DK"
            "sv" -> "sv-SE"; "pl" -> "pl-PL"; "sk" -> "sk-SK"; else -> "en-GB"
        }
        private fun candidates(art: String, lang: String): List<String> {
            val cu = culture(lang)
            return linkedSetOf(
                "https://cdn.niko.eu/article/${art}_${cu}_manualtechnical.pdf",
                "https://cdn.niko.eu/${art}/${cu}/main_manualtechnical.pdf",
                "https://cdn.niko.eu/article/${art}_en-GB_manualtechnical.pdf",
                "https://cdn.niko.eu/${art}/en-GB/main_manualtechnical.pdf"
            ).toList()
        }

        @JavascriptInterface fun hasManual(art: String, lang: String): Boolean {
            val f = fileFor(art, lang); return f.exists() && f.length() > 100
        }
        @JavascriptInterface fun listManuals(): String {
            val arr = JSONArray()
            dir().listFiles()?.filter { it.name.endsWith(".pdf") && !it.name.startsWith("tmp_") }?.forEach {
                val base = it.name.removeSuffix(".pdf"); val i = base.lastIndexOf('_')
                val art = if (i > 0) base.substring(0, i) else base
                val lang = if (i > 0) base.substring(i + 1) else ""
                arr.put(JSONObject().put("art", art).put("lang", lang).put("bytes", it.length()))
            }
            return arr.toString()
        }
        @JavascriptInterface fun deleteManual(art: String, lang: String) {
            fileFor(art, lang).delete()
            post(JSONObject().put("type", "manual").put("state", "deleted").put("art", art).put("lang", lang).toString())
        }

        @JavascriptInterface fun download(art: String, lang: String) {
            lifecycleScope.launch(Dispatchers.IO) {
                var ok = false; var usedUrl = ""; var lastStatus = -1; var bytes = 0L; var err = ""
                for (u in candidates(art, lang)) {
                    try {
                        val conn = URL(u).openConnection() as HttpURLConnection
                        conn.instanceFollowRedirects = true
                        conn.setRequestProperty("User-Agent", "NikoDetector")
                        conn.setRequestProperty("Accept", "application/pdf,*/*")
                        conn.connectTimeout = 15000; conn.readTimeout = 60000
                        lastStatus = try { conn.responseCode } catch (e: Exception) { -1 }
                        if (lastStatus in 200..299) {
                            val tmp = File(dir(), "tmp_${System.currentTimeMillis()}.pdf")
                            conn.inputStream.use { inp -> tmp.outputStream().use { inp.copyTo(it) } }
                            val head = tmp.inputStream().use { val b = ByteArray(5); it.read(b); String(b) }
                            if (tmp.length() > 100 && head.startsWith("%PDF")) {
                                val dest = fileFor(art, lang); if (dest.exists()) dest.delete(); tmp.renameTo(dest)
                                bytes = dest.length(); usedUrl = u; ok = true; break
                            } else tmp.delete()
                        }
                    } catch (e: Exception) { err = e.message ?: "Fehler" }
                }
                val o = JSONObject().put("type", "manual").put("art", art).put("lang", lang)
                if (ok) o.put("state", "done").put("bytes", bytes).put("url", usedUrl)
                else o.put("state", "error").put("status", lastStatus)
                    .put("message", if (err.isNotBlank()) err else "Kein Handbuch gefunden (HTTP $lastStatus)")
                post(o.toString())
            }
        }

        @JavascriptInterface fun open(url: String, title: String?) { runOnUiThread { showWeb(url, title) } }
        @JavascriptInterface fun openLocal(art: String, lang: String, title: String?) {
            val f = fileFor(art, lang)
            if (!f.exists()) { runOnUiThread { Toast.makeText(this@MainActivity, "Keine Offline-Kopie", Toast.LENGTH_SHORT).show() }; return }
            runOnUiThread { showPdf(f, title) }
        }
    }

    /** Baut das Overlay-Gerüst (Zurück-Leiste + Inhaltsbereich). */
    private fun overlayShell(title: String?): Pair<LinearLayout, FrameLayout> {
        val dp = resources.displayMetrics.density
        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(0xFFF1F1F2.toInt()) }
        val bar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(Color.WHITE)
            setPadding((14 * dp).toInt(), (10 * dp).toInt(), (14 * dp).toInt(), (10 * dp).toInt())
        }
        val back = TextView(this).apply { text = "‹  Zurück"; textSize = 16f; setTextColor(0xFF1B1B1B.toInt()); setOnClickListener { closeManual() } }
        val ttl = TextView(this).apply { text = title ?: "Handbuch"; textSize = 16f; setTextColor(0xFF1B1B1B.toInt()); setPadding((16 * dp).toInt(), 0, 0, 0) }
        bar.addView(back); bar.addView(ttl)
        val content = FrameLayout(this)
        col.addView(bar, LinearLayout.LayoutParams(-1, -2))
        col.addView(content, LinearLayout.LayoutParams(-1, -1))
        ViewCompat.setOnApplyWindowInsetsListener(col) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(b.left, b.top, b.right, b.bottom); insets
        }
        return Pair(col, content)
    }

    private fun mountOverlay(col: LinearLayout) {
        if (manualOverlay != null) closeManual()
        root.addView(col, FrameLayout.LayoutParams(-1, -1)); manualOverlay = col
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun showWeb(url: String, title: String?) {
        val (col, content) = overlayShell(title)
        val mw = WebView(this).apply {
            settings.javaScriptEnabled = true; settings.domStorageEnabled = true
            settings.builtInZoomControls = true; settings.displayZoomControls = false
            settings.loadWithOverviewMode = true; settings.useWideViewPort = true
            webViewClient = WebViewClient(); loadUrl(url)
        }
        content.addView(mw, FrameLayout.LayoutParams(-1, -1))
        manualWeb = mw
        mountOverlay(col)
    }

    /** Lokale PDF im nativen Viewer (PdfRenderer) – funktioniert ohne Internet. */
    private fun showPdf(file: File, title: String?) {
        val (col, content) = overlayShell(title)
        val scroll = ScrollView(this)
        val dp = resources.displayMetrics.density
        val list = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; setBackgroundColor(0xFFF1F1F2.toInt())
            val p = (12 * dp).toInt(); setPadding(p, p, p, p)
        }
        scroll.addView(list, FrameLayout.LayoutParams(-1, -2))
        content.addView(scroll, FrameLayout.LayoutParams(-1, -1))
        mountOverlay(col)
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val pfd = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY)
                val r = PdfRenderer(pfd)
                val wpx = resources.displayMetrics.widthPixels.coerceAtMost(1240)
                for (i in 0 until r.pageCount) {
                    val page = r.openPage(i)
                    val h = (wpx.toFloat() * page.height / page.width).toInt().coerceAtLeast(1)
                    val bmp = Bitmap.createBitmap(wpx, h, Bitmap.Config.ARGB_8888)
                    bmp.eraseColor(Color.WHITE)
                    page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                    page.close()
                    withContext(Dispatchers.Main) {
                        if (manualOverlay === col) {
                            val iv = ImageView(this@MainActivity).apply {
                                setImageBitmap(bmp); adjustViewBounds = true; setBackgroundColor(Color.WHITE)
                                val lp = LinearLayout.LayoutParams(-1, -2); lp.bottomMargin = (8 * dp).toInt(); layoutParams = lp
                            }
                            list.addView(iv)
                        }
                    }
                }
                r.close(); pfd.close()
            } catch (e: Exception) {
                withContext(Dispatchers.Main) { Toast.makeText(this@MainActivity, "PDF-Fehler: ${e.message}", Toast.LENGTH_LONG).show() }
            }
        }
    }

    private fun closeManual() {
        runOnUiThread {
            manualWeb?.let { it.loadUrl("about:blank"); it.destroy() }
            manualOverlay?.let { root.removeView(it) }
            manualWeb = null
            manualOverlay = null
        }
    }

    /** Push a native event into JS: window.nikoEvent(obj). */
    private fun post(json: String) {
        runOnUiThread {
            web.evaluateJavascript(
                "window.nikoEvent && window.nikoEvent($json);", null
            )
        }
    }

    private val permLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { /* result handled by the UI when the user scans */ }

    private fun requestBlePermissions() {
        val perms = mutableListOf<String>()
        if (Build.VERSION.SDK_INT >= 31) {
            perms += Manifest.permission.BLUETOOTH_SCAN
            perms += Manifest.permission.BLUETOOTH_CONNECT
        } else {
            perms += Manifest.permission.ACCESS_FINE_LOCATION
        }
        val missing = perms.filter {
            checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED
        }
        if (missing.isNotEmpty()) permLauncher.launch(missing.toTypedArray())
    }

    override fun onDestroy() {
        ble.cleanup()
        dfu.cleanup()
        super.onDestroy()
    }

    override fun onBackPressed() {
        // Handbuch-Overlay zuerst schließen
        if (manualOverlay != null) {
            val mw = manualWeb
            if (mw != null && mw.canGoBack()) { mw.goBack(); return }
            closeManual(); return
        }
        web.evaluateJavascript("window.nikoBack && window.nikoBack();") { handled ->
            if (handled != "true") super.onBackPressed()
        }
    }
}
