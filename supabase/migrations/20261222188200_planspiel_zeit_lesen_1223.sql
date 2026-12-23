-- =============================================================================
-- 20261222188200 · C4-PROGNOSE (23.12.2026, compte 4) — la lecture du Bauer « zeit » (Z_zeit) : le registre des prévisions du Planspiel.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, puis en prod. DÉPEND de 20261222152000 (planspiel_zeilen_vergleich_1223).
--
-- POURQUOI. Le registre compare des semaines entières : tout le Wochenplan, toutes les Ist-Zeiten. Par les tables, le navigateur recevrait
--   chaque ligne, avec les noms, à chaque passage. Ici elles sont comptées par le serveur ; les heures sont calculées par l'app (arbzgArbeitsMinuten).
-- QUOI. Une fonction STABLE (elle ne peut rien écrire). Des jours, des heures de début et de fin, des états, des nombres. Aucun nom,
--   aucun compte, aucun motif (« motiv » n'est pas lu), aucun montant, rien de la paie.
-- DROITS. SECURITY INVOKER : la RLS du compte s'applique, rien n'est élargi. Une table refusée rend zéro ligne sans le dire : `darf` le dit,
--   avec la règle de chaque table, et la part vaut null au lieu d'un faux 0. Hors bureau : 42501.
-- INVERSE : supabase/rollback/20261222188200_planspiel_zeit_lesen_1223_inverse.sql. REJOUABLE.
-- BANC : src/modules/planspielFassung/direkt/__tests__/zeit-pglite.test.js
-- =============================================================================
create or replace function public.planspiel_zeit_lesen_1223(p_bis date)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare
  v_plan boolean;
  v_ist  boolean;
  v_tank boolean;
begin
  if public.planspiel_zeilen_vergleich_1223('app_config', 0) is null then   -- ne répond qu'à un compte actif du bureau
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  v_plan := coalesce(public.authorize('plan.select'), false);
  v_ist  := coalesce(public.authorize('durchfuehrung.select'), false) or coalesce(public.authorize('ln.select'), false);
  v_tank := coalesce(public.app_state_lesbar('state:fuelreq'), false);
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
    'tank', case when v_tank then (select coalesce(jsonb_object_agg(k.id, k.tag), '{}'::jsonb) from (
        select e.eintrag_id id, (max(e.updated_at) at time zone 'Europe/Berlin')::date tag from public.kraftstoff_kv_eintraege e where e.quelle = 'state:fuelreq' and e.teil = 'anfragen' group by 1) k) end);
end;
$$;
comment on function public.planspiel_zeit_lesen_1223(date) is
  'C4 (23.12.2026): Lesung für das Planspiel (Z_zeit), nur lesend, mit den Rechten des Kontos: Schichten und Ist-Zeiten gezählt, mit Tagen und Uhrzeiten. Kein Name, kein Grund, kein Betrag, kein Lohn.';
revoke all on function public.planspiel_zeit_lesen_1223(date) from public, anon;
grant execute on function public.planspiel_zeit_lesen_1223(date) to authenticated;
