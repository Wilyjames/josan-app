-- =============================================================================
-- Q14d (Business-Audit 04.11.2026, Entscheidung ~06:10 : « tables LN/Kraftstoff
-- déclarées inutilisées (COMMENT OBSOLET + REVOKE client, comme Q7) ») —
-- AUD-D08-417 : VIER NICHT GESPEISTE LN-/KRAFTSTOFF-TABELLEN WERDEN BENANNT
-- UND FÜR DIE APP UNLESBAR.
-- =============================================================================
-- BEFUND (Staging, lesend, 03./04.11.2026, AUD-D08-417) : die Wahrheit der LN
--  lebt in state:dokumente / state:ln, die der Kraftstoff-Lohnabzüge in
--  state:fuelreq (lohnabzuege) ; die relationalen Tabellen sind leer bzw.
--  erstarrt : ln_entscheidungen 0, ln_baustellen 0, ln_schichten 0,
--  kraftstoff_lohnabzuege 0 (KV : 6 bestätigt = 290,00 €).
--
-- NUR DIESE VIER — Prüfung (04.11.2026, Lot entscheid-daten) :
--  · kein `.from('<t>')`, kein Embed, kein Realtime-Abo (realtimeTabellenKarte)
--    in src/ und supabase/functions ;
--  · jede Funktion, die sie schreibt/liest, ist SECURITY DEFINER :
--    ln_schichten_haken, ln_schichten_neu_berechnen, ln_zuordnung_bestaetigen,
--    ln_zuordnung_manuell, ln_baustellen_neu_berechnen, ln_erfassen,
--    ln_zeitraum_zuordnen, ln_neu_zuordnen, uebernahme_ln_kv ; die
--    security-invoker-Funktion backfill_sicherung_ablegen ist nur service_role ;
--  · keine Policy einer anderen Tabelle, keine security_invoker-View, kein
--    KV-Spiegel-Trigger fragt sie ab.
--  NICHT ANGEFASST (lebende Wege, AUD-D08-417 bleibt dort OFFEN) :
--    leistungsnachweise      — ln/repository.js lnIdFinden/LN-Status (.from),
--                              RPC ln_einreichen/ln_pruefen ;
--    kraftstoff_anfragen,
--    kraftstoff_transaktionen — kraftstoff/repository.js (anfrage-/
--                              transaktionUuidFinden), Realtime-Abo,
--                              Edge Function backfill ;
--    akten                   — KV-Spiegel kvs_akten (20261027010400) und
--                              kv_lesen_tabellen (20261027060000).
--
-- WAS (additiv, wiederholbar) : pro existierender Tabelle
--  ① comment on table « OBSOLET (AUD-D08-417, 04.11.2026) … Wahrheit: <KV> » ;
--  ② revoke all on public.<t> from anon, authenticated.
--  service_role/postgres und die SECURITY-DEFINER-RPCs bleiben unberührt.
--
-- NICHT GEÄNDERT : keine Zeile, keine Tabelle, keine Spalte, kein Trigger,
--  keine Policy, keine Funktion.
--
-- ROLLBACK :
--   grant select on public.ln_schichten, public.ln_baustellen to authenticated;
--   grant select, insert, update, delete on public.ln_entscheidungen,
--     public.kraftstoff_lohnabzuege to authenticated;   -- Supabase-Standard
--   comment on table public.<t> is null;
-- Bank : src/__tests__/audit-entscheid-20261104/q7-q14d-tote-tabellen-pglite.test.js
-- =============================================================================

do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('ln_entscheidungen',      'state:dokumente / state:ln (Entscheidungen im Dokument)'),
      ('ln_baustellen',          'state:dokumente (LNW-Baustelle)'),
      ('ln_schichten',           'state:dokumente (LNW-Schichten, sids)'),
      ('kraftstoff_lohnabzuege', 'state:fuelreq (lohnabzuege)')
    ) as t(tabelle, wahrheit)
  loop
    if to_regclass('public.' || r.tabelle) is null then
      continue;
    end if;
    execute format('comment on table public.%I is %L', r.tabelle,
      'OBSOLET (AUD-D08-417, 04.11.2026): nicht gespeist, weicht vom KV ab — nicht lesen. Wahrheit: ' || r.wahrheit);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on public.%I from anon', r.tabelle);
    end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('revoke all on public.%I from authenticated', r.tabelle);
    end if;
  end loop;
end $$;
