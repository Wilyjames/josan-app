-- =============================================================================
-- HOTFIX 15.12 · LENTEUR · netz_zwilling_verlauf — QUI coûte, fonction par fonction, sur UN appel réel (roh(28) + geld_stufe1, comme la RPC).
-- Statistiques de fonctions de LA transaction (track_functions = 'pl', local) : appels, temps total, temps PROPRE (self) par fonction.
-- + combien de sujets DISTINCTS netz_motor_schutz voit, contre ses appels (ce qu'un cache par instruction économiserait).
-- LECTURE SEULE (transaction read only de ton outil) ; un SELECT json final. Si « set local track_functions » est refusé (droit),
-- le json le dit (track_functions) et les compteurs sont vides : dis-le-moi, je change d'instrument.
-- =============================================================================
set local track_functions = 'pl';
select set_config('m.t0', clock_timestamp()::text, false);
select md5(public.netz_zwilling_verlauf_roh(28, null)::text), md5(public.netz_geld_stufe1_verlauf('m')::text);
select set_config('m.t1', clock_timestamp()::text, false);
with f as (
  select p.proname n, pg_stat_get_xact_function_calls(p.oid) c, round(pg_stat_get_xact_function_total_time(p.oid)::numeric, 1) t,
         round(pg_stat_get_xact_function_self_time(p.oid)::numeric, 1) s
    from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
   where ns.nspname = 'public' and pg_stat_get_xact_function_calls(p.oid) > 0),
a as (select a.id, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int
        from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n
       where a.archiviert_am is null)
select json_build_object(
  'ms_appel', round(extract(epoch from (current_setting('m.t1')::timestamptz - current_setting('m.t0')::timestamptz)) * 1000, 1),
  'track_functions', current_setting('track_functions'),
  'version', current_setting('server_version'),
  'a_sujets', (select count(*) from a),
  'signale', (select count(*) from public.netz_schutz_klassen where art = 'signal'),
  'par_self', (select json_agg(json_build_object('f', n, 'appels', c, 'total_ms', t, 'self_ms', s) order by s desc) from (select * from f order by s desc limit 40) x));
