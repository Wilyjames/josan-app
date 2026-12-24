-- Retour de 20261223668000 : tagesbericht_vertretungsplan reprend son texte d'hier, à l'octet, puis la fonction neuve s'en va.
do $do$
declare
  v_def text;
  v_alt constant text := $q$    'tage', coalesce((select jsonb_agg(x.t - 'geteilt' - 'in_kraft' order by x.i, x.position, x.id)$q$;
  v_neu constant text := $q$    'tage', coalesce(public.tagesbericht_traeger_tage_1224(p_von, p_bis), (select jsonb_agg(x.t - 'geteilt' - 'in_kraft' order by x.i, x.position, x.id)$q$;
begin
  if to_regprocedure('public.tagesbericht_vertretungsplan(date,date)') is null then return; end if;
  v_def := replace(pg_get_functiondef('public.tagesbericht_vertretungsplan(date,date)'::regprocedure), E'\r', '');
  if position(v_neu in v_def) > 0 then execute replace(v_def, v_neu, v_alt); v_def := replace(v_def, v_neu, v_alt); end if;
  if position('tagesbericht_traeger_tage_1224' in v_def) > 0 then raise warning '668000 inverse : tagesbericht_vertretungsplan ruft die neue Funktion noch, sie bleibt'; return; end if;
  drop function if exists public.tagesbericht_traeger_tage_1224(date, date);
end
$do$;
