-- =============================================================================
-- LOT g4a (Business-Audit 04.11.2026) — AUD-D12-008 : DIE TOTEN RELATIONALEN
-- KOPIEN WERDEN BENANNT UND FÜR DIE APP UNLESBAR.
-- =============================================================================
-- BEFUND (Staging, lesend, 04.11.2026) : die relationalen Tabellen der Module
--  Unterkunft, Fahrgemeinschaft, Projekte und Statistik werden von KEINEM Weg
--  der App gefüllt (trg_95_kv_spiegel füllt nur *_kv_eintraege ; dualSchreiben
--  ist aus, statistik/repository.js:858) und weichen von der Wahrheit (KV,
--  kv_zeilen / app_state) ab :
--    unterkuenfte 4 vs KV 15 · unterkunft_vertraege 0 vs 11 ·
--    unterkunft_zahlungen 3 vs 5 · unterkunft_zuordnungen 7 vs 21 ·
--    projekte 2 vs 24 · fahrgemeinschaften 3 vs 50 ·
--    statistik_eigene_kosten 12 vs 18 · kosten_zuordnungen 0 vs 28 ·
--    stats_rentabilitaet_baustelle 0 · agg_kosten_baustelle 0 ·
--    rechnung_register_zeilen.netto NULL auf 8/8.
--  Im Code liest sie niemand (src/, scripts/, supabase/functions : kein
--  .from(...) auf diese Namen) — aber `authenticated` DARF sie lesen : jeder
--  künftige Leser bekäme eine falsche Kopie, ohne dass etwas ihn warnt.
--
-- WAS (additiv, wiederholbar) :
--  ① COMMENT ON TABLE / VIEW : « OBSOLET … Wahrheit: <KV-Schlüssel> ».
--  ② REVOKE SELECT, INSERT, UPDATE, DELETE von anon und authenticated : die
--     App kann die falsche Kopie weder lesen noch weiter beschreiben.
--     service_role und postgres behalten alles ; die SECURITY-DEFINER-RPCs
--     (kosten_zuordnung_*) laufen als Eigentümer und bleiben unberührt.
--  Jede Tabelle wird nur angefasst, wenn sie existiert (to_regclass).
--
-- NICHT GEÄNDERT : keine Zeile gelöscht, keine Tabelle gelöscht, keine
--  Spalte, kein Trigger, keine Policy, keine Funktion.
--
-- ROLLBACK : pro Tabelle
--   grant select, insert, update, delete on public.<t> to authenticated;   -- wie vorher (s. Ursprungsmigration)
--   comment on table public.<t> is null;
--  (stats_rentabilitaet_baustelle, kosten_zuordnungen, rechnung_register_zeilen :
--   vorher nur « grant select … to authenticated ».)
-- Bank : src/modules/unterkunft/__tests__/aud-g4a-tote-tabellen-pglite.test.js
-- =============================================================================

do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('unterkuenfte',                  'state:unterkunft (unterkuenfte)'),
      ('unterkunft_vertraege',          'state:unterkunft_vertraege'),
      ('unterkunft_zahlungen',          'state:unterkunft_zahlungen'),
      ('unterkunft_zuordnungen',        'state:unterkunft_zuordnungen'),
      ('fahrgemeinschaften',            'state:fahrgemeinschaften'),
      ('projekte',                      'state:projekte'),
      ('statistik_eigene_kosten',       'state:statistik (eigeneKosten)'),
      ('kosten_zuordnungen',            'state:statistik (zuordnungen)'),
      ('agg_kosten_baustelle',          'Statistik-Rechnung im Client (statistik/logic.js)'),
      ('stats_rentabilitaet_baustelle', 'Statistik-Rechnung im Client (statistik/logic.js)'),
      ('rechnung_register_zeilen',      'state:rechnreg (rows)')
    ) as t(tabelle, wahrheit)
  loop
    if to_regclass('public.' || r.tabelle) is null then
      continue;
    end if;
    if exists (select 1 from pg_views where schemaname = 'public' and viewname = r.tabelle) then
      execute format('comment on view public.%I is %L', r.tabelle,
        'OBSOLET (AUD-D12-008, 04.11.2026): nicht gespiegelt, weicht vom KV ab — nicht lesen. Wahrheit: ' || r.wahrheit);
    else
      execute format('comment on table public.%I is %L', r.tabelle,
        'OBSOLET (AUD-D12-008, 04.11.2026): nicht gespiegelt, weicht vom KV ab — nicht lesen. Wahrheit: ' || r.wahrheit);
    end if;
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke select, insert, update, delete on public.%I from anon', r.tabelle);
    end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('revoke select, insert, update, delete on public.%I from authenticated', r.tabelle);
    end if;
  end loop;
end $$;
