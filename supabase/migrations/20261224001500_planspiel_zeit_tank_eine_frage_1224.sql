-- =============================================================================
-- 20261224001500 · SRV2-SCHNELL (24.12.2026, compte 4) — PLANSPIEL, LIGNE DU TEMPS : LE DROIT SUR LES DEMANDES DE PLEIN DEMANDÉ UNE FOIS.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE, chaque réponse est la même au caractère. Aucune clé neuve.
--
-- CONSTAT (sonde de lecture en production, 24.12.) : 134 ms. La règle d'accès de kraftstoff_kv_eintraege (app_state_lesbar(quelle)) est jugée pour chaque ligne,
--   alors que cette lecture ne prend qu'une quelle, 'state:fuelreq' : la même question à chaque ligne (1 503 fois pour 1 500 demandes sur la base d'essai).
-- CORRECTIF : planspiel_zeit_tank_1224() pose les deux mêmes questions que les règles de la table (app_state_lesbar('state:fuelreq') et konto_gueltig()) UNE fois,
--   puis rend le même objet { identité technique : jour }. Refus : {}, comme les lignes cachées d'hier. Elle ne rend rien qu'un compte ne puisse déjà lire dans la table.
--   LA RÈGLE D'ACCÈS DE LA TABLE NE BOUGE PAS. Porte : authenticated et service_role, comme la fonction appelante.
-- GARDE : empreinte du corps ; un autre texte : avertissement, rien ne change. Rejouable. Droits d'exécution inchangés.
-- INVERSE : supabase/rollback/20261224001500_planspiel_zeit_tank_eine_frage_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/planspiel-zeit-tank-1224.test.js
-- =============================================================================
create or replace function public.planspiel_zeit_tank_1224() returns jsonb language plpgsql stable security definer set search_path to '' as $tank$
begin
  if auth.uid() is null or not coalesce(public.app_state_lesbar('state:fuelreq'), false) or not coalesce(public.konto_gueltig(), false) then return '{}'::jsonb; end if;
  return (select coalesce(jsonb_object_agg(k.id, k.tag), '{}'::jsonb) from (
    select e.eintrag_id id, (max(e.updated_at) at time zone 'Europe/Berlin')::date tag from public.kraftstoff_kv_eintraege e where e.quelle = 'state:fuelreq' and e.teil = 'anfragen' group by 1) k);
end;
$tank$;
revoke all on function public.planspiel_zeit_tank_1224() from public, anon;
grant execute on function public.planspiel_zeit_tank_1224() to authenticated, service_role;
comment on function public.planspiel_zeit_tank_1224() is '20261224001500 : demandes de plein (identité technique, jour du dernier changement) pour planspiel_zeit_lesen_1223 ; mêmes droits que la table, demandés une fois.';
do $do$
declare v_md text;
begin
  if to_regprocedure('public.planspiel_zeit_lesen_1223(date)') is null then raise notice '1224001500 : planspiel_zeit_lesen_1223 fehlt, nichts zu tun'; return; end if;
  v_md := md5(replace(pg_get_functiondef('public.planspiel_zeit_lesen_1223(date)'::regprocedure), E'\r', ''));
  if v_md = '016edfcce8809bcc07a4567b7d0a4902' then return; end if;
  if v_md <> '3da821c350861333abfb4bfa4a04003f' then raise warning '1224001500 : planspiel_zeit_lesen_1223 ist nicht die erwartete (%), sie bleibt, wie sie ist', v_md; return; end if;
  execute $neu$CREATE OR REPLACE FUNCTION public.planspiel_zeit_lesen_1223(p_bis date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
  v_plan boolean;
  v_ist  boolean;
  v_tank boolean;
begin
  if public.planspiel_zeilen_vergleich_1223('app_config', 0) is null then   -- ne répond qu'à un compte actif du bureau
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  v_plan := coalesce(public.authorize('plan.select'), false);
  v_ist  := coalesce(public.authorize('durchfuehrung.select'), false) or coalesce(public.authorize('ln.select'), false) or public.planspiel_alles_lesen() /* 149100 */;
  v_tank := coalesce(public.app_state_lesbar('state:fuelreq'), false) or public.planspiel_alles_lesen();
  return jsonb_build_object(
    'darf', jsonb_build_object('plan', v_plan, 'ist', v_ist, 'tank', v_tank, 'belege', coalesce(public.app_state_lesbar('state:tankbelegzuordnung'), false), 'bett', coalesce(public.app_state_lesbar('state:unterkunft_entscheidungen'), false)),
    -- [jour, heures écrites, état, personnes nommées, créée le, changée le, elle ou une de ses lignes touchée le, nombre de Schichten]
    'plan', case when v_plan then (select coalesce(jsonb_agg(jsonb_build_array(x.datum, x.uhr, x.status, x.n, x.an, x.ge, x.zuletzt, x.zahl) order by x.datum, x.uhr, x.status, x.n, x.an, x.ge, x.zuletzt), '[]'::jsonb) from (
        select s.datum, s.uhrzeit_text uhr, s.status::text status, coalesce(z.n, 0) n, (s.created_at at time zone 'Europe/Berlin')::date an, (s.updated_at at time zone 'Europe/Berlin')::date ge,
               (greatest(s.created_at, s.updated_at, z.t) at time zone 'Europe/Berlin')::date zuletzt, count(*)::int zahl
          from public.schichten s
          left join (select l.schicht_id, max(greatest(l.created_at, l.updated_at)) t,
                            count(*) filter (where lower(regexp_replace(btrim(coalesce(nullif(l.abgerechnet_name, ''), l.gemeldet_name, '')), '\s+', ' ', 'g')) not in ('', 'kein bestellung'))::int n
                       from public.schicht_zeilen l group by l.schicht_id) z on z.schicht_id = s.id
         where s.belegt and s.datum <= p_bis
         group by 1, 2, 3, 4, 5, 6, 7) x) end,
    -- [semaine, de, à, état, touchée le, minutes prévues, nombre de déclarations]
    'ist', case when v_ist then (select coalesce(jsonb_agg(jsonb_build_array(x.woche_tag, x.von, x.bis, x.status, x.zuletzt, x.plan, x.zahl) order by x.woche_tag, x.von, x.bis, x.status, x.zuletzt), '[]'::jsonb) from (
        select i.woche_tag, i.von, i.bis, i.status::text status, (greatest(i.created_at, i.updated_at) at time zone 'Europe/Berlin')::date zuletzt, coalesce(sum(i.plan_minuten), 0)::int plan, count(*)::int zahl
          from public.ist_zeiten i group by 1, 2, 3, 4, 5) x) end,
    'gemeldet', case when v_ist then (select jsonb_build_array((min(i.gemeldet_am) at time zone 'Europe/Berlin')::date, (max(i.gemeldet_am) at time zone 'Europe/Berlin')::date) from public.ist_zeiten i) end,
    -- demandes de plein : seulement l'identité technique et le jour du dernier changement ; le reste vient de l'app
    'tank', case when v_tank then public.planspiel_zeit_tank_1224() /* 20261224001500 : le droit demandé une fois, plus une fois par ligne */ end);
end;
$function$
$neu$;
end
$do$;
