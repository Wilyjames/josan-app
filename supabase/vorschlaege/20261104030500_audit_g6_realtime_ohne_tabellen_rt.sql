-- =============================================================================
-- ÜBERNOMMEN (05.11.2026, Entscheid des Inhabers : JA) : aktiv als
--   supabase/migrations/20261105030400_audit_e4_g6_022_realtime_publikation.sql
--   (+ Client : Zweig tabellen_rt in src/supabase.js stillgelegt).
-- Diese Datei bleibt nur als Verweis ; NICHT mehr einspielen.
-- AUDIT 04.11.2026 · AUD-BACK-G6-022 — VORSCHLAG (NICHT IN supabase/migrations/) :
-- DIE ELF TABELLEN DES SCHLAFENDEN KANALS tabellen_rt AUS DER PUBLIKATION.
-- =============================================================================
-- BEFUND (Staging, pg_stat_statements) : die WAL-Abfrage von Realtime kostet
--  82 802 Aufrufe, 1 273 s, max 6,9 s. supabase_realtime trägt 13 Tabellen ;
--  der Client abonniert im Betrieb zwei (app_state_signal, src/supabase.js:517 ;
--  role_permissions, src/lib/rechte.js:149).
--
-- WARUM NUR EIN VORSCHLAG. Die übrigen elf (notifications, konversationen,
--  konversation_teilnehmer, nachrichten, schichten, zuweisungen,
--  kraftstoff_anfragen, kraftstoff_transaktionen, tankbelege, fahrzeuge,
--  fahrzeug_zuordnungen) sind die Schlüssel von KARTE
--  (src/data/realtimeTabellenKarte.js) : der Kanal tabellen_rt
--  (src/supabase.js:590-600) abonniert sie, sobald ein Gerät
--  localStorage v2:write_to = "tables" trägt. Das Los PERF-0311 B
--  (20261103120300) hat genau diese Liste ABSICHTLICH behalten, und seine Bank
--  (src/__tests__/perf-0311/perf-realtime-publikation-pglite.test.js ①) hält
--  « Publikation = was der Client-Code abonniert ». Diese Datei hier gehört
--  daher NACH der Stilllegung von tabellen_rt im Client (ausserhalb des
--  Perimeters dieses Loses : src/supabase.js, src/data/realtimeTabellen*.js) ;
--  dann folgt die Bank PERF-0311 von selbst.
--
-- LOT E4 (05.11.2026) — NACHGEMESSEN, WER VERLIERT WAS, BEWEIS :
--  · Prod lesend 05.11. : 13 Tabellen in supabase_realtime ; Realtime list_changes
--    in 14 min Nacht 1 599 Aufrufe, 36,6 s CPU der Basis (erster Lastposten).
--  · Client-Abos (grep « postgres_changes » in src/, ohne Bänke) :
--      src/supabase.js:516   app_state_signal  (Kanal app_state_rt, JEDE Sitzung) — BLEIBT
--      src/lib/rechte.js:149 role_permissions  (Kanal rechte_rt, JEDE Sitzung)   — BLEIBT
--      src/data/realtimeTabellen.js:63 — die 11 Tabellen von KARTE, Kanal tabellen_rt,
--        NUR wenn localStorage « v2:write_to » = "tables" (src/supabase.js:592-598) ;
--        KEIN Code setzt diesen Wert (grep setItem : 0 ; nur Kommentare) — eine
--        Testflagge von Hand seit dem Rollback vom 24.07.
--    src/modules/dispoteam/hooks.js:65 und src/data/broadcast.js:34 : Presence /
--      Broadcast (realtime.messages), NICHT die Publikation — unberührt.
--    iOS/Android = dieselbe Web-App in Capacitor (capacitor.config.json) : dieselben Abos.
--    Lot E5 (Push/Glocke, audit/lot-rest2-notif) fügt kein postgres_changes hinzu (Diff geprüft).
--  · WER VERLIERT : nur ein Gerät mit der Hand-Flagge « v2:write_to = tables » —
--    es bekommt für notifications, Chat (3), schichten, zuweisungen, Kraftstoff (3),
--    fahrzeuge, fahrzeug_zuordnungen keine Live-Änderung mehr (lädt beim nächsten
--    Lesen / Tour von versionsTout nach). Kein Konto, keine Rolle sonst.
--  · MIT DIESEM VORSCHLAG ZU ENTSCHEIDEN : der Client-Zweig tabellen_rt
--    (src/supabase.js:588-599) wird mit stillgelegt, und die Bank
--    src/__tests__/perf-0311/perf-realtime-publikation-pglite.test.js ① zählt
--    KARTE dann nicht mehr mit — sonst ist sie rot (sie hält Publikation = Abos).
--  · Bank des Vorschlags : src/__tests__/audit-e4/e4-vorschlaege-pglite.test.js.
--
-- WAS : alter publication supabase_realtime drop table … (nur wer drin ist).
-- ROLLBACK : alter publication supabase_realtime add table public.<tabelle>; (je Tabelle)
-- =============================================================================
do $$
declare t text;
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then return; end if;
  foreach t in array array['notifications', 'konversationen', 'konversation_teilnehmer', 'nachrichten', 'schichten',
    'zuweisungen', 'kraftstoff_anfragen', 'kraftstoff_transaktionen', 'tankbelege', 'fahrzeuge', 'fahrzeug_zuordnungen'] loop
    if exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime drop table public.%I', t);
    end if;
  end loop;
end $$;
