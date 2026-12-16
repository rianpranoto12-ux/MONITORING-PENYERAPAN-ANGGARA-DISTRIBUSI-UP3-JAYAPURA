# Dashboard Penyerapan Anggaran Distribusi UP3 Jayapura — v3

Sumber Template_Import_Kosong.csv.xlsx: 61 tagihan, total Rp17.002.595.645, lunas Rp3.006.916.680. Waktu rekap tidak tercantum pada file; atur waktu laporan yang benar.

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

## Update sesuai Excel terbaru
Backup JSON terlebih dahulu. Pilih Impor, file templates/Data_Terbaru_61_Tagihan.xlsx, sheet Template_Import_Kosong. Isi waktu laporan WIT, pilih Ganti seluruh register untuk menyamakan tepat 61 baris sumber, Periksa lalu Terapkan. Ada 6 ID baru dan 3 ID lama tidak ada pada file terbaru. Mode tambah/perbarui akan mempertahankan 3 ID tersebut sehingga menjadi 64 tagihan. Mode ganti mengikuti seluruh isi file termasuk catatan; cadangkan catatan manual sebelumnya.

Upload repository baru tidak otomatis menimpa data tersimpan pada browser/server. Lakukan impor untuk instalasi lama.

## Template
Template_Import_Kosong.csv berisi header kosong; Contoh_Import_61_Tagihan.csv berisi contoh terbaru. Template_Penyerapan_Anggaran_Distribusi.xlsx, Contoh_Data_Sumber.xlsx dan Data_Terbaru_61_Tagihan.xlsx adalah salinan workbook terbaru pengguna, satu sheet Template_Import_Kosong, berisi 61 data.

Submission Number unik, nilai rupiah bulat nonnegatif, Currency IDR, tanggal Excel atau YYYY-MM-DD. Pertahankan nama kolom dan jenis/status. Status baru Persetujuan User Sudah Diverifikasi didukung terpisah. Kolom Analisa, Evaluasi, Rencana Aksi, PIC dan Target Tindak Lanjut opsional.

## Berkas aplikasi
index.html tampilan; app.js logika browser dan impor; data.js data awal untuk Pages; seed.json data awal server; server.mjs server Node dengan login dan penyimpanan; api.js validasi/API; template.b64 Excel sumber untuk endpoint template; test.mjs pengujian data dan API.

## Pengujian
`npm test` menguji parsing Excel sumber, rekonsiliasi 61 tagihan,  CSV, validasi, konflik revisi dan riwayat. Pengujian tidak menggantikan verifikasi disk persisten pada hosting Anda.

## Tampilan versi 2
Logo Jarkons di kiri dan PLN di kanan disertakan lokal dalam assets. Judul selalu tetap di atas saat main digulir. Tombol −/+ menyembunyikan/menampilkan menu kiri. Tombol ⛶ masuk/keluar fullscreen; Esc keluar fullscreen. Fullscreen mengikuti dukungan dan izin browser.

## Perbaikan header v4
Logo ditanam langsung di index.html agar tetap muncul pada GitHub Pages meski jalur/folder assets bermasalah. Header responsif, judul freeze, tombol zoom/minimize/fullscreen tetap tersedia. Upload seluruh isi paket untuk versi data dan kode yang konsisten. Data tersimpan lama tidak otomatis diganti.

## Update otomatis dari link — v5
Menu Link spreadsheet otomatis > tempel link > pilih GID (opsional), interval dan mode > Uji link & pratinjau > Terapkan & simpan link. Sumber dibaca saat interval berjalan selama halaman terbuka, tanpa menulis balik ke Google Sheets. Perbarui dari link menjalankan pemeriksaan langsung. Hentikan otomatis menonaktifkan interval. Pengaturan tersimpan pada browser/perangkat ini. Tidak ada sinkronisasi server ketika dashboard ditutup. Browser dapat menunda interval pada tab latar belakang.

Gunakan sheet tagihan dengan header template dan tanggal berformat YYYY-MM-DD. Google Sheets: File > Bagikan > Publikasikan ke web, pilih tab data dan format CSV, lalu gunakan link publikasi. Untuk link edit biasa, aplikasi memakai ekspor CSV sesuai gid; akses anonim harus diizinkan. Google dapat memberi jeda sebelum perubahan terpublikasi terbaca. Publikasi dapat membuka data bagi pihak yang memiliki akses link; sesuaikan kebijakan data internal. Sheet privat yang memerlukan OAuth belum didukung. Panduan resmi: https://support.google.com/docs/answer/183965

GitHub Pages memerlukan sumber yang mendukung akses lintas origin/CORS; bila diblokir gunakan CSV terpublikasi atau mode Node.js. Server Node menyediakan proxy hanya ke Google Sheets dengan pemeriksaan tujuan redirect. Link CSV/XLSX selain Google harus berupa URL HTTPS langsung dan mendukung CORS. Tidak ada akses ke file spreadsheet privat lewat login Microsoft/Google.

Mode tambah/perbarui mempertahankan ID yang tidak ada di sumber. Mode Ikuti seluruh data sumber menghapus ID yang tidak ada dalam sumber valid. Kedua mode mempertahankan catatan manual yang kosong di sumber untuk ID yang sama. Sumber error, kosong, HTML/login, duplikasi ID, atau nilai invalid tidak diterapkan. Sinkron memvalidasi penuh sebelum menyimpan dan tidak membuat riwayat baru bila isi tagihan tidak berubah. Cadangkan JSON sebelum memakai mode penggantian.

Waktu sinkron ditampilkan terpisah dari waktu rekap. Atur waktu laporan secara manual sesuai posisi data, bukan waktu saat browser memeriksa link. Pembaruan pada Node tersimpan bersama di server; GitHub Pages menyimpannya pada browser ini.
