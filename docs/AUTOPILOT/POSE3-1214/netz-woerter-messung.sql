-- =============================================================================
-- HOTFIX 15.12 · LENTEUR ①② · À JOUER AVANT ET APRÈS la pose de 121000 / 121100 — mêmes md5 de sortie ; moins de temps propre.
-- ① les corps en place (md5 de prosrc) : wortliste, eskalation_ketten, lohnwort, netz_motor_schutz, noyau schutz_urteil_kern_1214 ;
-- ② les SORTIES : md5 de roh(7/14/28/30), du salé (sel fixe), de geld_stufe1 (sel fixe), d'eskalation_ketten — identiques avant / après ;
-- ③ un appel réel (roh(28) + geld_stufe1, comme la RPC) : ms, et les fonctions par temps propre (track_functions 'pl', local).
-- LECTURE SEULE (transaction read only de ton outil) ; un SELECT json final.
-- Corps attendus : AVANT  wortliste d4e4b6dd… eskalation d5e853d3… lohnwort 66b19ce5… schutz 06f428a2… noyau absent ;
--                  APRÈS  wortliste efc0dded… eskalation 9ec8d897… lohnwort 37101d67… noyau 06f428a2… (schutz = l'enveloppe).
-- =============================================================================
set local track_functions = 'pl';
select set_config('m.s7', md5(public.netz_zwilling_verlauf_roh(7, null)::text), false),
       set_config('m.s14', md5(public.netz_zwilling_verlauf_roh(14, null)::text), false),
       set_config('m.s30', md5(public.netz_zwilling_verlauf_roh(30, null)::text), false),
       set_config('m.salz', md5(public.netz_perf_salzen(public.netz_zwilling_verlauf_roh(28, null), 'messung-1215')::text), false),
       set_config('m.esk', md5(public.netz_eskalation_ketten()::text), false);
select set_config('m.f0', (select coalesce(json_object_agg(p.oid, json_build_array(pg_stat_get_xact_function_calls(p.oid), pg_stat_get_xact_function_self_time(p.oid))), '{}')::text
  from pg_proc p where p.pronamespace = 'public'::regnamespace and pg_stat_get_xact_function_calls(p.oid) > 0), false);
select set_config('m.t0', clock_timestamp()::text, false);
select set_config('m.s28', md5(public.netz_zwilling_verlauf_roh(28, null)::text), false), set_config('m.geld', md5(public.netz_geld_stufe1_verlauf('messung-1215')::text), false);
select set_config('m.t1', clock_timestamp()::text, false);
with f0 as (select key::oid o, (value->>0)::bigint c, (value->>1)::numeric s from json_each(current_setting('m.f0')::json)),
f as (select p.proname n, pg_stat_get_xact_function_calls(p.oid) - coalesce(f0.c, 0) c, round(pg_stat_get_xact_function_self_time(p.oid)::numeric - coalesce(f0.s, 0), 1) s
        from pg_proc p left join f0 on f0.o = p.oid where p.pronamespace = 'public'::regnamespace and pg_stat_get_xact_function_calls(p.oid) > coalesce(f0.c, 0)),
k as (select p.oid::regprocedure::text f, md5(p.prosrc) m from pg_proc p
       where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_schutz_wortliste', 'netz_eskalation_ketten', 'netz_echt_alles_lohnwort', 'netz_motor_schutz', 'schutz_urteil_kern_1214'))
select json_build_object(
  'ms_appel', round(extract(epoch from (current_setting('m.t1')::timestamptz - current_setting('m.t0')::timestamptz)) * 1000, 1),
  'track_functions', current_setting('track_functions'),
  'corps', (select json_object_agg(f, m order by f) from k),
  'sorties', json_build_object('roh7', current_setting('m.s7'), 'roh14', current_setting('m.s14'), 'roh28', current_setting('m.s28'), 'roh30', current_setting('m.s30'),
                               'sale28', current_setting('m.salz'), 'geld', current_setting('m.geld'), 'eskalation', current_setting('m.esk')),
  'par_self', (select json_agg(json_build_object('f', n, 'appels', c, 'self_ms', s) order by s desc) from (select * from f order by s desc limit 25) x));
