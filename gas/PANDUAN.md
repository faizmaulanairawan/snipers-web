# PANDUAN — Database Spreadsheet untuk SNIPERS Web

SNIPERS memakai **Google Spreadsheet sebagai database**, lewat Apps Script —
persis rancangan aplikasi Android-nya (menu Sinkronisasi Spreadsheet / GAS).
Yang memasang script ini adalah pemilik akun Google (Anda), ±5 menit.
Sesudah itu website di Cloudflare membaca/menulis data ke Spreadsheet Anda,
jadi data sama di semua HP/komputer.

## Langkah 1 — Buat Spreadsheet

1. Buka https://sheets.google.com → **Blank spreadsheet**
2. Ganti namanya jadi: `SNIPERS Database`
3. Biarkan kosong — sheet Pegawai, Layanan, Bezeting, Plt, Holidays, Config,
   dan Log dibuat otomatis oleh script saat sinkronisasi pertama.

## Langkah 2 — Pasang Apps Script

1. Di Spreadsheet itu: menu **Extensions → Apps Script**
2. Hapus semua isi editor (`myFunction` dsb.)
3. **Paste seluruh isi file `Code.gs`** (file pendamping panduan ini)
4. Baris `SECRET_KEY`: ganti `SIASN-SECRET-2026` dengan kunci buatan Anda
   sendiri (bebas, mis. campuran huruf+angka), lalu **Save** (ikon disket)

## Langkah 3 — Deploy sebagai Web App

1. Klik **Deploy → New deployment**
2. Klik ikon gir → pilih **Web app**
3. Isi:
   - Description: `SNIPERS API`
   - **Execute as: Me**
   - **Who has access: Anyone**  ← wajib, supaya website bisa memanggil
4. Klik **Deploy** → **Authorize access** → pilih akun Google Anda →
   bila muncul peringatan "Google hasn't verified this app", klik
   **Advanced → Go to project (safe)** → **Allow**
   (ini script Anda sendiri di akun Anda sendiri, jadi aman)
5. Salin **Web app URL** yang berakhiran `/exec`
   (bentuknya: `https://script.google.com/macros/s/AKfyc.../exec`)

> Setiap kali isi Code.gs diubah, ulangi: **Deploy → Manage deployments →
> Edit → Version: New version → Deploy**, supaya URL tetap sama.

## Langkah 4 — Sambungkan ke Website

1. Buka SNIPERS Web → **Pusat Utilitas → Sinkronisasi Spreadsheet**
2. Aktifkan sinkronisasi, tempel **URL /exec** tadi
3. Isi **Secret Key** sama persis dengan di Code.gs
4. Klik **Tes Koneksi (Ping)** — harus muncul "Koneksi Web App GAS aktif!"
5. Klik **Sinkronkan (Push)** untuk mengirim 100 data pegawai dsb.
   ke Spreadsheet pertama kali. Untuk mengambil data dari Spreadsheet
   ke perangkat lain, pakai **Tarik Data (Pull)**.

## Catatan

- Spreadsheet adalah sumber data bersama; website tetap bisa dipakai
  offline — perubahan tersimpan lokal dulu, lalu disinkronkan saat online.
- Secret Key jangan dibagikan ke orang lain: siapa pun yang punya URL +
  kunci bisa membaca/menulis database.
- Kuota Apps Script gratis: ±20.000 pemanggilan URL/hari — jauh di atas
  kebutuhan satu kantor.
