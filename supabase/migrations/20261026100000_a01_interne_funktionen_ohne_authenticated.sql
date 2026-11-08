-- ============================================================================
--  A01 (26.10.2026) : AUTHENTICATED N'EXECUTE PLUS LES FONCTIONS INTERNES.
--
--  Constat, lecture seule du catalogue, identique staging / production :
--  219 fonctions de public sont executables par `authenticated` (anon et
--  PUBLIC : 0, cf. 20261008110000). Le frontend n'en appelle que 46 (grep
--  `.rpc(` dans src, appels dynamiques resolus), et 23 autres sont lues par
--  les politiques RLS, les vues ou les defaults. Le reste se partage en :
--
--   1) les 64 fonctions TRIGGER. PostgreSQL ne verifie EXECUTE qu'au
--      `create trigger`, jamais au declenchement : retirer le droit ne change
--      rien aux triggers, et PostgREST ne peut de toute facon pas les appeler.
--      Hygiene pure, on les ferme toutes, par le catalogue (les futures aussi
--      lorsqu'on rejoue cette migration).
--
--   2) 40 helpers `security definer` SANS controle d'acces propre (ni
--      authorize(), ni test sur l'appelant), que seuls des triggers, d'autres
--      fonctions definer, pg_cron ou les Edge Functions (service_role)
--      appellent. Appeles en direct par un salarie connecte, ils ecrivent
--      par-dessus la RLS, par exemple :
--        agg_ma_stunden_delta(ma, tag, 600, 1)      → +600 min chez n'importe qui
--        agg_kosten_baustelle_delta(bs, tag, ..., 12345) → +12 345 € d'agregat
--        zuweisung_antwort_anwenden / rpc_schicht_antwort → repondre pour la
--          Zuweisung d'un autre (la seule porte voulue : schicht_bestaetigen &
--          co., qui verifient eigene_mitarbeiter_id())
--        log_event / verlauf_schreiben              → evenements arbitraires
--        event_log_partitionen_vorbereiten          → partitions a volonte
--        ln_anfordern, erinnerungen_verarbeiten, rechnung_vorschlag_generieren
--      Verifie : aucune fonction SECURITY INVOKER (trigger compris) ne les
--      appelle, donc aucun chemin RLS / trigger n'en a besoin sous authenticated.
--
--  Restent ouverts a dessein : les trois predicats en lecture seule de la
--  matrice app_state (app_state_drole, app_state_matrix_urteil,
--  app_state_bereich_droles : ils ne disent que le role de l'appelant et le
--  verdict de la matrice, et le banc josan-v2-001 les juge sous authenticated),
--  les RPC du frontend, les predicats des
--  politiques, les helpers INVOKER purs (ils n'accordent aucun droit), et les
--  RPC metier definer qui ouvrent leur corps par authorize() (ln_erfassen,
--  rechnung_*, whatsapp_*, dsgvo_export, ...).
--
--  service_role garde EXECUTE partout (Edge Functions : backfill appelle
--  schicht_konversation_sichern en service_role). pg_cron tourne en postgres.
--
--  Retour arriere : en bas de fichier.
-- ============================================================================

do $$
declare
  p regprocedure;
  f text;
  rest int;
begin
  -- 1) toutes les fonctions trigger du schema public
  for p in
    select pr.oid::regprocedure
      from pg_proc pr join pg_namespace n on n.oid = pr.pronamespace
     where n.nspname = 'public' and pr.prokind = 'f'
       and pr.prorettype = 'trigger'::regtype
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', p);
    execute format('grant execute on function %s to service_role', p);
  end loop;

  -- 2) les helpers internes definer, toutes surcharges comprises
  foreach f in array array[
    'agg_kosten_baustelle_delta', 'agg_kraftstoff_delta', 'agg_ma_stunden_delta',
    'baustellen_loeschlauf_schreiben', 'bestaetigung_erinnerung_setzen',
    'bestaetigung_stufe', 'divergenz_offen', 'dokumentation_naechste_nummer',
    'dokumente_ablauf_pruefen', 'erinnerungen_verarbeiten',
    'event_log_partitionen_vorbereiten', 'ist_eigener_tankbeleg',
    'kaskade_absicht', 'kaskade_schliessen', 'kaskade_zweig_markieren',
    'ln_anfordern', 'ln_baustellen_neu_berechnen', 'ln_eskalation_rolle',
    'ln_sakra_profil', 'ln_schichten_haken', 'ln_schichten_neu_berechnen',
    'ln_verantwortliche_melden', 'ln_zustaendig', 'log_event', 'lohn_ma_uuid',
    'ma_von_name', 'ma_von_source', 'mitarbeiter_planbar_setzen',
    'netto_minuten', 'rechnung_vorschlag_generieren',
    'reprise_lohn_buero_pruefen', 'reset_protokoll_schreiben',
    'rpc_schicht_antwort', 'schicht_konversation_sichern',
    'sentinelle_konstatieren', 'spalte_erlaubt', 'spalte_pruefen',
    'verlauf_schreiben', 'zuverlaessigkeit_neu', 'zuweisung_antwort_anwenden'
  ] loop
    for p in
      select pr.oid::regprocedure
        from pg_proc pr join pg_namespace n on n.oid = pr.pronamespace
       where n.nspname = 'public' and pr.proname = f
    loop
      execute format('revoke execute on function %s from public, anon, authenticated', p);
      execute format('grant execute on function %s to service_role', p);
    end loop;
  end loop;

  -- 3) garde-fou : les RPC du frontend restent ouvertes a authenticated
  select count(*) into rest
    from pg_proc pr join pg_namespace n on n.oid = pr.pronamespace
   where n.nspname = 'public'
     and pr.proname in (
       'anfrage_ablehnen', 'anfrage_annehmen', 'app_speicher_statistik',
       'aufrechnung_freischalten', 'baustelle_tabellen_loeschen',
       'baustellen_loeschlauf_oeffnen', 'baustellen_loeschlauf_schliessen',
       'betriebsdaten_zaehlen', 'direkt_konversation_oeffnen',
       'divergenz_quelle_aufheben', 'divergenz_setzen', 'eigene_mitarbeiter_id',
       'glocke_senden', 'glocke_zurueckziehen', 'kosten_zuordnung_ablehnen',
       'kosten_zuordnung_bestaetigen', 'kosten_zuordnung_manuell',
       'kosten_zuordnung_zuruecksetzen', 'kraftstoff_anfrage_einreichen',
       'ln_einreichen', 'ln_pruefen', 'ln_zuordnung_bestaetigen',
       'ln_zuordnung_manuell', 'lohnsatz_schreiben', 'meine_lohnabrechnungen',
       'plan_woche_lesen', 'plan_woche_schreiben', 'push_geraet_austragen',
       'push_geraet_eintragen', 'push_kette_bereit', 'push_probe_anfordern',
       'schicht_ablehnen', 'schicht_bestaetigen', 'schicht_pendeln',
       'sicherung_ablegen', 'sicherung_tabellen_schreiben',
       'stammdaten_fiche_schreiben', 'stammdaten_fichen_lesen',
       'tankbeleg_einreichen', 'tankbeleg_pruefen', 'werksreset_tabellen',
       'wiederherstellung_tabellen', 'woche_bestaetigen',
       'authorize', 'jwt_rolle', 'app_state_lesbar', 'app_state_schreibbar')
     and not has_function_privilege('authenticated', pr.oid, 'EXECUTE');
  if rest > 0 then
    raise exception 'A01 : % RPC du frontend ont perdu EXECUTE pour authenticated', rest;
  end if;
end $$;

-- ----------------------------------------------------------------------------
--  RETOUR ARRIERE (a executer a la main, SQL editor) :
--
--  do $$ declare p regprocedure; begin
--    for p in select pr.oid::regprocedure from pg_proc pr
--               join pg_namespace n on n.oid = pr.pronamespace
--              where n.nspname = 'public' and pr.prokind = 'f'
--                and (pr.prorettype = 'trigger'::regtype or pr.proname = any (array[
--                  <la liste du point 2 ci-dessus>]))
--    loop execute format('grant execute on function %s to authenticated', p);
--    end loop; end $$;
-- ----------------------------------------------------------------------------
