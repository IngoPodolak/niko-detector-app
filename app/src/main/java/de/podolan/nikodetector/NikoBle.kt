package de.podolan.nikodetector

import android.annotation.SuppressLint
import android.bluetooth.*
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID
import java.util.concurrent.ConcurrentLinkedQueue

/**
 * Native BLE transport exposed to the WebView as `NikoNative`.
 *
 * The Niko P40/M40 detectors connect WITHOUT Android bonding (exactly like the
 * original Niko detector tool). Android GATT requires strict serialization of
 * operations (one write/descriptor-write/discovery at a time), so all commands
 * go through an operation queue. Early disconnects (status 133/8) are retried.
 * Events are pushed to JS via window.nikoEvent(jsonString).
 */
@SuppressLint("MissingPermission")
class NikoBle(private val ctx: Context, private val emit: (String) -> Unit) {

    private val manager = ctx.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
    private val adapter: BluetoothAdapter? = manager.adapter
    private val gatts = HashMap<String, BluetoothGatt>()
    private var scanning = false
    private val main = Handler(Looper.getMainLooper())

    private val CCCD = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb")

    // addresses we are deliberately closing (so their disconnect isn't retried)
    private val closing = HashSet<String>()
    private val retries = HashMap<String, Int>()
    private val MAX_RETRIES = 2

    // ---------------- GATT operation queue ----------------
    // Android BLE allows only ONE outstanding GATT operation at a time. Each op
    // is a lambda that issues exactly one GATT call; its completion callback
    // calls opComplete() to release the next.
    private val opQueue = ConcurrentLinkedQueue<() -> Unit>()
    @Volatile private var opBusy = false

    private fun enqueue(op: () -> Unit) { opQueue.add(op); drain() }
    @Synchronized private fun drain() {
        if (opBusy) return
        val op = opQueue.poll() ?: return
        opBusy = true
        try { op() } catch (e: Exception) { opBusy = false; drain() }
    }
    private fun opComplete() { opBusy = false; drain() }
    private fun clearQueue() { opQueue.clear(); opBusy = false }

    // ---------------- scanning ----------------
    private val scanCallback = object : ScanCallback() {
        override fun onScanResult(callbackType: Int, result: ScanResult) {
            val dev = result.device
            val uuids = result.scanRecord?.serviceUuids?.map { it.uuid.toString() } ?: emptyList()
            val raw = result.scanRecord?.bytes?.let { bytesToHex(it) } ?: ""
            event(JSONObject().apply {
                put("type", "scan")
                put("address", dev.address)
                put("name", dev.name ?: result.scanRecord?.deviceName ?: "")
                put("rssi", result.rssi)
                put("uuids", JSONArray(uuids))
                put("raw", raw)
            })
        }
        override fun onScanFailed(errorCode: Int) {
            event(JSONObject().apply { put("type", "scanFailed"); put("code", errorCode) })
        }
    }

    @JavascriptInterface
    fun startScan() {
        val scanner = adapter?.bluetoothLeScanner ?: return
        if (scanning) return
        scanning = true
        val settings = ScanSettings.Builder()
            .setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build()
        scanner.startScan(null, settings, scanCallback)
    }

    @JavascriptInterface
    fun stopScan() {
        if (!scanning) return
        scanning = false
        adapter?.bluetoothLeScanner?.stopScan(scanCallback)
    }

    // ---------------- connection ----------------
    @JavascriptInterface
    fun connect(address: String) {
        stopScan()
        closing.remove(address)
        retries[address] = 0
        openGatt(address)
    }

    private fun openGatt(address: String) {
        val dev = adapter?.getRemoteDevice(address) ?: return
        // Eventuell noch offene alte Verbindung sauber schließen (Melder erlaubt nur eine).
        gatts.remove(address)?.let {
            try { it.disconnect() } catch (_: Exception) {}
            try { it.close() } catch (_: Exception) {}
        }
        clearQueue()
        val gatt = if (Build.VERSION.SDK_INT >= 23)
            dev.connectGatt(ctx, false, gattCallback, BluetoothDevice.TRANSPORT_LE)
        else dev.connectGatt(ctx, false, gattCallback)
        gatts[address] = gatt
    }

