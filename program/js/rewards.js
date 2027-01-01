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
   })