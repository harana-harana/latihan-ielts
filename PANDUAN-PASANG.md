# Panduan Memasang Latihan IELTS (GitHub + domain sendiri + Google Sheets)

Caranya sama dengan Latihan Olimpiade. Di setiap link, ganti **NAMAAKUN** dengan akun GitHub (misalnya `harana-harana`) dan **NAMAREPO** dengan nama repo (misalnya `latihan-ielts`).

## A. Buat repo
1. Buka https://github.com/new
2. Repository name: `latihan-ielts`. Pilih **Public**. Klik **Create repository**.

## B. Unggah berkas
1. Ekstrak zip, lalu buka folder `latihan-ielts`.
2. Buka https://github.com/NAMAAKUN/NAMAREPO/upload/main
3. Pilih semua **isi** folder (Ctrl+A) dan seret ke kotak unggah. Folder `audio`, `data`, `fonts`, `icons`, dan `js` harus ikut terseret **sebagai folder**, bukan isinya satu per satu.
4. Tunggu semua berkas selesai (rekamannya sekitar 20 MB), lalu klik **Commit changes**.
5. Periksa di https://github.com/NAMAAKUN/NAMAREPO : harus terlihat `index.html` dan lima folder tadi.

## C. Nyalakan GitHub Pages
1. Buka https://github.com/NAMAAKUN/NAMAREPO/settings/pages
2. Source: **Deploy from a branch**. Branch: **main**, folder **/(root)**. Klik **Save**.
3. Setelah 1–2 menit aplikasi terbuka di https://NAMAAKUN.github.io/NAMAREPO/ (masih mode uji coba).

## D. Hubungkan ke Google Sheets
1. Buat Google Sheet baru: https://sheets.new , beri nama "Data Latihan IELTS".
2. Menu **Ekstensi → Apps Script**. Hapus isi `Code.gs`, tempel seluruh isi berkas `Code.gs`, simpan.
3. Pilih fungsi **siapkan** → **Jalankan** → izinkan akses. Aplikasi ini juga meminta izin **Google Drive**, dipakai untuk menyimpan rekaman Speaking di folder "Rekaman Speaking Latihan IELTS".
4. Kembali ke Google Sheet, buka lembar **pengaturan**. Catat **kode_pemasangan**.
5. Di Apps Script: **Terapkan → Deployment baru → Aplikasi web**. Jalankan sebagai: **Saya**. Akses: **Siapa saja**. Klik **Terapkan**, salin URL yang berakhiran `/exec`.
6. Buka https://github.com/NAMAAKUN/NAMAREPO/edit/main/config.js , tempel URL di antara tanda kutip:
   `window.IELTS_API_URL = 'https://script.google.com/macros/s/.../exec';`
   lalu **Commit changes**.

## E. Buat akun superadmin (sekali saja)
1. Buka aplikasi → tab **Masuk admin** → **Pemasangan pertama? Buat akun superadmin**.
2. Isi kode pemasangan dari langkah D4, nama, dan kata sandi. Nama penggunanya otomatis `admin`.

## F. Nyalakan penilaian otomatis Writing dan Speaking (Google Gemini)
Langganan Gemini Pro adalah untuk aplikasi Gemini. Aplikasi buatan sendiri memakai **kunci API** yang dibuat terpisah, dengan akun Google yang sama.

**Langkah 1: buat kunci (gratis)**
1. Buka https://aistudio.google.com/apikey dan masuk dengan akun Google Anda.
2. Klik **Create API key** (atau pakai kunci bawaan "Default Gemini Project"), lalu salin kuncinya.
3. Buka Google Sheet "Data Latihan IELTS", lembar **pengaturan**. Tempel kunci di kolom **nilai** pada baris **gemini_api_key**.
4. Buka aplikasi sebagai superadmin → **Kelola akun** → **Tes sambungan**. Kalau muncul "Berhasil", penilaian AI sudah aktif.

Kunci hanya disimpan di Google Sheet. **Jangan** ditaruh di GitHub, di `config.js`, atau dibagikan lewat chat.

