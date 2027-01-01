/* ============================================================
   PausePay — logika halaman Habit & Reward
   Poin hemat, pencapaian harian, dan tukar voucer simulasi.
   ============================================================ */

(function () {
    if (!cekOnboarding()) return;

    var data = muatData();

    // Katalog voucer (simulasi, bukan produk nyata).
    var VOUCER = [
        { id: "v-rdn", nama: "Reksa dana uang Rp5.000", emoji: "💵", biaya: 100, deskripsi: "Simulasi: alihkan Rp5.000 ke reksa dana pasar uang." },
        { id: "v-sbn", nama: "SBN ritel Rp25.000", emoji: "🏦", biaya: 300, deskripsi: "Simulasi: sisihkan Rp25.000 untuk SBN ritel." },
        { id: "v-saham", nama: "Saham starter Rp10.000", emoji: "💹", biaya: 250, deskripsi: "Simulasi: belajar investasi saham dari Rp10.000." }
    ];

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
    tandaiNavAktif();
    terapkanKurangiAnimasi();

    document.getElementById("maskot-sisi").innerHTML = maskot("senang", 40, "#E8A26D");
    document.getElementById("maskot-kepala").innerHTML = maskot("senang", 34, "#E8A26D");
    document.getElementById("maskot-pesan").innerHTML = maskot("senang", 44);
    document.getElementById("poin-kepala").textContent = data.poin + " poin";
    document.getElementById("teks-pesan").textContent = "Nahan diri itu keren, lho.";
    document.getElementById("maskot-senang").innerHTML = maskot("senang", 72);

    // ---------- Render ---------
    function renderSemua() {
        // Poin
        document.getElementById("nilai-poin").textContent = data.poin;
        document.getElementById("poin-kepala").textContent = data.poin + " poin";

        // Statistik menahan diri
        var batalTotal = data.riwayatJeda.filter(function (c) { return c.hasil === "batal"; }).length;
        var uangDitahan = data.riwayatJeda
            .filter(function (c) { return c.hasil === "batal"; })
            .reduce(function (s, c) { return s + c.harga; }, 0);
        document.getElementById("teks-nahan").textContent = "Kamu udah nahan diri " + batalTotal + "×";
        document.getElementById("teks-total-nahan").innerHTML =
            "Total ± <strong class='tnum'>" + uangDitahan.toLocaleString("id-ID") + "</strong> rupiah yang berhasil kamu tahan. Nggak buru-buru itu keren.";

        // Pencapaian harian
        var hariIni = todayISO();
        var tercapai = data.capaian.some(function (a) { return a.tanggal === hariIni; });
        document.getElementById("judul-capaian").textContent = tercapai ? "Tercapai hari ini ✓" : "Belum tercapai hari ini";
        var lencana = document.getElementById("lencana-capaian");
        lencana.className = "lencana " + (tercapai ? "lencana-aman" : "");
        lencana.innerHTML = (tercapai ? ikon("cek", 13) + " " : "") + (tercapai ? "Sudah dicap" : "Menunggu");

        var daftarCapaian = document.getElementById("daftar-capaian");
        daftarCapaian.innerHTML = "";
        if (data.capaian.length === 0) {
            var liKosong = document.createElement("li");
            liKosong.className = "kotak-kosong";
            liKosong.textContent = "Belum ada cap. Mulai dengan menahan satu barang di Vault 🌱";
            daftarCapaian.appendChild(liKosong);
        } else {
            data.capaian.forEach(function (a) {
                var li = document.createElement("li");
                li.className = "baris-capaian";
                li.innerHTML =
                    '<span class="emoji">' + a.emoji + '</span>' +
                    '<span class="label">' + a.label + '</span>' +
                    '<span class="tanggal">' + a.tanggal + "</span>";
                daftarCapaian.appendChild(li);
            });
        }

        // Voucer
        document.getElementById("teks-simulasi").innerHTML =
            '<span class="ikon-kilau">' + ikon("kilau", 14) + '</span> Voucer hanya simulasi — tidak membuka akun atau transaksi nyata.';

        var daftarVoucer = document.getElementById("daftar-voucer");
        daftarVoucer.innerHTML = "";
        VOUCER.forEach(function (v) {
            var bisa = data.poin >= v.biaya;
            var kartu = document.createElement("div");
            kartu.className = "kartu baris-voucer";
            kartu.innerHTML =
                '<span class="emoji">' + v.emoji + '</span>' +
                '<div class="info"><p class="nama">' + v.nama + '</p><p class="deskripsi">' + v.deskripsi + "</p></div>" +
                '<div class="kanan"><p class="tnum biaya">' + v.biaya + " poin</p>" +
                '<button class="tombol tombol-honey tombol-kecil" ' + (bisa ? "" : "disabled") + ' data-id="' + v.id + '">Tukar</button></div>';
            daftarVoucer.appendChild(kartu);

            kartu.querySelector("button").addEventListener("click", function () { tukar(v); });
        });

        document.getElementById("poin-ditukar").textContent = data.poinDitukar;
    }

    function tukar(v) {
        if (data.poin < v.biaya) return;
        data.poin -= v.biaya;
        data.poinDitukar += v.biaya;
        simpanData(data);
        renderSemua();

        // Notifikasi
        var notif = document.getElementById("notifikasi");
        notif.hidden = false;
        notif.innerHTML =
            '<p class="judul">' + ikon("cek", 18) + ' Voucer "' + v.nama + '" ditukar! </p>' +
            '<p class="isi">Ini hanya perayaan keberhasilanmu menahan diri.</p>';
        clearTimeout(window._notifTimeout);
        window._notifTimeout = setTimeout(function () { notif.hidden = true; }, 3500);
    }

    renderSemua();
})();