# PROMPT.md — Master Prompt untuk Vibe Coding

Salin seluruh teks di dalam blok di bawah ini dan tempelkan ke AI coding assistant (Claude, Cursor, Windsurf, atau v0) untuk menghasilkan kode aplikasi secara lengkap:

---

```markdown
Buatkan aplikasi web full-stack menggunakan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, dan **Supabase (`@supabase/supabase-js`)** bernama **"RPL Tech Playground — Live Avatar Lobby"**.

### Konteks & Tujuan Aplikasi
Aplikasi ini digunakan pada stand pameran jurusan **Rekayasa Perangkat Lunak (RPL)** untuk menarik pengunjung siswa SMP. Pengunjung memindai QR Code dari HP mereka (`/join`), melewati gerbang verifikasi **Nama Panggilan**, **Asal SMP**, dan **Nomor WhatsApp**, lalu karakter avatar mereka langsung muncul (*spawn*) secara realtime di layar TV stand (`/display`) dan dapat berjalan menjelajahi **5 Zona Divisi IT** untuk mempelajari tugas tiap divisi dalam bahasa yang sederhana dan mudah dipahami anak SMP.

### 1. Skema Database & Realtime (`src/lib/supabase.ts` & `src/types/visitor.ts`)
- Gunakan tabel Supabase bernama `visitors` dengan kolom:
  - `id` (uuid, primary key)
  - `visitor_number` (int, serial)
  - `name` (varchar)
  - `school_name` (varchar)
  - `whatsapp` (varchar, unique)
  - `avatar_id` (varchar: `'char_1'` s.d. `'char_8'`)
  - `current_zone` (varchar: `'lobby' | 'web-app' | 'game-dev' | 'ui-ux' | 'cloud-db' | 'qa-sec'`)
  - `visited_zones` (jsonb array of string)
  - `last_action` (varchar)
  - `action_updated_at` (timestamptz)
  - `created_at` (timestamptz)
- Gunakan Supabase Realtime (`postgres_changes` untuk event `INSERT` dan `UPDATE` pada tabel `visitors`).

### 2. Konten 5 Zona Divisi IT (`src/data/divisions.ts`)
Simpan definisi 5 divisi berikut beserta warna aksen dan koordinat titik pusatnya `(x, y)` dalam persentase peta:
1. **`web-app` — Web & App Builder** (Warna: `#3B82F6`, Koordinat: `x: 20%, y: 24%`)
   - Analogi: *Arsitek & Kontraktor Digital*
   - Inti Kerja: *Membangun website dan aplikasi HP yang dipakai banyak orang setiap hari.*
   - Contoh Karya: *Portal sekolah, toko online, aplikasi pemesanan tiket.*
   - Cocok Buat Kamu Kalau: *Suka ngulik cara kerja aplikasi dan ingin bikin produk sendiri.*
2. **`ui-ux` — UI/UX Designer** (Warna: `#F43F5E`, Koordinat: `x: 50%, y: 22%`)
   - Analogi: *Desainer Interior Aplikasi*
   - Inti Kerja: *Mengatur warna, tombol, dan tata letak supaya aplikasi cantik serta gampang dipakai.*
   - Contoh Karya: *Tampilan antarmuka aplikasi musik, ikon, dan prototipe layar.*
   - Cocok Buat Kamu Kalau: *Suka menggambar, peka warna, atau gampang kesal lihat aplikasi ribet.*
3. **`cloud-db` — Database & Cloud** (Warna: `#10B981`, Koordinat: `x: 80%, y: 24%`)
   - Analogi: *Pustakawan Data Super Cepat*
   - Inti Kerja: *Menyimpan dan menjaga jutaan data akun, skor, dan chat agar tetap aman secara online.*
   - Contoh Karya: *Sistem login akun, papan skor realtime, penyimpanan cloud.*
   - Cocok Buat Kamu Kalau: *Suka hal yang rapi, terstruktur, dan tertarik sistem di balik layar.*
4. **`game-dev` — Game & Interactive Dev** (Warna: `#8B5CF6`, Koordinat: `x: 28%, y: 56%`)
   - Analogi: *Sutradara Dunia Game*
   - Inti Kerja: *Merancang dunia game, gerakan karakter, aturan skor, dan efek seru.*
   - Contoh Karya: *Game RPG edukasi, simulasi interaktif, mini-game browser.*
   - Cocok Buat Kamu Kalau: *Hobi main game dan penasaran cara bikin mekanik di baliknya.*
