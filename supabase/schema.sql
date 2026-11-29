create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.transmedia_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  description text,
  video_path text not null unique,
  thumbnail_url text,
  unlock_at timestamptz not null,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.transmedia_videos enable row level security;

drop policy if exists "Public reads published transmedia" on public.transmedia_videos;
create policy "Public reads published transmedia"
on public.transmedia_videos for select
using (published or public.is_admin());

drop policy if exists "Admins insert transmedia" on public.transmedia_videos;
create policy "Admins insert transmedia"
on public.transmedia_videos for insert
with check (public.is_admin());

drop policy if exists "Admins update transmedia" on public.transmedia_videos;
create policy "Admins update transmedia"
on public.transmedia_videos for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins delete transmedia" on public.transmedia_videos;
create policy "Admins delete transmedia"
on public.transmedia_videos for delete
using (public.is_admin());

insert into storage.buckets (id, name, public)
values ('transmedia-videos', 'transmedia-videos', false)
on conflict (id) do update set public = false;

drop policy if exists "Admins upload transmedia files" on storage.objects;
create policy "Admins upload transmedia files"
on storage.objects for insert to authenticated
with check (bucket_id = 'transmedia-videos' and public.is_admin());

drop policy if exists "Admins update transmedia files" on storage.objects;
create policy "Admins update transmedia files"
on storage.objects for update to authenticated
using (bucket_id = 'transmedia-videos' and public.is_admin());

drop policy if exists "Admins delete transmedia files" on storage.objects;
create policy "Admins delete transmedia files"
on storage.objects for delete to authenticated
using (bucket_id = 'transmedia-videos' and public.is_admin());

drop policy if exists "Unlocked transmedia files are readable" on storage.objects;
create policy "Unlocked transmedia files are readable"
on storage.objects for select
using (
  bucket_id = 'transmedia-videos'
  and (
    public.is_admin()
    or exists (
      select 1
      from public.transmedia_videos video
      where video.video_path = storage.objects.name
        and video.published
        and video.unlock_at <= now()
    )
  )
);

-- Después de crear el usuario en Authentication > Users, conviértelo en administrador:
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'TU_CORREO@gmail.com';
