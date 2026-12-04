-- =============================================================================
-- 20261204201300 · M10 LOT T15 (04.12.2026) — LE GROUPE D2 « fuehrerschein » DU NETZ : le permis qui expire devient
--  un FAIT DU SERVEUR (jumeau serveur du lien S54, resté au navigateur).
-- =============================================================================
-- CONSTAT (trou T15 de l'audit du concept) : le lien S54 (regel:fuehrerschein_laeuft_ab → fuehrerschein_kontrolle) a
--  pour source une RÈGLE DE LA FILE du navigateur (plan × attribution × permis) ; le passage du Netz (fonction edge
--  netz-vorschlaege) ne la voit jamais. Le serveur juge pourtant déjà les permis (_fz_fs_karte, 20261130160000 ;
--  _fz_fs_soll, 20261130160100) : il ne manque que le FAIT.
--
-- CE QUE POSE CETTE MIGRATION : UNE fonction de lecture, public.tagesbericht_netz_ereignisse_fuehrerschein(),
--  service_role seul, sur le modèle de tagesbericht_netz_ereignisse_material (20261204200150) :
--   · tagesbericht:netz AUS → {aus: true} ; read_from["fuhrpark:fuehrerschein_d2_1204"] ≠ "an" → [] AVANT toute
--     lecture d'état ;
--   · state:verwaltung / state:fuhrpark absents, illisibles ou d'une autre forme (maDokumente non tableau) →
--     {nicht_gelesen: true} (jamais [] : « nicht gelesen » n'est pas « en ordre ») ;
--   · `fuehrerschein:laeuft_ab`, objet « <maId>.<AAAAMMJJ> » : la carte de la maison (_fz_fs_karte : la pièce de la
--     Verwaltung d'abord, state:fuhrpark.fuehrerscheine en repli), un gueltigBis « AAAA-MM-JJ » seulement (comme
--     _fz_fs_soll), fenêtre J-30..J+30 au jour du Tagesbericht (Berlin). Un id hors ^[A-Za-z0-9_.-]{1,71}$ n'est pas
--     rendu (le passage le refuserait). Type et id SEULEMENT : jamais un nom.
--  Seules la liste maDokumente et la carte fuehrerscheine passent à _fz_fs_karte (rien d'autre du Stamm n'est lu).
-- LA FONCTION EDGE n'appelle ce groupe QUE si la clé est AN (drahtT15.js#t15Gruppen) : clé AUS, son ordre d'appels et
--  sa réponse sont ceux d'hier. Lien S103 → Ablauf fuehrerschein_kontrolle, « offen » jusqu'au « Ja » de la Leitung.
-- DROITS : SECURITY DEFINER, STABLE, search_path '' ; service_role seul. Aucune écriture, aucune donnée de paie.
-- INVERSE : supabase/rollback/20261204201300_netz_d2_fuehrerschein_inverse.sql (jamais joué d'office ; 55000 sous clé AN).
-- Fiche : docs/schalter/fuhrpark-fuehrerschein-d2-1204.md
-- Bancs : src/__tests__/m10-t15/t15-fuehrerschein-d2-pglite.test.js, t15-draht.test.js
-- =============================================================================

do $t15$
begin
  if to_regprocedure('public._fz_fs_karte(jsonb, jsonb)') is null or to_regprocedure('public.tagesbericht_netz_an()') is null
     or to_regprocedure('public.tagesbericht_heute()') is null then
    raise exception '20261204201300 : public._fz_fs_karte / tagesbericht_netz_an / tagesbericht_heute does not exist (20261130160000 et 20261128900300 doivent être posées avant)' using errcode = '42883';
  end if;
end
$t15$;

create or replace function public.tagesbericht_netz_ereignisse_fuehrerschein()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_roh text;
  v_vroh text;
  v_fp jsonb;
  v_v jsonb;
  v_out jsonb := '[]'::jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  if not coalesce((select c.value ->> 'fuhrpark:fuehrerschein_d2_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return '[]'::jsonb;
  end if;
  select a.value::text into v_roh from public.app_state a where a.key = 'state:fuhrpark';
  select a.value::text into v_vroh from public.app_state a where a.key = 'state:verwaltung';
  begin
    v_fp := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb end;
    v_v := case when v_vroh is null or btrim(v_vroh) = '' then null else v_vroh::jsonb end;
  exception when others then
    return jsonb_build_object('nicht_gelesen', true);
  end;
  if v_fp is null or jsonb_typeof(v_fp) <> 'object'
     or v_v is null or jsonb_typeof(v_v) <> 'object' or coalesce(jsonb_typeof(v_v -> 'maDokumente'), '') <> 'array' then
    return jsonb_build_object('nicht_gelesen', true);
  end if;

  with karte as (
    select k.ma_id, k.gueltig_bis
      from public._fz_fs_karte(jsonb_build_object('fuehrerscheine', v_fp -> 'fuehrerscheine'),
                               jsonb_build_object('maDokumente', v_v -> 'maDokumente')) k
     where k.ma_id ~ '^[A-Za-z0-9_.-]{1,71}$'
       and k.gueltig_bis ~ '^\d{4}-\d{2}-\d{2}$'
  ), datiert as (
    -- une date impossible (2026-02-30) ne fait jamais échouer le groupe : le 1er du mois + (jour - 1), puis relu
    select ka.ma_id,
           case when ka.gueltig_bis ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$' and left(ka.gueltig_bis, 4)::int >= 1
                then make_date(left(ka.gueltig_bis, 4)::int, substr(ka.gueltig_bis, 6, 2)::int, 1) + (substr(ka.gueltig_bis, 9, 2)::int - 1) end bis,
           ka.gueltig_bis
      from karte ka
  ), fakten as (
    select distinct d.ma_id || '.' || replace(d.gueltig_bis, '-', '') objekt
      from datiert d
     where d.bis is not null
       and to_char(d.bis, 'YYYY-MM-DD') = d.gueltig_bis
       and d.bis between v_heute - 30 and v_heute + 30
  )
  select coalesce(jsonb_agg(jsonb_build_object('typ', 'fuehrerschein:laeuft_ab', 'objekt', f.objekt) order by f.objekt collate "C"), '[]'::jsonb)
    into v_out from fakten f;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_fuehrerschein() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_fuehrerschein() to service_role;
comment on function public.tagesbericht_netz_ereignisse_fuehrerschein() is
  'Netz D2 (Führerschein, M10 lot T15 04.12.2026): Fakt fuehrerschein:laeuft_ab als { typ, objekt } (maId.AAAAMMJJ, Fenster J-30..J+30, Karte _fz_fs_karte). Schalter read_from fuhrpark:fuehrerschein_d2_1204 fehlt = AUS. Quelle unlesbar = { nicht_gelesen }.';
