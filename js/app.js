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

var PESAN_TENANG = [
  "Tarik napas dulu, ya. Kamu nggak harus buru-buru.",
  "Promo bakal ada lagi, tapi dompetmu cuma satu.",
  "Coba bayangin barang ini 3 bulan lagi. Masih kepakai?",
  "Jeda ini bukan larangan — cuma ruang buat mikir.",
  "Kamu udah kuat nahan diri sebelumnya. Kali ini juga bisa."
];

/* ------------------- Penyimpanan (localStorage) ------------------- */

/* Data kosong saat pertama kali dipakai. */
function dataKosong() {
  return {
    v: 1,
    onboarded: false,
    nama: "",
    penghasilanPerJam: 0,
    modePenghasilan: "bulanan", // "bulanan" atau "jam"
    penghasilanBulanan: 0,
    jamKerjaPerBulan: 0,
    saldo: 0,
    disisihkan: 0,
    limitPaylater: 0,
    tagihan: [],       // {id, platform, jumlah, jatuhTempo, lunas}
    riwayatJeda: [],   // {id, nama, url, harga, metode, mulai, hasil}
    wishlist: [],      // {id, nama, url, harga, ditambah}
    pengeluaran: [],   // {id, nama, harga, metode, emosi, tanggal, setelahJeda}
    poin: 0,
    poinDitukar: 0,
    capaian: [],       // {id, label, emoji, tanggal}
    kurangiAnimasi: false
  };
}

/* Baca data dari localStorage. Kalau kosong/rusak, pakai data kosong. */
function muatData() {
  try {
    var mentah = localStorage.getItem(KUNCI_DATA);
    if (!mentah) return dataKosong();
    var data = JSON.parse(mentah);
    // gabung dengan dataKosong supaya field baru tidak hilang
    return Object.assign(dataKosong(), data);
  } catch (e) {
    return dataKosong();
  }
}

/* Simpan data ke localStorage. */
function simpanData(data) {
  try {
    localStorage.setItem(KUNCI_DATA, JSON.stringify(data));
  } catch (e) {
    /* penyimpanan penuh / diblokir — abaikan */
  }
}

/* Hapus semua data (reset). */
function resetData() {
  try {
    localStorage.removeItem(KUNCI_DATA);
    localStorage.removeItem(KUNCI_SESI);
  } catch (e) { /* abaikan */ }
}

/* Data contoh: Nadia, 21 tahun, mahasiswa kerja paruh waktu. */
function dataContoh() {
    return {
      v: 1,
      onboarded: true,
      nama: "Nadia",
      penghasilanPerJam: 25000,
      modePenghasilan: "bulanan",
      penghasilanBulanan: 2750000,
      jamKerjaPerBulan: 110,
      saldo: 1850000,
      disisihkan: 600000,
      limitPaylater: 4000000,
      tagihan: [
        { id: "b1", platform: "SPayLater", jumlah: 480000, jatuhTempo: isoDariHariIni(9), lunas: false },
        { id: "b2", platform: "GoPayLater", jumlah: 260000, jatuhTempo: isoDariHariIni(2), lunas: false },
        { id: "b3", platform: "SPayLater", jumlah: 350000, jatuhTempo: isoDariHariIni(24), lunas: false },
        { id: "b4", platform: "Akulaku", jumlah: 150000, jatuhTempo: isoDariHariIni(-12), lunas: true }
      ],
      riwayatJeda: [
        { id: "c1", nama: "Tumbler estetik 900ml", url: "https://tokodemolink.com/tumbler", harga: 89000, metode: "paylater", mulai: Date.now() - 86400000 * 6 }
      ],
      wishlist: [
        { id: "w1", nama: "Sepatu lari diskon 40%", url: "https://tokodemolink.com/sepatu", harga: 620000, ditambah: Date.now() - 86400000 * 10 }
      ],
      pengeluaran: [
        { id: "e1", nama: "Hoodie flash sale", harga: 210000, metode: "paylater", emosi: "fomo", tanggal: isoDariHariIni(-14), setelahJeda: true },
        { id: "e2", nama: "Skincare restock", harga: 175000, metode: "saldo", emosi: "biasa saja", tanggal: isoDariHariIni(-8), setelahJeda: true },
        { id: "e3", nama: "Bakso gebuk rasa rindu", harga: 35000, metode: "saldo", emosi: "stres", tanggal: isoDariHariIni(-4), setelahJeda: false }
      ],
      poin: 150,
    poinDitukar: 0,
    capaian: [
      { id: "a1", label: "Menahan diri dari hoodie", emoji: "💆‍♀️", tanggal: isoDariHariIni(-6) },
      { id: "a2", label: "Jeda tanpa beli 3x", emoji: "🌱", tanggal: isoDariHariIni(-2) }
    ],
    kurangiAnimasi: false
  };
}