    @JavascriptInterface
    fun disconnect(address: String) {
        closing.add(address)
        clearQueue()
        gatts.remove(address)?.let { it.disconnect(); it.close() }
    }

    // Addresses that should be closed AFTER their next (LED-off) write completes.
    private val closeAfterWrite = java.util.Collections.synchronizedSet(HashSet<String>())

    /**
     * Sende ein (LED-aus-)Telegramm und schließe die Verbindung erst, wenn der
     * Schreibvorgang durch ist – komplett nativ, damit es auch beim Schließen der
     * App funktioniert (JS-Timer werden dann eingefroren).
     */
    @JavascriptInterface
    fun closeWithLedOff(address: String, charUuid: String, hex: String) {
        val gatt = gatts[address] ?: return
        closing.add(address)
        val ch = findChar(gatt, charUuid)
        if (ch == null) { finalizeClose(address); return }
        closeAfterWrite.add(address)
        write(address, charUuid, hex)                 // LED-aus über die Queue
        main.postDelayed({ if (closeAfterWrite.remove(address)) finalizeClose(address) }, 900)
    }

    private fun finalizeClose(address: String) {
        clearQueue()
        gatts.remove(address)?.let { try { it.disconnect() } catch (_: Exception) {}; try { it.close() } catch (_: Exception) {} }
    }

    @JavascriptInterface
    fun write(address: String, charUuid: String, hex: String) {
        val gatt = gatts[address] ?: return
        val data = hexToBytes(hex)
        enqueue {
            val ch = findChar(gatt, charUuid)
            if (ch == null) { opComplete(); return@enqueue }
            val noResp = ch.properties and BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE != 0
            val type = if (noResp) BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE
                       else BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT
            val ok: Boolean = if (Build.VERSION.SDK_INT >= 33) {
                gatt.writeCharacteristic(ch, data, type) == BluetoothGatt.GATT_SUCCESS
            } else {
                @Suppress("DEPRECATION")
                run { ch.writeType = type; ch.value = data; gatt.writeCharacteristic(ch) }
            }
            if (!ok) opComplete() // couldn't start → don't stall the queue
        }
    }

    @JavascriptInterface
    fun enableNotify(address: String, charUuid: String) {
        val gatt = gatts[address] ?: return
        enqueue {
            val ch = findChar(gatt, charUuid)
            if (ch == null) { opComplete(); return@enqueue }
            gatt.setCharacteristicNotification(ch, true)
            val cccd = ch.getDescriptor(CCCD)
            if (cccd == null) { opComplete(); return@enqueue }
            // Indicate bevorzugen (cdd1 unterstützt Notify+Indicate, LoginReply kam als Indication).
            val value = if (ch.properties and BluetoothGattCharacteristic.PROPERTY_INDICATE != 0)
                BluetoothGattDescriptor.ENABLE_INDICATION_VALUE
            else BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE
            val ok: Boolean = if (Build.VERSION.SDK_INT >= 33) {
                gatt.writeDescriptor(cccd, value) == BluetoothGatt.GATT_SUCCESS
            } else {
                @Suppress("DEPRECATION")
                run { cccd.value = value; gatt.writeDescriptor(cccd) }
            }
            if (!ok) opComplete()
        }
    }

    @JavascriptInterface
    fun requestMtu(address: String, mtu: Int) {
        val gatt = gatts[address] ?: return
        enqueue { if (!gatt.requestMtu(mtu)) opComplete() }
    }

    @JavascriptInterface
    fun bluetoothEnabled(): Boolean = adapter?.isEnabled == true

