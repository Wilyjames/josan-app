-- Retour de 20261223669000 : zwilling_autonomie_lesen_1222 reprend son texte d'hier, à l'octet.
do $do$
declare
  v_def text;
begin
  if to_regprocedure('public.zwilling_autonomie_lesen_1222()') is null then return; end if;
  v_def := replace(pg_get_functiondef('public.zwilling_autonomie_lesen_1222()'::regprocedure), E'\r', '');
  if position('gemessen.id' in v_def) = 0 then return; end if;
  v_def := replace(v_def, $q$'verlauf', case when gemessen.id is null then leer.v else public.zwilling_autonomie_verlauf(k.id) end) order by$q$,
                          $q$'verlauf', public.zwilling_autonomie_verlauf(k.id)) order by$q$);
  v_def := replace(v_def, $q$on s.katalog_id = k.id
                  left join (select distinct m.katalog_id id from public.zwilling_autonomie_messung m where m.am >= now() - interval '28 days') gemessen on gemessen.id = k.id
                  cross join (select public.zwilling_autonomie_verlauf(null) v offset 0) leer), '[]'::jsonb)$q$, $q$on s.katalog_id = k.id), '[]'::jsonb)$q$);
  if position('gemessen' in v_def) > 0 then raise warning '669000 inverse : Text unerwartet, nichts geändert'; return; end if;
  execute v_def;
end
$do$;
