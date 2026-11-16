-- =============================================================================
-- Q7 (Business-Audit 04.11.2026, Entscheidung des Eigentümers ~06:10) —
-- AUD-D12-008 : DIE ELF TOTEN RELATIONALEN KOPIEN WERDEN FÜR DIE APP UNLESBAR.
-- =============================================================================
-- BEFUND : 20261104060000 (Lot g4a) hat die elf Kopien nur BENANNT
--  (COMMENT « OBSOLET … Wahrheit: <KV> ») ; `anon` und `authenticated` durften
--  sie weiter lesen (und teils beschreiben) — jeder künftige Leser bekäme eine
--  falsche Kopie (Staging : unterkunft_vertraege 0 vs KV 11, fahrgemeinschaften
--  3 vs 50, kosten_zuordnungen 0 vs 28 …). Der Eigentümer hat am 04.11. das
--  REVOKE entschieden (Q7 : « OUI, REVOKE anon/authenticated sur les 11 tables
--  relationnelles mortes ») ; Vorlage : audit/vorschlag-g4a-tote-tabellen
--  (8d2a40353), hier als EIGENE additive Migration — 060000 bleibt, wie sie
--  angewendet ist.
--  Geprüft (04.11.2026, Lot entscheid-daten) : kein `.from('<t>')` in src/ und
--  supabase/functions ; statistik/verwaltung `tUpsert` (nur unter
--  v2:write_to=tables) zielt auf kosten_positionen/dokument_typen/schulungen ;
--  alle Funktionen, die diese Tabellen lesen/schreiben (kosten_zuordnung_*,
--  kosten_position_vorschlag, agg_kosten_baustelle_delta, kv_*_id,
--  fg_teilnehmer_schutz, ist_eigene_fahrgemeinschaft/-fahrt,
--  uebernahme_*_kv) sind SECURITY DEFINER ; keine Policy einer lebenden
--  Tabelle fragt sie ab ; keine security_invoker-View liest sie ; der
--  KV-Spiegel (trg_95_kv_spiegel) füllt nur *_kv_eintraege. Der Bank prüft das
--  am vollständigen Schema nach.
--
-- WAS (additiv, wiederholbar) : pro existierender Tabelle/View
--   revoke all on public.<t> from anon, authenticated;
--  service_role und postgres behalten alles ; SECURITY-DEFINER-Funktionen
--  laufen als Eigentümer und bleiben unberührt. Der COMMENT wird (gleicher
--  Text wie 060000) erneut gesetzt, falls 060000 fehlt.
--
-- NICHT GEÄNDERT : keine Zeile, keine Tabelle, keine Spalte, kein Trigger,
--  keine Policy, keine Funktion ; service_role/postgres-Rechte.
--
-- ROLLBACK (Stand vor dieser Migration) :
--   grant select, insert, update, delete on public.<t> to authenticated;
--   (unterkunft_vertraege : grant select, insert, update … ;
--    stats_rentabilitaet_baustelle, kosten_zuordnungen : grant select … ;
--    anon hatte nur die Supabase-Standardrechte : grant all … to anon)
-- Bank : src/__tests__/audit-entscheid-20261104/q7-q14d-tote-tabellen-pglite.test.js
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
      execute format('revoke all on public.%I from anon', r.tabelle);
    end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('revoke all on public.%I from authenticated', r.tabelle);
    end if;
  end loop;
end $$;
