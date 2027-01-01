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
    }
})