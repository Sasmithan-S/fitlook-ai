-- ─────────────────────────────────────────────────────────────
-- FitLook AI — 0003 : Supabase Storage
-- Bucket privé "generations". Les fichiers sont rangés par user_id :
--   {user_id}/{generation_id}/source.ext
--   {user_id}/{generation_id}/result.png
-- L'app sert les images via des URLs signées générées côté serveur.
-- ─────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('generations', 'generations', false, 10485760,
        array['image/jpeg','image/png','image/webp','image/svg+xml'])
on conflict (id) do nothing;

-- L'utilisateur ne peut accéder qu'au dossier portant son propre user_id.
drop policy if exists "gen_storage_select_own" on storage.objects;
create policy "gen_storage_select_own" on storage.objects
  for select using (
    bucket_id = 'generations'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "gen_storage_insert_own" on storage.objects;
create policy "gen_storage_insert_own" on storage.objects
  for insert with check (
    bucket_id = 'generations'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "gen_storage_delete_own" on storage.objects;
create policy "gen_storage_delete_own" on storage.objects
  for delete using (
    bucket_id = 'generations'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
