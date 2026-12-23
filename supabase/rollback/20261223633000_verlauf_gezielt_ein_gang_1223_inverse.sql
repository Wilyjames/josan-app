-- INVERSE de 20261223633000_verlauf_gezielt_ein_gang_1223.sql — JAMAIS JOUÉ D'OFFICE. verlauf_gezielt reprend son corps
-- d'avant, à l'octet ; les deux fonctions neuves partent. Aucune donnée. Rejouable.
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.verlauf_gezielt(text[],text[],timestamptz,timestamptz,integer)');
  v_def text; v_von int; v_bis int;
  c_anker constant text := E'  loop\n    v_limit := least(500, v_max - v_gelesen);';
begin
  if v_oid is not null then
    v_def := pg_get_functiondef(v_oid);
    v_von := position('  -- 633000 SRV2 :' in v_def); v_bis := position(c_anker in v_def);
    if v_von > 0 and v_bis > v_von then execute left(v_def, v_von - 1) || substr(v_def, v_bis); end if;
  end if;
end
$do$;
drop function if exists public.verlauf_gezielt_1223(text[], text[], timestamptz, timestamptz, integer);
drop function if exists public.verlauf_seite_treffer_1223(text, timestamptz, timestamptz, text, timestamptz, bigint, integer, text[], text[]);
