-- =============================================================================
-- 20261129900300 · NETZ G6 (remarque de M3, bus t27p, 29.11) — tagesbericht_netz_ereignisse_fuhrpark() SANS cast de date.
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- LE RISQUE : le corps posé (20261129900200) castait en ::date une chaîne qui passait la regex « AAAA-MM-JJ » ; un jour
-- impossible (2026-02-30, 2026-13-01) fait échouer le cast, donc TOUTE la RPC, donc tout le groupe au passage.
-- CE QUI CHANGE, et rien d'autre : Wartung (datum), Versicherung (bis) et HU/TÜV (tuevBis) se comparent en TEXTE ISO (AAAA-MM-JJ, l'ordre du texte
-- est celui du calendrier) contre to_char(jour de Berlin ± n) ; la regex refuse le mois 00 ou 13 et le jour 00 ou 32
-- (G7). Un jour impossible qui passe la regex (30 février) ne casse plus rien : au pire il compte comme sa chaîne.
-- Pour une date lisible, les faits rendus sont LES MÊMES qu'avec 20261129900200 (banc).
-- G8 : le commentaire de 20261129900200 (« RIEN n'est redéployé ») était faux : la fonction edge netz-vorschlaege a dû être
-- redéployée pour lire le lien S96 (elle embarque drahtVorschlaege.js). Ce fichier-ci ne demande AUCUN redéploiement :
-- le corps change, pas les faits rendus pour une date lisible.
-- Mêmes droits (service_role seul), même commentaire ; aucune donnée touchée ; aucun DELETE ; aucune table neuve.
-- Inverse : supabase/rollback/20261129900300_netz_g6_fuhrpark_inverse.sql (le corps posé de 20261129900200, à l'octet).
-- Banc : src/lib/zwilling/__tests__/netz-g6-daten-pglite.test.js.
-- =============================================================================

do $g6$
begin
  if to_regprocedure('public.tagesbericht_netz_ereignisse_fuhrpark()') is null then
    raise exception '20261129900300 : 20261129900200 doit être posée avant' using errcode = 'P0001';
  end if;
end
$g6$;

create or replace function public.tagesbericht_netz_ereignisse_fuhrpark()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_fp jsonb;
  v_out jsonb := '[]'::jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'tagesbericht:netz_wartung', '') <> 'an' and coalesce(v_rf ->> 'tagesbericht:netz_versicherung', '') <> 'an'
     and coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') <> 'an' and coalesce(v_rf ->> 'tagesbericht:netz_tuev', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_fp := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:fuhrpark'), ''), '{}')::jsonb;
  exception when others then
    v_fp := '{}'::jsonb;
  end;
  if jsonb_typeof(v_fp) is distinct from 'object' then return '[]'::jsonb; end if;

  with fz as (   -- véhicules présents : id, statut et (HU/TÜV) le jour d'échéance seulement
    select f.v ->> 'id' id, coalesce(f.v ->> 'status', '') status,
           case when left(coalesce(f.v ->> 'tuevBis', ''), 10) ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$' then left(f.v ->> 'tuevBis', 10) end tuev
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f(v)
     where jsonb_typeof(f.v) = 'object' and (f.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), er as (     -- Ereignisse : id, type, véhicule, jour
    select e.v ->> 'id' id, e.v ->> 'typ' typ, e.v ->> 'fahrzeugId' fz_id,
           case when left(coalesce(e.v ->> 'datum', ''), 10) ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$' then left(e.v ->> 'datum', 10) end tag
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'ereignisse') = 'array' then v_fp -> 'ereignisse' else '[]'::jsonb end) e(v)
     where jsonb_typeof(e.v) = 'object' and (e.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), vs as (     -- polices : id, véhicule, statut, fin
    select p.v ->> 'id' id, p.v ->> 'fahrzeugId' fz_id, coalesce(nullif(p.v ->> 'status', ''), 'aktiv') status,
           case when left(coalesce(p.v ->> 'bis', ''), 10) ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$' then left(p.v ->> 'bis', 10) end bis
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'versicherungen') = 'array' then v_fp -> 'versicherungen' else '[]'::jsonb end) p(v)
     where jsonb_typeof(p.v) = 'object' and (p.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), fakten as (
    select 'fuhrpark:wartung_faellig' typ, er.id objekt
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_wartung', '') = 'an'
       and er.typ = 'wartung' and fz.status <> 'stillgelegt' and er.tag is not null
       and er.tag > to_char(v_heute, 'YYYY-MM-DD') and er.tag <= to_char(v_heute + 30, 'YYYY-MM-DD')
    union
    select 'fuhrpark:versicherung_faellig', vs.id
      from vs join fz on fz.id = vs.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_versicherung', '') = 'an'
       and vs.status = 'aktiv' and vs.bis is not null
       and vs.bis <= to_char(v_heute + 60, 'YYYY-MM-DD') and vs.bis >= to_char(v_heute - 30, 'YYYY-MM-DD')
       and not exists (select 1 from vs w where w.fz_id = vs.fz_id and w.id <> vs.id and w.status = 'aktiv'
                                             and w.bis is not null and w.bis > vs.bis)
    union
    select 'fuhrpark:bussgeld', er.id
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') = 'an'
       and er.typ = 'bussgeld' and er.tag is not null
       and er.tag <= to_char(v_heute, 'YYYY-MM-DD') and er.tag >= to_char(v_heute - 30, 'YYYY-MM-DD')
    union
    -- HU/TÜV (20261129900200) : échéance dans les 30 jours, ou dépassée depuis 30 jours au plus ; objet = id du véhicule
    -- et jour d'échéance (« <id>.<AAAAMMJJ> ») : un nouveau cycle HU est un nouvel Anlass, proposé une fois.
    select 'fuhrpark:tuev_faellig', fz.id || '.' || replace(fz.tuev, '-', '')
      from fz
     where coalesce(v_rf ->> 'tagesbericht:netz_tuev', '') = 'an'
       and fz.status <> 'stillgelegt' and fz.tuev is not null and length(fz.id) <= 71
       and fz.tuev <= to_char(v_heute + 30, 'YYYY-MM-DD') and fz.tuev >= to_char(v_heute - 30, 'YYYY-MM-DD')
  )
  select coalesce(jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.typ, f.objekt), '[]'::jsonb)
    into v_out from fakten f;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_fuhrpark() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_fuhrpark() to service_role;
comment on function public.tagesbericht_netz_ereignisse_fuhrpark() is
  'Netz D2 (Fuhrpark): Fakten Wartung / Versicherung / Bußgeld / HU-TÜV als { typ, objekt } (nur Typ und Objekt-Id). Jeder Schalter read_from tagesbericht:netz_* fehlt = AUS.';
