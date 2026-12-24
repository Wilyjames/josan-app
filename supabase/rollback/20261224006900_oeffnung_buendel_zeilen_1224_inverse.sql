-- Inverse de 20261224006900 (Z1, 24.12.2026) : rend le corps de 20261223632000 au caractère, seulement si le corps en place est celui de la migration.
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.oeffnung_buendel_lesen(jsonb)
    ('public.oeffnung_buendel_lesen(jsonb)', '016fb42e308f08f537c03faa91308451', 'plpgsql', $koerper$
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
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224006900 inverse : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224006900 inverse : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
