-- INVERSE de 20261223631000_netz_cockpit_teil_ohne_403_1223.sql — JAMAIS JOUÉ D'OFFICE. Retire la greffe : le corps
-- d'avant, à l'octet. Aucune donnée. Rejouable : sans greffe, rien.
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.netz_cockpit_teil()');
  v_def text;
  c_alt constant text := $q$  l := public.netz_leitstand(null);$q$;
  c_neu constant text := $q$  -- 631000 FIX-403 : sous read_from["fix:403_cockpit_1223"] = "an", le refus du juge devient {"darf": false}
  begin
  l := public.netz_leitstand(null);
  exception when insufficient_privilege then
    if coalesce((select c.value ->> 'fix:403_cockpit_1223' from public.app_config c where c.key = 'read_from'), '') = 'an' then
      return jsonb_build_object('darf', false);
    end if;
    raise;
  end;$q$;
begin
  if v_oid is null then return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position(c_neu in v_def) = 0 then return; end if;
  execute replace(v_def, c_neu, c_alt);
end
$do$;
