-- ─────────────────────────────────────────────────────────────
-- FitLook AI — 0002 : Row Level Security
-- Chaque utilisateur ne voit/modifie que ses propres lignes.
-- La colonne api_key_encrypted est protégée : voir la vue ci-dessous.
-- ─────────────────────────────────────────────────────────────

alter table public.user_profiles  enable row level security;
alter table public.generations    enable row level security;
alter table public.listing_outputs enable row level security;

-- user_profiles : lecture/maj de SON profil uniquement.
-- ⚠️ Pour ne jamais exposer la clé chiffrée au client, l'app lit le profil
-- via la vue "my_profile" (sans la colonne api_key_encrypted). L'écriture de
-- la clé se fait côté serveur avec le client service_role.
drop policy if exists "profiles_select_own" on public.user_profiles;
create policy "profiles_select_own" on public.user_profiles
  for select using (auth.uid() = user_id);

drop policy if exists "profiles_update_own" on public.user_profiles;
create policy "profiles_update_own" on public.user_profiles
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- generations
drop policy if exists "gen_select_own" on public.generations;
create policy "gen_select_own" on public.generations
  for select using (auth.uid() = user_id);

drop policy if exists "gen_insert_own" on public.generations;
create policy "gen_insert_own" on public.generations
  for insert with check (auth.uid() = user_id);

drop policy if exists "gen_delete_own" on public.generations;
create policy "gen_delete_own" on public.generations
  for delete using (auth.uid() = user_id);

-- listing_outputs
drop policy if exists "listing_select_own" on public.listing_outputs;
create policy "listing_select_own" on public.listing_outputs
  for select using (auth.uid() = user_id);

drop policy if exists "listing_insert_own" on public.listing_outputs;
create policy "listing_insert_own" on public.listing_outputs
  for insert with check (auth.uid() = user_id);

-- Vue sûre : profil sans la clé chiffrée, + booléen has_byok.
create or replace view public.my_profile
with (security_invoker = true) as
  select user_id, free_generations_used, free_generations_limit,
         (api_key_encrypted is not null) as has_byok,
         created_at
  from public.user_profiles
  where user_id = auth.uid();
