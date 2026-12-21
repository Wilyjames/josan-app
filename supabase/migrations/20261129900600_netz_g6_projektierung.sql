-- =============================================================================
-- 20261129900600 · NETZ G6 (remarque de M3, bus t27p, 29.11) — tagesbericht_netz_ereignisse_projektierung() SANS cast de date.
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- LE RISQUE : le corps posé (20261128900700) castait en ::date une chaîne qui passait la regex « AAAA-MM-JJ » ; un jour
-- impossible (2026-02-30, 2026-13-01) fait échouer le cast, donc TOUTE la RPC, donc tout le groupe au passage.
-- CE QUI CHANGE, et rien d'autre : Projektierungs-Index (geaendert) se comparent en TEXTE ISO (AAAA-MM-JJ, l'ordre du texte
-- est celui du calendrier) contre to_char(jour de Berlin ± n) ; la regex refuse le mois 00 ou 13 et le jour 00 ou 32
-- (G7). Un jour impossible qui passe la regex (30 février) ne casse plus rien : au pire il compte comme sa chaîne.
-- Pour une date lisible, les faits rendus sont LES MÊMES qu'avec 20261128900700 (banc).
-- Mêmes droits (service_role seul), même commentaire ; aucune donnée touchée ; aucun DELETE ; aucune table neuve.
-- Inverse : supabase/rollback/20261129900600_netz_g6_projektierung_inverse.sql (le corps posé de 20261128900700, à l'octet).
-- Banc : src/lib/zwilling/__tests__/netz-g6-daten-pglite.test.js.
-- =============================================================================

do $g6$
begin
  if to_regprocedure('public.tagesbericht_netz_ereignisse_projektierung()') is null then
    raise exception '20261129900600 : 20261128900700 doit être posée avant' using errcode = 'P0001';
  end if;
end
$g6$;

create or replace function public.tagesbericht_netz_ereignisse_projektierung()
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
  if coalesce(v_rf ->> 'tagesbericht:netz_projektierung_geprueft', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_quelle := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:projektierung_index'), ''), 'null')::jsonb;
  exception when others then
    v_quelle := 'null'::jsonb;
  end;
  if jsonb_typeof(v_quelle) is distinct from 'array' then return '[]'::jsonb; end if;
  select jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.objekt) into v_out
    from (select distinct 'projektierung:geprueft' typ, e.v ->> 'id' objekt
            from jsonb_array_elements(v_quelle) e(v)
           where jsonb_typeof(e.v) = 'object' and e.v ->> 'zustand' in ('geprueft', 'exportiert')
             and (e.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
             and left(coalesce(e.v ->> 'geaendert', ''), 10) ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'
             and left(e.v ->> 'geaendert', 10) between to_char(v_heute - 30, 'YYYY-MM-DD') and to_char(v_heute, 'YYYY-MM-DD')) f;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_projektierung() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_projektierung() to service_role;
comment on function public.tagesbericht_netz_ereignisse_projektierung() is
  'Netz D2 (Projektierung): Fakt Plan geprüft als { typ, objekt } (nur Dossier-Id). Schalter read_from tagesbericht:netz_projektierung_geprueft fehlt = AUS.';
