-- =============================================================================
-- AUDIT 05.11.2026 · LOT E6 · ④ — DER TAKT : EINE TÄGLICHE AUFGABE FÜR DIE
-- FRISTEN-GLOCKEN DES MITARBEITERS (Dokument, Unterweisung, LN-Erinnerung).
-- =============================================================================
-- ma_fristen_glocken(p_heute) ruft die drei Läufe, JEDEN in seinem eigenen
--  Block (wie waechter_uhr_ticken) : einer, der wirft, hält die anderen nicht
--  auf, und sein Fehler steht im Ergebnis. Jeder Lauf hat seinen Notschalter
--  ohne DDL (app_config.read_from) :
--    « dokumente:fristen_server »    → dok_ablauf_ma_glocken     (20261105040000)
--    « unterweisung:fristen_server » → uw_faellig_glocken        (20261105040100)
--    « ln:unterschrift_server »      → ln_unterschrift_erinnern  (20261105040200)
--  pg_cron « ma-fristen-glocken », täglich 06:23 UTC (07:23 Berlin im Winter,
--  08:23 im Sommer) — versetzt, nicht :00, nach unterkunft-fristen-glocken
--  (05:47) ; die Glocken gehen morgens auf das Telefon (Kette push-dispatch,
--  Zeilen < 6 h).
-- ROLLBACK :
--   select cron.unschedule('ma-fristen-glocken');
--   drop function if exists public.ma_fristen_glocken(date);
-- Bank : src/__tests__/audit-e6/e6-unterweisung-und-ln-glocken-pglite.test.js
-- =============================================================================
create or replace function public.ma_fristen_glocken(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare z jsonb := '{}'::jsonb; j jsonb;
begin
  begin j := public.dok_ablauf_ma_glocken(p_heute); z := z || jsonb_build_object('dokumente', j);
  exception when others then z := z || jsonb_build_object('dokumente', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.uw_faellig_glocken(p_heute); z := z || jsonb_build_object('unterweisung', j);
  exception when others then z := z || jsonb_build_object('unterweisung', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.ln_unterschrift_erinnern(p_heute); z := z || jsonb_build_object('ln_unterschrift', j);
  exception when others then z := z || jsonb_build_object('ln_unterschrift', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  return z;
end $$;
revoke all on function public.ma_fristen_glocken(date) from public, anon, authenticated;
comment on function public.ma_fristen_glocken(date) is
  'AUD E6 (05.11.2026) : die tägliche Aufgabe der Mitarbeiter-Fristen-Glocken — Dokument läuft ab (dok-ablauf-ma), Unterweisung fällig (uw-faellig), LN-Erinnerung (ln-zur-unterschrift:…:erinnerung). Jeder Lauf in eigenem Block, jeder mit Notschalter.';

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('ma-fristen-glocken', '23 6 * * *',
      $job$ select public.ma_fristen_glocken() $job$);
  else
    raise notice 'pg_cron absent — job "ma-fristen-glocken" à activer au staging/prod.';
  end if;
end $$;
