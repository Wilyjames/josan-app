-- =============================================================================
--  POSE PROD, TRAIN 33 — 20261111424100 + 20261111424110 dans UNE transaction (A.mig, 11.11.2026).
--  Inscription : les DEUX versions sont inscrites ICI, dans la même transaction, APRÈS les deux
--  corps. Si une instruction lève, rien n'est appliqué ni inscrit (prouvé, PG16 local).
--  Le nom commence par 20261111424110_ pour que migration-anwenden relise la ligne 424110 (son
--  propre insert « on conflict do nothing » ne change rien) et rende rc=0. Le dossier
--  supabase/pose-33/ n'est lu par aucune garde (elles lisent migrations/ et nur-staging/).
--  Pourquoi une seule transaction : 424100 seule retire l'exécution du pre-request à anon et
--  recharge PostgREST. Ici, le « notify pgrst » n'est délivré qu'au COMMIT, quand le grant à anon
--  de 424110 est déjà en place : aucune fenêtre.
--  Usage (A seul) : node scripts/v10/balayage/migration-anwenden.mjs production supabase/pose-33/20261111424110_pose33_424100_et_424110.sql
--  (sans --anwenden : lecture seule ; puis avec --anwenden). Relecture après : voir RELECTURE en fin de fichier.
--  Les deux corps ci-dessous sont les fichiers du dépôt, recopiés OCTET POUR OCTET entre les balises.
-- =============================================================================
begin;
-- >>>>> 20261111424100_m2_droits_konto_vor_anfrage.sql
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
-- <<<<< 20261111424100
-- >>>>> 20261111424110_m2_droits_konto_vor_anfrage_anon.sql
-- =============================================================================
--  A.mig · S-DROITS-01, correctif de 20261111424100 (11.11.2026) — la porte pre-request
--  doit être EXÉCUTABLE par anon.
-- =============================================================================
--  FAUTE (constatée par A en staging, 11.11 ~17:45Z) : 424100 pose
--  pgrst.db_pre_request = public.konto_vor_anfrage, que PostgREST appelle avant CHAQUE
--  requête REST, sous le rôle de la requête — anon compris. 424100 retire l'exécution à
--  anon (« revoke all … from public, anon ») : toute requête REST anonyme est refusée,
--  401 / 42501 « permission denied for function konto_vor_anfrage ». Retour arrière fait
--  en staging (reset pgrst.db_pre_request). 424100 n'est pas réécrite (posée en staging).
--
--  CE QUE FAIT CE FICHIER (rien n'est retiré à personne) :
--   ① konto_vor_anfrage() : même corps que 424100, plus une PREMIÈRE ligne : sans compte
--     connecté (auth.uid() nul : anon, service_role sans sub) → retour immédiat, quelle que
--     soit la porte e42_40 (AUS ou EIN). Pour un compte connecté, rien ne change : porte AUS
--     → retour ; porte EIN → refus 42501 d'un compte désactivé ou sans profil, sauf
--     GET/HEAD /profiles ; toute erreur inattendue laisse passer.
--   ② grant execute à anon (en plus d'authenticated et service_role). La fonction ne lit
--     rien pour anon et ne renvoie rien (void) : aucune donnée exposée.
--   ③ repose pgrst.db_pre_request = public.konto_vor_anfrage sur authenticator (si le rôle
--     existe) et recharge la configuration de PostgREST. Les autres réglages du rôle
--     (statement_timeout, lock_timeout, session_preload_libraries) restent.
--
--  ORDRE : APRÈS 20261111424100. En prod, où 424100 n'est pas posée : 424100 et ce
--  fichier dans la MÊME pose (même transaction), sinon la fenêtre entre les deux refuse
--  toute requête anonyme. Ce fichier seul suffit aussi (il porte le corps entier).
--  CONTRÔLE APRÈS POSE (staging d'abord) : une requête REST anonyme répond comme avant
--  (42501 sur la TABLE, pas sur la fonction) ; un compte actif lit comme avant.
--  ROLLBACK : alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';
--  (la fonction peut rester : sans le réglage, personne ne l'appelle).
--  Idempotente. Aucune donnée touchée. Aucun DELETE.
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
    if auth.uid() is null then return; end if;   -- 424110 : anon / sans compte → rien, porte AUS ou EIN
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
revoke all on function public.konto_vor_anfrage() from public;
grant execute on function public.konto_vor_anfrage() to anon, authenticated, service_role;
comment on function public.konto_vor_anfrage() is
  'S-DROITS-01 (424100, corrige 424110) : pre-request PostgREST (pgrst.db_pre_request), executable par anon. Sans compte : rien. Porte e42_40 EIN : refuse (42501) toute requete REST d un compte desactive ou sans profil, sauf GET /profiles.';

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'authenticator') then
    execute 'alter role authenticator set pgrst.db_pre_request = ''public.konto_vor_anfrage''';
    notify pgrst, 'reload config';
  else
    raise notice '424110 : pas de role authenticator ici, pgrst.db_pre_request non pose';
  end if;
end $$;
-- <<<<< 20261111424110
insert into supabase_migrations.schema_migrations (version, name) values
  ('20261111424100', 'm2_droits_konto_vor_anfrage'),
  ('20261111424110', 'm2_droits_konto_vor_anfrage_anon')
on conflict (version) do nothing;
commit;
-- RELECTURE (à jouer après, lecture seule) :
--   select proacl from pg_proc where proname = 'konto_vor_anfrage';                       -- anon=X présent
--   select setconfig from pg_db_role_setting where setrole = 'authenticator'::regrole;    -- pgrst.db_pre_request=public.konto_vor_anfrage
--   select version from supabase_migrations.schema_migrations where version in ('20261111424100','20261111424110');  -- 2 lignes
