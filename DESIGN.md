# DESIGN.md — Visual Direction & UI Specification
## RPL Tech Playground: Live Avatar Lobby

### 1. Arah Estetika Visual
- **Gaya Utama:** *Clean Flat-Pixel / Tactile Card UI*.
- **Prinsip Desain:**
  - Bentuk geometris tegas dengan sudut membulat (`rounded-2xl`) dan garis tepi solid (`border-2`).
  - Kontras tinggi antara latar peta yang gelap dengan avatar berwarna cerah serta label nama berwarna putih agar terbaca jelas pada layar TV dari jarak 3–4 meter.
  - Menghindari gradasi neon berlebihan atau aset ilustrasi berat agar waktu muat di jaringan seluler pengunjung tetap instan (< 1,5 detik).

---

### 2. Sistem Warna & Tipografi

#### Palet Warna Utama
- **Kanvas Peta `/display`:** `#0F172A` (Slate 900) dengan pola grid halus `#1E293B` (Slate 800).
- **Latar Halaman `/join`:** `#F8FAFC` (Slate 50) untuk kontras optimal di bawah pencahayaan ruangan pameran.
- **Kartu Status VIP Explorer:** Latar `#FEF3C7` (Amber 100) dengan garis tepi `#F59E0B` (Amber 500) dan lencana emas.

#### Kode Warna 5 Zona Divisi IT

| Zona Divisi | Warna Utama (Hex) | Warna Latar Zona (Transparan) | Ikon / Tema Visual |
| :--- | :--- | :--- | :--- |
| **Web & App Builder** | `#3B82F6` (Blue 500) | `rgba(59, 130, 246, 0.14)` | Jendela Browser & Kode |
| **Game & Interactive Dev** | `#8B5CF6` (Violet 500) | `rgba(139, 92, 246, 0.14)` | Gamepad & Pixel Spark |
| **UI/UX Designer** | `#F43F5E` (Rose 500) | `rgba(244, 63, 94, 0.14)` | Kanvas & Palet Warna |
| **Database & Cloud** | `#10B981` (Emerald 500) | `rgba(16, 185, 129, 0.14)` | Rak Server & Node Data |
| **QA & Bug Hunter** | `#F59E0B` (Amber 500) | `rgba(245, 158, 11, 0.14)` | Radar & Perisai Keamanan |

#### Tipografi
- **Font Utama:** `Plus Jakarta Sans` atau `Inter` (bersih, mudah dibaca di layar HP maupun TV).
- **Font Aksen / Nomor Urut:** `JetBrains Mono` (untuk nomor ID pengunjung `#001`, status server, dan counter).
- **Aturan Aksesibilitas Mobile:** Ukuran font seluruh `<input>` pada `/join` minimal `16px` (`text-base`) untuk mencegah *auto-zoom* otomatis pada browser iOS/Android.

---

### 3. Tata Letak Layar TV Stand (`/display` — Landscape 16:9)

```text
+-----------------------------------------------------------------------------------+
| [LOGO RPL] RPL TECH PLAYGROUND — LIVE SERVER          [ONLINE: 42 SISWA JOINED]   |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|   +-----------------------+    +-----------------------+    +-----------------+   |
|   |  WEB & APP BUILDER    |    |     UI/UX DESIGNER    |    | DATABASE & CLOUD|   |
|   |  (Zona Biru)          |    |     (Zona Koral)      |    | (Zona Hijau)    |   |
|   +-----------------------+    +-----------------------+    +-----------------+   |
|                                                                                   |
|          +-----------------------+                  +-----------------------+     |
|          | GAME & INTERACTIVE    |                  |   QA & BUG HUNTER     |     |
|          | (Zona Ungu)           |                  |   (Zona Kuning)       |     |
|          +-----------------------+                  +-----------------------+     |
|                                                                                   |
|                         +-------------------------------+        +-------------+  |
|                         |       SPAWN LOBBY UTAMA       |        |  [QR CODE]  |  |
|                         |   (Area Kedatangan Avatar)    |        | SCAN JOIN!  |  |
|                         +-------------------------------+        +-------------+  |
+-----------------------------------------------------------------------------------+
```

---

### 4. Tata Letak Halaman Pengunjung (`/join` — Mobile Portrait)

1. **Tampilan Sebelum Verifikasi:**
   - Header singkat: *"Masuk ke Server RPL & Klaim Stiker"*.
   - Form vertikal dengan jarak lega: Input Nama Panggilan -> Input Asal SMP (`datalist`) -> Input Nomor WhatsApp (`type="tel"`).
   - Grid 4x2 pilihan 8 karakter avatar SVG interaktif dengan indikator border aktif.
   - Tombol CTA besar di bagian bawah (`h-12 font-bold`).
2. **Tampilan Sesudah Verifikasi (Visitor Pass):**
   - **Kartu ID Atas:** Menampilkan avatar, Nama, Asal SMP, Nomor Urut, dan Progress Bar `0/5 Divisi` (berubah menjadi banner emas **VIP EXPLORER** saat `>= 3` divisi dikunjungi).
   - **Panel Aksi Cepat:** 3 tombol reaksi sejajar horizontal (`Melambai`, `Lompat`, `Halo RPL!`).
   - **Grid 5 Divisi IT:** Tombol kartu untuk masing-masing divisi; mengetuk kartu akan memindahkan avatar di TV sekaligus membuka **Modal / Bottom Sheet Penjelasan Divisi** berisi 3 poin ringkas (*Inti Kerja*, *Contoh Karya*, *Cocok Buat Kamu Kalau...*).

---

### 5. Spesifikasi 8 Karakter Avatar SVG Inline
Seluruh 8 karakter (`char_1` hingga `char_8`) dibangun sebagai komponen React SVG inline berukuran `48x48` viewBox dengan gaya karakter chibi/piksel modern yang ringan (tanpa ketergantungan file PNG eksternal), masing-masing memiliki kombinasi warna rambut, kacamata/headset/topi, dan ekspresi berbeda.
