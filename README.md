# PausePay — Jeda Sebelum Bayar

> "Rem darurat" belanja impulsif & pengontrol PayLater untuk Gen Z Indonesia (18–27 tahun).

Website ini adalah implementasi **prototipe interaktif** dari proposal `proposal_pausepay.md`.
Gagasan utamanya: PausePay **tidak melarang membeli**, tetapi memberi ruang jeda agar
keputusan diambil secara sadar — bukan karena FOMO, diskon, atau kemudahan PayLater.

Semua data berupa **simulasi** dan disimpan di `localStorage`. Tidak ada backend, tidak ada
integrasi pihak ketiga, dan bukan penasihat keuangan.

---

## ✨ Fitur & modul

| Modul | Rute | Isi |
| --- | --- | --- |
| Landing | `/` | Masalah, cara kerja, empat modul, CTA "Coba sekarang" |
| Onboarding | `/onboarding` | Nama, penghasilan per jam / bulanan, saldo, dana sisih, limit PayLater (bisa dilewati) |
| Dashboard | `/dashboard` | Saldo aman, sisa limit, grafik emosi belanja, status kesehatan, maskot reaktif, tagihan terdekat |
| Cooling-Off Vault | `/vault` | Fitur utama: input barang → konversi jam kerja → visual dampak → timer 15 menit → batal/wishlist/beli |
| PayLater Hub | `/paylater` | Tambah/ubah/hapus/tandai lunas tagihan, rekap lintas platform, kalender jatuh tempo, pengingat H-7/H-3/H-1/lewat tempo |
| Habit & Reward | `/rewards` | Pencapaian harian, poin hemat, penukaran voucer investasi mini (simulasi) |
| Pengaturan | `/settings` | Profil, penghasilan, limit, kurangi animasi, reset data |

## 🧭 Alur Cooling-Off Vault

1. Masukkan nama, tautan produk (opsional), harga, dan metode bayar (saldo/PayLater).
2. Lihat konversi: **"Barang ini setara X jam kerja kamu"**.
3. Lihat visual dampak: saldo aman & sisa limit **sebelum vs sesudah** membeli.
4. Timer **15 menit** berjalan dengan animasi menenangkan + pesan maskot; tombol beli nonaktif.
5. Timer disimpan sebagai **waktu selesai** (`endsAt`), jadi tetap akurat setelah refresh/tutup halaman.
6. Setelah selesai: **Batalkan** (+50 poin, maskot senang) · **Simpan ke wishlist** · **Tetap beli**
   (catat pengeluaran + label emosi, tanpa penghakiman).
7. Hasil langsung memperbarui Dashboard & Reward.

> **Mode demo:** buka `/?demo=1` untuk mempersingkat timer menjadi **15 detik** (untuk presentasi).

## ⚙️ Aturan hitung (di `src/core/constants/rules.ts`)

- Jam kerja = harga ÷ penghasilan per jam.
- Saldo aman = saldo − dana disisihkan − tagihan belum lunas yang jatuh tempo dalam 30 hari.
- Sisa limit = total limit − tagihan PayLater belum lunas.
- Status: **Aman** · **Waspada** (sisa limit < 30% atau saldo aman menipis) · **Bahaya** (saldo aman ≤ 0 atau ada tagihan lewat tempo).
- Poin: **50** per pembelian dibatalkan setelah timer selesai, sekali per barang.

## 🛠️ Teknologi & struktur

React · TypeScript · Vite · Tailwind CSS v4 · React Router.
Struktur **feature-first** dengan lapisan `data` / `domain` / `presentation`:

```
src/
├── core/
│   ├── constants/   # rules.ts (aturan hitung), types.ts, sample.ts (data Nadia)
│   ├── utils/       # format rupiah, jam kerja, tanggal, id, storage
│   └── components/  # Button, Card, Badge, Field, Mascot (SVG 4 ekspresi), icons
├── features/
│   ├── dashboard/        # domain: saldo aman, status, grafik emosi
│   ├── cooling_off/      # domain: timer & konversi jam kerja; presentation: Vault
│   ├── paylater_tracker/ # domain: kalender & pengingat
│   ├── habit_reward/     # domain: voucer & pencapaian
│   ├── landing/  onboarding/  settings/
└── app/            # App.tsx (router), AppShell (sidebar + bottom nav), store (localStorage)
```

## 🚀 Menjalankan

```bash
npm install
npm run dev       # pengembangan
npm run build     # produksi (tsc + vite build)
npm run preview   # pratinjau hasil build
```

## ♿ Aksesibilitas

- Kontras mengikuti **WCAG 2.1 AA**; status tidak hanya dibedakan lewat warna (selalu ada ikon/teks).
- Dapat dioperasikan penuh dengan **keyboard**; fokus terlihat jelas; ada *skip link*.
- Menghormati `prefers-reduced-motion` dan pengaturan **"Kurangi animasi"** di halaman Pengaturan.
- Label, `aria-describedby`, `role="timer"`, `aria-live`, dan `aria-checked` pada elemen interaktif.

## 📝 Catatan

- Data contoh persona **"Nadia"** (21 th, mahasiswa dengan kerja paruh waktu, 2 layanan PayLater)
  dapat dimuat dari halaman Pengaturan.
- Voucer investasi mini dan seluruh angka adalah **simulasi konsep** — bukan produk keuangan nyata.
#