# TECH_SPEC.md — Technical Architecture & Database Specification
## RPL Tech Playground: Live Avatar Lobby

### 1. Stack Teknologi
- **Framework Frontend:** Next.js (App Router) + TypeScript
- **Styling & Animasi:** Tailwind CSS (transisi CSS GPU-accelerated `transform: translate3d()`)
- **Database & Realtime Engine:** Supabase (PostgreSQL + Supabase Realtime Postgres Changes)
- **QR Code Generator:** `qrcode.react` atau komponen SVG QR ringan pada layar `/display`
- **Deployment / Hosting:** Vercel (HTTPS otomatis agar pemindaian QR lewat kamera smartphone langsung terbuka tanpa peringatan keamanan)

---

### 2. Skema Database Supabase (`schema.sql`)

Jalankan skrip SQL berikut pada **SQL Editor** di dashboard proyek Supabase:

```sql
-- 1. Tabel utama pengunjung pameran
create table public.visitors (
  id uuid default gen_random_uuid() primary key,
  visitor_number serial,
  name varchar(20) not null,
  school_name varchar(60) not null,
  whatsapp varchar(15) not null unique,
  avatar_id varchar(20) not null default 'char_1',
  current_zone varchar(20) not null default 'lobby',
  visited_zones jsonb not null default '[]'::jsonb,
  last_action varchar(30) default 'spawn',
  action_updated_at timestamptz default now(),
  created_at timestamptz default now()
);

-- 2. Indeks untuk mempercepat query layar /display dan pencarian nomor WA
create index idx_visitors_action_updated on public.visitors (action_updated_at desc);
create index idx_visitors_whatsapp on public.visitors (whatsapp);

-- 3. Aktifkan Supabase Realtime untuk tabel visitors
alter publication supabase_realtime add table public.visitors;

-- 4. Konfigurasi Row Level Security (RLS)
alter table public.visitors enable row level security;

-- Kebijakan baca publik (untuk layar /display, cek duplikat WA, dan rekap /admin)
create policy "Allow public read visitors"
  on public.visitors for select
  using (true);

-- Kebijakan pendaftaran pengunjung baru
create policy "Allow public insert visitors"
  on public.visitors for insert
  with check (
    char_length(trim(name)) >= 2
    and char_length(trim(school_name)) >= 3
    and whatsapp ~ '^08[0-9]{8,11}$'
  );

-- Kebijakan pembaruan zona divisi dan reaksi
create policy "Allow public update visitor state"
  on public.visitors for update
  using (true)
  with check (true);
```

---

### 3. Spesifikasi Sinkronisasi Realtime

1. **Channel Subscription (`/display`):**
   - Berlangganan ke channel `public:visitors` menggunakan `supabase.channel('rpl-lobby-display')`.
   - Mendengarkan event `INSERT` (pengunjung baru masuk ke `lobby`) dan `UPDATE` (perpindahan `current_zone` atau perubahan `last_action`).
2. **Manajemen Kapasitas Layar TV:**
   - Saat inisialisasi, `/display` memuat maksimal **35 baris terbaru** (`order('action_updated_at', { ascending: false }).limit(35)`).
   - Saat ada pengunjung ke-36 yang masuk atau aktif, avatar terlama di layar otomatis digeser keluar dari kanvas aktif (data tetap tersimpan permanen di database).
   - Total pendaftar keseluruhan dihitung terpisah menggunakan query `select('*', { count: 'exact', head: true })`.
3. **Penempatan Koordinat Avatar Anti-Tumpuk:**
   - Setiap zona (`lobby`, `web-app`, `game-dev`, `ui-ux`, `cloud-db`, `qa-sec`) memiliki titik pusat koordinat persentase `(centerX%, centerY%)`.
   - Setiap avatar diberi *deterministic offset* berbasis hash `visitor.id` dalam radius `±6%` horizontal dan `±5%` vertikal agar beberapa avatar di zona yang sama tetap terbaca jelas dan tidak saling menumpuk tepat di satu titik.

---

### 4. Aturan Validasi & Ketahanan Sistem

- **Normalisasi Nomor WhatsApp:**
  - Menghapus spasi, tanda hubung (`-`), dan mengubah awalan `+62` atau `62` menjadi `08` sebelum validasi regex `/^08[1-9][0-9]{7,10}$/`.
- **Penanganan Duplikat Nomor WA:**
  - Jika siswa mendaftar dengan nomor WA yang sudah ada di kolom `whatsapp`, backend mengambil data baris yang sudah ada, memperbarui `action_updated_at = now()`, dan mengembalikan sesi tersebut ke HP siswa.
- **Anti-Spam (*Client Cooldown*):**
  - Tombol reaksi dan perpindahan zona pada halaman `/join` memiliki *cooldown* `2000ms` (2 detik) untuk mencegah spam klik dan menjaga efisiensi kuota pesan *Realtime*.

---

### 5. Variabel Lingkungan (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_ADMIN_PIN=2027
NEXT_PUBLIC_APP_URL=https://rpl-lobby.vercel.app
```
