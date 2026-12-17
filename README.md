# Dashboard Anggaran Distribusi UP3 Jayapura — v8 gabungan

Dua modul dalam satu dashboard. Register Tagihan: data terbaru Template_Baku_Spreadsheet_Angdist_.xlsx, tab DATA_TAGIHAN, 67 tagihan Rp17.920.241.747, lunas Rp3.308.429.836. Monitoring Pekerjaan AO/AI: 84 pekerjaan investasi SKKI dari CSV sebelumnya, kontrak Rp22.832.371.665. Ringkasan tidak menjumlahkan kedua sumber karena tagihan dapat terkait pekerjaan yang sama. Waktu rekap mengikuti pengaturan tiap modul, bukan tanggal unggah.

## Susunan menu
Menu kiri: Register Tagihan / Monitoring Pekerjaan AO/AI. Di bawahnya Ringkasan, Daftar, Monitor dan Riwayat untuk modul yang aktif. Bagian Pembaruan data memuat Upload data, Atur link spreadsheet, Update dari link dan Template & data sumber. Ekspor & paparan dapat diciutkan. Header/logo tetap, tombol minimize, zoom dan fullscreen tersedia.

## Template tetap tersedia
Register Tagihan memakai 23 kolom, ID Submission Number. Template baku kosong XLSX (DATA_TAGIHAN, CONTOH, REFERENSI, PETUNJUK) dan file terbaru pengguna berisi 67 tagihan disertakan pada tagihan/templates. Hanya DATA_TAGIHAN digunakan sebagai data riil, bukan CONTOH.

Pekerjaan memakai 44 kolom CSV sumber, ID nomor kontrak, 84 pekerjaan awal. Template kosong dan data sumber terpisah di pekerjaan/templates. Semua template dapat diunduh dari menu Template & data sumber.

Format berbeda ditolak agar tidak mengubah modul lain. Link spreadsheet disimpan terpisah per modul/browser. Pembaruan manual: pilih modul, Atur link, Ambil data & pratinjau, lalu Terapkan. Tidak ada polling otomatis. Link harus dapat dibaca tanpa login; GitHub Pages memerlukan CORS atau CSV Google Sheets terpublikasi sesuai kebijakan internal.

## GitHub Pages
Unggah seluruh isi folder ini ke root repository, termasuk folder tagihan dan pekerjaan. Settings > Pages > Deploy from branch > main > /(root). Jangan hanya mengunggah index.html. Data tersimpan pada browser masing-masing. Gunakan hosting HTTP/HTTPS; jangan membuka root index.html lewat file:// karena akses antarpanel dapat diblokir browser.

## Server bersama
Node >=22, start npm start, tidak perlu dependensi tambahan. Set ADMIN_USER, ADMIN_PASSWORD (minimal 12 karakter), DATA_DIR=/var/data/angdist dan pasang disk persisten di /var/data. Gunakan HTTPS dan satu instance. Semua pemegang login dapat mengedit. Tagihan memakai state.json, pekerjaan projects-state.json. Berkas penyimpanan versi sebelumnya dipertahankan bila menggunakan DATA_DIR yang sama.

Untuk memperbarui snapshot pada instalasi yang sudah menyimpan data lama, ekspor JSON dahulu, lalu impor Data_dan_Template_Register_Tagihan.xlsx pada modul Tagihan, pilih tab DATA_TAGIHAN dan Ganti seluruh register bila ingin tepat 67 baris. Upload kode tidak otomatis menimpa perubahan data yang sudah tersimpan. Untuk pekerjaan, gunakan snapshot CSV 84 pekerjaan sesuai kebutuhan. Jangan menggabungkan backup dua modul.

## Validasi
npm test memeriksa kedua format dan template, 67 tagihan terbaru, 84 pekerjaan, penolakan format silang, penyimpanan API terpisah, dan berkas menu/server. Logo tertanam di header. Template tetap memakai struktur sumber masing-masing.