**Langkah 2: pindah ke jalur berbayar sebelum dipakai peserta lain**
- Di jalur gratis, Google boleh memakai tulisan dan rekaman yang dikirim untuk mengembangkan produknya, dan petugas peninjau bisa membacanya. Di jalur berbayar tidak.
- Pelanggan Google AI Pro mendapat kredit API US$10 per bulan. Klaim di https://aistudio.google.com/prompts/new_chat?dialog=gdp-claim-credits . Syaratnya akun pribadi @gmail.com, pelanggan utama (bukan anggota paket keluarga), dan setoran awal yang biasanya US$5.
- Sebelum menyetor, pasang batas belanja bulanan di https://aistudio.google.com/spend .
- Setelah itu, kalau kuncinya berganti, tempel kunci yang baru di lembar **pengaturan**.

**Pengaturan lain di lembar pengaturan**

| Baris | Arti |
|---|---|
| gemini_model | Model yang dipakai. Boleh lebih dari satu, dipisah koma. Yang kedua dipakai bila yang pertama sibuk atau kuotanya habis. |
| batas_ai_harian | Batas penilaian AI per peserta dalam 24 jam. Satu simulasi penuh memakai 3 penilaian (Task 1, Task 2, Speaking). |

**Cara kerjanya**
- Peserta menekan **Nilai dengan AI** sekali. Kiriman berikutnya dinilai otomatis. Peserta bisa mematikannya di menu akun.
- Nilai AI diberi tanda "Perkiraan AI". Kalau admin menyimpan nilai di menu **Penilaian**, nilai admin yang dipakai.
- Untuk mematikan semuanya, kosongkan kembali **gemini_api_key**.

**Usia peserta:** syarat Google melarang Gemini API dipakai di aplikasi untuk pengguna di bawah 18 tahun. Daftarkan peserta dewasa saja kalau penilaian AI dinyalakan.

## G. Pasang domain sendiri (opsional)
1. Buka https://github.com/NAMAAKUN/NAMAREPO/settings/pages , isi **Custom domain** (misalnya `ielts.namadomain.my.id`), klik **Save**.
2. Di pengaturan DNS domain:

| Untuk | Tipe | Nama/Host | Isi |
|---|---|---|---|
| Domain utama | A | @ | 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 (empat baris) |
| Subdomain | CNAME | nama subdomainnya, misalnya `ielts` | NAMAAKUN.github.io |

3. Setelah muncul "DNS check successful", centang **Enforce HTTPS**. HTTPS wajib agar mikrofon untuk latihan Speaking bisa dipakai.

## Peran akun
- **Superadmin** (`admin`): menyetujui pendaftar, mengatur peran dan kelompok, melihat semua rekap, menilai.
- **Admin**: melihat rekap dan menilai Writing serta Speaking peserta yang nama **kelompoknya sama** dengan kelompoknya sendiri.
- **Peserta**: mendaftar sendiri, lalu menunggu persetujuan superadmin.

## Menambah materi
- Modul baru: buat berkas di folder `data` berisi `MODUL.push({...})`, contoh formatnya di `data/m08-09.js`.
- Paket ujian baru: buat berkas berisi `UJIAN.push({...})`, contohnya `data/u2-listening.js`, `data/u2-reading.js`, dan `data/u2-writing-speaking.js`. Rekaman diletakkan di folder `audio`.
- Daftarkan berkas baru di `index.html`, di bawah baris data yang sudah ada.

## Sudah telanjur memasang versi sebelumnya?
1. Unggah ulang isi folder ke GitHub seperti langkah B, **kecuali `config.js`** (berisi URL server Anda).
2. Di Apps Script, ganti seluruh isi `Code.gs` dengan berkas yang baru, lalu simpan.
3. Pilih fungsi **siapkan** → **Jalankan** → izinkan akses. Kali ini Google juga meminta izin menghubungi layanan luar, yang dipakai untuk Gemini. Data peserta yang sudah ada tidak berubah.
4. Terapkan versi baru seperti di bawah ini, lalu lanjut ke langkah F.

## Setelah mengganti Code.gs
Apps Script: **Terapkan → Kelola deployment → ikon pensil → Versi baru → Terapkan**. URL tetap sama.
