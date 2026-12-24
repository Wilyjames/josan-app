-- =============================================================================
-- INVERSE de 20261223631100_netz_cockpit_teil_wie_produktion_1224. NE PAS JOUER EN PRODUCTION.
-- =============================================================================
do $do$
declare v_def text; v_n int; c_von constant text := $q$  -- 631000 FIX-403 : sous read_from["fix:403_cockpit_1223"] = "an", le refus du juge devient {"darf": false}
  begin
  begin l := public.netz_leitstand(null); exception when insufficient_privilege then return jsonb_build_object('fehler', sqlerrm, 'code', '42501'); end;
  exception when insufficient_privilege then
    if coalesce((select c.value ->> 'fix:403_cockpit_1223' from public.app_config c where c.key = 'read_from'), '') = 'an' then
      return jsonb_build_object('darf', false);
    end if;
    raise;
  end;$q$; c_nach constant text := $q$  begin l := public.netz_leitstand(null); exception when insufficient_privilege then return jsonb_build_object('fehler', sqlerrm, 'code', '42501'); end;$q$;
begin
  if to_regprocedure('public.netz_cockpit_teil()') is null then raise notice '631100 : netz_cockpit_teil() fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef('public.netz_cockpit_teil()'::regprocedure), E'\r', '');
  if position('631000 FIX-403' in v_def) = 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, c_von, ''))) / length(c_von);
  if v_n <> 1 then raise warning '631100 : Anker % mal gefunden (erwartet : 1), nichts geändert', v_n; return; end if;
  execute replace(v_def, c_von, c_nach);
end
$do$;
