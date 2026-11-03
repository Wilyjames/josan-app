-- =============================================================================
-- LOT S2 (03.11.2026) — JEDE FUNKTION VON public KENNT IHREN search_path.
-- =============================================================================
-- BEFUND (Prod = Staging, 03.11.2026) : 78 Funktionen in public, NICHT
--  security definer, ohne `set search_path` (31 plpgsql, 47 sql ; keine gehört
--  zu einer Extension). Ihr Name-Auflösen hing vom search_path des Aufrufers
--  ab. Keine ruft eine Extension-Funktion unqualifiziert (digest, hmac,
--  gen_random_bytes, crypt, unaccent … : gesucht, 0 Treffer), keine net./
--  vault./cron. → `public, pg_temp` genügt.
--
-- WAS : alter function … set search_path = public, pg_temp — für jede solche
--  Funktion, gefunden zur Anwendungszeit (dieselbe Abfrage wie der Befund),
--  AUSSER den Funktionen anderer Lose, die dieses Los nicht berührt :
--    dokument*            (Lot B)  : dokument_status_wert, dokument_typ_gedeckt,
--                                    dokumente_archiv_grund, dokumente_versionen_etwas,
--                                    dokumente_versionen_ts, dokumente_vorversionen_plan_text
--    app_state_eigen_*    (Lot C)  : app_state_eigen_id, _ist, _mischen, _projektion, _zeigen
--    plan* / *_plan_*     (Lot A)  : plan_slug, app_state_ma_plan_sicht
--  → heute 65 von 78 (die 13 bleiben für ihre Lose ; Liste in der NOTICE).
--  Die 78 (Prod 03.11) :
--   als_array als_objekt anschlag_lesung_unveraenderlich app_state_eigen_id
--   app_state_eigen_ist app_state_eigen_mischen app_state_eigen_projektion
--   app_state_eigen_zeigen app_state_eintraege_ohne app_state_eintrag_getroffen
--   app_state_felder_ohne app_state_grundschluessel app_state_ist_lohn
--   app_state_ist_personal app_state_ma_einblenden app_state_ma_fahrgem_sicht
--   app_state_ma_fahrt_sicht app_state_ma_fg_probleme_sicht app_state_ma_ich
--   app_state_ma_ist_sakra app_state_ma_json app_state_ma_karte_norm
--   app_state_ma_leer app_state_ma_material_sicht app_state_ma_namensschluessel
--   app_state_ma_nur app_state_ma_plan_sicht app_state_ma_slug
--   app_state_ma_woche_zellen app_state_ohne_mein app_state_pfad_ohne (×2)
--   app_state_wert_leer baustelle_schluessel bericht_abteilung_rolle
--   custom_access_token_hook dokument_status_wert dokument_typ_gedeckt
--   dokumente_archiv_grund dokumente_versionen_etwas dokumente_versionen_ts
--   dokumente_vorversionen_plan_text drole_aus_rolle eventlog_kv_tag
--   funktions_code ist_monat ist_sakra_funktion jwt_rolle jwt_rollen kv_tag
--   ma_gesperrte_funktionen ma_konto_bewegung_unveraenderlich
--   ma_voraussetzung_offen material_artikel_code material_artikel_code_von
--   material_code_zaehlung material_journal_unveraenderlich
--   monat_nicht_in_der_zukunft namens_schluessel plan_slug profiles_rolle_setzen
--   protokoll_unveraenderlich rolle_aus_drole rolle_v2 schicht_version_erhoehen
--   schicht_zaehlt schreibrecht_effektiv sd_bool sd_datum sd_liste sd_objekt
--   sd_text sd_zahl setze_config_meta setze_updated_at stammdaten_regel
--   todo_rolle_aus_kv ziel_rolle_aus_kv
--
-- FOLGE, BEWUSST : eine SQL-Funktion mit `set …` wird vom Planer nicht mehr
--  inline eingesetzt (Aufruf statt Ausdruck). Gemessen relevant nur für
--  namens_schluessel (1 Policy, 3 Indizes — der Index bleibt nutzbar : Index-
--  und Abfrage-Ausdruck bleiben derselbe Funktionsaufruf). Die übrigen werden
--  aus plpgsql gerufen.
--
-- ROLLBACK : für jede Funktion der NOTICE : alter function <sig> reset search_path;
-- Bank : src/__tests__/s2/s2-rechte-pglite.test.js
-- =============================================================================

do $s2$
declare
  r record;
  v_n int := 0;
  v_aus text[] := '{}';
begin
  for r in
    select p.oid::regprocedure sig, p.proname
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prokind = 'f' and not p.prosecdef
       and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')
       and not exists (select 1 from pg_depend d where d.classid = 'pg_proc'::regclass and d.objid = p.oid and d.deptype = 'e')
     order by 1::text
  loop
    if r.proname ~ '^(dokument|app_state_eigen_|plan)' or r.proname ~ '_plan_' then
      v_aus := v_aus || r.sig::text;
      continue;
    end if;
    execute format('alter function %s set search_path = public, pg_temp', r.sig);
    v_n := v_n + 1;
  end loop;
  raise notice 'S2 search_path : % Funktion(en) gesetzt ; anderen Losen gelassen : %', v_n, v_aus;
end $s2$;
