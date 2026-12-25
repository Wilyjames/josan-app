-- INVERSE de 20261224021300_gelernt_mitte_1225 : l'expression d'avant revient (avec un nombre pair de cas, la valeur du haut). Rejouable.
do $do$
declare
  v text := pg_get_functiondef('public.planspiel_motoren_lesen_1223()'::regprocedure);
  alt constant text := '(select percentile_cont(0.5) within group (order by m.w) from unnest(d.t) m(w))';
  neu constant text := 'd.t[array_length(d.t, 1) / 2 + 1]';
begin
  if strpos(v, alt) = 0 then return; end if;
  execute replace(v, alt, neu);
end;
$do$;
