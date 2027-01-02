/* ============================================================
   PausePay — logika halaman Vault (cooling-off)
   Timer jeda 15 menit, form barang, dan hasil keputusan.
   ============================================================ */
(function () {
  if (!cekOnboarding()) return;
  var data = muatData();
  var sesi = muatSesi();
  // Mode demo: tambahkan ?demo=1 di URL supaya timer cuma 15 detik.
  var demo = new URLSearchParams(window.location.search).has("demo");
  var durasiDetik = demo ? DURASI_JEDA_DEMO : DURASI_JEDA;

    // ---------- Elemen ---------
  var el = {
    panelTimer: document.getElementById("panel-timer"),
    panelSelesai: document.getElementById("panel-selesai"),
    panelForm: document.getElementById("panel-form"),
    panelRiwayat: document.getElementById("panel-riwayat"),
    maskotTimer: document.getElementById("maskot-timer"),
    maskotSelesai: document.getElementById("maskot-selesai"),
    judulTimer: document.getElementById("judul-timer"),
    deskripsiTimer: document.getElementById("deskripsi-timer"),
    angkaTimer: document.getElementById("angka-timer"),
    pesanTimer: document.getElementById("pesan-timer"),
    tombolPilih: document.getElementById("tombol-pilih"),
    tombolBatalkanJeda: document.getElementById("tombol-batalkan-jeda"),
    deskripsiSelesai: document.getElementById("deskripsi-selesai"),
    tombolBatal: document.getElementById("tombol-batal"),
    tombolWishlist: document.getElementById("tombol-wishlist"),
    tombolBeli: document.getElementById("tombol-beli"),
    namaBarang: document.getElementById("nama-barang"),
    tautan: document.getElementById("tautan"),
    harga: document.getElementById("harga"),
    grupMetode: document.getElementById("grup-metode"),
    kotakJamKerja: document.getElementById("kotak-jam-kerja"),
    jamKerja: document.getElementById("jam-kerja"),
    gridDampak: document.getElementById("grid-dampak"),
    dampakSaldo: document.getElementById("dampak-saldo"),
    dampakLimit: document.getElementById("dampak-limit"),
    saldoSebelum: document.getElementById("saldo-sebelum"),
    saldoSesudah: document.getElementById("saldo-sesudah"),
    panahSaldo: document.getElementById("panah-saldo"),
    selisihSaldo: document.getElementById("selisih-saldo"),
    limitSebelum: document.getElementById("limit-sebelum"),
    limitSesudah: document.getElementById("limit-sesudah"),
    panahLimit: document.getElementById("panah-limit"),
    selisihLimit: document.getElementById("selisih-limit"),
    tombolMulaiJeda: document.getElementById("tombol-mulai-jeda"),
    daftarRiwayat: document.getElementById("daftar-riwayat")
  };

    var metode = "saldo";
  var intervalTimer = null;
  var sesiAktif = sesi;
  // ---------- Ikon & navigasi ---------
  var isiIkon = {
    "ikon-nav-dashboard": ["rumah", 20], "ikon-nav-vault": ["vault", 20],
    "ikon-nav-paylater": ["kartu", 20], "ikon-nav-rewards": ["hadiah", 20],
    "ikon-nav-settings": ["setelan", 20],
    "ikon-bawah-dashboard": ["rumah", 21], "ikon-bawah-vault": ["vault", 21],
    "ikon-bawah-paylater": ["kartu", 21], "ikon-bawah-rewards": ["hadiah", 21],
    "ikon-bawah-settings": ["setelan", 21]
  };

  Object.keys(isiIkon).forEach(function (id) {
    var node = document.getElementById(id);
    if (node) node.innerHTML = ikon(isiIkon[id][0], isiIkon[id][1]);
  });

   });
  document.getElementById("ikon-mulai-jeda").innerHTML = ikon("jam", 20);
  document.getElementById("ikon-batal").innerHTML = ikon("silang", 18);
  document.getElementById("ikon-wishlist").innerHTML = ikon("hati", 18);
  tandaiNavAktif();
  terapkanKurangiAnimasi();

   // Maskot & poin shell
  document.getElementById("maskot-sisi").innerHTML = maskot("tenang", 40, "#E8A26D");
  document.getElementById("maskot-kepala").innerHTML = maskot("tenang", 34, "#E8A26D");
  document.getElementById("maskot-pesan").innerHTML = maskot("tenang", 44);
  document.getElementById("poin-kepala").textContent = data.poin + " poin";
  document.getElementById("teks-pesan").textContent = "Tarik napas dulu sebelum checkout, ya.";

