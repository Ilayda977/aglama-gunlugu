-- Kendine Ağlama Günlüğü — Supabase kurulumu
-- Supabase panelinde: SQL Editor → New query → bu dosyanın tamamını yapıştır → Run
-- Birden fazla kez çalıştırmak güvenlidir.

-- 1) Ağlama kayıtları -------------------------------------------------------
create table if not exists public.entries (
  id           text primary key,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date         date not null,
  time         text,
  emotion      text not null,
  intensity    smallint not null default 3 check (intensity between 1 and 5),
  duration     integer not null default 10 check (duration >= 0),
  reasons      text[] not null default '{}',
  why          text,
  who          text,
  place        text,
  city         text,
  after        text,
  memory       text,
  photo_paths  text[] not null default '{}',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists entries_user_date_idx on public.entries (user_id, date desc);

-- Giriş yapmış kullanıcılar tabloya API'den erişebilsin (kurallar aşağıda daraltılıyor)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.entries to authenticated;
revoke all on public.entries from anon;

-- Herkes SADECE kendi kayıtlarını görebilir / değiştirebilir
alter table public.entries enable row level security;

drop policy if exists "kendi kayitlarini gor"   on public.entries;
drop policy if exists "kendi kaydini ekle"      on public.entries;
drop policy if exists "kendi kaydini guncelle"  on public.entries;
drop policy if exists "kendi kaydini sil"       on public.entries;

create policy "kendi kayitlarini gor"  on public.entries for select using (auth.uid() = user_id);
create policy "kendi kaydini ekle"     on public.entries for insert with check (auth.uid() = user_id);
create policy "kendi kaydini guncelle" on public.entries for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "kendi kaydini sil"      on public.entries for delete using (auth.uid() = user_id);

-- 2) Fotoğraflar (gizli depo) ------------------------------------------------
-- Her kullanıcının fotoğrafları "photos/<kullanici-id>/..." klasöründe durur.
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists "kendi fotograflarini gor"  on storage.objects;
drop policy if exists "kendi fotografini yukle"   on storage.objects;
drop policy if exists "kendi fotografini guncelle" on storage.objects;
drop policy if exists "kendi fotografini sil"     on storage.objects;

create policy "kendi fotograflarini gor" on storage.objects for select
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "kendi fotografini yukle" on storage.objects for insert
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "kendi fotografini guncelle" on storage.objects for update
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "kendi fotografini sil" on storage.objects for delete
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- 3) Hesabı silme -----------------------------------------------------------
-- Uygulamadaki "Hesabımı sil" düğmesi bunu çağırır. Sadece çağıran kişinin
-- kendi hesabını ve kayıtlarını siler (fotoğrafları uygulama önceden siler).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'giris yapilmamis';
  end if;
  delete from public.entries where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
