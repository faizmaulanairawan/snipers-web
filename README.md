# SNIPERS Web

**SNIPERS — System Information Personel**: versi website dari aplikasi Android
SNIPERS (repo `appsmobile`), untuk otomatisasi layanan kepegawaian ASN:
KP, KGB, PPPK, pensiun, SLKS, bezeting ABK, Plt/Plh, SK PDF & TTE QR.

- `index.html` — aplikasi web satu file (client-side), dideploy ke
  Cloudflare Pages dari repo ini.
- Database bersama memakai **Google Spreadsheet** lewat Apps Script —
  kode server dan panduan pasang ada di folder `gas/`
  (`gas/Code.gs`, `gas/PANDUAN.md`). Di dalam aplikasi: Pusat Utilitas →
  Sinkronisasi Spreadsheet.
- Tanpa sinkronisasi, data tersimpan lokal di browser (localStorage)
  dengan data awal 100 personel Puslapbinkuhan Kemhan.
