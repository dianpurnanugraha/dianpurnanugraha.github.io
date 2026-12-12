# Portofolio — Dian Purna Nugraha, S.Kom.

Website portofolio statis bilingual (Indonesia / English) untuk menampilkan profil, pengalaman, layanan, keahlian, proyek, Insight, dan kontak profesional sebagai **E-commerce Operations & Business Operations Specialist**.

**Website:** [dianpurnanugraha.my.id](https://dianpurnanugraha.my.id) · **Rilis paket:** V2.7.2

## Ringkasan

- 23 proyek aktif dalam 6 kategori; 5 proyek sistem lama dikonsolidasikan menjadi 1 Flagship Project.
- 10 artikel Insight.
- 35 pilihan modul Google Sheets pada Live Demo native.
- 6 modul Automation Showcase dengan cuplikan Google Apps Script.
- Desain responsif, navigasi antarproyek, dan pilihan bahasa ID/EN.

## Free Business Tools

[Tools](tools.html) berisi enam aplikasi lokal dengan navigasi tab (satu aplikasi tampil pada satu waktu; input dan hasil dipertahankan saat berpindah tab dalam halaman): Profit Calculator, ROAS Simulator, Invoice/Delivery Note/Quotation (print/PDF), Inventory (localStorage + CSV), Data Converter (CSV/TSV UTF-8), Barcode Code 39 & QR Code ASCII (SVG). Tarif manual, hasil estimasi. XLSX harus dikonversi ke CSV dahulu. Tidak ada backend Tools; inventaris tidak sinkron antarperangkat. QR encoder MIT/Apache attribution: `assets/js/qr-encoder.js` dan `assets/js/QR-LICENSE.txt`.

[Personal Portfolio & Business Tools](project-portfolio-development.html) mendokumentasikan pengembangan website dan aplikasi dengan template project standar (tantangan, proses, hasil, live demo, tag, navigasi, dan CTA).

## Flagship Projects

**[Crop to Crown: Rise to Riches](project-crop-to-crown.html)** — game Roblox dalam pengembangan alpha, enam profesi, dokumentasi gameplay dan roadmap, serta contoh Luau ilustratif. [Main di Roblox](https://play.roblox.com/games/start?placeId=94307591518687) · [Halaman resmi game](https://www.roblox.com/id/games/94307591518687/Crop-to-Crown-Rise-to-Riches) · Place ID: `94307591518687`. Screenshot/video asli belum disertakan.

### Integrated E-Commerce & Financial Management System

**[Integrated E-Commerce & Financial Management System](project-integrated-management.html)**

Sistem manajemen bisnis terintegrasi untuk penjualan marketplace, pembelian, persediaan, keuangan, retur, rekonsiliasi, iklan, serta closing bulanan. Halaman ini memperlihatkan arsitektur, proses, dampak, demo spreadsheet dan dokumentasi otomatisasi.

### Live Demo Google Sheets

Viewer native Google Sheets memakai iframe, bukan tabel HTML pengganti. Pengunjung dapat memilih 35 modul, membuka sheet terkait, dan memuat ulang tampilan. Akses mengikuti izin Google Sheets; tampilan bergantung pada ketersediaan layanan Google dan konfigurasi browser. Website tidak mengedit spreadsheet.

| Kelompok | Modul |
|---|---|
| Dashboard | All Data |
| Finance | Modal, Rincian Modal, Neraca, Cash, Operational, Operational Manual |
| Inventory | Stock, Purchase, Purchase Harian, Stockin Auto, Stockout Auto |
| Sales | Shopee Sales, Tiktok Sales, Lazada Sales, MD/Public Sales |
| Returns | Shopee Return, Kontrol Alur Retur, Audit Retur Otomatis, Alokasi Retur |
| Ads & Fees | Master Tarif Marketplace, Dashboard Iklan, Kontrol Iklan, Simulasi AFF & ADS, Biaya Affiliate |
| Reconciliation | Dana Masuk, Rekonsiliasi Dana, Kontrol Piutang Riil, Alokasi Modal Penjualan |
| Documents | Invoice, Surat Jalan |
| Audit & Closing | Audit Desember, Saldo Awal Desember, Kontrol Pembatalan Purchase, Referensi Perbandingan Bulanan |

### Google Apps Script — Automation Showcase

Enam area otomatisasi yang didokumentasikan:

- Marketplace Import Engine
- Inventory Automation
- Financial Reconciliation
- Smart Closing & Rollover
- Ads Intelligence
- Return & Data Validation

Cuplikan kode bersifat dokumentasi statis, tidak menjalankan Apps Script di browser. Kode dan trigger produksi maupun Sync Engine privat tidak diperlukan untuk membuka viewer. Jangan unggah kode produksi, file audit, atau data internal ke repository publik. Izin Viewer bukan bukti sanitasi; pemilik harus memastikan data, termasuk arsip dan sheet tersembunyi, layak dipublikasikan.

### Konsolidasi proyek lama

Lima URL lama tetap tersedia sebagai pengalihan ke Flagship Project:

| Halaman lama | Area pengganti |
|---|---|
| `project-sales-dashboard.html` | Dashboard / All Data |
| `project-finance-report.html` | Finance |
| `project-inventory-management.html` | Inventory |
| `project-sales-return-operations.html` | Sales & Returns |
| `project-invoice-delivery-note.html` | Documents |

## Struktur halaman utama

| File | Deskripsi |
|---|---|
| [`index.html`](index.html) | Halaman utama dan ringkasan profil |
| [`about.html`](about.html) | Profil dan nilai kerja |
| [`services.html`](services.html) | Layanan profesional |
| [`skill.html`](skill.html) | Kompetensi, skill, dan tools |
| [`experience.html`](experience.html) | Riwayat pengalaman kerja |
| [`project.html`](project.html) | Daftar 23 proyek dengan filter kategori |
| [`tools.html`](tools.html) | Enam aplikasi bisnis interaktif |
| [`insight.html`](insight.html) | Daftar artikel Insight |
| [`contact.html`](contact.html) | Kontak dan tautan sosial media |

## Daftar proyek aktif

### E-commerce

- [Optimasi Toko Shopee & TikTok Shop](project-shopee-tiktok.html)
- [Performa Program Pengiriman Kilat Shopee](project-express-shipping.html)

### Branding & Design

- [Desain Logo & Identitas Visual](project-logo-identitas.html)
- [Desain Artwork Kaos & Mockup DTG](project-kaos-dtg.html)
- [Desain Materi Promosi Cetak & Display](project-brosur.html)
- [Desain Katalog Produk Multi-Brand](project-katalog.html)
- [Desain Kemasan & Branding Multi-Brand](project-packaging.html)
- [Fotografi & Editing Produk](project-fotografi-produk.html)

### Digital Marketing

- [Kampanye Iklan Shopee Ads](project-ads-campaign.html)
- [Manajemen Program Affiliate Shopee (AMS)](project-affiliate-shopee.html)
- [Manajemen Flash Sale Toko](project-flashsale.html)
- [Kampanye Diskon Produk Shopee](project-discount-campaign.html)
- [Performa Konten Live & Video Shopee](project-live-video-content.html)
- [Produksi Konten Reels & Video](project-video-content.html)
- [Kampanye Voucher Toko Shopee](project-store-voucher.html)

### Reporting & Data

- [Integrated E-Commerce & Financial Management System](project-integrated-management.html)
- [Analisis Performa Penjualan Shopee](project-sales-performance.html)
- [Analisis Performa Produk Shopee](project-product-performance.html)
- [Analisis Tingkat Kunjungan Toko Shopee](project-traffic-analysis.html)

### Operations

- [Penyusunan SOP & Workflow Gudang](project-sop-workflow.html)
- [Sistem Bisnis & Dokumentasi Keanggotaan Mitra HCI](project-business-system.html)

## Artikel Insight

- [`insight-funnel-traffic-penjualan.html`](insight-funnel-traffic-penjualan.html)
- [`insight-voucher-promo-data.html`](insight-voucher-promo-data.html)
- [`insight-konten-produk-multi-format.html`](insight-konten-produk-multi-format.html)
- [`insight-retur-stok-cashflow.html`](insight-retur-stok-cashflow.html)
- [`insight-ai-produktivitas-operasional.html`](insight-ai-produktivitas-operasional.html)
- [`insight-dashboard-data-keputusan.html`](insight-dashboard-data-keputusan.html)
- [`insight-identitas-visual-multi-brand.html`](insight-identitas-visual-multi-brand.html)
- [`insight-karier-it-ke-ecommerce.html`](insight-karier-it-ke-ecommerce.html)
- [`insight-shopee-tiktok-lessons.html`](insight-shopee-tiktok-lessons.html)
- [`insight-sop-gudang-human-error.html`](insight-sop-gudang-human-error.html)

## Tech stack

- HTML5, CSS3 dan JavaScript vanilla tanpa framework.
- Sistem terjemahan ID/EN berbasis kamus JavaScript dan `localStorage`.
- Font Awesome, Google Fonts (Poppins dan Inter), gambar WebP.
- Google Sheets native iframe; Google Apps Script sebagai materi dokumentasi otomatisasi.
- GitHub Pages dengan custom domain.

## Struktur aset

| Lokasi | Fungsi |
|---|---|
| `assets/css/` | Stylesheet situs dan Live Demo |
| `assets/js/` | Navigasi, galeri, filter, i18n dan logika viewer |
| `assets/js/integrated-catalog.js` | Konfigurasi sumber demo dan pemetaan 35 modul |
| `assets/img/` | Gambar profil, proyek, dan Insight |
| `assets/ss/` | Screenshot proyek lain yang masih digunakan |
| `assets/files/` | Dokumen unduhan |
| `assets/icon/` | Ikon situs |

Screenshot dari lima proyek sistem lama tidak disertakan lagi dalam paket; Live Demo menggantikan screenshot tersebut. Saat migrasi dari repository lama, periksa referensi aset dan bersihkan hanya folder screenshot yang sudah tidak digunakan.

## Menjalankan secara lokal

Jalankan server dari root repository:

```bash
python3 -m http.server 8000
```

Buka [http://localhost:8000](http://localhost:8000). Live Demo membutuhkan internet dan izin Google Sheets yang sesuai.

## Deployment GitHub Pages

1. Backup repository lama.
2. Ekstrak paket ZIP dan unggah isi paket ke root repository, bukan file ZIP.
3. Pertahankan pengaturan deployment yang ada, termasuk folder `.github` jika digunakan.
4. Pertahankan `CNAME` (`dianpurnanugraha.my.id`), `robots.txt`, dan `sitemap.xml`.
5. Commit perubahan ke branch yang menjadi sumber GitHub Pages.
6. Setelah deployment berhasil, cek navigasi, bahasa, tampilan mobile, dropdown modul, tombol buka/muat ulang sheet, dan Automation Showcase.

Migrasi dari repository sebelum Flagship Project: gunakan patch GitHub V2.5.10 (25 file), lalu hapus lima folder screenshot dan lima file terjemahan lama sesuai panduan migrasi. Jika sudah memakai V2.5.9, timpa halaman Flagship Project dan dua dokumen, tambahkan `assets/js/integrated-catalog.js`, lalu hapus katalog pada lokasi lama. Folder `assets/data/` tidak lagi diperlukan.

## SEO

- Domain kanonis: [dianpurnanugraha.my.id](https://dianpurnanugraha.my.id)
- [Sitemap](sitemap.xml) · [Robots](robots.txt)

## Kontak

- Email: dianpurnanugraha@gmail.com
- WhatsApp: +62 812 9573 3476
- LinkedIn: [dianpurnanugraha](https://www.linkedin.com/in/dianpurnanugraha/)

_Dokumentasi diperbarui: 12 Desember 2026 · V2.7.2._

## Game & Software Development

- [Crop to Crown: Rise to Riches](project-crop-to-crown.html)

- [Personal Portfolio & Business Tools](project-portfolio-development.html)
