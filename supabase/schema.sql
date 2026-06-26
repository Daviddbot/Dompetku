-- Jalankan skrip ini di Supabase: menu "SQL Editor" -> New query -> Run.
-- Membuat tabel transaksi + keamanan baris (RLS) agar tiap user
-- hanya bisa melihat & mengubah datanya sendiri.

create table if not exists public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  date        date not null,
  type        text not null check (type in ('pemasukan', 'pengeluaran')),
  amount      bigint not null check (amount >= 0),
  category    text not null,
  note        text not null default '',
  created_at  timestamptz not null default now()
);

-- Index untuk query per user & urut tanggal.
create index if not exists transactions_user_date_idx
  on public.transactions (user_id, date desc);

-- Aktifkan Row Level Security.
alter table public.transactions enable row level security;

-- Policy: user hanya boleh mengakses baris miliknya sendiri.
drop policy if exists "select_own" on public.transactions;
create policy "select_own" on public.transactions
  for select using (auth.uid() = user_id);

drop policy if exists "insert_own" on public.transactions;
create policy "insert_own" on public.transactions
  for insert with check (auth.uid() = user_id);

drop policy if exists "update_own" on public.transactions;
create policy "update_own" on public.transactions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "delete_own" on public.transactions;
create policy "delete_own" on public.transactions
  for delete using (auth.uid() = user_id);
