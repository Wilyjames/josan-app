-- =============================================================================
-- 20261129900500 · NETZ G6 (remarque de M3, bus t27p, 29.11) — tagesbericht_netz_ereignisse_verwaltung() SANS cast de date.
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- LE RISQUE : le corps posé (20261128900600) castait en ::date une chaîne qui passait la regex « AAAA-MM-JJ » ; un jour
-- impossible (2026-02-30, 2026-13-01) fait échouer le cast, donc TOUTE la RPC, donc tout le groupe au passage.
-- CE QUI CHANGE, et rien d'autre : Kaskaden-Journal (begonnenAm) se comparent en TEXTE ISO (AAAA-MM-JJ, l'ordre du texte
-- est celui du calendrier) contre to_char(jour de Berlin ± n) ; la regex refuse le mois 00 ou 13 et le jour 00 ou 32
-- (G7). Un jour impossible qui passe la regex (30 février) ne casse plus rien : au pire il compte comme sa chaîne.
-- Pour une date lisible, les faits rendus sont LES MÊMES qu'avec 20261128900600 (banc).
-- Mêmes droits (service_role seul), même commentaire ; aucune donnée touchée ; aucun DELETE ; aucune table neuve.
-- Inverse : supabase/rollback/20261129900500_netz_g6_verwaltung_inverse.sql (le corps posé de 20261128900600, à l'octet).
-- Banc : src/lib/zwilling/__tests__/netz-g6-daten-pglite.test.js.
-- =============================================================================

do $g6$
begin
  if to_regprocedure('public.tagesbericht_netz_ereignisse_verwaltung()') is null then
    raise exception '20261129900500 : 20261128900600 doit être posée avant' using errcode = 'P0001';
  end if;
end
$g6$;

create or replace function public.tagesbericht_netz_ereignisse_verwaltung()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_quelle jsonb;
  v_out jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'tagesbericht:netz_austritt', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_quelle := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:kaskade_journal'), ''), 'null')::jsonb;
  exception when others then
    v_quelle := 'null'::jsonb;
  end;
  if jsonb_typeof(v_quelle) is distinct from 'array' then return '[]'::jsonb; end if;
  select jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.objekt) into v_out
    from (select distinct 'verwaltung:austritt' typ, z.z objekt
            from jsonb_array_elements(v_quelle) e(v)
            cross join lateral jsonb_array_elements_text(case when jsonb_typeof(e.v -> 'ziele') = 'array' then e.v -> 'ziele' else '[]'::jsonb end) z(z)
           where jsonb_typeof(e.v) = 'object' and e.v ->> 'art' = 'mitarbeiter_entfernt'
             and left(coalesce(e.v ->> 'begonnenAm', ''), 10) ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'
             and left(e.v ->> 'begonnenAm', 10) between to_char(v_heute - 30, 'YYYY-MM-DD') and to_char(v_heute, 'YYYY-MM-DD')
             and z.z ~ '^[A-Za-z0-9_.-]{1,80}$') f;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_verwaltung() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_verwaltung() to service_role;
comment on function public.tagesbericht_netz_ereignisse_verwaltung() is
  'Netz D2 (Verwaltung): Fakt Austritt als { typ, objekt } (nur Konto-Id aus dem Kaskaden-Journal). Schalter read_from tagesbericht:netz_austritt fehlt = AUS.';
