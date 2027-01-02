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