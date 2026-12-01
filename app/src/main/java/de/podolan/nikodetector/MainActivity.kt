package de.podolan.nikodetector

import android.Manifest
import android.annotation.SuppressLint
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.lifecycleScope

class MainActivity : AppCompatActivity() {

    private lateinit var web: WebView
    private lateinit var ble: NikoBle
    private lateinit var updater: Updater

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        web = WebView(this)
        setContentView(web)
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

        web.addJavascriptInterface(ble, "NikoNative")
        web.addJavascriptInterface(updater, "NikoUpdater")

        requestBlePermissions()
        web.loadUrl("file:///android_asset/web/index.html")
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
        super.onDestroy()
    }

    override fun onBackPressed() {
        web.evaluateJavascript("window.nikoBack && window.nikoBack();") { handled ->
            if (handled != "true") super.onBackPressed()
        }
    }
}
