# Dashboard Penyerapan Anggaran Distribusi UP3 Jayapura

Data awal: 15 Desember 2026, 19.00 WIT. 58 tagihan; Rp15.942.194.613; lunas Rp3.006.916.680. Nilai sesudah PPN. Tidak ada pagu dalam sumber, sehingga persentase adalah pembayaran lunas / nilai tagihan, bukan penyerapan terhadap pagu.

## Pilihan 1 — GitHub Pages
1. Buat repository GitHub privat/public sesuai kebijakan data Anda. Upload seluruh isi folder ini ke root repository.
2. Settings > Pages > Deploy from a branch > main > /(root) > Save.
3. Buka URL Pages yang diberikan GitHub.

GitHub Pages hanya menyajikan file statis: perubahan disimpan di browser masing-masing, tidak tersinkron antarpetugas. Cadangkan JSON secara berkala. Data awal di data.js dapat dibaca pengunjung yang punya akses situs. Jangan membuat repository/situs publik untuk tagihan internal tanpa persetujuan organisasi. Untuk mengganti data awal semua pengguna, ganti seed.json dan data.js; browser yang sudah menyimpan data harus mengimpor berkas baru.

## Pilihan 2 — Aplikasi online dengan penyimpanan bersama
Gunakan repository yang sama, deploy sebagai Node.js Web Service di Render atau server Node.js lain.
- Node.js 22 atau lebih baru. Tidak memerlukan npm install/dependensi eksternal.
- Start command: `npm start`.
- Set environment ADMIN_USER dan ADMIN_PASSWORD (minimal 12 karakter, unik dan kuat).
- Set DATA_DIR ke lokasi disk persisten, misalnya `/var/data/angdist`.
- Pasang persistent disk pada `/var/data`. Tanpa disk persisten, perubahan berisiko hilang ketika restart/redeploy.
- PORT diisi platform; lokal default 3000.
- Gunakan satu instance server. State JSON menggunakan antrean tulis dan penggantian atomik, bukan database multiinstance.
- Akses melalui HTTPS. Login browser memakai kredensial admin yang disetel. Semua pengguna yang diberi kredensial dapat mengedit; belum ada akun/otorisasi per petugas.
- Backup file storage/state.json serta ekspor JSON sebelum redeploy/pemeliharaan.

Lokal: set environment sesuai .env.example lalu jalankan npm start. File .env tidak otomatis dimuat; bila menggunakan Node yang mendukung, jalankan `node --env-file=.env server.mjs`. Jangan commit .env atau storage.

## Update sesuai Excel sumber
1. Klik Impor Data, pilih .xlsx/.csv/.json.
2. Untuk Excel sumber, gunakan Sheet1 (58 tagihan). Detail1 hanya subset investasi; Sheet2 adalah rekap dan tidak diimpor sebagai tagihan.
3. Pilih Tambah/perbarui berdasarkan Submission Number, isi tanggal laporan WIT.
4. Klik Periksa data, cek nilai total, lalu Terapkan.
5. Ubah status/pembayaran/catatan/PIC melalui Detail/Edit.

Jangan menjumlahkan Sheet1 dengan Detail1: akan menggandakan investasi. Mode Ganti seluruh data menghapus register yang tidak ada di impor; ekspor JSON dahulu.

## Template
- templates/Template_Import_Kosong.csv: header siap isi; buka Excel, isi mulai baris kedua, simpan CSV UTF-8.
- templates/Contoh_Import_58_Tagihan.csv: contoh lengkap sesuai data sumber, termasuk kolom catatan tambahan.
- templates/Template_Penyerapan_Anggaran_Distribusi.xlsx: salinan struktur Excel asli berikut contoh data, bukan template kosong. Edit Sheet1, pertahankan ID yang sama untuk update.
- templates/Contoh_Data_Sumber.xlsx: Excel sumber asli untuk rekonsiliasi.

Kolom 15 pada sumber kosong judulnya; aplikasi menamainya Currency (IDR). Jumlah Tagihan Sesudah PPN diisi rupiah bulat tanpa formula error. Submission Number harus unik; tanggal gunakan YYYY-MM-DD atau tanggal Excel. Vendor, Work Definition, jenis transaksi dan status wajib diisi. Nilai kosong tidak dianggap tagihan nol secara otomatis.

Jenis: BBM (Transportir-Surveyor BBM); Investasi; Tagihan Operasional.
Status: Persetujuan User Sedang Didraf; Persetujuan User Sudah Disetujui; Dokumen Tagihan Sudah Disubmit; Tagihan sudah Diverifikasi di Keuangan Pusat; Pembayaran Lunas.

Grafik batang/donut, filter, ringkasan pivot, monitor pembayaran, edit catatan, riwayat 100 update, ekspor CSV/JSON, zoom 50–150%, mode paparan panah keyboard, cetak/PDF tersedia. Gunakan Chrome/Edge terbaru untuk impor XLSX.

## Berkas aplikasi
index.html tampilan; app.js logika browser dan impor; data.js data awal untuk Pages; seed.json data awal server; server.mjs server Node dengan login dan penyimpanan; api.js validasi/API; template.b64 Excel sumber untuk endpoint template; test.mjs pengujian data dan API.

## Pengujian
`npm test` menguji parsing Excel sumber, rekonsiliasi 58 tagihan, subset investasi, CSV, validasi, konflik revisi dan riwayat. Pengujian tidak menggantikan verifikasi disk persisten pada hosting Anda.
