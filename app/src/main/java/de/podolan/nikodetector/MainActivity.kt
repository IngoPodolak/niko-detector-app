package de.podolan.nikodetector

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.graphics.Color
import android.view.Gravity
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.result.contract.ActivityResultContracts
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

        web.addJavascriptInterface(ble, "NikoNative")
        web.addJavascriptInterface(updater, "NikoUpdater")
        web.addJavascriptInterface(Dev(), "NikoDev")
        web.addJavascriptInterface(cloud, "NikoCloud")
        web.addJavascriptInterface(dfu, "NikoDfu")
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
     * JS-Schnittstelle `NikoManual`: zeigt das Online-Handbuch (guide.niko.eu)
     * in einem eigenen Vollbild-WebView innerhalb der App, mit Zurück-Leiste.
     */
    @SuppressLint("SetJavaScriptEnabled")
    inner class Manual {
        @JavascriptInterface fun open(url: String, title: String?) {
            runOnUiThread {
                if (manualOverlay != null) closeManual()
                val dp = resources.displayMetrics.density
                val col = LinearLayout(this@MainActivity).apply {
                    orientation = LinearLayout.VERTICAL
                    setBackgroundColor(0xFFF1F1F2.toInt())
                }
                // Kopfleiste mit Zurück-Button
                val bar = LinearLayout(this@MainActivity).apply {
                    orientation = LinearLayout.HORIZONTAL
                    gravity = Gravity.CENTER_VERTICAL
                    setBackgroundColor(Color.WHITE)
                    setPadding((14 * dp).toInt(), (10 * dp).toInt(), (14 * dp).toInt(), (10 * dp).toInt())
                }
                val back = TextView(this@MainActivity).apply {
                    text = "‹  Zurück"
                    textSize = 16f
                    setTextColor(0xFF1B1B1B.toInt())
                    setOnClickListener { closeManual() }
                }
                val ttl = TextView(this@MainActivity).apply {
                    text = title ?: "Handbuch"
                    textSize = 16f
                    setTextColor(0xFF1B1B1B.toInt())
                    setPadding((16 * dp).toInt(), 0, 0, 0)
                }
                bar.addView(back); bar.addView(ttl)
                val mw = WebView(this@MainActivity).apply {
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.builtInZoomControls = true
                    settings.displayZoomControls = false
                    settings.loadWithOverviewMode = true
                    settings.useWideViewPort = true
                    webViewClient = WebViewClient()
                    loadUrl(url)
                }
                col.addView(bar, LinearLayout.LayoutParams(-1, -2))
                col.addView(mw, LinearLayout.LayoutParams(-1, -1))
                ViewCompat.setOnApplyWindowInsetsListener(col) { v, insets ->
                    val b = insets.getInsets(
                        WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
                    )
                    v.setPadding(b.left, b.top, b.right, b.bottom)
                    insets
                }
                root.addView(col, FrameLayout.LayoutParams(-1, -1))
                manualOverlay = col
                manualWeb = mw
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
        if (manualWeb != null) {
            val mw = manualWeb!!
            if (mw.canGoBack()) { mw.goBack(); return }
            closeManual(); return
        }
        web.evaluateJavascript("window.nikoBack && window.nikoBack();") { handled ->
            if (handled != "true") super.onBackPressed()
        }
    }
}
