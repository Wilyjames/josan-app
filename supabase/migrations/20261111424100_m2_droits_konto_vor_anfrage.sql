-- =============================================================================
--  M2.s-droits · S-DROITS-01, 2e partie (11.11.2026) — la porte des RPC : pre-request PostgREST.
--  DERRIÈRE LE MÊME INTERRUPTEUR (porte e42_40 de app_state_c15_schalter), STANDARD AUS.
-- =============================================================================
--  POURQUOI. Les fonctions SECURITY DEFINER ne passent pas par la RLS : la policy restrictive de
--  20261111424000 ne les couvre pas. Mesuré (matrice, colonnes « inaktiv » / « ohne ») : un compte
--  désactivé appelle plan_woche_lesen, dokument_lesen, alle_kanal_profil_lesen, app_state_eigen_lesen…
--  Aucune de ces fonctions n'est réécrite ici (elles ont leurs propriétaires) : UNE fonction
--  appelée par PostgREST avant CHAQUE requête REST (tables et RPC) juge le compte.
--  CE QUE FAIT LA FONCTION : porte AUS → retour immédiat. Porte EIN : seul un compte connecté
--  (rôle authenticated) désactivé ou sans profil est refusé (42501, « Dieses Konto ist
--  deaktiviert. ») ; la relecture de SA ligne profiles (GET /profiles) reste permise pour que
--  l'écran affiche le motif. Toute erreur INATTENDUE laisse passer (jamais de panne générale).
--  À POSER EN STAGING D'ABORD ; contrôle après pose : une requête REST d'un compte actif répond
--  comme avant (porte AUS : la fonction ne fait que lire une ligne de l'interrupteur).
--  ROLLBACK : alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';
-- =============================================================================

create or replace function public.konto_vor_anfrage()
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_refus boolean := false;
begin
  begin
    if not public.c15_tuer_zu('e42_40') then return; end if;
    if coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'authenticated' then return; end if;
    if public.konto_gueltig() then return; end if;
    if coalesce(current_setting('request.path', true), '') = '/profiles'
       and coalesce(current_setting('request.method', true), '') in ('GET', 'HEAD') then return; end if;
    v_refus := true;
  exception when others then
    return;   -- erreur inattendue : on laisse passer, la RLS juge comme avant
  end;
  if v_refus then
    raise exception 'Dieses Konto ist deaktiviert.' using errcode = '42501';
  end if;
end;
$$;
revoke all on function public.konto_vor_anfrage() from public, anon;
grant execute on function public.konto_vor_anfrage() to authenticated, service_role;
comment on function public.konto_vor_anfrage() is
  'S-DROITS-01 : pre-request PostgREST (pgrst.db_pre_request). Porte e42_40 EIN : refuse (42501) toute requete REST d un compte desactive ou sans profil, sauf GET /profiles.';

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'authenticator') then
    execute 'alter role authenticator set pgrst.db_pre_request = ''public.konto_vor_anfrage''';
    notify pgrst, 'reload config';
  else
    raise notice 'S-DROITS-01 : pas de role authenticator ici, pgrst.db_pre_request non pose';
  end if;
end $$;
