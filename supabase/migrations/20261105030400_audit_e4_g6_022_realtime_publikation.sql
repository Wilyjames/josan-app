-- =============================================================================
-- AUDIT 05.11.2026 · LOT E4 · AUD-BACK-G6-022 — DIE ELF TABELLEN DES
-- STILLGELEGTEN KANALS tabellen_rt AUS DER PUBLIKATION supabase_realtime.
-- =============================================================================
-- ENTSCHIEDEN : der Inhaber hat am 05.11.2026 JA gesagt (über die Koordination).
-- Vorher Vorschlag supabase/vorschlaege/20261104030500 (bleibt als Verweis).
--
-- BEFUND (Prod lesend 05.11.2026) : 13 Tabellen publiziert ; Realtime
--  list_changes = erster Lastposten der Basis (14 min Nacht : 1 599 Aufrufe,
--  36,6 s CPU ; kumuliert 1,98 M Aufrufe, max 14,7 s). Der Decoder liest jede
--  Änderung jeder publizierten Tabelle, auch ohne Abonnenten.
--
-- WER HÖRT (grep « postgres_changes » in src/, ohne Bänke) :
--  src/supabase.js       app_state_rt → app_state_signal   (jede Sitzung) — BLEIBT
--  src/lib/rechte.js     rechte_rt    → role_permissions   (jede Sitzung) — BLEIBT
--  src/data/realtimeTabellen.js tabellen_rt → die elf von KARTE : nur mit der
--   Hand-Flagge localStorage « v2:write_to » = "tables" (kein Code setzt sie) ;
--   der Zweig in src/supabase.js ist MIT dieser Migration stillgelegt (der Modul
--   bleibt im Repo, niemand importiert ihn mehr). Presence/Broadcast
--   (dispoteam/hooks.js, data/broadcast.js) brauchen keine Publikation.
--   iOS/Android = dieselbe Web-App (Capacitor). Lot E5 fügt kein Abo hinzu.
--
-- WER VERLIERT WAS : nur ein Gerät mit der Hand-Flagge — keine Live-Änderung
--  mehr für notifications, konversationen, konversation_teilnehmer, nachrichten,
--  schichten, zuweisungen, kraftstoff_anfragen, kraftstoff_transaktionen,
--  tankbelege, fahrzeuge, fahrzeug_zuordnungen (es liest beim nächsten Laden /
--  Tour von versionsTout nach). Sonst niemand.
--
-- WAS : alter publication supabase_realtime drop table … (nur wer drin ist).
--  Tabellen, Daten, RLS, Rechte : unverändert. Wer später eine Tabelle hört,
--  nimmt sie in seiner Migration wieder auf (bedingt, wie 20261031092000).
-- ROLLBACK : je Tabelle : alter publication supabase_realtime add table public.<t>;
-- REJOUABLE : ohne Publikation nichts ; jede Tabelle nur, wenn sie drin ist.
-- Bank : src/__tests__/audit-e4/e4-rechte-realtime-pglite.test.js ;
--        src/__tests__/perf-0311/perf-realtime-publikation-pglite.test.js (liest die Liste unten).
-- =============================================================================
do $$
declare
  -- AUD-E4-G6-022-WEG-ANFANG (die Bänke lesen diese Zeilen)
  v_weg text[] := array[
    'notifications', 'konversationen', 'konversation_teilnehmer', 'nachrichten',
    'schichten', 'zuweisungen', 'kraftstoff_anfragen', 'kraftstoff_transaktionen',
    'tankbelege', 'fahrzeuge', 'fahrzeug_zuordnungen'
  ];
  -- AUD-E4-G6-022-WEG-ENDE
  t text;
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then return; end if;
  foreach t in array v_weg loop
    if exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime drop table public.%I', t);
    end if;
  end loop;
end $$;
