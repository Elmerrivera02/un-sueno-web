create extension if not exists pgcrypto with schema extensions;

create table if not exists public.fanzine_config (
  id smallint primary key default 1 check (id = 1),
  description text not null default 'Dos fragmentos visuales esperan detrás de esta señal.',
  password_hash text not null,
  image_one_path text,
  image_two_path text,
  updated_at timestamptz not null default now()
);

alter table public.fanzine_config enable row level security;

insert into public.fanzine_config (id, password_hash)
values (1, crypt('1234', gen_salt('bf')))
on conflict (id) do nothing;

drop policy if exists "Admins read fanzine config" on public.fanzine_config;
create policy "Admins read fanzine config"
on public.fanzine_config for select to authenticated
using (public.is_admin());

insert into storage.buckets (id, name, public)
values ('fanzine-assets', 'fanzine-assets', false)
on conflict (id) do update set public = false;

drop policy if exists "Admins upload fanzine assets" on storage.objects;
create policy "Admins upload fanzine assets"
on storage.objects for insert to authenticated
with check (bucket_id = 'fanzine-assets' and public.is_admin());

drop policy if exists "Admins read fanzine assets" on storage.objects;
create policy "Admins read fanzine assets"
on storage.objects for select to authenticated
using (bucket_id = 'fanzine-assets' and public.is_admin());

drop policy if exists "Admins delete fanzine assets" on storage.objects;
create policy "Admins delete fanzine assets"
on storage.objects for delete to authenticated
using (bucket_id = 'fanzine-assets' and public.is_admin());

create or replace function public.admin_update_fanzine_config(
  p_description text,
  p_password text,
  p_image_one_path text,
  p_image_two_path text
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.is_admin() then
    raise exception 'Acceso denegado';
  end if;

  update public.fanzine_config
  set description = trim(p_description),
      password_hash = case
        when p_password is null or length(trim(p_password)) = 0 then password_hash
        else crypt(p_password, gen_salt('bf'))
      end,
      image_one_path = p_image_one_path,
      image_two_path = p_image_two_path,
      updated_at = now()
  where id = 1;

  if not found then
    raise exception 'No existe la configuración del Fanzine. Ejecuta nuevamente supabase/fanzine.sql.';
  end if;
end;
$$;

revoke all on function public.admin_update_fanzine_config(text,text,text,text) from public;
grant execute on function public.admin_update_fanzine_config(text,text,text,text) to authenticated;

create or replace function public.verify_fanzine_password(p_password text)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from public.fanzine_config
    where id = 1
      and password_hash = crypt(p_password, password_hash)
  );
$$;

revoke all on function public.verify_fanzine_password(text) from public;
grant execute on function public.verify_fanzine_password(text) to service_role;
