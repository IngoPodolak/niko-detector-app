package de.podolan.nikodetector

import android.content.Context
import android.webkit.JavascriptInterface
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/**
 * Generic authenticated-HTTP client for the Niko portal, exposed to JS as
 * `NikoCloud`. It is deliberately CONFIGURED FROM JS so the exact endpoints
 * (base URL, token path, client_id, scope, grant type) — which we still need to
 * confirm from a traffic capture — can be filled in via the remote web bundle
 * WITHOUT another APK build.
 *
 * All results are pushed back to JS via window.nikoEvent({type:"cloud...", ...}).
 */
class NikoCloud(
    private val ctx: Context,
    private val scope: CoroutineScope,
    private val emit: (String) -> Unit,
) {
    private val prefs = ctx.getSharedPreferences("niko_cloud", Context.MODE_PRIVATE)

    // ---- configuration (set once from JS after the capture is decoded) ----
    @JavascriptInterface
    fun configure(json: String) {
        prefs.edit().putString("config", json).apply()
    }
    @JavascriptInterface
    fun isConfigured(): Boolean = cfg().length() > 0

    private fun emitEvent(type: String, obj: JSONObject) { emit(obj.put("type", type).toString()) }
    private fun cfg(): JSONObject = try { JSONObject(prefs.getString("config", "{}") ?: "{}") } catch (e: Exception) { JSONObject() }
    private fun token(): String? = prefs.getString("access_token", null)

    @JavascriptInterface
    fun isLoggedIn(): Boolean = !token().isNullOrBlank()

    @JavascriptInterface
    fun logout() {
        prefs.edit().remove("access_token").remove("refresh_token").apply()
    }

    // ---- Login (Niko: JSON-POST + Basic-Auth; OAuth2-Form optional via config) ----
    @JavascriptInterface
    fun login(user: String, pass: String) {
        scope.launch {
            try {
                val c = cfg()
                val base = c.optString("baseUrl").trimEnd('/')
                val loginPath = c.optString("loginPath", "/api/Account/Login")
                val loginUrl = if (c.optString("tokenUrl").isNotBlank()) c.optString("tokenUrl")
                               else base + "/" + loginPath.trimStart('/')
                if (loginUrl.isBlank()) { emitEvent("cloudLogin", JSONObject().put("ok", false).put("error", "nicht konfiguriert")); return@launch }

                val scheme = c.optString("authScheme", "Basic")
                val resp: String
                if (c.optBoolean("loginJson", true)) {
                    // Niko: JSON {email, password}
                    val payload = JSONObject()
                        .put(c.optString("userField", "email"), user)
                        .put(c.optString("passField", "password"), pass)
                    resp = withContext(Dispatchers.IO) { postJson(loginUrl, payload.toString(), c) }
                } else {
                    // OAuth2 password grant
                    val form = LinkedHashMap<String, String>()
                    form["grant_type"] = c.optString("grantType", "password")
                    c.optString("clientId").takeIf { it.isNotBlank() }?.let { form["client_id"] = it }
                    c.optString("scope").takeIf { it.isNotBlank() }?.let { form["scope"] = it }
                    form[c.optString("userField", "username")] = user
                    form[c.optString("passField", "password")] = pass
                    resp = withContext(Dispatchers.IO) { postForm(loginUrl, form, c) }
                }

                val obj = try { JSONObject(resp) } catch (e: Exception) { JSONObject() }
                // Token: entweder aus der Antwort (jwt/access_token) oder für Basic direkt base64(user:pass)
                var token = obj.optString(c.optString("tokenField", "jwt"))
                if (token.isBlank() && scheme.equals("Basic", true)) {
                    token = android.util.Base64.encodeToString("$user:$pass".toByteArray(), android.util.Base64.NO_WRAP)
                }
                if (token.isBlank()) { emitEvent("cloudLogin", JSONObject().put("ok", false).put("error", "kein Token in Antwort")); return@launch }
                prefs.edit()
                    .putString("access_token", token)
                    .putString("auth_scheme", scheme)
                    .putString("refresh_token", obj.optString("refresh_token"))
                    .apply()
                val out = JSONObject().put("ok", true).put("user", user)
                obj.optString("firstName").takeIf { it.isNotBlank() }?.let { out.put("firstName", it) }
                obj.optString("lastName").takeIf { it.isNotBlank() }?.let { out.put("lastName", it) }
                emitEvent("cloudLogin", out)
            } catch (e: Exception) {
                emitEvent("cloudLogin", JSONObject().put("ok", false).put("error", e.message ?: "Fehler"))
            }
        }
    }

    private fun postJson(urlStr: String, json: String, c: JSONObject): String {
        val conn = URL(urlStr).openConnection() as HttpURLConnection
        conn.requestMethod = "POST"
        conn.setRequestProperty("Content-Type", "application/json")
        conn.setRequestProperty("Accept", "application/json")
        conn.setRequestProperty("User-Agent", c.optString("userAgent", "NikoDetector"))
        c.optJSONObject("headers")?.let { h -> h.keys().forEach { conn.setRequestProperty(it, h.optString(it)) } }
        conn.doOutput = true
        conn.connectTimeout = 15000; conn.readTimeout = 20000
        conn.outputStream.use { it.write(json.toByteArray()) }
        return readBody(conn)
    }

    /**
     * Generic authenticated request. path may be absolute or relative to baseUrl.
     * Result -> cloudResult {id, status, body}.  wantFile -> saves body to cache
     * and returns {id, status, file}.
     */
    @JavascriptInterface
    fun request(id: String, method: String, path: String, body: String?, wantFile: Boolean) {
        scope.launch {
            try {
                val c = cfg()
                val base = c.optString("baseUrl")
                val url = if (path.startsWith("http")) path else base.trimEnd('/') + "/" + path.trimStart('/')
                val out = withContext(Dispatchers.IO) { authed(method, url, body, wantFile) }
                emitEvent("cloudResult", out.put("id", id))
            } catch (e: Exception) {
                emitEvent("cloudResult", JSONObject().put("id", id).put("status", -1).put("error", e.message ?: "Fehler"))
            }
        }
    }

    /**
     * Firmware herunterladen: 1) Metadaten vom Portal (mit Token) ->
     * {url, fileName}; 2) die eigentliche ZIP vom (Blob-)Link OHNE Token laden
     * (sonst lehnt der Blob-Storage die Anfrage ab), als gültige ZIP prüfen und
     * persistent unter firmware/{key}.zip ablegen. Ergebnis als 'fw'-Event.
     */
    @JavascriptInterface
    fun fwDownload(version: Int, key: String) {
        scope.launch {
            try {
                val c = cfg(); val base = c.optString("baseUrl")
                val metaUrl = base.trimEnd('/') + "/api/firmware/download?version=" + version
                val meta = withContext(Dispatchers.IO) { authed("GET", metaUrl, null, false) }
                val status = meta.optInt("status", -1)
                if (status !in 200..299) { emit(fwErr("Firmware-Info Status $status – angemeldet?")); return@launch }
                val j = try { JSONObject(meta.optString("body", "")) } catch (e: Exception) { JSONObject() }
                val url = j.optString("url", j.optString("Url", ""))
                val fileName = j.optString("fileName", j.optString("FileName", ""))
                if (url.isBlank()) { emit(fwErr("Keine Download-URL in der Antwort")); return@launch }

                val dir = File(ctx.filesDir, "firmware").apply { mkdirs() }
                val tmp = File(dir, "tmp_${System.currentTimeMillis()}.bin")
                val dl: (Boolean) -> Int = { withAuth ->
                    val conn = URL(url).openConnection() as HttpURLConnection
                    conn.instanceFollowRedirects = true
                    conn.setRequestProperty("User-Agent", c.optString("userAgent", "NikoDetector"))
                    conn.setRequestProperty("Accept", "application/octet-stream,application/zip,*/*")
                    if (withAuth) token()?.let { val scheme = prefs.getString("auth_scheme", "Bearer"); conn.setRequestProperty("Authorization", "$scheme $it") }
                    conn.connectTimeout = 15000; conn.readTimeout = 120000
                    val code = try { conn.responseCode } catch (e: Exception) { -1 }
                    (if (code in 200..299) conn.inputStream else conn.errorStream)?.use { inp -> tmp.outputStream().use { inp.copyTo(it) } }
                    code
                }
                var st = withContext(Dispatchers.IO) { dl(false) }
                if (st == 401 || st == 403) { st = withContext(Dispatchers.IO) { dl(true) } } // Blob braucht evtl. doch Token
                if (st !in 200..299 || tmp.length() < 100) {
                    val head = headStr(tmp); tmp.delete()
                    emit(fwErr("Download Status $st" + (if (head.isNotBlank()) " – $head" else ""))); return@launch
                }
                val h = tmp.inputStream().use { val b = ByteArray(4); it.read(b); b }
                if (!(h[0].toInt() == 0x50 && h[1].toInt() == 0x4B)) { // "PK" = ZIP
                    val head = headStr(tmp); tmp.delete()
                    emit(fwErr("Keine ZIP – Server lieferte: " + head.take(90))); return@launch
                }
                val dest = File(dir, "$key.zip"); if (dest.exists()) dest.delete(); tmp.renameTo(dest)
                emit(JSONObject().put("type", "fw").put("state", "stored").put("key", key)
                    .put("path", dest.absolutePath).put("bytes", dest.length()).put("fileName", fileName).toString())
            } catch (e: Exception) { emit(fwErr(e.message ?: "Fehler")) }
        }
    }
    /** Nur Metadaten (echter Dateiname/Version) – ohne Download. */
    @JavascriptInterface
    fun fwInfo(version: Int) {
        scope.launch {
            try {
                val c = cfg(); val base = c.optString("baseUrl")
                val meta = withContext(Dispatchers.IO) { authed("GET", base.trimEnd('/') + "/api/firmware/download?version=" + version, null, false) }
                val status = meta.optInt("status", -1)
                val j = try { JSONObject(meta.optString("body", "")) } catch (e: Exception) { JSONObject() }
                val fileName = j.optString("fileName", j.optString("FileName", ""))
                emit(JSONObject().put("type", "fwinfo").put("version", version).put("status", status).put("fileName", fileName).toString())
            } catch (e: Exception) {
                emit(JSONObject().put("type", "fwinfo").put("version", version).put("status", -1).put("fileName", "").toString())
            }
        }
    }
    private fun fwErr(msg: String) = JSONObject().put("type", "fw").put("state", "error").put("message", msg).toString()
    private fun headStr(f: File): String = try {
        f.inputStream().use { val b = ByteArray(120); val n = it.read(b); if (n > 0) String(b, 0, n).replace(Regex("[\\r\\n\\t]"), " ").trim() else "" }
    } catch (e: Exception) { "" }

    // ---------------- HTTP helpers ----------------
    private fun postForm(urlStr: String, form: Map<String, String>, c: JSONObject): String {
        val conn = URL(urlStr).openConnection() as HttpURLConnection
        conn.requestMethod = "POST"
        conn.setRequestProperty("Content-Type", "application/x-www-form-urlencoded")
        conn.setRequestProperty("Accept", "application/json")
        conn.setRequestProperty("User-Agent", c.optString("userAgent", "NikoDetector"))
        c.optJSONObject("headers")?.let { h -> h.keys().forEach { conn.setRequestProperty(it, h.optString(it)) } }
        conn.doOutput = true
        conn.connectTimeout = 15000; conn.readTimeout = 20000
        val payload = form.entries.joinToString("&") {
            URLEncoder.encode(it.key, "UTF-8") + "=" + URLEncoder.encode(it.value, "UTF-8")
        }
        conn.outputStream.use { it.write(payload.toByteArray()) }
        return readBody(conn)
    }

    private fun authed(method: String, urlStr: String, body: String?, wantFile: Boolean): JSONObject {
        val c = cfg()
        val conn = URL(urlStr).openConnection() as HttpURLConnection
        conn.requestMethod = method.uppercase()
        conn.setRequestProperty("Accept", "application/json")
        conn.setRequestProperty("User-Agent", c.optString("userAgent", "NikoDetector"))
        token()?.let { val scheme = prefs.getString("auth_scheme", "Bearer"); conn.setRequestProperty("Authorization", "$scheme $it") }
        c.optJSONObject("headers")?.let { h -> h.keys().forEach { conn.setRequestProperty(it, h.optString(it)) } }
        conn.instanceFollowRedirects = true
        conn.connectTimeout = 15000; conn.readTimeout = 60000
        if (body != null && method.uppercase() != "GET") {
            conn.doOutput = true
            conn.setRequestProperty("Content-Type", "application/json")
            conn.outputStream.use { it.write(body.toByteArray()) }
        }
        val status = try { conn.responseCode } catch (e: Exception) { -1 }
        val res = JSONObject().put("status", status)
        if (wantFile) {
            val f = File(ctx.cacheDir, "cloud_${System.currentTimeMillis()}.bin")
            (if (status in 200..299) conn.inputStream else conn.errorStream)?.use { inp ->
                f.outputStream().use { inp.copyTo(it) }
            }
            res.put("file", f.absolutePath).put("bytes", f.length())
        } else {
            res.put("body", readBody(conn))
        }
        return res
    }

    private fun readBody(conn: HttpURLConnection): String {
        val code = try { conn.responseCode } catch (e: Exception) { -1 }
        val stream = if (code in 200..299) conn.inputStream else conn.errorStream
        return stream?.bufferedReader()?.use { it.readText() } ?: ""
    }
}
