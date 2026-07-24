-- =============================================================================
-- 20260724150000_p9f_auth_hook_rls_zugriff.sql — le hook JWT doit POUVOIR LIRE
-- profiles (24.07).
-- =============================================================================
-- Constat : hook « Customize Access Token » ACTIVÉ au dashboard, et pourtant
-- aucun claim user_role dans le jeton (🩺 : ⛔ Token OHNE Rolle).
-- Cause : custom_access_token_hook s'exécute AVEC LES DROITS DE SON APPELANT
-- (supabase_auth_admin) — il n'est pas security definer. Or public.profiles
-- porte la RLS de production : sans policy pour ce rôle, le SELECT ne renvoie
-- AUCUNE ligne, v_rolle reste null et le hook retourne l'event inchangé…
-- silencieusement. Le GRANT posé en 20260718991000 ne suffit pas : un GRANT
-- ouvre la table, la RLS filtre les LIGNES.
--
-- Correctif (patron documenté par Supabase pour ce hook) :
--   1. accès au schéma + SELECT sur profiles pour supabase_auth_admin ;
--   2. POLICY permissive de lecture pour CE SEUL rôle interne ;
--   3. EXECUTE du hook réservé à supabase_auth_admin (jamais aux clients).
-- Aucun élargissement pour les comptes utilisateurs : supabase_auth_admin est
-- le rôle interne de GoTrue, inaccessible depuis l'app (clé publishable).
-- Idempotent ; sans effet là où le rôle n'existe pas (PGlite/local).
-- =============================================================================

do $$
begin
  grant usage on schema public to supabase_auth_admin;
  grant select on table public.profiles to supabase_auth_admin;
  grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
exception when undefined_object then null;
end $$;

-- La policy : sans elle, la RLS de profiles masque toutes les lignes au hook.
do $$
begin
  drop policy if exists auth_admin_liest_profile on public.profiles;
  create policy auth_admin_liest_profile on public.profiles
    as permissive for select to supabase_auth_admin
    using (true);
exception when undefined_object then null;
end $$;

-- Le hook n'est appelable que par GoTrue — un client ne forge pas ses claims.
do $$
begin
  revoke execute on function public.custom_access_token_hook(jsonb) from authenticated, anon, public;
exception when others then null;
end $$;
