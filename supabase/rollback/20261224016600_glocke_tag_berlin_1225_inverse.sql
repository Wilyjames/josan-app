-- Retour de 20261224016600 : la clé d'une cloche sans identifiant reprend le jour de la session (UTC).
do $z1$
declare
  v_oid oid := to_regprocedure('public.signale_v2_vor_einfuegen()');
  v_neu text := $n$|| public.server_heute()::text /* 20261224016600 */)$n$;
  v_def text;
begin
  if v_oid is null then return; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  if position('20261224016600' in v_def) = 0 then return; end if;
  execute replace(v_def, v_neu, $a$|| current_date::text)$a$);
end
$z1$;
