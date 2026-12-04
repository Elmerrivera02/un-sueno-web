create extension if not exists pgcrypto with schema extensions;

create table if not exists public.dream_archives (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  alias text not null check (char_length(alias) between 1 and 80),
  testimony text not null check (char_length(testimony) between 20 and 2400),
  password_hash text not null,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.dream_archives enable row level security;

drop policy if exists "Admins manage dream archives" on public.dream_archives;
create policy "Admins manage dream archives"
on public.dream_archives for all to authenticated
using (public.is_admin())
with check (public.is_admin());

notify pgrst, 'reload schema';
