-- =============================================================================
-- AUDIT-SERVEUR 09.11.2026 — requêtes CATALOGUE pour A (staging puis prod).
-- Chacune : un seul SELECT, lecture seule, résultat = nombres ou noms d'objets.
-- Jamais une ligne de données. Valeur attendue en commentaire (base reconstruite
-- PGlite de la tête audit/serveur-0911, 704 migrations sans 20261109070200).
-- Séparateur entre requêtes : la ligne « -- #### ».
-- =============================================================================

-- Q1 · registre des migrations. Attendu : n=703, letzte=20261108270900,
--      empreinte=051ba4f19734ae9536949d2d227aed69 (versions du dépôt sans 20261105030100 ni
--      20261109070200, calculée sur les noms de fichiers ; le registre PGlite ne sert pas de témoin).
select count(*) as n, max(version) as letzte,
       md5(string_agg(version, ',' order by version)) as empreinte
  from supabase_migrations.schema_migrations;
-- ####
-- Q2 · les 157 fonctions appelées par le front (supabase.rpc / wrappers rpc, hors tests) :
--      présentes ET exécutables par authenticated. Attendu : da_mit_exec=157, fehlend=null.
select count(*) filter (where ok) as da_mit_exec,
       string_agg(n, ',' order by n) filter (where not ok) as fehlend
  from (select n, exists (select 1 from pg_proc p
                           where p.pronamespace = 'public'::regnamespace and p.proname = n
                             and has_function_privilege('authenticated', p.oid, 'EXECUTE')) as ok
          from unnest(array['anfrage_ablehnen','anfrage_annehmen','app_speicher_statistik','app_state_datei_meta','app_state_eigen_lesen','app_state_eigen_schreiben','app_state_eigen_viele_lesen','app_state_praefix_lesen','app_state_praefix_marken','app_state_probe','app_state_schreibbar','app_state_setzen_mit_entfernen','aufrechnung_freischalten','baustelle_loeschen_vorschau','baustelle_lohnmonate_gesperrt','baustelle_tabellen_loeschen','baustellen_loeschlauf_oeffnen','baustellen_loeschlauf_schliessen','befaehigung_fuehrerschein_setzen','betriebsdaten_zaehlen','c15_tuer_zu','chat_faden_bilanz','chat_ungelesen_tabellen','d9_index_setzen','direkt_konversation_oeffnen','dispo_chat_termin_zusagen','dispo_chat_umfrage_abstimmen','dispo_chat_umfrage_anlegen','dispo_chat_umfrage_schliessen','dispo_gruppe_lesen','dispo_gruppe_reagieren','dispo_gruppe_senden','dispo_gruppe_stumm_setzen','dispo_gruppe_vermerken','dispo_status_setzen','dispo_team_konten','divergenz_quelle_aufheben','divergenz_setzen','dokument_kette_lesen','dokument_lesen','dokument_ma_setzen','dokument_setzen','dokument_version_archivieren','dokumente_entfernen','dokumente_ketten_der_ids','dokumente_ketten_lesen','dokumente_koepfe_lesen','dokumente_ma_koepfe_lesen','dokumente_versionen_lesen','dokumente_wahlkoepfe_lesen','eigene_mitarbeiter_id','glocke_lesestand','glocke_meldungen','glocke_senden','glocke_unveraendert_lesen','glocke_zurueckziehen','kollision_zaehlen','kosten_zuordnung_ablehnen','kosten_zuordnung_bestaetigen','kosten_zuordnung_manuell','kosten_zuordnung_zuruecksetzen','kraftstoff_anfrage_einreichen','kraftstoff_anfrage_nummern_lesen','kv_eintraege_setzen','kv_tabellen_lesen','kv_tabellen_lesen_versioniert','kv_zeilen_lesen','kv_zeilen_setzen','ln_einreichen','ln_pruefen','ln_zuordnung_bestaetigen','ln_zuordnung_manuell','lohnsaetze_zeile_setzen','lohnsatz_schreiben','ma_chat_sprache_ablegen','ma_chat_sprache_archivieren','ma_chat_sprache_lesen','ma_chat_status_lesen','ma_chat_status_meiner','ma_chat_status_setzen','ma_chat_termin_absagen','ma_chat_termin_anlegen','ma_chat_termin_zusagen','ma_chat_termine_lesen','ma_chat_umfrage_abstimmen','ma_chat_umfrage_anlegen','ma_chat_umfrage_schliessen','ma_chat_umfragen_lesen','ma_status_lesen','ma_status_melden','material_bs_qr_ergaenzen','meine_lohnabrechnungen','mitarbeiter_umbenennen','nicht_stoeren_lesen','nicht_stoeren_setzen','papierkorb_leeren','papierkorb_wiederherstellen','plan_index_setzen','plan_woche_lesen','plan_woche_schreiben','plan_woche_schreiben_zeile','plan_wochen_lesen','planbar_medizinisch','push_abdeckung','push_erreichbarkeit','push_geraet_austragen','push_geraet_eintragen','push_kette_bereit','push_probe_anfordern','rechte_setzen','schreib_quittung','sicherung_ablegen','sicherung_tabellen_schreiben','stammdaten_buero_zeilen_nachziehen','stammdaten_fiche_schreiben','stammdaten_fichen_lesen','tankbeleg_einreichen','tankbeleg_pruefen','team_alle_senden','team_anforderung_antworten','team_anforderung_erinnern','team_anforderung_stellen','team_anforderung_zurueckziehen','team_anforderungen_lesen','team_eingang_melden','team_fuer_dich_lesen','team_gruppe_anlegen','team_gruppe_bestaetigen','team_gruppe_bild_setzen','team_gruppe_kandidaten','team_gruppe_lesen','team_gruppe_mitglieder_setzen','team_gruppe_senden','team_gruppe_umbenennen','team_gruppe_zurueckziehen','team_gruppen_meine','team_gruppen_meine_nachweise','team_markierte_lesen','team_nachricht_entmarkieren','team_nachricht_markieren','team_reaktion_setzen','team_reaktionen_lesen','team_tausch_antworten','team_tausch_entscheiden','team_tausch_lesen','team_tausch_vorschlagen','team_tausch_zurueckziehen','verlauf_anhaengen','verlauf_gezielt','verlauf_nutzung','verlauf_richtigstellungen','verlauf_seite','verlauf_zu_refs','waechter_uhr_stand','werksreset_tabellen','wiederherstellung_tabellen','woche_bestaetigen']::text[]) as n) x;
