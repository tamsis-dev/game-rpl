# PRD.md — Product Requirements Document
## RPL Tech Playground: Live Avatar Lobby

### 1. Ringkasan Produk
**RPL Tech Playground (Live Avatar Lobby)** adalah aplikasi web interaktif *realtime* yang dirancang untuk menarik minat pengunjung siswa SMP di stand pameran jurusan **Rekayasa Perangkat Lunak (RPL)**. Pengunjung melakukan pemindaian QR Code menggunakan ponsel mereka, melewati gerbang verifikasi **Nama Panggilan**, **Asal SMP**, dan **Nomor WhatsApp**, lalu karakter avatar mereka langsung muncul (*spawn*) di layar TV/monitor besar stand dan dapat bergerak menjelajahi **5 Zona Divisi IT**.

### 2. Tujuan Utama
1. **Magnet Kerumunan (Stopping Power):** Visual dunia virtual ramai di layar TV stand yang menampilkan nama dan asal SMP pengunjung secara *live*.
2. **Akuisisi Data Valid:** Mengumpulkan database kontak siswa SMP (Nama, Asal SMP, Nomor WhatsApp aktif, dan minat divisi IT) tanpa kesan kaku seperti formulir brosur.
3. **Edukasi Jurusan Tanpa Ceramah:** Memperkenalkan cabang keahlian di jurusan RPL melalui analogi sehari-hari yang mudah dipahami siswa SMP.
4. **Pemicu Interaksi Stand:** Mendorong siswa mengunjungi meja panitia untuk menukarkan status *VIP Explorer* dengan stiker atau suvenir.

---

### 3. Alur Pengguna (*User Flow*)

#### A. Gerbang Verifikasi (`/join` — Perangkat HP Pengunjung)
1. Siswa memindai QR Code pada poster stand atau sudut layar TV untuk membuka rute `/join`.
2. Siswa mengisi 3 kolom wajib + memilih avatar:
   - **Nama Panggilan:** Teks singkat (maksimal 15 karakter) yang tampil di atas kepala avatar.
   - **Asal SMP:** Input teks dengan fitur *autocomplete* daftar SMP sekitar (tetap dapat diketik manual jika sekolah belum ada di daftar).
   - **Nomor WhatsApp:** Wajib format nomor seluler Indonesia (`08xxxxxxxxxx`, panjang 10–13 digit angka).
   - **Pilih Avatar:** Memilih 1 dari 8 karakter piksel/flat SVG yang tersedia (disertai tombol *Acak Karakter*).
3. Tombol **"Masuk ke Server RPL"** aktif hanya setelah seluruh input valid.
4. Jika nomor WhatsApp sudah pernah terdaftar sebelumnya, sistem langsung memulihkan sesi *Visitor Pass* milik siswa tersebut tanpa menolak pendaftaran.
5. `visitor_id` disimpan di `localStorage` browser HP siswa agar sesi tetap bertahan apabila halaman ter-refresh.

#### B. Digital Visitor Pass & Eksplorasi Divisi (`/join` — Tampilan Pasca-Login)
1. Form registrasi berubah menjadi kartu identitas digital (**Visitor Pass**) yang menampilkan:
   - Avatar pilihan, Nama Panggilan, Asal SMP, dan Nomor Urut Pendaftar (`#001`, `#002`, dst.).
   - Indikator progres eksplorasi: **Explorer Stamp (`0/5 Divisi Dikunjungi`)**.
2. **Eksplorasi 5 Zona Divisi IT:**
   - Tersedia 5 tombol zona divisi. Ketika salah satu tombol ditekan:
     - Avatar siswa di layar TV stand otomatis berjalan pindah menuju markas divisi tersebut.
     - Muncul kartu/laci (*drawer*) informasi singkat di layar HP yang menjelaskan peran divisi tersebut dalam bahasa siswa SMP.
3. **Tombol Reaksi Cepat:**
   - Tersedia 3 tombol aksi (`Melambai`, `Lompat`, `Halo RPL!`) dengan jeda (*cooldown*) 2 detik untuk memicu animasi dan balon teks di atas avatar pada layar TV.
4. **Mekanik Hadiah (*VIP Explorer Unlock*):**
   - Setelah siswa mengunjungi minimal **3 dari 5 zona divisi**, kartu *Visitor Pass* otomatis berubah warna menjadi tema emas dengan lencana **VIP EXPLORER** sebagai syarat menukarkan stiker edisi khusus kepada panitia di meja stand.

#### C. Layar Dunia Virtual (`/display` — TV / Monitor Stand 16:9)
1. Menampilkan peta ruangan markas RPL 2D dengan **5 Paviliun Divisi IT** dan area **Spawn Lobby** di bagian tengah bawah.
2. Menampilkan maksimal **35 avatar pengunjung aktif terbaru** agar tampilan tetap terbaca jelas dan tidak penuh sesak.
3. Setiap avatar menampilkan label `Nama • Asal SMP` serta balon status sementara saat siswa berpindah divisi atau menekan tombol reaksi.
4. Pojok kanan bawah menampilkan **QR Code permanen** menuju halaman `/join` dan header atas menampilkan penghitung *Live Counter* total siswa terdaftar.

#### D. Dashboard Rekap Panitia (`/admin` — Terproteksi PIN)
1. Dilindungi input PIN panitia sederhana.
2. Menampilkan metrik ringkas: Total Pendaftar, Distribusi Asal SMP Terbanyak, dan Minat Divisi Favorit.
3. Menyediakan tombol **Export CSV** untuk mengunduh seluruh database kontak dan riwayat minat siswa.

---

### 4. Konten 5 Zona Divisi IT (Versi Bahasa SMP)

| ID Zona | Nama Divisi | Analogi Sehari-hari | Inti Kerjanya | Contoh Karya Nyata | Cocok Buat Kamu Kalau... |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `web-app` | **Web & App Builder** | Arsitek & Kontraktor Digital | Membangun website dan aplikasi HP yang dipakai banyak orang setiap hari. | Portal sekolah, toko online, aplikasi pemesanan tiket. | Suka ngulik cara kerja aplikasi dan ingin bikin produk sendiri. |
| `game-dev` | **Game & Interactive Dev** | Sutradara Dunia Game | Merancang dunia game, gerakan karakter, aturan skor, dan efek seru. | Game RPG edukasi, simulasi interaktif, mini-game browser. | Hobi main game dan penasaran cara bikin mekanik di baliknya. |
| `ui-ux` | **UI/UX Designer** | Desainer Interior Aplikasi | Mengatur warna, tombol, dan tata letak supaya aplikasi cantik serta gampang dipakai. | Tampilan antarmuka aplikasi musik, ikon, dan prototipe layar. | Suka menggambar, peka warna, atau gampang kesal lihat aplikasi ribet. |
| `cloud-db` | **Database & Cloud** | Pustakawan Data Super Cepat | Menyimpan dan menjaga jutaan data akun, skor, dan chat agar tetap aman secara online. | Sistem login akun, papan skor realtime, penyimpanan cloud. | Suka hal yang rapi, terstruktur, dan tertarik sistem di balik layar. |
| `qa-sec` | **QA & Bug Hunter** | Detektif Pemburu Error | Menguji aplikasi dan mencari celah error sebelum dipakai oleh pengguna umum. | Pengujian keamanan web, laporan bug game, validasi sistem. | Teliti, kritis, dan jago menemukan kesalahan kecil yang dilewatkan orang. |
