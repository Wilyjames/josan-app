-- =============================================================================
-- 20261213200100 · Z1 LOT N3 (13.12.2026) — RECHNUNG : UNE SEULE SOURCE « PAYÉE », RELANCE TANT QUE NI PAYÉE NI STORNÉE.
-- (audit app-BUSINESS-1213, HAUT 4 et HAUT 5)
-- =============================================================================
-- CONSTAT : le signal réseau « überfällig » lisait seulement le statut du registre Excel importé, alors que le
--  LN-Management saisit le Zahlungseingang dans la Zuordnung (bezahltAm, lu par le LV-Tracker) ; et une facture échue
--  n'était suivie que de 1 à 60 jours après l'échéance, puis sortait du signal sans un mot.
-- CE QUI CHANGE (corps de 20261129900900, seulement sous ses clés ; toutes AUS = les faits d'hier, à l'octet) :
--  · fix:rechnung_bezahlt_eine_quelle_1213 = an ET rechnung:bezahlt_1130 = an : une facture dont la Zuordnung confirmée
--    porte bezahltAm compte « bezahlt » (datée du paiement) ; elle ne sonne plus « überfällig ». Une stornée le reste.
--  · business:rechnung_ueberfaellig_1213 = an : la borne « échéance ≥ heute − 60 » tombe : le fait reste tant que la
--    facture n'est ni payée ni stornée.
-- Mêmes droits (service_role seul), aucune donnée touchée, aucun DELETE, aucune table neuve.
-- INVERSE : supabase/rollback/20261213200100_netz_n3_rechnung_eine_quelle_inverse.sql (le corps de 20261129900900, à l'octet).
-- Fiches : docs/schalter/fix-rechnung-bezahlt-eine-quelle-1213.md, docs/schalter/business-rechnung-ueberfaellig-1213.md
-- Banc : src/__tests__/n3-circuits-1213/a-rechnung-netz-pglite.test.js
-- =============================================================================

do $n3re$
begin
  if to_regprocedure('public.tagesbericht_netz_ereignisse_rechnung()') is null then
    raise exception '20261213200100 : 20261129900900 doit être posée avant' using errcode = 'P0001';
  end if;
end
$n3re$;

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
  v_eq boolean; v_uf boolean; v_zu jsonb; v_bez jsonb := '{}'::jsonb;   -- Z1 N3 (13.12) : une seule source « payée », suivi sans limite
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
  -- Z1 N3 HAUT 4 : fix:rechnung_bezahlt_eine_quelle_1213 ET rechnung:bezahlt_1130 → le Zahlungseingang de la Zuordnung
  --  confirmée (bezahltAm, date valide) compte comme « bezahlt » (en plus du statut du registre), daté du paiement.
  v_eq := coalesce(v_rf ->> 'fix:rechnung_bezahlt_eine_quelle_1213', '') = 'an' and coalesce(v_rf ->> 'rechnung:bezahlt_1130', '') = 'an';
  -- Z1 N3 HAUT 5 : business:rechnung_ueberfaellig_1213 → une facture échue reste un fait tant qu'elle n'est ni payée ni stornée.
  v_uf := coalesce(v_rf ->> 'business:rechnung_ueberfaellig_1213', '') = 'an';
  if v_eq then
    begin
      v_zu := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:rechnungzuordnung'), ''), '{}')::jsonb;
    exception when others then
      v_zu := '{}'::jsonb;
    end;
    if jsonb_typeof(v_zu) = 'object' then
      select coalesce(jsonb_object_agg(x.nr, x.am), '{}'::jsonb) into v_bez
        from (select distinct on (lower(btrim(e.value ->> 'nr'))) lower(btrim(e.value ->> 'nr')) nr, left(e.value ->> 'bezahltAm', 10) am
                from jsonb_each(v_zu) e
               where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'bestaetigt', '') = 'true'
                 and coalesce(e.value ->> 'abgelehnt', '') <> 'true' and coalesce(btrim(e.value ->> 'nr'), '') <> ''
                 and coalesce(e.value ->> 'bezahltAm', '') ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
               order by lower(btrim(e.value ->> 'nr')), left(e.value ->> 'bezahltAm', 10) desc) x;
    end if;
  end if;
  begin
    v_reg := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:rechnreg'), ''), '{}')::jsonb;
  exception when others then
    v_reg := '{}'::jsonb;
  end;
  if jsonb_typeof(v_reg) is distinct from 'object' or jsonb_typeof(v_reg -> 'rows') is distinct from 'array' then
    return '[]'::jsonb;
  end if;

  with r0 as (    -- numéro, statut, échéance, date, encore au registre : rien d'autre
    select left(regexp_replace(btrim(z.v ->> 'nr'), '[^A-Za-z0-9_.-]', '_', 'g'), 80) nr,
           lower(btrim(z.v ->> 'nr')) nr_roh,
           lower(btrim(coalesce(z.v ->> 'status', ''))) status,
           case when left(coalesce(z.v ->> 'faellig', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(z.v ->> 'faellig', 10) end faellig,
           case when left(coalesce(z.v ->> 'datum', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(z.v ->> 'datum', 10) end datum,
           coalesce(nullif(z.v ->> 'nichtMehrImRegister', ''), '') <> '' weg
      from jsonb_array_elements(v_reg -> 'rows') z(v)
     where jsonb_typeof(z.v) = 'object' and coalesce(btrim(z.v ->> 'nr'), '') <> ''
  ), r as (    -- Z1 N3 : payée par la Zuordnung (v_eq) → statut « bezahlt », date = Zahlungseingang ; une stornée le reste
    select r0.nr,
           case when v_eq and (v_bez ? r0.nr_roh) and r0.status not like 'storn%' and r0.status not like 'bez%' then 'bezahlt' else r0.status end status,
           r0.faellig,
           case when v_eq and (v_bez ? r0.nr_roh) and r0.status not like 'storn%' and r0.status not like 'bez%' then v_bez ->> r0.nr_roh else r0.datum end datum,
           r0.weg
      from r0
  ), fakten as (
    select 'rechnung:ausgang_ueberfaellig' typ, r.nr objekt from r
     where v_ue and not r.weg and r.faellig is not null
       and r.faellig < to_char(v_heute, 'YYYY-MM-DD') and (v_uf or r.faellig >= to_char(v_heute - 60, 'YYYY-MM-DD'))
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
  'Netz D2 (Rechnung): Fakten Zahlungsziel überschritten / Storno / bezahlt als { typ, objekt } (nur die Rechnungs-Nr.). Jeder Schalter read_from tagesbericht:netz_rechnung_* fehlt = AUS. Z1 N3 (13.12): fix:rechnung_bezahlt_eine_quelle_1213 (+ rechnung:bezahlt_1130) liest auch bezahltAm der Zuordnung; business:rechnung_ueberfaellig_1213 hebt die 60-Tage-Grenze auf.';
