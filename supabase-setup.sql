-- Run this once in Supabase Dashboard -> SQL Editor.
-- The current trip site has no user login, so these policies preserve its
-- existing public shared-editing behavior. Anyone with the site/API URL can
-- read, overwrite, or delete trip data and photos. Do not use this pattern
-- for private information.

create table if not exists public.trip_content (
  id integer primary key check (id = 1),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.trip_content enable row level security;

-- Ensure the anon role has table privileges; RLS policies below restrict rows/actions.
grant select, insert, update on public.trip_content to anon;

drop policy if exists "Public can read trip content" on public.trip_content;
create policy "Public can read trip content"
on public.trip_content for select to anon using (true);

drop policy if exists "Public can insert trip content" on public.trip_content;
create policy "Public can insert trip content"
on public.trip_content for insert to anon with check (id = 1);

drop policy if exists "Public can update trip content" on public.trip_content;
create policy "Public can update trip content"
on public.trip_content for update to anon using (id = 1) with check (id = 1);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 8388608, array['image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608, allowed_mime_types = array['image/webp'];

drop policy if exists "Public can list trip photos" on storage.objects;
create policy "Public can list trip photos"
on storage.objects for select to anon using (bucket_id = 'photos');

drop policy if exists "Public can upload trip photos" on storage.objects;
create policy "Public can upload trip photos"
on storage.objects for insert to anon with check (bucket_id = 'photos');

drop policy if exists "Public can update trip photos" on storage.objects;
create policy "Public can update trip photos"
on storage.objects for update to anon using (bucket_id = 'photos') with check (bucket_id = 'photos');

drop policy if exists "Public can delete trip photos" on storage.objects;
create policy "Public can delete trip photos"
on storage.objects for delete to anon using (bucket_id = 'photos');
