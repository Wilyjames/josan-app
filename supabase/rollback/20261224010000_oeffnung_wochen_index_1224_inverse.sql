-- Inverse de 20261224010000 (Z1, 24.12.2026) : rend le passage d'avant, au caractère.
do $z1$
declare
  v_oid oid := to_regprocedure('public.oeffnung_buendel_lesen(jsonb)');
  v_def text;
  v_1 text := $z1a$where s.key = any (array(select 'plan:week:' || x from unnest(k) x))) t)) into erg;   -- 20261224010000 : par la clé$z1a$;
  n_1 text := $z1b$where s.key = any (select 'plan:week:' || x from unnest(k) x)) t)) into erg;$z1b$;
begin
  if v_oid is null then raise warning 'Z1 20261224010000 inverse : oeffnung_buendel_lesen fehlt'; return; end if;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  if position(v_1 in v_def) = 0 and position(n_1 in v_def) > 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_1, '')) <> length(v_1) then
    raise warning 'Z1 20261224010000 inverse : oeffnung_buendel_lesen n''est pas le corps attendu, laissée telle quelle'; return;
  end if;
  execute replace(v_def, v_1, n_1);
end
$z1$;
