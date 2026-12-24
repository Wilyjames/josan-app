-- =============================================================================
-- 20261224011200 · Z1 (24.12.2026, compte 4, audit du serveur V5) : L'OUVERTURE DU TÉLÉPHONE EN UNE DEMANDE.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224010900. L'app ne s'en sert que sous read_from["ma:oeffnung_buendel_1224"] = "an" (éteinte).
--
-- CONSTAT (app montée, 24.12.) : l'app d'un Mitarbeiter s'ouvre en 43 demandes et cinq vagues, l'une après l'autre ; ses semaines y sont demandées trois fois
--   (la ligne, refusée ; le plan, refusé ; sa part). L'ouverture en une demande (oeffnung_buendel_lesen) ne connaît que les semaines du bureau.
-- CORRECTIF : une part de plus dans la liste fermée, « wochen_teil » : les semaines de plan:index dans une période, et pour elles ce que les trois
--   lectures d'aujourd'hui rendent à ce compte (plan_wochen_lesen, app_state, app_state_eigen_viele_lesen).
-- CE QUI NE CHANGE PAS : les autres parts, au caractère ; les droits (chaque lecture juge elle-même, la porte reste SECURITY INVOKER) ; la signature.
-- ROLLBACK : supabase/rollback/20261224011200_oeffnung_telefon_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/oeffnung-telefon-pglite.test.js
-- =============================================================================
do $z1$
declare
  v_oid oid := to_regprocedure('public.oeffnung_buendel_lesen(jsonb)');
  v_def text;
  v_1 text := $a$      elsif f = 'zwilling_ablauf_stufen_lesen' then erg := to_json(public.zwilling_ablauf_stufen_lesen());
$a$;
  n_1 text := $b$      elsif f = 'wochen_teil' then   -- 20261224011200 : les semaines d'un compte sans droit sur le plan
        select array(select t.tag from public.app_state s cross join lateral jsonb_array_elements_text(s.value::jsonb) with ordinality t(tag, n)
                      where s.key = 'plan:index' and t.tag ~ '^\d\d\.\d\d-\d\d\.\d\d\.\d\d$'
                        and to_date(split_part(t.tag, '-', 2), 'DD.MM.YY') between (z ->> 'von')::date and (z ->> 'bis')::date
                      order by t.n) into k;
        if cardinality(k) > 60 then
          raise exception 'oeffnung_buendel_lesen: mehr als 60 Wochen' using errcode = '22023';
        end if;
        select json_build_object('eigen', to_json(public.app_state_eigen_viele_lesen(array(select 'plan:week:' || x from unnest(k) x))),
                 'tags', to_json(k), 'plan', to_json(public.plan_wochen_lesen(k)),
                 'kv', (select coalesce(json_agg(t), '[]'::json)
                          from (select s.key, s.value, s.version, s.updated_at from public.app_state s
                                 where s.key = any (array(select 'plan:week:' || x from unnest(k) x))) t)) into erg;
      elsif f = 'zwilling_ablauf_stufen_lesen' then erg := to_json(public.zwilling_ablauf_stufen_lesen());
$b$;
begin
  if v_oid is null then raise warning 'Z1 20261224011200 : oeffnung_buendel_lesen fehlt'; return; end if;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  if position('20261224011200' in v_def) > 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_1, '')) <> length(v_1) then
    raise warning 'Z1 20261224011200 : oeffnung_buendel_lesen n''est pas le corps attendu, laissée telle quelle'; return;
  end if;
  execute replace(v_def, v_1, n_1);
end
$z1$;
