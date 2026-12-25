-- 20261224016700, retour : la ligne part, le reste du corps reste.
do $z1$
declare
  v_def text;
  v_alt text := $a$    ('ersatz_eilt', 'Ersatz jetzt entscheiden', false),
    ('ersatz_information', 'Ersatz eingeplant', true),
$a$;
  v_neu text := $b$    ('ersatz_information', 'Ersatz eingeplant', true),
$b$;
begin
  if to_regprocedure('public.signal_namen_1223()') is null then raise exception '20261224016700 inverse : signal_namen_1223 fehlt'; end if;
  v_def := replace(pg_get_functiondef('public.signal_namen_1223()'::regprocedure), E'\r', '');   -- fins de ligne Windows : comparé et rendu sans elles
  if position('(''ersatz_eilt'',' in v_def) = 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_alt, '')) <> length(v_alt) then raise exception '20261224016700 inverse : Anker nicht genau einmal : nichts geändert'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$z1$;
