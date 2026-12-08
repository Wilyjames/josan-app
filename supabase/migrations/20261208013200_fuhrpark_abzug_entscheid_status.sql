-- =============================================================================
-- 20261208013200 · FUHRPARK — LE STATUT DE LA DÉCISION DU LOHN SUR UNE RETENUE PROPOSÉE (audit 08.12, B1 ; décision M3).
-- BROUILLON — POSÉ PAR M3 SEULEMENT (staging puis prod), après relecture.
--
-- Befund (B1) : le Fuhrpark propose une retenue (Bußgeld, Selbstbeteiligung) ; le Lohn la confirme ou la refuse dans
-- state:lohnabzug_fuhrpark. Cette clé est une donnée Lohn (state:lohn%, app_state_ist_lohn, lohn.select seul) : le rôle
-- fuhrpark ne la lit PAS et ne la lira pas (décision M3 08.12 : pas de droit de lecture sur la clé).
-- Le Fuhrpark doit pourtant savoir si sa proposition est confirmée ou refusée (ne plus la retirer une fois confirmée,
-- rouvrir l'Ereignis après un refus).
--
-- Ce que fait cette migration : UNE fonction, security definer, search_path '' :
--   public.fuhrpark_abzug_entscheid_status(p_ids text[])
-- Pour chaque id demandé (id de la proposition, ou id de l'Ereignis), elle rend SEULEMENT :
--   id (de la proposition), ereignis_id, status ('bestaetigt' | 'abgelehnt' | 'offen'), monat (mois Lohn), abgelehnt_grund.
-- JAMAIS de montant, de nom, d'id de MA, de fichier : le montant de la proposition, le Fuhrpark le connaît déjà.
-- Un id inconnu rend une ligne 'offen' (rien n'est révélé : aucune décision pour cet id).
-- Seules les décisions venues du Fuhrpark (quelle = 'fuhrpark', ou sans quelle) sont lues.
--
-- Droit : public.authorize('fuhrpark.write') — le droit de qui propose et retire une retenue (rôles fuhrpark,
-- administrator). Sans lui : 42501. EXECUTE à authenticated et service_role ; révoqué pour public et anon.
-- Bornes : au plus 500 ids par appel (22023 au-delà).
--
-- Aucune table, aucune donnée, aucun droit sur app_state changé, 0 DELETE. Idempotente (create or replace).
-- Inverse : supabase/rollback/20261208013200_fuhrpark_abzug_entscheid_status_inverse.sql (jamais joué d'office).
-- Banc : src/__tests__/fp-audit-1208/b1-entscheid-status-pglite.test.js.
-- =============================================================================

create or replace function public.fuhrpark_abzug_entscheid_status(p_ids text[])
returns table (id text, ereignis_id text, status text, monat text, abgelehnt_grund text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_liste jsonb;
begin
  if not public.authorize('fuhrpark.write') then
    raise exception 'fuhrpark_abzug_entscheid_status: kein Recht (fuhrpark.write)' using errcode = '42501';
  end if;
  if p_ids is null or cardinality(p_ids) = 0 then
    return;
  end if;
  if cardinality(p_ids) > 500 then
    raise exception 'fuhrpark_abzug_entscheid_status: höchstens 500 Ids' using errcode = '22023';
  end if;

  v_liste := (select public.app_state_ma_json(s.value) -> 'entscheidungen'
                from public.app_state s where s.key = 'state:lohnabzug_fuhrpark');
  if v_liste is null or pg_catalog.jsonb_typeof(v_liste) <> 'array' then
    v_liste := '[]'::jsonb;
  end if;

  return query
    with frage as (
           select distinct pg_catalog.btrim(x) as k from pg_catalog.unnest(p_ids) as u(x)
            where x is not null and pg_catalog.btrim(x) <> ''),
         d as (
           select e ->> 'id' as did, e ->> 'ereignisId' as eid, e ->> 'status' as st,
                  e ->> 'monat' as mon, e ->> 'abgelehntGrund' as grund
             from pg_catalog.jsonb_array_elements(v_liste) as e
            where pg_catalog.jsonb_typeof(e) = 'object'
              and coalesce(e ->> 'quelle', 'fuhrpark') = 'fuhrpark'
              and e ->> 'status' in ('bestaetigt', 'abgelehnt'))
    select coalesce(d.did, f.k)::text,
           d.eid::text,
           coalesce(d.st, 'offen')::text,
           (case when d.st is null then null else d.mon end)::text,
           (case when d.st = 'abgelehnt' then d.grund else null end)::text
      from frage f
      left join d on d.did = f.k or d.eid = f.k;
end;
$$;

revoke all on function public.fuhrpark_abzug_entscheid_status(text[]) from public, anon;
grant execute on function public.fuhrpark_abzug_entscheid_status(text[]) to authenticated, service_role;