/* ------------------- Tanggal & angka ------------------- */

/* Format angka jadi Rupiah: 1250000 -> "Rp1.250.000" */
function formatRupiah(nilai) {
  var bulat = Math.round(nilai);
  var tanda = bulat < 0 ? "-" : "";
  return tanda + "Rp" + Math.abs(bulat).toLocaleString("id-ID");
}

/* Ambil angka dari string input, buang karakter selain digit. */
function angkaDariTeks(teks) {
  return Number(String(teks).replace(/[^\d]/g, "")) || 0;
}

/* Tanggal hari ini format "YYYY-MM-DD" (pakai zona lokal). */
function todayISO() {
  var d = new Date();
  var pad = function (n) { return String(n).padStart(2, "0"); };
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

/* Tanggal "YYYY-MM-DD" n hari dari sekarang. */
function isoDariHariIni(hari) {
  var d = new Date();
  d.setDate(d.getDate() + hari);
  var pad = function (n) { return String(n).padStart(2, "0"); };
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

/* Selisih hari dari hari ini ke tanggal "YYYY-MM-DD". Positif = belum jatuh tempo. */
function hariKe(iso) {
  var bagian = iso.split("-").map(Number);
  var target = new Date(bagian[0], bagian[1] - 1, bagian[2]);
  var sekarang = new Date();
  var mulaiHariIni = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate());
  return Math.round((target.getTime() - mulaiHariIni.getTime()) / 86400000);
}

/* Konversi harga jadi jam kerja. */
function hargaKeJamKerja(harga, penghasilanPerJam) {
  if (penghasilanPerJam <= 0) return 0;
  return harga / penghasilanPerJam;
}

/* Tampilkan jam kerja dengan maks 1 desimal: 12.5 -> "12,5". */
function formatJam(jam) {
  var bulat = Math.round(jam * 10) / 10;
  return bulat.toLocaleString("id-ID", { maximumFractionDigits: 1 });
}

/* Buat id unik sederhana. */
function buatId(awalan) {
  awalan = awalan || "";
  var acak = Math.random().toString(36).slice(2, 10);
  return awalan + Date.now().toString(36) + acak;
}

/* ------------------- Hitung keuangan ------------------- */

/* Tagihan yang belum lunas. */
function tagihanBelumLunas(tagihan) {
  return tagihan.filter(function (t) { return !t.lunas; });
}

/* Sisa limit PayLater = total limit - tagihan belum lunas. */
function sisaLimit(data) {
  var total = tagihanBelumLunas(data.tagihan).reduce(function (s, t) { return s + t.jumlah; }, 0);
  return Math.max(0, data.limitPaylater - total);
}

/* Saldo aman = saldo - disisihkan - tagihan belum lunas 30 hari ke depan. */
function saldoAman(data) {
  var jatuhDekat = tagihanBelumLunas(data.tagihan)
    .filter(function (t) { return hariKe(t.jatuhTempo) <= HARI_JATUH_DEKAT; })
    .reduce(function (s, t) { return s + t.jumlah; }, 0);
  return data.saldo - data.disisihkan - jatuhDekat;
}

/* Status kesehatan keuangan: "aman", "waspada", "bahaya". */
function statusKesehatan(data) {
  var adaTelat = tagihanBelumLunas(data.tagihan).some(function (t) { return hariKe(t.jatuhTempo) < 0; });
  if (adaTelat || saldoAman(data) <= 0) return "bahaya";

  var sisa = sisaLimit(data);
  var limitMenipis = data.limitPaylater > 0 && sisa / data.limitPaylater < BATAS_LIMIT_MENIPIS;
  var saldoTipis = saldoAman(data) < data.penghasilanBulanan * 0.2;
  if (limitMenipis || saldoTipis) return "waspada";
  return "aman";
}

var LABEL_STATUS = { aman: "Aman", waspada: "Waspada", bahaya: "Bahaya" };

/* Tagihan belum lunas terdekat, maksimal `jumlah`. */
function tagihanTerdekat(tagihan, jumlah) {
  jumlah = jumlah || 3;
  return tagihanBelumLunas(tagihan)
    .slice()
    .sort(function (a, b) { return hariKe(a.jatuhTempo) - hariKe(b.jatuhTempo); })
    .slice(0, jumlah);
}

/* Total pengeluaran per label emosi (bulan ini). */
function totalEmosi(pengeluaran) {
  var sekarang = new Date();
  var kunciBulan = sekarang.getFullYear() + "-" + String(sekarang.getMonth() + 1).padStart(2, "0");
  var map = {};
  pengeluaran
    .filter(function (e) { return e.tanggal.indexOf(kunciBulan) === 0; })
    .forEach(function (e) {
      map[e.emosi] = (map[e.emosi] || 0) + e.harga;
    });
  return map;
}

/* Total pengeluaran bulan ini. */
function pengeluaranBulanIni(pengeluaran) {
  var map = totalEmosi(pengeluaran);
  return DAFTAR_EMOSI.reduce(function (s, e) { return s + (map[e] || 0); }, 0);
}

/* Rekap tagihan per platform. */
function rekapPlatform(tagihan) {
  var map = {};
  tagihan.forEach(function (t) {
    if (!map[t.platform]) map[t.platform] = { total: 0, belumLunas: 0, jumlah: 0 };
    map[t.platform].total += t.jumlah;
    if (!t.lunas) map[t.platform].belumLunas += t.jumlah;
    map[t.platform].jumlah += 1;
  });
  return Object.keys(map).map(function (platform) {
    var r = map[platform];
    return { platform: platform, total: r.total, belumLunas: r.belumLunas, jumlah: r.jumlah };
  });
}

/* ------------------- Sesi timer (cooling-off) ------------------- */

function muatSesi() {
  try {
    var mentah = localStorage.getItem(KUNCI_SESI);
    return mentah ? JSON.parse(mentah) : null;
  } catch (e) {
    return null;
  }
}

function simpanSesi(sesi) {
  try {
    if (sesi === null) localStorage.removeItem(KUNCI_SESI);
    else localStorage.setItem(KUNCI_SESI, JSON.stringify(sesi));
  } catch (e) { /* abaikan */ }
}

/* ------------------- Maskot beruang ------------------- */

/* Kembalikan string SVG beruang PausePay dengan ekspresi tertentu. */
function maskot(mood, ukuran, bulu) {
  mood = mood || "tenang";
  ukuran = ukuran || 120;
  bulu = bulu || "#C98A5B";
  var gelap = "#A86B40";
  var moncong = "#FBEBD8";

  var s = "";
  s += '<svg width="' + ukuran + '" height="' + ukuran + '" viewBox="0 0 160 160" role="img" aria-label="Maskot PausePay: ' + mood + '">';

  // telinga
  s += '<circle cx="42" cy="42" r="24" fill="' + bulu + '"/>';
  s += '<circle cx="118" cy="42" r="24" fill="' + bulu + '"/>';
  s += '<circle cx="42" cy="42" r="12" fill="' + gelap + '"/>';
  s += '<circle cx="118" cy="42" r="12" fill="' + gelap + '"/>';

  // kepala & pipi
  s += '<ellipse cx="80" cy="86" rx="58" ry="55" fill="' + bulu + '"/>';
  s += '<ellipse cx="80" cy="102" rx="32" ry="26" fill="' + moncong + '"/>';

  // pipi merona
  var opasitas = mood === "senang" ? 0.55 : 0.3;
  s += '<ellipse cx="36" cy="100" rx="10" ry="6" fill="#F28A7A" opacity="' + opasitas + '"/>';
  s += '<ellipse cx="124" cy="100" rx="10" ry="6" fill="#F28A7A" opacity="' + opasitas + '"/>';

    if (mood === "tenang") {
    s += '<circle cx="58" cy="82" r="7" fill="#2B2320"/>';
    s += '<circle cx="102" cy="82" r="7" fill="#2B2320"/>';
    s += '<circle cx="60.5" cy="79.5" r="2.2" fill="#fff"/>';
    s += '<circle cx="104.5" cy="79.5" r="2.2" fill="#fff"/>';
    s += '<ellipse cx="80" cy="102" rx="9" ry="6.5" fill="#2B2320"/>';
    s += '<path d="M72 112 Q80 119 88 112" stroke="#2B2320" stroke-width="3.5" stroke-linecap="round" fill="none"/>';
  } else if (mood === "senang") {
    s += '<path d="M49 84 Q58 73 67 84" stroke="#2B2320" stroke-width="4.5" stroke-linecap="round" fill="none"/>';
    s += '<path d="M93 84 Q102 73 111 84" stroke="#2B2320" stroke-width="4.5" stroke-linecap="round" fill="none"/>';
    s += '<ellipse cx="80" cy="102" rx="9" ry="6.5" fill="#2B2320"/>';
    s += '<path d="M66 110 Q80 128 94 110 Z" fill="#2B2320"/>';
    s += '<path d="M73 118 Q80 123 87 118 Q80 126 73 118 Z" fill="#F28A7A"/>';
  } else if (mood === "waspada") {
    s += '<path d="M48 70 L67 78" stroke="#2B2320" stroke-width="4" stroke-linecap="round"/>';
    s += '<path d="M112 70 L93 78" stroke="#2B2320" stroke-width="4" stroke-linecap="round"/>';
    s += '<circle cx="58" cy="86" r="7.5" fill="#fff"/>';
    s += '<circle cx="102" cy="86" r="7.5" fill="#fff"/>';
    s += '<circle cx="58" cy="86" r="4.5" fill="#2B2320"/>';
    s += '<circle cx="102" cy="86" r="4.5" fill="#2B2320"/>';
    s += '<ellipse cx="80" cy="102" rx="9" ry="6.5" fill="#2B2320"/>';
    s += '<path d="M72 117 Q80 112 88 117" stroke="#2B2320" stroke-width="3.5" stroke-linecap="round" fill="none"/>';
    s += '<path d="M126 60 Q132 70 126 74 Q120 70 126 60 Z" fill="#8FD3F4"/>';
  } else { // sedih
    s += '<path d="M48 84 Q58 90 68 84" stroke="#2B2320" stroke-width="4" stroke-linecap="round" fill="none"/>';
    s += '<path d="M92 84 Q102 90 112 84" stroke="#2B2320" stroke-width="4" stroke-linecap="round" fill="none"/>';
    s += '<circle cx="58" cy="92" r="4" fill="#2B2320"/>';
    s += '<circle cx="102" cy="92" r="4" fill="#2B2320"/>';
    s += '<ellipse cx="80" cy="102" rx="9" ry="6.5" fill="#2B2320"/>';
    s += '<path d="M73 118 Q80 111 87 118" stroke="#2B2320" stroke-width="3.5" stroke-linecap="round" fill="none"/>';
    s += '<path d="M48 100 Q52 108 48 111 Q44 108 48 100 Z" fill="#8FD3F4"/>';
  }

  s += "</svg>";
  return s;
}

/* Petakan status keuangan ke ekspresi maskot. */
function moodDariStatus(status) {
  if (status === "aman") return "senang";
  if (status === "waspada") return "waspada";
  return "sedih";
}

/* ------------------- Ikon SVG ------------------- */

/* Kembalikan string SVG ikon sederhana (stroke, 24x24). */
function ikon(nama, ukuran) {
  ukuran = ukuran || 22;
  var buka = '<svg width="' + ukuran + '" height="' + ukuran + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var tutup = "</svg>";
  var isi = {
    rumah: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
    vault: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="12" cy="12" r="4"/><path d="M12 10v4M10 12h4"/>',
    kartu: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6.5 15h4"/>',
    hadiah: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8c-2-4-6-4-6-1.5S9 8 12 8ZM12 8c2-4 6-4 6-1.5S15 8 12 8Z"/>',
    setelan: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.1-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.1 1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.01a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.01a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z"/>',
    kilau: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    lonceng: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    dompet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><rect x="3" y="7" width="18" height="13" rx="2.5"/><circle cx="16.5" cy="13.5" r="1.2" fill="currentColor"/>',
    sampah: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M13.5 6.5 17.5 10.5"/>',
    cek: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    hati: '<path d="M12 20s-7-4.4-9-8.5C1.4 8.3 3.6 5 6.8 5 8.8 5 10.6 6.2 12 8c1.4-1.8 3.2-3 5.2-3C20.4 5 22.6 8.3 21 11.5 19 15.6 12 20 12 20Z"/>',
    silang: '<path d="M6 6l12 12M18 6 6 18"/>',
    panah: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    peringatan: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 10v4M12 17.5v.1"/>'
  };
  return buka + (isi[nama] || "") + tutup;
}

/* ------------------- Bantuan halaman ------------------- */

/* Tandai menu navigasi yang sedang aktif. Dipanggil setelah halaman dimuat. */
function tandaiNavAktif() {
  var halaman = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav]").forEach(function (el) {
    if (el.getAttribute("data-nav") === halaman) {
      el.classList.add("aktif");
    }
  });
}

/* Halaman yang butuh onboarding: kalau belum, lempar ke onboarding.html */
function cekOnboarding() {
  var data = muatData();
  if (!data.onboarded) {
    window.location.replace("onboarding.html");
    return false;
  }
  return true;
}

/* Terapkan preferensi kurangi animasi ke elemen <html>. */
function terapkanKurangiAnimasi() {
  var data = muatData();
  document.documentElement.classList.toggle("kurangi-animasi", !!data.kurangiAnimasi);
}