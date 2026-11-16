-- ============================================================================
--  W477, TROISIÈME RÉCIDIVE (24.10.2026) : SEPT FONCTIONS app_state_* NÉES
--  APRÈS LA FERMETURE DU 08.10 PORTENT DE NOUVEAU EXECUTE POUR PUBLIC/anon.
--
--  Mesure : sonde 34 de l'audit du 24.10 (docs/AUDIT-SUPABASE-24-10), jouée
--  sur la production à la tête posée 404554663. has_function_privilege('anon')
--  rend vrai pour les sept fonctions ci-dessous — toutes déclarées par des
--  migrations du 16.10 au 23.10, donc APRÈS 20261008110000_w477 : Postgres
--  rend EXECUTE à PUBLIC à chaque création, et ces migrations ne le
--  révoquaient pas. Même mécanique que le n°367 (27.08) et que W477 (08.10).
--
--  Gravité lue dans les corps, avant ce correctif : AUCUNE écriture possible —
--  app_state_override_uebernehmen, app_state_schreibrechte_garde et
--  app_state_signal_setzen sont des fonctions TRIGGER (inappelables par
--  l'API) ; app_state_drole() lit le profil de la session (anon : aucune) ;
--  app_state_bereich_droles / app_state_lese_urteil / app_state_matrix_urteil
--  laissent au mieux sonder la matrice des droits (divulgation de réglage,
--  pas de donnée). On referme par doctrine : « un anonyme n'entre par aucune
--  fonction » (décision du 27.08, remise en place le 08.10).
--
--  Comme W477 : retirer à PUBLIC ET à anon (un droit venu de PUBLIC ne se
--  retire pas à un rôle nommé), accorder explicitement à authenticated et
--  service_role pour que les politiques RLS et les déclencheurs continuent
--  de s'évaluer exactement comme aujourd'hui.
-- ============================================================================

do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as sig
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname in (
         'app_state_bereich_droles',
         'app_state_drole',
         'app_state_lese_urteil',
         'app_state_matrix_urteil',
         'app_state_override_uebernehmen',
         'app_state_schreibrechte_garde',
         'app_state_signal_setzen')
  loop
    execute format('revoke execute on function %s from public', fn.sig);
    execute format('revoke execute on function %s from anon', fn.sig);
    execute format('grant execute on function %s to authenticated', fn.sig);
    execute format('grant execute on function %s to service_role', fn.sig);
  end loop;
end $$;

-- Contrôle (lecture seule, à rejouer par la sonde 34 après pose) :
--   select proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
--    where n.nspname='public' and proname like 'app_state%'
--      and has_function_privilege('anon', p.oid, 'execute');
--   → doit rendre ZÉRO ligne.
