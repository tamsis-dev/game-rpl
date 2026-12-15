# STRUCTURE.md — Project Directory & File Architecture
## RPL Tech Playground: Live Avatar Lobby

### 1. Struktur Folder Proyek

```text
rpl-avatar-lobby/
├── docs/
│   ├── PRD.md                    # Spesifikasi produk, alur user, & konten 5 divisi
│   ├── TECH_SPEC.md              # Skema SQL Supabase, RLS, & aturan realtime
│   ├── DESIGN.md                 # Sistem warna, tipografi, & wireframe layout
│   ├── STRUCTURE.md              # Struktur direktori proyek ini
│   └── PROMPT.md                 # Master prompt siap tempel untuk vibe coding
├── supabase/
│   └── schema.sql                # Skrip SQL pembuatan tabel & aktivasi Realtime
├── src/
│   ├── app/
│   │   ├── layout.tsx            # Root layout, konfigurasi font, & metadata
│   │   ├── page.tsx              # Redirect otomatis menuju /join
│   │   ├── join/
│   │   │   └── page.tsx          # Gerbang verifikasi (Nama & WA) + Visitor Pass mobile
│   │   ├── display/
│   │   │   └── page.tsx          # Layar peta dunia virtual 16:9 untuk TV stand
│   │   └── admin/
│   │       └── page.tsx          # Dashboard rekap panitia (PIN) + Export CSV
│   ├── components/
│   │   ├── AvatarArt.tsx         # 8 karakter avatar SVG inline bergaya flat-pixel
│   │   ├── AvatarEntity.tsx      # Komponen avatar bergerak di /display + label & balon reaksi
│   │   ├── DivisionZoneCard.tsx  # Visual paviliun markas divisi di peta /display
│   │   ├── VisitorPassCard.tsx   # Kartu ID pengunjung & badge status VIP Explorer
│   │   └── DivisionDetailModal.tsx # Laci penjelasan divisi IT versi bahasa siswa SMP
│   ├── data/
│   │   ├── divisions.ts          # Definisi 5 divisi IT, analogi, warna, & koordinat peta
│   │   └── schools.ts            # Daftar rekomendasi nama SMP sekitar untuk autocomplete
│   ├── lib/
│   │   ├── supabase.ts           # Inisialisasi client Supabase & tipe data TypeScript
│   │   └── validators.ts         # Normalisasi & validasi nomor WhatsApp Indonesia
│   └── types/
│       └── visitor.ts            # Interface Visitor, ZoneId, dan ActionType
├── .env.example                  # Contoh konfigurasi environment variables
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

### 2. Peran Modul Utama

| File / Folder | Tanggung Jawab Teknis |
| :--- | :--- |
| `src/data/divisions.ts` | Menyimpan konten teks 5 divisi IT beserta koordinat `(x, y)` masing-masing zona agar mudah diubah tanpa menyentuh logika komponen. |
| `src/lib/validators.ts` | Menangani pembersihan karakter non-angka pada nomor HP, konversi awalan `+62`/`62` ke `08`, serta validasi panjang digit. |
| `src/components/AvatarArt.tsx` | Merender 8 variasi karakter avatar SVG inline sehingga aplikasi tidak memerlukan aset gambar eksternal dan bebas dari risiko *broken image*. |
| `src/app/join/page.tsx` | Mengelola state formulir verifikasi, penyimpanan sesi ke `localStorage`, pemulihan sesi jika nomor WA sudah terdaftar, dan pengiriman event pindah zona/reaksi. |
| `src/app/display/page.tsx` | Membuka koneksi *Supabase Realtime* (`postgres_changes`), membatasi maksimal 35 avatar aktif di layar, dan menganimasikan perpindahan koordinat avatar secara mulus. |
| `src/app/admin/page.tsx` | Memvalidasi PIN panitia, menghitung agregasi pendaftar per asal SMP dan divisi favorit, serta menghasilkan unduhan file `.csv`. |

---

### 3. Urutan Eksekusi Setup & Deployment

1. **Inisialisasi Proyek:** Buat proyek Next.js (`npx create-next-app@latest rpl-avatar-lobby --typescript --tailwind --app`) dan pasang paket `@supabase/supabase-js` serta `qrcode.react` (atau `lucide-react` untuk ikon UI).
2. **Konfigurasi Database:** Buat proyek baru di **Supabase**, buka **SQL Editor**, lalu jalankan isi file `supabase/schema.sql`.
3. **Generate Kode dengan Vibe Coding:** Tempelkan isi `docs/PROMPT.md` ke AI *coding assistant* untuk mengisi seluruh file di folder `src/`.
4. **Uji Lokal:** Isi `.env.local` dengan URL dan Anon Key Supabase, lalu buka dua tab browser berdampingan (`/display` dan `/join`) untuk menguji sinkronisasi *realtime*.
5. **Deploy ke Vercel:** Push repository ke GitHub dan hubungkan ke **Vercel** agar mendapatkan tautan HTTPS siap pakai untuk dicetak menjadi poster QR Code di stand.
