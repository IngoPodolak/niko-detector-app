package de.podolan.nikodetector

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.webkit.JavascriptInterface
import androidx.core.content.FileProvider
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * In-app updater: checks the GitHub Releases API for a newer build and installs
 * the downloaded APK. Exposed to JS as `NikoUpdater`.
 *
 * For a private repo the user pastes a fine-grained, read-only token once
 * (stored locally); for a public repo no token is needed.
 */
class Updater(
    private val ctx: Context,
    private val scope: CoroutineScope,
    private val emit: (String) -> Unit,
) {
    private val repo = "IngoPodolak/niko-detector-app"
    private val prefs = ctx.getSharedPreferences("niko", Context.MODE_PRIVATE)

    @JavascriptInterface
    fun currentVersion(): String = BuildConfig.VERSION_NAME

    @JavascriptInterface
    fun currentCode(): Int = BuildConfig.VERSION_CODE

    @JavascriptInterface
    fun setToken(token: String) {
        prefs.edit().putString("gh_token", token.trim()).apply()
    }

    @JavascriptInterface
    fun hasToken(): Boolean = !prefs.getString("gh_token", "").isNullOrBlank()

    @JavascriptInterface
    fun checkForUpdate() {
        scope.launch {
            try {
                val json = withContext(Dispatchers.IO) { httpGet(
                    "https://api.github.com/repos/$repo/releases/latest") }
                val rel = JSONObject(json)
                val tag = rel.optString("tag_name")           // e.g. v3
                val latestCode = tag.removePrefix("v").toIntOrNull() ?: 0
                var apkUrl = ""
                val assets = rel.optJSONArray("assets")
                if (assets != null) for (i in 0 until assets.length()) {
                    val a = assets.getJSONObject(i)
                    if (a.optString("name").endsWith(".apk")) {
                        apkUrl = a.optString("browser_download_url")
                        // for private repos the API asset URL needs the token:
                        if (hasToken()) apkUrl = a.optString("url")
                    }
                }
                emit(JSONObject().apply {
                    put("type", "update")
                    put("current", BuildConfig.VERSION_CODE)
                    put("latest", latestCode)
                    put("tag", tag)
                    put("notes", rel.optString("body"))
                    put("apk", apkUrl)
                    put("available", latestCode > BuildConfig.VERSION_CODE && apkUrl.isNotEmpty())
                }.toString())
            } catch (e: Exception) {
                emit(JSONObject().apply { put("type", "update"); put("error", e.message ?: "Fehler") }.toString())
            }
        }
    }

    @JavascriptInterface
    fun downloadAndInstall(apkUrl: String) {
        scope.launch {
            try {
                val file = withContext(Dispatchers.IO) { download(apkUrl) }
                install(file)
            } catch (e: Exception) {
                emit(JSONObject().apply { put("type", "updateError"); put("error", e.message ?: "Fehler") }.toString())
            }
        }
    }

    private fun httpGet(url: String): String {
        val c = URL(url).openConnection() as HttpURLConnection
        c.setRequestProperty("Accept", "application/vnd.github+json")
        c.setRequestProperty("User-Agent", "NikoDetector")
        prefs.getString("gh_token", "")?.takeIf { it.isNotBlank() }?.let {
            c.setRequestProperty("Authorization", "Bearer $it")
        }
        c.connectTimeout = 15000; c.readTimeout = 15000
        return c.inputStream.bufferedReader().use { it.readText() }
    }

    private fun download(url: String): File {
        val c = URL(url).openConnection() as HttpURLConnection
        c.setRequestProperty("User-Agent", "NikoDetector")
        c.setRequestProperty("Accept", "application/octet-stream")
        prefs.getString("gh_token", "")?.takeIf { it.isNotBlank() }?.let {
            c.setRequestProperty("Authorization", "Bearer $it")
        }
        c.instanceFollowRedirects = true
        c.connectTimeout = 20000; c.readTimeout = 60000
        val out = File(ctx.cacheDir, "update.apk")
        c.inputStream.use { input -> out.outputStream().use { input.copyTo(it) } }
        return out
    }

    private fun install(file: File) {
        val uri = FileProvider.getUriForFile(ctx, "${ctx.packageName}.fileprovider", file)
        val intent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, "application/vnd.android.package-archive")
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION
        }
        ctx.startActivity(intent)
    }
}
