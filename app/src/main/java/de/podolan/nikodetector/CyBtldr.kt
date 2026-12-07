package de.podolan.nikodetector

/**
 * Cypress-Bootloader-Host-Protokoll (CyBtldr), wie es die Original-App über
 * Cypress' `libCypress.so` fährt. Standard-Paketformat:
 *
 *   Befehl:   [0x01 SOP][Cmd][Len:2 LE][Data..][Checksum:2 LE][0x17 EOP]
 *   Antwort:  [0x01 SOP][Status][Len:2 LE][Data..][Checksum:2 LE][0x17 EOP]
 *
 * Checksumme: SUM (0 - Summe aller Bytes von SOP..Data) oder CRC-16, je nach
 * ChecksumType aus dem .cyacd-Kopf.
 *
 * HINWEIS: Reihenfolge/UUIDs/Security-Key werden vor dem ersten Echt-Flash
 * gegen einen HCI-Snoop-Mitschnitt der Original-App verifiziert.
 */
object CyBtldr {
    const val SOP = 0x01
    const val EOP = 0x17

    // Befehls-Codes (Standard CyBtldr)
    const val CMD_VERIFY_CHECKSUM = 0x31
    const val CMD_GET_FLASH_SIZE  = 0x32
    const val CMD_SEND_DATA       = 0x37
    const val CMD_ENTER_BOOTLOADER= 0x38
    const val CMD_PROGRAM_ROW     = 0x39
    const val CMD_VERIFY_ROW      = 0x3A
    const val CMD_EXIT_BOOTLOADER = 0x3B
    const val CMD_GET_METADATA    = 0x3C
    const val CMD_SET_ACTIVE_APP  = 0x43

    // Status-Codes
    const val SUCCESS = 0x00

    const val CHECKSUM_SUM = 0
    const val CHECKSUM_CRC = 1

    fun statusText(s: Int): String = when (s) {
        0x00 -> "OK"
        0x02 -> "Falsche Länge"
        0x03 -> "Falsche Daten"
        0x04 -> "Falsches Kommando"
        0x05 -> "Falsches Gerät"
        0x06 -> "Falsche Version"
        0x07 -> "Falsche Checksumme"
        0x08 -> "Falsche Array-ID"
        0x09 -> "Falsche Zeilennummer"
        0x0A -> "Falscher App-Typ"
        0x0B -> "Aktive Application"
        0x0C -> "Falscher Schlüssel"
        else -> "Fehler 0x%02X".format(s)
    }

    private fun checksum(type: Int, bytes: ByteArray, from: Int, len: Int): Int {
        if (type == CHECKSUM_CRC) {
            var crc = 0xFFFF
            for (i in from until from + len) {
                crc = crc xor ((bytes[i].toInt() and 0xFF) shl 8)
                for (b in 0 until 8) {
                    crc = if (crc and 0x8000 != 0) (crc shl 1) xor 0x1021 else (crc shl 1)
                    crc = crc and 0xFFFF
                }
            }
            return crc and 0xFFFF
        } else {
            var sum = 0
            for (i in from until from + len) sum += (bytes[i].toInt() and 0xFF)
            return (1 + (sum.inv())) and 0xFFFF   // 2er-Komplement
        }
    }

    /** Baut ein vollständiges Befehlspaket. */
    fun packet(checksumType: Int, cmd: Int, data: ByteArray = ByteArray(0)): ByteArray {
        val len = data.size
        val out = ByteArray(1 + 1 + 2 + len + 2 + 1)
        var p = 0
        out[p++] = SOP.toByte()
        out[p++] = cmd.toByte()
        out[p++] = (len and 0xFF).toByte()
        out[p++] = ((len ushr 8) and 0xFF).toByte()
        System.arraycopy(data, 0, out, p, len); p += len
        val cs = checksum(checksumType, out, 0, p)   // über SOP..Data
        out[p++] = (cs and 0xFF).toByte()
        out[p++] = ((cs ushr 8) and 0xFF).toByte()
        out[p]   = EOP.toByte()
        return out
    }

    class Response(val status: Int, val data: ByteArray)

    /** Prüft/parst eine Antwort. Wirft bei Rahmen-/Checksummenfehler. */
    fun parse(checksumType: Int, resp: ByteArray): Response {
        require(resp.size >= 7) { "Antwort zu kurz" }
        require(resp[0].toInt() and 0xFF == SOP) { "Kein SOP" }
        val status = resp[1].toInt() and 0xFF
        val len = (resp[2].toInt() and 0xFF) or ((resp[3].toInt() and 0xFF) shl 8)
        require(resp.size >= 4 + len + 3) { "Antwortlänge passt nicht" }
        val data = resp.copyOfRange(4, 4 + len)
        require(resp[4 + len + 2].toInt() and 0xFF == EOP) { "Kein EOP" }
        return Response(status, data)
    }

    // --- Bequeme Befehls-Builder ---
    fun enterBootloader(cs: Int, securityKey: ByteArray? = null): ByteArray =
        packet(cs, CMD_ENTER_BOOTLOADER, securityKey ?: ByteArray(0))

    fun getFlashSize(cs: Int, arrayId: Int): ByteArray =
        packet(cs, CMD_GET_FLASH_SIZE, byteArrayOf(arrayId.toByte()))

    fun sendData(cs: Int, chunk: ByteArray): ByteArray =
        packet(cs, CMD_SEND_DATA, chunk)

    fun programRow(cs: Int, arrayId: Int, rowNum: Int, lastChunk: ByteArray): ByteArray {
        val d = ByteArray(3 + lastChunk.size)
        d[0] = arrayId.toByte()
        d[1] = (rowNum and 0xFF).toByte()
        d[2] = ((rowNum ushr 8) and 0xFF).toByte()
        System.arraycopy(lastChunk, 0, d, 3, lastChunk.size)
        return packet(cs, CMD_PROGRAM_ROW, d)
    }

    fun verifyRow(cs: Int, arrayId: Int, rowNum: Int): ByteArray =
        packet(cs, CMD_VERIFY_ROW, byteArrayOf(arrayId.toByte(), (rowNum and 0xFF).toByte(), ((rowNum ushr 8) and 0xFF).toByte()))

    fun verifyChecksum(cs: Int): ByteArray = packet(cs, CMD_VERIFY_CHECKSUM)
    fun exitBootloader(cs: Int): ByteArray = packet(cs, CMD_EXIT_BOOTLOADER)
}
