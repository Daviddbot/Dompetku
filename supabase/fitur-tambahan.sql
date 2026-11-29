-- Fitur tambahan DompetKu: kategori buatan sendiri, utang/piutang, target tabungan.
-- Jalankan di Supabase: menu "SQL Editor" -> New query -> tempel seluruh isi file ini -> Run.
-- Aman dijalankan lebih dari sekali. Tabel transaksi (schema.sql) tidak disentuh.
-- Setiap tabel memakai Row Level Security: user hanya bisa melihat & mengubah datanya sendiri.

-- ===== Kategori buatan sendiri =====
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 30),
  type        text not null check (type in ('pemasukan', 'pengeluaran')),
  icon        text not null default '🏷️',
  color       text not null default '#64748b',
  created_at  timestamptz not null default now(),
  unique (user_id, type, name)
);

alter table public.categories enable row level security;

drop policy if exists "categories_own" on public.categories;
create policy "categories_own" on public.categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ===== Utang & piutang =====
-- kind 'utang'   = kamu berutang ke orang lain
-- kind 'piutang' = orang lain berutang ke kamu
create table if not exists public.debts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind        text not null check (kind in ('utang', 'piutang')),
  person      text not null check (char_length(person) between 1 and 60),
  amount      bigint not null check (amount > 0),
  note        text not null default '',
  due_date    date,
  paid_at     timestamptz,
  created_at  timestamptz not null default now()
);

create index if not exists debts_user_idx on public.debts (user_id, created_at desc);

alter table public.debts enable row level security;

drop policy if exists "debts_own" on public.debts;
create policy "debts_own" on public.debts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ===== Target tabungan =====
create table if not exists public.savings_goals (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name           text not null check (char_length(name) between 1 and 60),
  icon           text not null default '🎯',
  target_amount  bigint not null check (target_amount > 0),
  saved_amount   bigint not null default 0 check (saved_amount >= 0),
  deadline       date,
  created_at     timestamptz not null default now()
);

create index if not exists savings_goals_user_idx on public.savings_goals (user_id, created_at);

alter table public.savings_goals enable row level security;

drop policy if exists "savings_goals_own" on public.savings_goals;
create policy "savings_goals_own" on public.savings_goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
