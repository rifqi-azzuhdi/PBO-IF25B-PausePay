/* ============================================================
   PausePay — file JavaScript bersama
   Semua fungsi dasar (penyimpanan, hitung uang, maskot) ada di sini.
   Dipakai oleh semua halaman HTML.
   ============================================================ */

/* ------------------- Pengaturan angka & aturan ------------------- */
var KUNCI_DATA = "pausepay-data";        // kunci localStorage
var KUNCI_SESI = "pausepay-jeda";        // kunci sesi timer aktif

var POIN_PER_BATAL = 50;                 // poin tiap berhasil menahan diri
var DURASI_JEDA = 15 * 60;               // 15 menit (detik)
var DURASI_JEDA_DEMO = 15;               // 15 detik untuk demo
var HARI_JATUH_DEKAT = 30;               // tagihan 30 hari ke depan dihitung
var BATAS_LIMIT_MENIPIS = 0.3;           // 30% sisa limit dianggap menipis

var DAFTAR_EMOSI = ["senang", "bosan", "stres", "fomo", "biasa saja"];
var DAFTAR_METODE = ["saldo", "paylater"];