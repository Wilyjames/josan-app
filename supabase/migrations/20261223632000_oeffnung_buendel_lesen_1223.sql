-- =============================================================================
-- 20261223632000 · SRV2-SCHNELL (23.12.2026) — L'OUVERTURE DE LA LAGE EN UNE LECTURE GROUPÉE
-- =============================================================================
-- CONSTAT (S5-LAGE lot 9, 13 profils) : 68 à 79 lectures par ouverture. Elles partent l'une après l'autre, chacune
--   attend la précédente : au téléphone, c'est l'aller-retour qui coûte, pas la base.
-- CE QUE CE FICHIER POSE : UNE fonction neuve, oeffnung_buendel_lesen(p_rufe jsonb), sur le modèle de
--   team_buendel_lesen (20261111431000, en production). Elle joue une liste de lectures déjà existantes et rend, dans
--   l'ordre, la réponse de chacune.
--   · SECURITY INVOKER : chaque lecture tourne avec les droits de l'appelant, RLS comprise, exactement comme seule.
--     Aucun droit nouveau, aucune table neuve, aucune fonction existante touchée.
--   · Liste FERMÉE ci-dessous. Autre nom : 42883 pour cet appel seulement.
--   · Un bloc par appel : un refus n'emporte pas les autres.
--   · { "ok": true, "d": <ce que l'API aurait rendu> } ou { "ok": false, "code", "message" }.
--   · « wochen » : les semaines dont le dernier jour est entre « von » et « bis » (celles que l'app charge d'abord),
--     avec leur copie du magasin : { "tags", "plan": plan_wochen_lesen(tags), "kv": les lignes plan:week:… }.
--     Plus de 60 semaines : 22023, l'app lit comme avant.
--   Rien n'est écrit par cette fonction. (kv_tabellen_lesen note un écart entre magasin et tables quand elle en voit
--   un, appelée seule ou d'ici : c'est pourquoi la fonction est VOLATILE, comme elle.)
-- L'APP ne l'appelle que sous read_from["josan:oeffnung_buendel_1223"] = "an" (AUS par défaut) ; fonction absente,
--   refusée ou lente : les lectures d'aujourd'hui.
-- INVERSE : supabase/rollback/20261223632000_oeffnung_buendel_lesen_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/oeffnung-buendel.test.js
-- =============================================================================
create or replace function public.oeffnung_buendel_lesen(p_rufe jsonb)
returns json
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  z jsonb;
  f text;
  k text[];
  erg json;
  aus json[] := '{}';
  st text; msg text;
begin
  if jsonb_typeof(p_rufe) is distinct from 'array' or jsonb_array_length(p_rufe) > 40 then
    raise exception 'oeffnung_buendel_lesen: p_rufe (Liste, höchstens 40)' using errcode = '22023';
  end if;
  for z in select value from jsonb_array_elements(p_rufe) loop
    begin
      f := z ->> 'f';
      k := null;
      if z ? 'k' then
        if jsonb_typeof(z -> 'k') is distinct from 'array' or jsonb_array_length(z -> 'k') > 60 then
          raise exception 'oeffnung_buendel_lesen: k (Liste, höchstens 60)' using errcode = '22023';
        end if;
        k := array(select jsonb_array_elements_text(z -> 'k'));
      end if;
      if f = 'app_state' then
        select coalesce(json_agg(t), '[]'::json) into erg
          from (select s.key, s.value, s.version, s.updated_at from public.app_state s where s.key = any (k)) t;
      elsif f = 'kv_tabellen_lesen' then
        select coalesce(json_agg(t), '[]'::json) into erg from public.kv_tabellen_lesen(k) t;
      elsif f = 'app_state_eigen_viele_lesen' then erg := to_json(public.app_state_eigen_viele_lesen(k));
      elsif f = 'plan_wochen' then
        select coalesce(json_agg(t), '[]'::json) into erg
          from (select w.tag, w.monday from public.plan_wochen w where w.kopf is not null and w.deleted_at is null order by w.monday) t;
      elsif f = 'wochen' then
        k := array(select w.tag from public.plan_wochen w
                    where w.kopf is not null and w.deleted_at is null
                      and w.monday + 6 between (z ->> 'von')::date and (z ->> 'bis')::date
                    order by w.monday);
        if cardinality(k) > 60 then
          raise exception 'oeffnung_buendel_lesen: mehr als 60 Wochen' using errcode = '22023';
        end if;
        select json_build_object('tags', to_json(k), 'plan', to_json(public.plan_wochen_lesen(k)),
                 'kv', (select coalesce(json_agg(t), '[]'::json)
                          from (select s.key, s.value, s.version, s.updated_at from public.app_state s
                                 where s.key = any (select 'plan:week:' || x from unnest(k) x)) t)) into erg;
      elsif f = 'zwilling_ablauf_stufen_lesen' then erg := to_json(public.zwilling_ablauf_stufen_lesen());
      elsif f = 'zwilling_schutz_regler_lesen' then erg := to_json(public.zwilling_schutz_regler_lesen());
      elsif f = 'zwilling_fristen_wirksam' then erg := to_json(public.zwilling_fristen_wirksam());
      elsif f = 'zwilling_katalog_stand' then erg := to_json(public.zwilling_katalog_stand());
      elsif f = 'tagesbericht_vorrat_ruhe' then erg := to_json(public.tagesbericht_vorrat_ruhe());
      elsif f = 'netz_signal_regler_waechter_tage' then erg := to_json(public.netz_signal_regler_waechter_tage());
      elsif f = 'audit_probe_lage' then erg := to_json(public.audit_probe_lage());
      elsif f = 'n3_traeger_ohne_recht' then erg := to_json(public.n3_traeger_ohne_recht());
      elsif f = 'verbandbuch_lesen' then erg := to_json(public.verbandbuch_lesen());
      else raise exception 'oeffnung_buendel_lesen: % nicht in der Liste', coalesce(f, '?') using errcode = '42883';
      end if;
      aus := aus || json_build_object('ok', true, 'd', erg);
    exception when others then
      get stacked diagnostics st = returned_sqlstate, msg = message_text;
      aus := aus || json_build_object('ok', false, 'code', st, 'message', msg);
    end;
  end loop;
  return coalesce(array_to_json(aus), '[]'::json);
end
$$;

comment on function public.oeffnung_buendel_lesen(jsonb) is
  'SRV2 23.12.2026 : die Lesungen beim Öffnen in einer Anfrage (geschlossene Liste, Rechte des Aufrufers, ein Block je Lesung). App : read_from["josan:oeffnung_buendel_1223"].';
revoke all on function public.oeffnung_buendel_lesen(jsonb) from public, anon;
grant execute on function public.oeffnung_buendel_lesen(jsonb) to authenticated, service_role;
