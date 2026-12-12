# Native Google Sheets Demo — V2.5.10

Halaman: `project-integrated-management.html`.

- 35 modul dengan pemetaan GID dari `assets/js/integrated-catalog.js`.
- Native viewer Google Sheets (`htmlview`) dan tautan langsung per sheet.
- Dropdown mengganti iframe; tombol muat ulang membuka kembali modul aktif.
- 6 cuplikan Apps Script untuk dokumentasi, bukan kode yang dieksekusi oleh website.
- Layout, navigasi Previous/Next, dan tag keahlian mengikuti template project.
- Bahasa Indonesia dan Inggris.

## Deployment

Unggah isi paket ke root repository GitHub Pages. Pertahankan `CNAME` dan konfigurasi deployment yang ada. Tidak perlu menjalankan Apps Script atau server backend untuk website.

Akses viewer mengikuti izin Google Sheets. Pastikan semua data yang dapat diakses pengunjung sudah layak dipublikasikan, termasuk arsip dan hidden sheet. Jangan unggah kode produksi, Sync Engine privat, atau laporan audit. Tampilan iframe dan perpindahan modul perlu dicek di browser setelah deployment; dokumentasi ini tidak merupakan sertifikasi sanitasi atau bukti deployment live.

V2.5.10 memindahkan konfigurasi katalog ke folder JavaScript yang sudah ada dan memperbarui referensi HTML serta dokumentasi. Seluruh 35 modul, ID demo, GID, dan fungsi viewer tetap sama.
