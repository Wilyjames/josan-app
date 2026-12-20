-- =============================================================================
-- 20261128900500 · NETZ D2, groupe 2 — RECHNUNG : retard de paiement, Storno, paiement reçu (décision D2 de M3,
-- 28.11, bus 20261128T202721Z-M3-M9-ents). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- UNE fonction de lecture, tagesbericht_netz_ereignisse_rechnung(), service_role seul ; la fonction edge
-- netz-vorschlaege l'appelle à chaque passage (absente = ignorée). Source : le registre des factures sortantes
-- importé, app_state « state:rechnreg » (value.rows[]). Lu par ligne : nr, status, faellig, datum,
-- nichtMehrImRegister — RIEN D'AUTRE (jamais netto, brutto, offen, kunde, baustelle, objet ni Zeitraum).
-- Faits rendus { typ, objekt } (objekt = le numéro de facture, chaque signe hors [A-Za-z0-9_.-] devenu « _ ») :
--   rechnung:ausgang_ueberfaellig  échéance passée depuis 1 à 60 jours, statut ni « bez… » ni « storn… », encore au
--                                  registre → S43 propose « rechnung_verfolgung » ;
--   rechnung:storno                statut « storn… », facture datée des 60 derniers jours → S44 propose
--                                  « storno_ausgangsrechnung » ;
--   rechnung:bezahlt               statut « bez… », facture datée des 180 derniers jours → B08 propose de CLORE
--                                  « rechnung_verfolgung » — seulement si un dossier de ce numéro est en cours
--                                  (netzLauf : une clôture sans dossier ouvert ne se propose pas).
-- Fenêtres : un registre ancien ne déverse pas son passé à l'allumage ; une facture n'est proposée qu'une fois
-- (index unique de 900300).
-- CLÉS (absentes = AUS ; c'est M3 qui allume) : read_from["tagesbericht:netz"] ET, par signal,
--   ["tagesbericht:netz_rechnung_ueberfaellig"], ["tagesbericht:netz_rechnung_storno"], ["tagesbericht:netz_rechnung_bezahlt"].
-- NON FOURNI ICI : « Eingangsrechnung eingegangen » (S45) — aucun magasin des factures entrantes n'existe aujourd'hui ;
-- les factures saisies à la main (state:finanzen) n'ont pas d'échéance. Aucune table ni fonction de Lohn, Urlaub,
-- Abwesenheit, Zeitbefund ou Stundenzettel. Rejouable ; aucune donnée touchée ; aucun DELETE ; aucune table neuve.
-- Inverse : supabase/rollback/20261128900500_netz_d2_rechnung_inverse.sql. Banc : src/lib/zwilling/__tests__/netz-d2-gruppen-pglite.test.js.
-- =============================================================================

do $d2r$
begin
  if to_regprocedure('public.tagesbericht_netz_an()') is null then
    raise exception '20261128900500 : 20261128900300 (Netz 1c) doit être posée avant' using errcode = 'P0001';
  end if;
end
$d2r$;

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
           case when left(coalesce(z.v ->> 'faellig', ''), 10) ~ '^\d{4}-\d{2}-\d{2}$' then left(z.v ->> 'faellig', 10)::date end faellig,
           case when left(coalesce(z.v ->> 'datum', ''), 10) ~ '^\d{4}-\d{2}-\d{2}$' then left(z.v ->> 'datum', 10)::date end datum,
           coalesce(nullif(z.v ->> 'nichtMehrImRegister', ''), '') <> '' weg
      from jsonb_array_elements(v_reg -> 'rows') z(v)
     where jsonb_typeof(z.v) = 'object' and coalesce(btrim(z.v ->> 'nr'), '') <> ''
  ), fakten as (
    select 'rechnung:ausgang_ueberfaellig' typ, r.nr objekt from r
     where v_ue and not r.weg and r.faellig is not null
       and r.faellig < v_heute and r.faellig >= v_heute - 60
       and r.status not like 'bez%' and r.status not like 'storn%'
    union
    select 'rechnung:storno', r.nr from r
     where v_st and r.status like 'storn%' and r.datum is not null and r.datum >= v_heute - 60 and r.datum <= v_heute
    union
    select 'rechnung:bezahlt', r.nr from r
     where v_bz and r.status like 'bez%' and r.datum is not null and r.datum >= v_heute - 180 and r.datum <= v_heute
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
