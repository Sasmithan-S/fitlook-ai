-- ─────────────────────────────────────────────────────────────
-- FitLook AI — 0001 : schéma de base
-- ─────────────────────────────────────────────────────────────

create extension if not exists "pgcrypto";

-- Profils utilisateur + quota + clé BYOK chiffrée.
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  free_generations_used int not null default 0,
  free_generations_limit int not null default 3,
  api_key_encrypted text,                 -- clé OpenAI BYOK chiffrée (jamais en clair, jamais exposée au client)
  created_at timestamptz not null default now()
);

-- Générations d'images.
create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending','processing','succeeded','failed')),
  source_image_path text,
  result_image_path text,
  params jsonb not null default '{}'::jsonb,
  error text,
  used_byok boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists generations_user_created_idx
  on public.generations (user_id, created_at desc);

-- Annonces générées (titre/description Vinted).
create table if not exists public.listing_outputs (
  id uuid primary key default gen_random_uuid(),
  generation_id uuid references public.generations(id) on delete set null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  description text not null default '',
  hashtags text[] not null default '{}',
  category text not null default '',
  suggested_price text not null default '',
  condition text not null default '',
  photo_tips text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists listing_user_created_idx
  on public.listing_outputs (user_id, created_at desc);

-- Crée automatiquement un profil à l'inscription.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_profiles (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
