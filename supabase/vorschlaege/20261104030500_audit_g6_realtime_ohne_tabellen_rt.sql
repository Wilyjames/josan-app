-- =============================================================================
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
