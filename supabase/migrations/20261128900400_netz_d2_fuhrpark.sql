-- =============================================================================
-- 20261128900400 · NETZ D2, groupe 1 — FUHRPARK : Wartung, Versicherung, Bußgeld (décision D2 de M3, 28.11,
-- bus 20261128T202721Z-M3-M9-ents : « OUI, tous ; chacun derrière une clé read_from AUS, stufe ≤ 1, jamais de
-- lecture de paie ; une migration par groupe cohérent »). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- CE QUE CE FICHIER POSE : UNE fonction de lecture, tagesbericht_netz_ereignisse_fuhrpark(), service_role seul.
-- La fonction edge netz-vorschlaege l'appelle à chaque passage (src/lib/zwilling/netzLauf.js, NETZ_EREIGNIS_GRUPPEN) ;
-- absente, le passage l'ignore. Elle rend des FAITS { typ, objekt } — type technique et id d'objet, rien d'autre :
--   fuhrpark:wartung_faellig       une Wartung PRÉVUE (Ereignis typ « wartung », date de demain… à J+30) sur un
--                                  véhicule présent et non stillgelegt ; objet = id de l'Ereignis ;
--   fuhrpark:versicherung_faellig  une police « aktiv » qui finit dans les 60 jours (ou finie depuis ≤ 30 jours) et
--                                  qu'aucune autre police active du même véhicule ne prolonge ; objet = id de la police ;
--   fuhrpark:bussgeld              un Ereignis typ « bussgeld » daté des 30 derniers jours ; objet = id de l'Ereignis.
-- Liens qui les lisent (drahtVorschlaege.js) : S52, S53 → Ablauf « fahrzeug » ; S63 → « strafzettel ». Stufe ≤ 1 :
-- une PROPOSITION, la GF démarre par le départ existant. Un même objet n'est proposé qu'une fois (index unique de 900300).
--
-- CLÉS (absentes = AUS, à l'octet ; c'est M3 qui allume) : read_from["tagesbericht:netz"] ET, par signal,
--   read_from["tagesbericht:netz_wartung"], ["tagesbericht:netz_versicherung"], ["tagesbericht:netz_bussgeld"].
-- JAMAIS LU : montant (beitrag, kosten), Versicherungsnummer, Kennzeichen, description, fichier, conducteur
-- (fahrerMaId), retenue (Abzug). Aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel.
-- Rejouable ; aucune donnée touchée ; aucun DELETE ; aucune table neuve ; aucun droit hors de cette fonction.
-- Inverse : supabase/rollback/20261128900400_netz_d2_fuhrpark_inverse.sql. Banc : src/lib/zwilling/__tests__/netz-d2-fuhrpark-pglite.test.js.
-- =============================================================================

do $d2f$
begin
  if to_regprocedure('public.tagesbericht_netz_an()') is null then
    raise exception '20261128900400 : 20261128900300 (Netz 1c) doit être posée avant' using errcode = 'P0001';
  end if;
end
$d2f$;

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
     and coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_fp := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:fuhrpark'), ''), '{}')::jsonb;
  exception when others then
    v_fp := '{}'::jsonb;
  end;
  if jsonb_typeof(v_fp) is distinct from 'object' then return '[]'::jsonb; end if;

  with fz as (   -- véhicules présents : id et statut seulement
    select f.v ->> 'id' id, coalesce(f.v ->> 'status', '') status
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f(v)
     where jsonb_typeof(f.v) = 'object' and (f.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), er as (     -- Ereignisse : id, type, véhicule, jour
    select e.v ->> 'id' id, e.v ->> 'typ' typ, e.v ->> 'fahrzeugId' fz_id,
           case when left(coalesce(e.v ->> 'datum', ''), 10) ~ '^\d{4}-\d{2}-\d{2}$' then left(e.v ->> 'datum', 10) end tag
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'ereignisse') = 'array' then v_fp -> 'ereignisse' else '[]'::jsonb end) e(v)
     where jsonb_typeof(e.v) = 'object' and (e.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), vs as (     -- polices : id, véhicule, statut, fin
    select p.v ->> 'id' id, p.v ->> 'fahrzeugId' fz_id, coalesce(nullif(p.v ->> 'status', ''), 'aktiv') status,
           case when left(coalesce(p.v ->> 'bis', ''), 10) ~ '^\d{4}-\d{2}-\d{2}$' then left(p.v ->> 'bis', 10) end bis
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'versicherungen') = 'array' then v_fp -> 'versicherungen' else '[]'::jsonb end) p(v)
     where jsonb_typeof(p.v) = 'object' and (p.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), fakten as (
    select 'fuhrpark:wartung_faellig' typ, er.id objekt
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_wartung', '') = 'an'
       and er.typ = 'wartung' and fz.status <> 'stillgelegt' and er.tag is not null
       and er.tag::date > v_heute and er.tag::date <= v_heute + 30
    union
    select 'fuhrpark:versicherung_faellig', vs.id
      from vs join fz on fz.id = vs.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_versicherung', '') = 'an'
       and vs.status = 'aktiv' and vs.bis is not null
       and vs.bis::date <= v_heute + 60 and vs.bis::date >= v_heute - 30
       and not exists (select 1 from vs w where w.fz_id = vs.fz_id and w.id <> vs.id and w.status = 'aktiv'
                                             and w.bis is not null and w.bis::date > vs.bis::date)
    union
    select 'fuhrpark:bussgeld', er.id
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') = 'an'
       and er.typ = 'bussgeld' and er.tag is not null
       and er.tag::date <= v_heute and er.tag::date >= v_heute - 30
  )
  select coalesce(jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.typ, f.objekt), '[]'::jsonb)
    into v_out from fakten f;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_fuhrpark() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_fuhrpark() to service_role;
comment on function public.tagesbericht_netz_ereignisse_fuhrpark() is
  'Netz D2 (Fuhrpark): Fakten Wartung / Versicherung / Bußgeld als { typ, objekt } (nur Typ und Objekt-Id). Jeder Schalter read_from tagesbericht:netz_* fehlt = AUS.';
