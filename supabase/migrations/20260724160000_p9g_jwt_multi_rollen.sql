-- =============================================================================
-- 20260724160000_p9g_jwt_multi_rollen.sql — MULTI-PROFILS dans le jeton (24.07)
-- =============================================================================
-- Wortlaut 24.07 : « n'oublie pas que les rôles sont multiples ».
--
-- Défaut corrigé ici : le hook ne posait qu'UN claim `user_role`
-- (= profiles.rolle, le rôle principal) et authorize() ne testait que celui-là.
-- Or un compte Disposition porte `droles text[]` (multi-profils, P8) et peut
-- CHANGER DE PROFIL dans l'app sans se déconnecter — le jeton, lui, ne bouge
-- pas. Un compte [einsatzleiter, lohn] basculé sur « Lohnbuchhaltung » se
-- serait donc vu refuser les lectures Lohn dès le passage du planning en
-- tables : écrans vides, alors que le compte a bien le droit.
--
-- Correctif :
--   1. rolle_v2(v1) — correspondance drole v1 → enum rolle v2 (même table que
--      la migration P9c, en SQL cette fois : une seule source de vérité).
--   2. le hook pose EN PLUS `user_roles` = TOUS les rôles v2 du compte
--      (drole ∪ droles ; un Mitarbeiter → ['mitarbeiter']). `user_role` reste
--      posé (compatibilité : rien de ce qui existe ne casse).
--   3. authorize() accorde la permission si l'UN QUELCONQUE des rôles du
--      compte la possède — l'app reste seule maîtresse du profil AFFICHÉ,
--      la base ne fait que ne plus brider ce à quoi le compte a droit.
--
-- Note de sécurité : on n'élargit RIEN au-delà de ce que le compte possède
-- déjà — `droles` est écrit par l'administration des comptes (Edge Function
-- admin-accounts, service_role), jamais par le client.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Correspondance v1 → v2 (null si inconnue : aucun droit accordé).
-- ---------------------------------------------------------------------------
create or replace function public.rolle_v2(p_v1 text)
returns text
language sql
immutable
as $$
  select case p_v1
    when 'master'        then 'administrator'
    when 'chefin'        then 'geschaeftsfuehrung'
    when 'teamleiter'    then 'teamleiter'
    when 'einsatzleiter' then 'einsatzleiter'
    when 'statistiker'   then 'statistiker'
    when 'kraftstoff'    then 'kraftstoff'
    when 'fuhrpark'      then 'fuhrpark'
    when 'verwaltung'    then 'verwaltung'
    when 'lohn'          then 'lohn'
    when 'material'      then 'materialwirtschaft'
    when 'lnb'           then 'ln_manager'
    else null
  end
$$;

-- ---------------------------------------------------------------------------
-- 2) Hook : user_role (principal, compat) + user_roles (TOUS les profils).
-- ---------------------------------------------------------------------------
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
declare
  claims   jsonb;
  v_role   text;      -- 'mitarbeiter' | 'disposition'
  v_rolle  text;      -- profiles.rolle (v2, principal)
  v_drole  text;
  v_droles text[];
  v_rollen text[];
begin
  select p.role, p.rolle::text, p.drole, coalesce(p.droles, '{}')
    into v_role, v_rolle, v_drole, v_droles
    from public.profiles p
   where p.id = (event ->> 'user_id')::uuid;

  if v_role = 'mitarbeiter' then
    v_rollen := array['mitarbeiter'];
  else
    select coalesce(array_agg(distinct z.m), '{}')
      into v_rollen
      from unnest(array[v_drole] || v_droles) as t(x)
      cross join lateral (select public.rolle_v2(t.x) as m) z
     where z.m is not null;
  end if;

  -- Repli : compte sans drole exploitable mais avec un rôle v2 déjà posé.
  if (v_rollen is null or cardinality(v_rollen) = 0) and v_rolle is not null then
    v_rollen := array[v_rolle];
  end if;

  claims := coalesce(event -> 'claims', '{}'::jsonb);
  if v_rolle is not null then
    claims := jsonb_set(claims, '{user_role}', to_jsonb(v_rolle));
  elsif v_rollen is not null and cardinality(v_rollen) > 0 then
    -- Pas de colonne rolle mais des droles exploitables : le claim principal
    -- ne doit pas rester vide (authorize() historique s'appuie dessus).
    claims := jsonb_set(claims, '{user_role}', to_jsonb(v_rollen[1]));
  end if;
  if v_rollen is not null and cardinality(v_rollen) > 0 then
    claims := jsonb_set(claims, '{user_roles}', to_jsonb(v_rollen));
  end if;

  return jsonb_set(event, '{claims}', claims);
end $$;

do $$
begin
  grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
exception when undefined_object then null;
end $$;
do $$
begin
  revoke execute on function public.custom_access_token_hook(jsonb) from authenticated, anon, public;
exception when others then null;
end $$;

-- ---------------------------------------------------------------------------
-- 3) jwt_rollen() + authorize() multi-rôles.
-- ---------------------------------------------------------------------------
create or replace function public.jwt_rollen()
returns text[]
language sql
stable
as $$
  select coalesce(
    array(
      select jsonb_array_elements_text(
        nullif(current_setting('request.jwt.claims', true), '')::jsonb -> 'user_roles')
    ),
    '{}'::text[]
  )
$$;

grant execute on function public.jwt_rollen() to authenticated, service_role;

-- Un compte est autorisé si l'UN de ses rôles porte la permission.
-- (jwt_rolle() conservé : jetons émis avant cette migration, service_role.)
create or replace function public.authorize(p_permission text)
returns boolean
language sql
stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.role_permissions rp
    where rp.permission = p_permission
      and (
        rp.rolle::text = public.jwt_rolle()
        or rp.rolle::text = any (public.jwt_rollen())
      )
  )
$$;

grant execute on function public.authorize(text) to authenticated, service_role;
