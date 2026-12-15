-- ==========================================================
-- RPL Tech Playground: Live Avatar Lobby
-- Jalankan skrip ini pada SQL Editor di Dashboard Supabase
-- ==========================================================

-- 1. Tabel utama pengunjung pameran
create table if not exists public.visitors (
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
create index if not exists idx_visitors_action_updated on public.visitors (action_updated_at desc);
create index if not exists idx_visitors_whatsapp on public.visitors (whatsapp);

-- 3. Aktifkan Supabase Realtime untuk tabel visitors
alter publication supabase_realtime add table public.visitors;

-- 4. Berikan hak akses tabel & sequence ke role anon & authenticated
grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.visitors to anon, authenticated;
grant usage, select on sequence public.visitors_visitor_number_seq to anon, authenticated;

-- 5. Konfigurasi Row Level Security (RLS)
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

-- ==========================================================
-- 6. Tabel Skor Fast Typing RPL (Arena Ketik Cepat)
-- ==========================================================
create table if not exists public.typing_scores (
  id uuid default gen_random_uuid() primary key,
  visitor_id uuid references public.visitors(id) on delete cascade,
  visitor_name varchar(20) not null,
  school_name varchar(60) not null,
  wpm int not null default 0,
  accuracy int not null default 100,
  words_completed int not null default 0,
  score int not null default 0,
  created_at timestamptz default now()
);

create index if not exists idx_typing_scores_rank
  on public.typing_scores (score desc, wpm desc, created_at desc);

-- Aktifkan Supabase Realtime agar dashboard /admin bisa pantau skor Fast Typing secara live
alter publication supabase_realtime add table public.typing_scores;

grant select, insert on table public.typing_scores to anon, authenticated;

alter table public.typing_scores enable row level security;

create policy "Allow public read typing_scores"
  on public.typing_scores for select
  using (true);

create policy "Allow public insert typing_scores"
  on public.typing_scores for insert
  with check (
    wpm >= 0 and wpm <= 250
    and accuracy >= 0 and accuracy <= 100
    and score >= 0
  );
