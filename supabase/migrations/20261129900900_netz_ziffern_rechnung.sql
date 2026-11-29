-- =============================================================================
-- 20261129900900 · NETZ — tagesbericht_netz_ereignisse_rechnung() : [0-9] au lieu de \d dans les regex de date (remarque de M3, bus t28p, 29.11 :
-- « plus strict sous ICU » : \d peut y accepter d'autres chiffres que 0–9). BROUILLON M9 — POSÉ PAR M3 SEULEMENT.
-- CE QUI CHANGE, et rien d'autre : chaque « \d » du corps posé (20261129900400) devient « [0-9] ». Pour des chiffres
-- ASCII, les faits rendus sont LES MÊMES (banc). Mêmes droits (service_role seul), même commentaire ; aucune donnée
-- touchée ; aucun DELETE ; aucune table neuve ; aucun redéploiement de la fonction edge.
-- Inverse : supabase/rollback/20261129900900_netz_ziffern_rechnung_inverse.sql (le corps posé de 20261129900400, à l'octet).
-- Banc : src/lib/zwilling/__tests__/netz-grenzen-pglite.test.js.
-- =============================================================================

do $z09$
begin
  if to_regprocedure('public.tagesbericht_netz_ereignisse_rechnung()') is null then
    raise exception '20261129900900 : 20261129900400 doit être posée avant' using errcode = 'P0001';
  end if;
end
$z09$;

create or replace function public.tagesbericht_netz_ereignisse_rechnung()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_reg jsonb;
  v_ue boolean; v_st boolean; v_bz boolean;
  v_out jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  v_ue := coalesce(v_rf ->> 'tagesbericht:netz_rechnung_ueberfaellig', '') = 'an';
  v_st := coalesce(v_rf ->> 'tagesbericht:netz_rechnung_storno', '') = 'an';
  v_bz := coalesce(v_rf ->> 'tagesbericht:netz_rechnung_bezahlt', '') = 'an';
  if not (v_ue or v_st or v_bz) then return '[]'::jsonb; end if;
  begin
    v_reg := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:rechnreg'), ''), '{}')::jsonb;
  exception when others then
    v_reg := '{}'::jsonb;
  end;
  if jsonb_typeof(v_reg) is distinct from 'object' or jsonb_typeof(v_reg -> 'rows') is distinct from 'array' then
    return '[]'::jsonb;
  end if;

  with r as (    -- numéro, statut, échéance, date, encore au registre : rien d'autre
    select left(regexp_replace(btrim(z.v ->> 'nr'), '[^A-Za-z0-9_.-]', '_', 'g'), 80) nr,
           lower(btrim(coalesce(z.v ->> 'status', ''))) status,
           case when left(coalesce(z.v ->> 'faellig', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(z.v ->> 'faellig', 10) end faellig,
           case when left(coalesce(z.v ->> 'datum', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(z.v ->> 'datum', 10) end datum,
           coalesce(nullif(z.v ->> 'nichtMehrImRegister', ''), '') <> '' weg
      from jsonb_array_elements(v_reg -> 'rows') z(v)
     where jsonb_typeof(z.v) = 'object' and coalesce(btrim(z.v ->> 'nr'), '') <> ''
  ), fakten as (
    select 'rechnung:ausgang_ueberfaellig' typ, r.nr objekt from r
     where v_ue and not r.weg and r.faellig is not null
       and r.faellig < to_char(v_heute, 'YYYY-MM-DD') and r.faellig >= to_char(v_heute - 60, 'YYYY-MM-DD')
       and r.status not like 'bez%' and r.status not like 'storn%'
    union
    select 'rechnung:storno', r.nr from r
     where v_st and r.status like 'storn%' and r.datum is not null and r.datum >= to_char(v_heute - 60, 'YYYY-MM-DD') and r.datum <= to_char(v_heute, 'YYYY-MM-DD')
    union
    select 'rechnung:bezahlt', r.nr from r
     where v_bz and r.status like 'bez%' and r.datum is not null and r.datum >= to_char(v_heute - 180, 'YYYY-MM-DD') and r.datum <= to_char(v_heute, 'YYYY-MM-DD')
  )
  select coalesce(jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.typ, f.objekt), '[]'::jsonb)
    into v_out from fakten f where f.objekt ~ '^[A-Za-z0-9_.-]{1,80}$';
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_rechnung() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_rechnung() to service_role;
comment on function public.tagesbericht_netz_ereignisse_rechnung() is
  'Netz D2 (Rechnung): Fakten Zahlungsziel überschritten / Storno / bezahlt als { typ, objekt } (nur die Rechnungs-Nr.). Jeder Schalter read_from tagesbericht:netz_rechnung_* fehlt = AUS.';
