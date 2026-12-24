-- 20261224011800, retour : le texte d'avant, au caractère. Même réponse, plus lente.
do $z1$
declare
  v_alt constant text := $a$), mitarbeiter as materialized (   -- 20261224011800 : chaque nom nettoyé une fois
    select m.n,$a$;
  v_neu constant text := $b$), mitarbeiter as (
    select m.n,$b$;
  v_def text;
begin
  if to_regprocedure('public.zwilling_ersatz_optionen(text,integer,integer,integer)') is null then raise warning 'Z1 20261224011800 inverse : zwilling_ersatz_optionen fehlt'; return; end if;
  v_def := pg_catalog.pg_get_functiondef(to_regprocedure('public.zwilling_ersatz_optionen(text,integer,integer,integer)'));
  if position(v_neu in v_def) > 0 then return; end if;   -- déjà le texte d'avant
  if length(v_def) - length(replace(v_def, v_alt, '')) <> length(v_alt) then
    raise warning 'Z1 20261224011800 inverse : zwilling_ersatz_optionen n''est pas le corps attendu, laissée telle quelle'; return;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$z1$;
