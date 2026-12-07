package de.podolan.nikodetector

/**
 * Parser für Cypress/Infineon **.cyacd**-Firmwaredateien (CYACD v1), wie sie
 * im Niko-Firmware-Paket liegen (353AP1..AP6 = Application-Images, 353BL1 =
 * Bootloader). Format:
 *
 *   Kopfzeile (ASCII-Hex, OHNE ':'):  [SiliconID:4][SiliconRev:1][ChecksumType:1]
 *   Datenzeilen (beginnen mit ':'):   [ArrayId:1][RowNum:2 BE][DataLen:2 BE][Data:DataLen][Checksum:1]
 *
 * Alle Mehrbyte-Felder sind Big-Endian (so wie im .cyacd gespeichert).
 * ChecksumType: 0 = Summen-Checksumme, 1 = CRC-16.
 */
class CyacdFile private constructor(
    val siliconId: Long,       // 4 Byte
    val siliconRev: Int,       // 1 Byte
    val checksumType: Int,     // 0 = SUM, 1 = CRC16
    val rows: List<Row>,
) {
    class Row(val arrayId: Int, val rowNum: Int, val data: ByteArray) {
        /** Zeilen-Checksumme laut .cyacd-Konvention (Summe über arrayId, rowNum, len, data). */
        fun computeChecksum(): Int {
            var sum = arrayId + (rowNum and 0xFF) + ((rowNum ushr 8) and 0xFF) +
                (data.size and 0xFF) + ((data.size ushr 8) and 0xFF)
            for (b in data) sum += (b.toInt() and 0xFF)
            return (1 + (sum.inv() and 0xFF)) and 0xFF   // 2er-Komplement, 1 Byte
        }
    }

    val arrayIds: List<Int> get() = rows.map { it.arrayId }.distinct().sorted()
    fun rowsForArray(arrayId: Int) = rows.filter { it.arrayId == arrayId }

    companion object {
        private fun hb(s: String, i: Int): Int = Integer.parseInt(s.substring(i, i + 2), 16)
        private fun hbytes(s: String, start: Int, count: Int): ByteArray {
            val out = ByteArray(count)
            for (k in 0 until count) out[k] = hb(s, start + k * 2).toByte()
            return out
        }

        fun parse(text: String): CyacdFile {
            val lines = text.split('\n', '\r').map { it.trim() }.filter { it.isNotEmpty() }
            require(lines.isNotEmpty()) { "Leere .cyacd-Datei" }

            // Kopfzeile: kein ':'
            val header = lines.first().removePrefix(":").trim()
            require(header.length >= 12) { "Ungültige .cyacd-Kopfzeile" }
            val siliconId = java.lang.Long.parseLong(header.substring(0, 8), 16)
            val siliconRev = hb(header, 8)
            val checksumType = hb(header, 10)

            val rows = ArrayList<Row>()
            for (line in lines.drop(1)) {
                if (!line.startsWith(":")) continue
                val h = line.substring(1)
                require(h.length >= 10) { "Zu kurze .cyacd-Datenzeile" }
                val arrayId = hb(h, 0)
                val rowNum = (hb(h, 2) shl 8) or hb(h, 4)
                val dataLen = (hb(h, 6) shl 8) or hb(h, 8)
                val data = hbytes(h, 10, dataLen)
                // letztes Byte ist die Zeilen-Checksumme (nur zur Prüfung)
                rows.add(Row(arrayId, rowNum, data))
            }
            require(rows.isNotEmpty()) { "Keine Datenzeilen in .cyacd" }
            return CyacdFile(siliconId, siliconRev, checksumType, rows)
        }
    }
}
