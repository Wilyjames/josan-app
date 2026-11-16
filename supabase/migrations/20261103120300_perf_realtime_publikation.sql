-- =============================================================================
-- PERF 03.11.2026 (audit Prod, pg_stat_statements) — DIE PUBLIKATION
-- supabase_realtime TRÄGT NUR NOCH, WAS DER CLIENT HÖRT.
-- =============================================================================
-- BEFUND (Prod uvtruhrykxkvjutbzkup, 03.11., lesend) :
--  · 43 % der DB-Zeit = realtime list_changes (wal2json, 1,7 M Aufrufe, Ø 14 ms) :
--    der Decoder liest JEDE Änderung jeder publizierten Tabelle aus dem WAL.
--  · pg_publication_tables(supabase_realtime) = 61 Tabellen ; realtime.subscription
--    = role_permissions ×5 (app_state_signal hat ×1 im Audit) — sonst niemand.
--  · Der Client (Repo, jede `.channel(` / `postgres_changes`) hört :
--      src/supabase.js         « app_state_rt »  → app_state_signal
--      src/lib/rechte.js       « rechte_rt »     → role_permissions
--      src/data/realtimeTabellen.js « tabellen_rt » → die Tabellen von KARTE
--        (src/data/realtimeTabellenKarte.js) : notifications, konversationen,
--        konversation_teilnehmer, nachrichten, schichten, zuweisungen,
--        kraftstoff_anfragen, kraftstoff_transaktionen, tankbelege, fahrzeuge,
--        fahrzeug_zuordnungen — nur mit localStorage v2:write_to = tables,
--        bleibt aber verdrahtet : sie BLEIBEN publiziert.
--    src/data/broadcast.js = Broadcast/Presence (keine Publikation nötig).
--    Keine Edge Function, kein Skript außerhalb der Bänke hört postgres_changes.
--
-- WAS : jede Tabelle der Publikation, die NICHT in der Liste unten steht, wird
--  aus supabase_realtime genommen (48 in Prod, u. a. die *_kv_eintraege der
--  Lese-Umstellung, baustellen, zeitbefunde, akten, dossiers …). Die Liste =
--  genau die gehörten Tabellen (Bank : src/__tests__/perf-0311/
--  perf-realtime-publikation-pglite.test.js liest sie aus dem Client-Code).
--  Keine Tabelle wird HINZUGEFÜGT ; Tabellen, Daten, RLS bleiben unberührt.
--  Wer später eine Tabelle hört, nimmt sie in seiner Migration wieder auf
--  (wie 20261031092000 : add table, bedingt).
-- REJOUABLE : ohne Publikation nichts ; jede Tabelle nur, wenn sie drin ist.
-- ROLLBACK (die 48 von Prod, je : alter publication supabase_realtime add table public.<t>;) :
--   akten, anschlag_kv_eintraege, antraege_kv_eintraege, ausgangsdokumente,
--   baustellen, baustellen_kv_hinweise, bestaetigung_kv_eintraege,
--   bestaetigung_kv_rueckmeldungen, chat_kv_nachrichten, dateien_kv_bleibend,
--   dateien_kv_eintraege, dispo_profile, dokumentationen, dossiers,
--   durchfuehrung_kv_eintraege, fahrgemeinschaft_kv_eintraege, fahrzeug_anfragen,
--   fahrzeug_protokolle, kanal_kv_eintraege, kaskade_kv_eintraege, kaskaden,
--   koordination_kv_eintraege, kraftstoff_kv_eintraege, kraftstoff_lohnabzuege,
--   kraftstoff_nachrichten, kraftstoff_rueckzahlungen, leistungsnachweise,
--   ln_anfragen, ln_klaerungen, ln_kv_anfragen, ln_kv_nachweise, lohn_kv_eintraege,
--   lohnkosten_kv_perioden, lohnsatz_kv_eintraege, ma_kv_qualis,
--   material_kv_eintraege, monatsabschluss_kv_eintraege, notation_kv_eintraege,
--   plan_praesenz, planung_kv_eintraege, qm_kv_eintraege, rechnung_kv_eintraege,
--   sakra_kanal_nachrichten, sentinelle_konstate, sentinelle_kv_eintraege,
--   statistik_kv_eintraege, unterkunft_kv_eintraege, zeitbefunde
-- =============================================================================

do $$
declare
  -- PERF-0311-GEHOERT-ANFANG (die Bank liest diese Zeilen)
  v_gehoert text[] := array[
    'app_state_signal',          -- src/supabase.js, app_state_rt
    'role_permissions',          -- src/lib/rechte.js, rechte_rt
    'notifications', 'konversationen', 'konversation_teilnehmer', 'nachrichten',
    'schichten', 'zuweisungen', 'kraftstoff_anfragen', 'kraftstoff_transaktionen',
    'tankbelege', 'fahrzeuge', 'fahrzeug_zuordnungen'   -- src/data/realtimeTabellenKarte.js, tabellen_rt
  ];
  -- PERF-0311-GEHOERT-ENDE
  r record;
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    return;
  end if;
  for r in
    select pt.schemaname, pt.tablename
      from pg_publication_tables pt
     where pt.pubname = 'supabase_realtime'
       and not (pt.schemaname = 'public' and pt.tablename = any (v_gehoert))
     order by pt.schemaname, pt.tablename
  loop
    execute format('alter publication supabase_realtime drop table %I.%I', r.schemaname, r.tablename);
  end loop;
end;
$$;