// ---------- Hitung harga & dampak ----------
function hargaSekarang() { return angkaDariTeks(el.harga.value); }

 function perbaruiForm() {
    var harga = hargaSekarang();
    var perJam = data.penghasilanPerJam || 0;
    var siap = el.namaBarang.value.trim().length > 0 && harga > 0;
    // Konversi jam kerja
    if (harga > 0 && perJam > 0) {
      el.kotakJamKerja.hidden = false;
      el.jamKerja.textContent = formatJam(hargaKeJamKerja(harga, perJam));
    } else {
      el.kotakJamKerja.hidden = true;
    }
    // Dampak ke saldo & limit
    if (harga > 0) {
      el.gridDampak.hidden = false;
      var amanSebelum = saldoAman(data);
      var limitSebelum = sisaLimit(data);
      el.saldoSebelum.textContent = formatRupiah(amanSebelum);
      el.limitSebelum.textContent = formatRupiah(limitSebelum);
      // saldo terdampak hanya jika bayar pakai saldo
      var pakaiSaldo = metode === "saldo";
      el.dampakSaldo.classList.toggle("terdampak", pakaiSaldo);
      el.panahSaldo.hidden = !pakaiSaldo;
      el.selisihSaldo.hidden = !pakaiSaldo;
      if (pakaiSaldo) {
        el.saldoSesudah.textContent = formatRupiah(amanSebelum - harga);
        el.selisihSaldo.textContent = "− " + formatRupiah(harga) + " dari saldo aman";
      }
      var pakaiPaylater = metode === "paylater";
      el.dampakLimit.classList.toggle("terdampak", pakaiPaylater);
      el.panahLimit.hidden = !pakaiPaylater;
      el.selisihLimit.hidden = !pakaiPaylater;
      if (pakaiPaylater) {
        el.limitSesudah.textContent = formatRupiah(Math.max(0, limitSebelum - harga));
        el.selisihLimit.textContent = "− " + formatRupiah(harga) + " dari sisa limit";
      }
    } else {
      el.gridDampak.hidden = true;
    }

     el.tombolMulaiJeda.disabled = !siap;
  }
  // ---------- Mulai jeda ---------
  function mulaiJeda() {
    var harga = hargaSekarang();
    if (!el.namaBarang.value.trim() || harga <= 0) return;
    sesiAktif = {
      id: buatId("c"),
      nama: el.namaBarang.value.trim(),
       url: el.tautan.value.trim(),
      harga: harga,
      metode: metode,
      mulai: Date.now(),
      selesai: Date.now() + durasiDetik * 1000
    };
    simpanSesi(sesiAktif);
    tampilkanTimer();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  // ---------- Tampilkan panel ---------
  function tampilkanTimer() {
    el.panelTimer.hidden = false;
    el.panelSelesai.hidden = true;
    el.panelForm.hidden = true;
    el.panelRiwayat.hidden = true;
    el.maskotTimer.innerHTML = maskot("tenang", 84);
    el.deskripsiTimer.innerHTML =
      "<strong>" + sesiAktif.nama + "</strong> — <span class='tnum'>" + formatRupiah(sesiAktif.harga) + "</span>. Kamu nggak harus buru-buru memutuskan.";
    jalankanTimer();
  }

  function tampilkanSelesai() {
    el.panelTimer.hidden = true;
    el.panelSelesai.hidden = false;
    el.panelForm.hidden = true;
    el.panelRiwayat.hidden = true;
    el.maskotSelesai.innerHTML = maskot("tenang", 96);
    el.deskripsiSelesai.innerHTML =
      "<strong>" + sesiAktif.nama + "</strong> — <span class='tnum'>" + formatRupiah(sesiAktif.harga) + "</span>. Sekarang keputusan ada di tanganmu.";
  }

   function tampilkanForm() {
    el.panelTimer.hidden = true;
    el.panelSelesai.hidden = true;
    el.panelForm.hidden = false;
    tampilkanRiwayat();
  }

  function tampilkanRiwayat() {
    var riwayat = data.riwayatJeda;
    if (riwayat.length > 0) {
      el.panelRiwayat.hidden = false;
      el.daftarRiwayat.innerHTML = "";
      riwayat.slice(0, 5).forEach(function (item) {
        var hasil = "";
        if (item.hasil === "batal") hasil = '<span class="lencana lencana-aman">' + ikon("cek", 14) + " Dibatalkan</span>";
        else if (item.hasil === "wishlist") hasil = '<span class="lencana lencana-grape">' + ikon("hati", 14) + " Wishlist</span>";
        else hasil = '<span class="lencana">Dibeli</span>';
        var li = document.createElement("li");
        li.className = "baris-riwayat";
        li.innerHTML =
          '<div><p class="nama">' + item.nama + '</p><p class="tnum jumlah">' + formatRupiah(item.harga) + "</p></div>" + hasil;
        el.daftarRiwayat.appendChild(li);
        });
    } else {
      el.panelRiwayat.hidden = true;
    }
  }

  // ---------- Timer ---------
  function jalankanTimer() {
    if (intervalTimer) clearInterval(intervalTimer);
    var svg = document.getElementById("svg-timer");
    var r = (180 - 12) / 2;
    var keliling = 2 * Math.PI * r;
    svg.innerHTML =
      '<circle cx="90" cy="90" r="' + r + '" fill="none" stroke="var(--cream-200)" stroke-width="12"/>' +
      '<circle id="busur" cx="90" cy="90" r="' + r + '" fill="none" stroke="var(--coral-500)" stroke-width="12" stroke-linecap="round" ' +
      'stroke-dasharray="0 ' + keliling + '" transform="rotate(-90 90 90)"/>';
    function tik() {
      var sekarang = Date.now();
      var totalMs = durasiDetik * 1000;
      var sisa = sesiAktif.selesai - sekarang;
      if (sisa <= 0) {
        clearInterval(intervalTimer);
        intervalTimer = null;
        document.getElementById("angka-timer").textContent = "00:00";
        document.getElementById("busur").setAttribute("stroke-dasharray", keliling + " " + keliling);
        el.judulTimer.textContent = "Jeda selesai!";
        el.maskotTimer.innerHTML = maskot("senang", 84);
        el.tombolPilih.disabled = false;
        el.tombolPilih.textContent = "Pilih langkahku";
        return;
      }
      var sisaDetik = Math.ceil(sisa / 1000);
      var menit = Math.floor(sisaDetik / 60);
      var detik = sisaDetik % 60;
      el.angkaTimer.textContent =
        String(menit).padStart(2, "0") + ":" + String(detik).padStart(2, "0");
      var berjalan = Math.min(totalMs, sekarang - sesiAktif.mulai);
      var progress = berjalan / totalMs;
      document.getElementById("busur").setAttribute(
        "stroke-dasharray",
        Math.round(keliling * progress) + " " + keliling
      );
      var idx = Math.floor((berjalan / 1000) / 4) % PESAN_TENANG.length;
      el.pesanTimer.textContent = "“" + PESAN_TENANG[idx] + "”";
    }
    tik();
    intervalTimer = setInterval(tik, 250);
  }

  // ---------- Hasil keputusan ---------
  function selesaikan(hasil) {
    var finalItem = {
      id: sesiAktif.id,
      nama: sesiAktif.nama,
      url: sesiAktif.url,
      harga: sesiAktif.harga,
      metode: sesiAktif.metode,
      mulai: sesiAktif.mulai,
      hasil: hasil
    };

    if (hasil === "batal") {
      var hariIni = todayISO();
      var sudahDicap = data.capaian.some(function (a) { return a.tanggal === hariIni; });
      data.poin += POIN_PER_BATAL;
      data.riwayatJeda.unshift(finalItem);
      if (!sudahDicap) {
        data.capaian.unshift({
          id: buatId("a"),
          label: "Menahan diri dari " + sesiAktif.nama,
          emoji: " ",
          tanggal: hariIni
        });
      }
      simpanData(data);
    } else if (hasil === "wishlist") {
      data.riwayatJeda.unshift(finalItem);
      data.wishlist.unshift({
        id: buatId("w"),
        nama: sesiAktif.nama,
        url: sesiAktif.url,
        harga: sesiAktif.harga,
        ditambah: Date.now()
      });
    }
    simpanData(data);
    } else if (hasil === "wishlist") {
      data.riwayatJeda.unshift(finalItem);
      data.wishlist.unshift({
        id: buatId("w"),
        nama: sesiAktif.nama,
        url: sesiAktif.url,
        harga: sesiAktif.harga,
        ditambah: Date.now()
      });
      simpanData(data);
    } else if (hasil === "beli") {
      // Tetap beli: catat pengeluaran. Label emosi diisi di halaman beli.html.
      data.riwayatJeda.unshift(finalItem);
      simpanData(data);
      simpanSesi(null);
      sessionStorage.setItem("pausepay-beli", JSON.stringify(sesiAktif));
      window.location.href = "beli.html";
      return;
    }
    simpanSesi(null);
    sesiAktif = null;
    data = muatData();
    tampilkanForm();
    window.scrollTo({ top: 0, behavior: "smooth" });
   }

   // ---------- Event ---------
  el.namaBarang.addEventListener("input", perbaruiForm);
  el.tautan.addEventListener("input", perbaruiForm);
  el.harga.addEventListener("input", perbaruiForm);
  el.tombolMulaiJeda.addEventListener("click", mulaiJeda);
  el.grupMetode.querySelectorAll("button").forEach(function (tombol) {
    tombol.addEventListener("click", function () {
      metode = tombol.getAttribute("data-metode");
      el.grupMetode.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("aktif", b === tombol);
      });
      perbaruiForm();
    });
  });

  el.tombolBatalkanJeda.addEventListener("click", function () {
    if (intervalTimer) clearInterval(intervalTimer);
    simpanSesi(null);
    sesiAktif = null;
    tampilkanForm();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  el.tombolPilih.addEventListener("click", function () {
    if (!el.tombolPilih.disabled) tampilkanSelesai();
  });
  el.tombolBatal.addEventListener("click", function () { selesaikan("batal"); });
  el.tombolWishlist.addEventListener("click", function () { selesaikan("wishlist"); });
  el.tombolBeli.addEventListener("click", function () { selesaikan("beli"); });

  // ---------- Keadaan awal ---------
  // Kalau ada sesi tersimpan dan belum selesai -> lanjut timer.
  if (sesiAktif && Date.now() < sesiAktif.selesai) {
    tampilkanTimer();
  } else if (sesiAktif && Date.now() >= sesiAktif.selesai) {
    // Sesi sudah selesai saat halaman dibuka -> tampilkan ringkasan.
    tampilkanSelesai();
  } else {
    tampilkanForm();
  }
  perbaruiForm();
})();