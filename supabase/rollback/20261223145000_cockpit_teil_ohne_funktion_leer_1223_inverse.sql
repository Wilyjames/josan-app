-- Inverse de 20261223145000 (C2-ROLLEN16) : netz_cockpit_teil() laisse de nouveau remonter le 42501. Aucune donnée.
do $r16$
declare
  v_neu  constant text := 'l := public.netz_leitstand(null);';
  v_alt  constant text := 'begin l := public.netz_leitstand(null); exception when insufficient_privilege then return jsonb_build_object(''fehler'', sqlerrm, ''code'', ''42501''); end;';
  v_def  text;
begin
  if to_regprocedure('public.netz_cockpit_teil()') is null then return; end if;
  v_def := pg_get_functiondef('public.netz_cockpit_teil()'::regprocedure);
  if position(v_alt in v_def) > 0 then execute replace(v_def, v_alt, v_neu); end if;
end $r16$;
