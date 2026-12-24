-- Retour de 20261223652000 : le corps d'avant au caractère près ; la table et la fonction internes s'en vont.
do $c2$
declare
  c_weit constant text := '([1-9]|[1-3][0-9]|40)';
begin
  if not exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_eskalation_lesen()') and position('20261223652000' in p.prosrc) > 0) then return; end if;
  execute replace($c2alt$CREATE OR REPLACE FUNCTION public.netz_eskalation_lesen()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_wer uuid := public.netz_eskalation_leitung();
  w jsonb := public.netz_motor_werte();
begin
  return jsonb_build_object(
    'max_werktage', 60,
    'paliers', jsonb_build_array('erinnerung', 'vertretung', 'leitung', 'gf'),
    'standard', case when jsonb_typeof(w -> 'paliers') = 'object' then w -> 'paliers' else '{}'::jsonb end,
    -- le juge en vigueur pour chaque étape (null : « frei » explicite) — l'écran refuse comme le serveur, avant la simulation
    'schutz', coalesce((select jsonb_object_agg(a.id || '#' || (s ->> 'nr'), public.netz_reglage_schutz(a.id, (s ->> 'nr')::int))
                 from public.tagesbericht_ablaeufe a
                 cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
                where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$'), '{}'::jsonb),
    'ketten', coalesce((select jsonb_agg(jsonb_build_object('ablauf_id', x.ablauf_id, 'nr', x.nr, 'kette', x.kette, 'version', x.version)
                         order by x.ablauf_id collate "C", x.nr) from public.netz_eskalation_ketten x), '[]'::jsonb),
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', x.version, 'art', x.art, 'ablauf_id', x.ablauf_id, 'nr', x.nr,
                         'alt', x.alt, 'neu', x.neu, 'zurueck_auf', x.zurueck_auf, 'quelle', x.quelle, 'ergebnis', x.ergebnis,
                         'grund', x.grund, 'geaendert_am', x.geaendert_am, 'von_ich', x.geaendert_von is not distinct from v_wer,
                         'gilt', k.version is not distinct from x.version)
                         order by x.version desc)
                 from (select * from public.netz_eskalation_versionen order by version desc limit 50) x
                 left join public.netz_eskalation_ketten k on k.ablauf_id = x.ablauf_id and k.nr = x.nr), '[]'::jsonb));
end;
$function$$c2alt$, '[1-8]', case when (select position(c_weit in p.prosrc) > 0 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_eskalation_lesen()')) then c_weit else '[1-8]' end);
  drop function if exists public.netz_schutz_karte_1223(text);
  drop table if exists public.netz_schutz_karte_gemerkt_1223;
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'netz_schutz_karte_gemerkt_1223'; end if;
end $c2$;
