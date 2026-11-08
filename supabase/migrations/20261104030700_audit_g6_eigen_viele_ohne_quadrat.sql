-- =============================================================================
-- AUDIT 04.11.2026 · AUD-BACK-G6-017 / 018 — app_state_eigen_viele_lesen FÜGT
-- SEINE ANTWORT QUADRATISCH ZUSAMMEN.
-- =============================================================================
-- BEFUND (Staging, pg_stat_statements) : app_state_eigen_viele_lesen 2 336
--  Aufrufe, Ø 235 ms, max 7,07 s ; kv_tabellen_lesen 8 973, Ø 52 ms, max 7,17 s.
--  WAS LOT C SCHON TRÄGT (20261103172000, auf Staging noch nicht) : beide
--  rufen je Schlüssel app_state_eigen_lesen (viele_lesen direkt ;
--  kv_tabellen_lesen über kvl_eigen_teil) — die Beschleunigung der Part durch
--  Lot C gilt für sie mit (Bank lot-c/eigen-lesen-schnell ④ : dieselben Parts,
--  Summe der Parts je Konto < 0,7 × vorher). Es bleibt der Rest in
--  viele_lesen selbst : `v_aus := v_aus || jsonb_build_object(k, part)` in der
--  Schleife kopiert bei jedem der bis 64 Schlüssel ALLES Bisherige (jsonb ist
--  unveränderlich) — quadratisch in der Grösse der Antwort.
--
-- WAS : dieselbe Antwort (ein Objekt key → Part, NULL-Part als null, Dubletten
--  und NULL-Schlüssel weg, höchstens 64, dieselbe Meldung) in EINEM Gang :
--  jsonb_object_agg über die Schlüssel. Signatur, STABLE, SECURITY INVOKER,
--  search_path und Rechte unverändert.
--
-- NICHT GEÄNDERT : app_state_eigen_lesen, kv_tabellen_lesen (der Rest dort ist
--  Lot C ; nach dem Einspielen von zug5 auf Staging dieselbe Messung
--  wiederholen — pg_stat_statements_reset, dann pss).
--
-- ROLLBACK : die Fassung aus 20261030350000_ext27_app_state_eigen_viele_lesen.sql erneut einspielen.
-- Bank : src/__tests__/audit-g6/g6-eigen-viele-pglite.test.js
-- =============================================================================

create or replace function public.app_state_eigen_viele_lesen(p_keys text[])
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_keys text[];
begin
  if p_keys is null then return '{}'::jsonb; end if;
  select coalesce(array_agg(distinct k), '{}'::text[]) into v_keys from unnest(p_keys) k where k is not null;
  if cardinality(v_keys) > 64 then
    raise exception 'app_state_eigen_viele_lesen : höchstens 64 Schlüssel je Aufruf (%)', cardinality(v_keys) using errcode = '22023';
  end if;
  -- AUD-BACK-G6-017 : ein Gang statt « v_aus := v_aus || … » je Schlüssel.
  return coalesce((select jsonb_object_agg(k, public.app_state_eigen_lesen(k)) from unnest(v_keys) k), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_eigen_viele_lesen(text[]) from public, anon;
grant execute on function public.app_state_eigen_viele_lesen(text[]) to authenticated, service_role;