    // ---------------- gatt callback ----------------
    private val gattCallback = object : BluetoothGattCallback() {
        override fun onConnectionStateChange(gatt: BluetoothGatt, status: Int, newState: Int) {
            val addr = gatt.device.address
            if (newState == BluetoothProfile.STATE_CONNECTED) {
                // Small telegrams fit the default MTU → discover directly (queued).
                enqueue { if (!gatt.discoverServices()) opComplete() }
            } else if (newState == BluetoothProfile.STATE_DISCONNECTED) {
                clearQueue()
                gatt.close()
                val intentional = closing.remove(addr)
                val tried = retries[addr] ?: 0
                if (!intentional && status != BluetoothGatt.GATT_SUCCESS && tried < MAX_RETRIES) {
                    // Android BLE flakiness (133/8/19): retry a couple of times.
                    retries[addr] = tried + 1
                    main.postDelayed({ openGatt(addr) }, 400)
                } else {
                    gatts.remove(addr)
                    retries.remove(addr)
                    event(JSONObject().apply { put("type", "disconnected"); put("address", addr); put("status", status) })
                }
            }
        }
        override fun onServicesDiscovered(gatt: BluetoothGatt, status: Int) {
            retries[gatt.device.address] = 0 // reached a good state
            emitConnected(gatt)
            opComplete()
        }
        override fun onMtuChanged(gatt: BluetoothGatt, mtu: Int, status: Int) {
            event(JSONObject().apply { put("type", "mtu"); put("mtu", mtu); put("status", status) })
            opComplete()
        }
        @Deprecated("Deprecated in Java")
        override fun onCharacteristicChanged(gatt: BluetoothGatt, ch: BluetoothGattCharacteristic) {
            notify(gatt, ch, ch.value)
        }
        override fun onCharacteristicChanged(gatt: BluetoothGatt, ch: BluetoothGattCharacteristic, value: ByteArray) {
            notify(gatt, ch, value)
        }
        override fun onCharacteristicWrite(gatt: BluetoothGatt, ch: BluetoothGattCharacteristic, status: Int) {
            val addr = gatt.device.address
            event(JSONObject().apply {
                put("type", "writeResult"); put("address", addr)
                put("char", ch.uuid.toString()); put("status", status)
            })
            opComplete()
            // Falls dieser Melder nach dem (LED-aus-)Write geschlossen werden soll:
            if (closeAfterWrite.remove(addr)) {
                main.postDelayed({ finalizeClose(addr) }, 200) // kurz nachspülen lassen (write-no-response)
            }
        }
        override fun onDescriptorWrite(gatt: BluetoothGatt, desc: BluetoothGattDescriptor, status: Int) {
            event(JSONObject().apply {
                put("type", "notifyReady"); put("address", gatt.device.address); put("status", status)
            })
            opComplete()
        }
        @Deprecated("Deprecated in Java")
        override fun onCharacteristicRead(gatt: BluetoothGatt, ch: BluetoothGattCharacteristic, status: Int) {
            event(JSONObject().apply {
                put("type", "read"); put("char", ch.uuid.toString())
                put("hex", bytesToHex(ch.value ?: ByteArray(0)))
            })
            opComplete()
        }
    }

    private fun emitConnected(gatt: BluetoothGatt) {
        val services = JSONArray()
        for (svc in gatt.services) {
            val chars = JSONArray()
            for (c in svc.characteristics) {
                chars.put(JSONObject().apply {
                    put("uuid", c.uuid.toString())
                    put("props", c.properties)
                })
            }
            services.put(JSONObject().apply {
                put("uuid", svc.uuid.toString()); put("chars", chars)
            })
        }
        event(JSONObject().apply {
            put("type", "connected"); put("address", gatt.device.address)
            put("bond", gatt.device.bondState); put("services", services)
        })
    }

    private fun notify(gatt: BluetoothGatt, ch: BluetoothGattCharacteristic, value: ByteArray?) {
        event(JSONObject().apply {
            put("type", "notify"); put("address", gatt.device.address)
            put("char", ch.uuid.toString()); put("hex", bytesToHex(value ?: ByteArray(0)))
        })
    }

    // ---------------- helpers ----------------
    private fun findChar(gatt: BluetoothGatt, uuid: String): BluetoothGattCharacteristic? {
        val u = UUID.fromString(uuid)
        for (svc in gatt.services) for (c in svc.characteristics) if (c.uuid == u) return c
        return null
    }
    private fun event(o: JSONObject) = emit(o.toString())
    private fun hexToBytes(h: String): ByteArray {
        val s = h.replace(" ", "")
        return ByteArray(s.length / 2) { ((Character.digit(s[it * 2], 16) shl 4) + Character.digit(s[it * 2 + 1], 16)).toByte() }
    }
    private fun bytesToHex(b: ByteArray): String = b.joinToString("") { "%02x".format(it) }

    fun cleanup() {
        clearQueue()
        gatts.values.forEach { it.close() }
        gatts.clear()
    }
}
