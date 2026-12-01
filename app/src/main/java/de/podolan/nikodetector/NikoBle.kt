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
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

/**
 * Native BLE transport exposed to the WebView as `NikoNative`.
 *
 * Unlike Web Bluetooth or an ESPHome proxy, Android's stack performs real
 * pairing/bonding, which the Niko P40/M40 detectors require before they accept
 * commands. Events are pushed to JS via window.nikoEvent(jsonString).
 */
@SuppressLint("MissingPermission")
class NikoBle(private val ctx: Context, private val emit: (String) -> Unit) {

    private val manager = ctx.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
    private val adapter: BluetoothAdapter? = manager.adapter
    private val gatts = HashMap<String, BluetoothGatt>()
    private var scanning = false

    private val CCCD = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb")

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
        val dev = adapter?.getRemoteDevice(address) ?: return
        val gatt = if (Build.VERSION.SDK_INT >= 23)
            dev.connectGatt(ctx, false, gattCallback, BluetoothDevice.TRANSPORT_LE)
        else dev.connectGatt(ctx, false, gattCallback)
        gatts[address] = gatt
    }

    @JavascriptInterface
    fun bond(address: String) {
        val dev = adapter?.getRemoteDevice(address) ?: return
        if (dev.bondState == BluetoothDevice.BOND_BONDED) {
            event(JSONObject().apply { put("type", "bond"); put("address", address); put("state", "bonded") })
        } else {
            dev.createBond()
        }
    }

    @JavascriptInterface
    fun disconnect(address: String) {
        gatts.remove(address)?.let { it.disconnect(); it.close() }
    }

    @JavascriptInterface
    fun write(address: String, charUuid: String, hex: String) {
        val gatt = gatts[address] ?: return
        val ch = findChar(gatt, charUuid) ?: return
        val data = hexToBytes(hex)
        if (Build.VERSION.SDK_INT >= 33) {
            val type = if (ch.properties and BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE != 0)
                BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE
            else BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT
            gatt.writeCharacteristic(ch, data, type)
        } else {
            @Suppress("DEPRECATION")
            run {
                ch.writeType = if (ch.properties and BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE != 0)
                    BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE
                else BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT
                ch.value = data
                gatt.writeCharacteristic(ch)
            }
        }
    }

    @JavascriptInterface
    fun enableNotify(address: String, charUuid: String) {
        val gatt = gatts[address] ?: return
        val ch = findChar(gatt, charUuid) ?: return
        gatt.setCharacteristicNotification(ch, true)
        val cccd = ch.getDescriptor(CCCD) ?: return
        val both = BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE // 0x01
        val indicate = BluetoothGattDescriptor.ENABLE_INDICATION_VALUE // 0x02
        val value = if (ch.properties and BluetoothGattCharacteristic.PROPERTY_INDICATE != 0) indicate else both
        if (Build.VERSION.SDK_INT >= 33) {
            gatt.writeDescriptor(cccd, value)
        } else {
            @Suppress("DEPRECATION")
            run { cccd.value = value; gatt.writeDescriptor(cccd) }
        }
    }

    @JavascriptInterface
    fun bluetoothEnabled(): Boolean = adapter?.isEnabled == true

    // ---------------- gatt callback ----------------
    private val gattCallback = object : BluetoothGattCallback() {
        override fun onConnectionStateChange(gatt: BluetoothGatt, status: Int, newState: Int) {
            val addr = gatt.device.address
            if (newState == BluetoothProfile.STATE_CONNECTED) {
                gatt.requestMtu(185)
            } else if (newState == BluetoothProfile.STATE_DISCONNECTED) {
                event(JSONObject().apply { put("type", "disconnected"); put("address", addr); put("status", status) })
                gatts.remove(addr)?.close()
            }
        }
        override fun onMtuChanged(gatt: BluetoothGatt, mtu: Int, status: Int) {
            gatt.discoverServices()
        }
        override fun onServicesDiscovered(gatt: BluetoothGatt, status: Int) {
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
        @Deprecated("Deprecated in Java")
        override fun onCharacteristicChanged(gatt: BluetoothGatt, ch: BluetoothGattCharacteristic) {
            notify(gatt, ch, ch.value)
        }
        override fun onCharacteristicChanged(gatt: BluetoothGatt, ch: BluetoothGattCharacteristic, value: ByteArray) {
            notify(gatt, ch, value)
        }
        override fun onCharacteristicWrite(gatt: BluetoothGatt, ch: BluetoothGattCharacteristic, status: Int) {
            event(JSONObject().apply {
                put("type", "writeResult"); put("address", gatt.device.address)
                put("char", ch.uuid.toString()); put("status", status)
            })
        }
        @Deprecated("Deprecated in Java")
        override fun onCharacteristicRead(gatt: BluetoothGatt, ch: BluetoothGattCharacteristic, status: Int) {
            event(JSONObject().apply {
                put("type", "read"); put("char", ch.uuid.toString())
                put("hex", bytesToHex(ch.value ?: ByteArray(0)))
            })
        }
    }

    private fun notify(gatt: BluetoothGatt, ch: BluetoothGattCharacteristic, value: ByteArray?) {
        event(JSONObject().apply {
            put("type", "notify"); put("address", gatt.device.address)
            put("char", ch.uuid.toString()); put("hex", bytesToHex(value ?: ByteArray(0)))
        })
    }

    private val bondReceiver = object : BroadcastReceiver() {
        override fun onReceive(c: Context?, intent: Intent?) {
            if (intent?.action != BluetoothDevice.ACTION_BOND_STATE_CHANGED) return
            val dev = if (Build.VERSION.SDK_INT >= 33)
                intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
            else @Suppress("DEPRECATION") intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE)
            val state = intent.getIntExtra(BluetoothDevice.EXTRA_BOND_STATE, -1)
            val s = when (state) {
                BluetoothDevice.BOND_BONDED -> "bonded"
                BluetoothDevice.BOND_BONDING -> "bonding"
                BluetoothDevice.BOND_NONE -> "none"
                else -> "unknown"
            }
            event(JSONObject().apply { put("type", "bond"); put("address", dev?.address ?: ""); put("state", s) })
        }
    }

    init {
        ctx.registerReceiver(bondReceiver, IntentFilter(BluetoothDevice.ACTION_BOND_STATE_CHANGED))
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
        try { ctx.unregisterReceiver(bondReceiver) } catch (_: Exception) {}
        gatts.values.forEach { it.close() }
        gatts.clear()
    }
}