5. **`qa-sec` — QA & Bug Hunter** (Warna: `#F59E0B`, Koordinat: `x: 72%, y: 56%`)
   - Analogi: *Detektif Pemburu Error*
   - Inti Kerja: *Menguji aplikasi dan mencari celah error sebelum dipakai oleh pengguna umum.*
   - Contoh Karya: *Pengujian keamanan web, laporan bug game, validasi sistem.*
   - Cocok Buat Kamu Kalau: *Teliti, kritis, dan jago menemukan kesalahan kecil yang dilewatkan orang.*
- Titik pusat **`lobby` (Spawn Lobby Utama)**: `x: 50%, y: 82%`.

### 3. Halaman `/join` (Mobile-First untuk HP Pengunjung)
- **Tahap 1 — Gerbang Verifikasi**:
  - Form 3 kolom wajib:
    1. `Nama Panggilan` (maks. 15 karakter).
    2. `Asal SMP` (input teks dengan `<datalist>` autocomplete daftar SMP + bebas ketik manual).
    3. `Nomor WhatsApp` (normalisasi `+62`/`62` menjadi `08`, validasi regex `/^08[1-9][0-9]{7,10}$/`).
  - Pemilih 8 Avatar karakter SVG inline (`AvatarArt.tsx`) + tombol *Acak Avatar*.
  - Tombol **"Masuk ke Server RPL"** nonaktif sampai seluruh field valid.
  - Jika nomor WA sudah ada di tabel `visitors`, muat sesi lama pengunjung tersebut alih-alih menampilkan error. Simpan `visitor_id` ke `localStorage`.
- **Tahap 2 — Digital Visitor Pass & Eksplorasi Divisi**:
  - Kartu identitas pengunjung menampilkan avatar, Nama, Asal SMP, nomor urut (`#001`), dan indikator progres kunjungan (`0/5 Divisi Dikunjungi`).
  - Jika `visited_zones.length >= 3`, ubah tema kartu menjadi warna emas dengan lencana **"VIP EXPLORER — TUNJUKKAN KE PANITIA UNTUK KLAIM STIKER"**.
  - Tampilkan 5 tombol zona divisi. Saat ditekan: perbarui `current_zone` dan tambahkan ID divisi ke `visited_zones` di Supabase, lalu buka modal/drawer penjelasan divisi versi bahasa SMP.
  - Sediakan 3 tombol reaksi cepat (`Melambai`, `Lompat`, `Halo RPL!`) dengan cooldown 2 detik yang memperbarui `last_action` dan `action_updated_at`.

### 4. Halaman `/display` (Layar TV Stand 16:9 Fullscreen)
- Desain tema gelap (`#0F172A`) dengan grid halus, header judul *"RPL TECH PLAYGROUND — LIVE SERVER"*, dan live counter total pendaftar.
- Render 5 paviliun markas divisi dan area *Spawn Lobby* sesuai koordinat di `divisions.ts`.
- Ambil maksimal **35 pengunjung aktif terbaru** (`order by action_updated_at desc limit 35`) dan dengarkan event `INSERT` serta `UPDATE` secara realtime.
- Posisikan setiap avatar di koordinat zona aktifnya ditambah *deterministic offset* berbasis hash `visitor.id` (±5%) agar tidak saling bertumpuk, dengan animasi perpindahan halus (`transition-all duration-1000 ease-in-out`).
- Tampilkan label `Nama • Asal SMP` di atas avatar dan balon status sementara selama 3,5 detik setiap kali `last_action` berubah atau avatar berpindah divisi.
- Di pojok kanan bawah, tampilkan kotak putih bersih berisi **QR Code** (menggunakan `qrcode.react` atau SVG QR generator tanpa API eksternal) yang mengarah ke URL `/join`.

### 5. Halaman `/admin` (Dashboard Rekap Panitia)
- Proteksi akses menggunakan form PIN sederhana (`process.env.NEXT_PUBLIC_ADMIN_PIN || '2027'`).
- Tampilkan ringkasan statistik: Total Pengunjung Terdaftar, Top 5 Asal SMP, dan Top Divisi Paling Diminati.
- Tampilkan tabel daftar pendaftar terbaru dan tombol **Download CSV** yang mengekspor kolom `visitor_number`, `name`, `school_name`, `whatsapp`, `current_zone`, `visited_zones`, dan `created_at`.

### Aturan Implementasi
- Buat seluruh 8 avatar sebagai komponen SVG inline di `src/components/AvatarArt.tsx` sehingga tidak ada ketergantungan file gambar eksternal.
- Pastikan ukuran font seluruh `<input>` pada halaman `/join` minimal `16px` (`text-base`) agar browser mobile tidak melakukan auto-zoom.
- Berikan kode lengkap untuk seluruh file tanpa bagian yang dipotong (`...`).
```