-- ####
-- Q3 · index proposé (migration 20261109070200, NON posée). Attendu avant pose : 0 ; après : 1.
select count(*) as glocke_index
  from pg_indexes where schemaname = 'public' and indexname = 'notifications_glocke_lesen_idx';
-- ####
-- Q4 · volume que lit glocke_meldungen (COMPTE seulement) + taille de la table, pour juger la pose.
select (select count(*) from public.notifications where quelle_id is not null and zurueckgezogen_am is null) as glocke_zeilen,
       (select count(distinct quelle_id) from public.notifications where quelle_id is not null and zurueckgezogen_am is null) as glocke_quellen,
       pg_size_pretty(pg_total_relation_size('public.notifications')) as notifications_groesse;
-- ####
-- Q5 · droits : tables public sans RLS, fonctions exécutables par anon, SECURITY DEFINER
--      sans search_path. Attendu : 0 / 0 / 0.
select (select count(*) from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p') and not c.relrowsecurity) as ohne_rls,
       (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'EXECUTE')) as anon_exec,
       (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef
           and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')) as definer_ohne_path;
-- ####
-- Q6 · publication temps réel. Attendu : app_state_signal,role_permissions.
select string_agg(tablename, ',' order by tablename) as publiziert
  from pg_publication_tables where pubname = 'supabase_realtime';
