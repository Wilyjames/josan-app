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
