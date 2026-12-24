-- 20261224011200, retour : la part « wochen_teil » quitte la liste. Une app qui la demande encore reçoit « nicht in der Liste » pour cette part et lit ses semaines comme avant.
do $z1$
declare
  v_oid oid := to_regprocedure('public.oeffnung_buendel_lesen(jsonb)');
  v_def text;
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
$b$;
begin
  if v_oid is null then return; end if;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  if position('20261224011200' in v_def) = 0 then return; end if;
  if length(v_def) - length(replace(v_def, n_1, '')) <> length(n_1) then
    raise warning 'Z1 20261224011200 inverse : oeffnung_buendel_lesen n''est pas le corps attendu, laissée telle quelle'; return;
  end if;
  execute replace(v_def, n_1, '');
end
$z1$;
