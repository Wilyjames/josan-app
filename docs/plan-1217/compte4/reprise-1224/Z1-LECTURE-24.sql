-- Z1, lecture n° 24 (25.12.2026), pour COORD : où part le temps, fonction par fonction, EN PRODUCTION (le banc n'a pas les mêmes données). LECTURE SEULE, environ 10 s, tout annulé à la fin.
-- « track_functions » n'est allumé que dans cette transaction. Des noms de fonctions, des nombres d'appels, des millisecondes, des tailles. Aucun contenu, aucun nom de personne.
-- Si la ligne « set local track_functions » est refusée, arrêter et me le dire. Résultat dans docs/plan-1217/compte4/reprise-1224/Z1-LECTURE-24-ERGEBNIS.txt.
begin transaction read only;
set local statement_timeout = '90s';
set local track_functions = 'all';
select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'chefin' and coalesce(aktiv, true) order by id limit 1), 'role', 'authenticated')::text, true) is not null as bereit;
-- Mein Zwilling : un premier passage à blanc, puis trois passages comptés
select length(public.zwilling_schirm_mein_lesen()::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.zwilling_schirm_mein_lesen()::text) > 0 as pass;
select length(public.zwilling_schirm_mein_lesen()::text) > 0 as pass;
select length(public.zwilling_schirm_mein_lesen()::text) > 0 as pass;
select 'Mein Zwilling' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Profil : un premier passage à blanc, puis trois passages comptés
select length(public.zwilling_mein_zwilling_profil_lesen()::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.zwilling_mein_zwilling_profil_lesen()::text) > 0 as pass;
select length(public.zwilling_mein_zwilling_profil_lesen()::text) > 0 as pass;
select length(public.zwilling_mein_zwilling_profil_lesen()::text) > 0 as pass;
select 'Profil' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Verlauf du Zwilling : un premier passage à blanc, puis trois passages comptés
select length(public.netz_zwilling_verlauf(28)::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.netz_zwilling_verlauf(28)::text) > 0 as pass;
select length(public.netz_zwilling_verlauf(28)::text) > 0 as pass;
select length(public.netz_zwilling_verlauf(28)::text) > 0 as pass;
select 'Verlauf du Zwilling' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Regler : un premier passage à blanc, puis trois passages comptés
select length(public.zwilling_regler_lesen()::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.zwilling_regler_lesen()::text) > 0 as pass;
select length(public.zwilling_regler_lesen()::text) > 0 as pass;
select length(public.zwilling_regler_lesen()::text) > 0 as pass;
select 'Regler' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Catalogue : un premier passage à blanc, puis trois passages comptés
select length(public.zwilling_katalog_lesen()::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.zwilling_katalog_lesen()::text) > 0 as pass;
select length(public.zwilling_katalog_lesen()::text) > 0 as pass;
select length(public.zwilling_katalog_lesen()::text) > 0 as pass;
select 'Catalogue' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Autonomie : un premier passage à blanc, puis trois passages comptés
select length(public.zwilling_autonomie_lesen()::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.zwilling_autonomie_lesen()::text) > 0 as pass;
select length(public.zwilling_autonomie_lesen()::text) > 0 as pass;
select length(public.zwilling_autonomie_lesen()::text) > 0 as pass;
select 'Autonomie' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Kom : un premier passage à blanc, puis trois passages comptés
select length(public.planspiel_kom_lesen()::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.planspiel_kom_lesen()::text) > 0 as pass;
select length(public.planspiel_kom_lesen()::text) > 0 as pass;
select length(public.planspiel_kom_lesen()::text) > 0 as pass;
select 'Kom' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Fakten : un premier passage à blanc, puis trois passages comptés
select length(public.planspiel_fassung_fakten()::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.planspiel_fassung_fakten()::text) > 0 as pass;
select length(public.planspiel_fassung_fakten()::text) > 0 as pass;
select length(public.planspiel_fassung_fakten()::text) > 0 as pass;
select 'Fakten' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Selbst : un premier passage à blanc, puis trois passages comptés
select length(public.zwilling_selbststaendigkeit_lesen()::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.zwilling_selbststaendigkeit_lesen()::text) > 0 as pass;
select length(public.zwilling_selbststaendigkeit_lesen()::text) > 0 as pass;
select length(public.zwilling_selbststaendigkeit_lesen()::text) > 0 as pass;
select 'Selbst' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Tagesbericht Stand : un premier passage à blanc, puis trois passages comptés
select length(public.tagesbericht_stand(current_date - 6, current_date)::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.tagesbericht_stand(current_date - 6, current_date)::text) > 0 as pass;
select length(public.tagesbericht_stand(current_date - 6, current_date)::text) > 0 as pass;
select length(public.tagesbericht_stand(current_date - 6, current_date)::text) > 0 as pass;
select 'Tagesbericht Stand' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Ouverture, droits : un premier passage à blanc, puis trois passages comptés
select length(public.planspiel_lese_sicht_1223(array(select c.relname::text from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') order by 1 limit 150), '{}'::text[])::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.planspiel_lese_sicht_1223(array(select c.relname::text from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') order by 1 limit 150), '{}'::text[])::text) > 0 as pass;
select length(public.planspiel_lese_sicht_1223(array(select c.relname::text from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') order by 1 limit 150), '{}'::text[])::text) > 0 as pass;
select length(public.planspiel_lese_sicht_1223(array(select c.relname::text from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') order by 1 limit 150), '{}'::text[])::text) > 0 as pass;
select 'Ouverture, droits' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
-- Plan, 8 semaines : un premier passage à blanc, puis trois passages comptés
select length(public.plan_wochen_lesen(array(select w.tag from public.plan_wochen w where w.deleted_at is null order by w.tag desc limit 8))::text) / 1024 as ko;
select set_config('z1.vor', coalesce((select json_object_agg(funcid, json_build_array(calls, total_time, self_time)) from pg_stat_xact_user_functions), '{}'::json)::text, true) is not null as vor;
select length(public.plan_wochen_lesen(array(select w.tag from public.plan_wochen w where w.deleted_at is null order by w.tag desc limit 8))::text) > 0 as pass;
select length(public.plan_wochen_lesen(array(select w.tag from public.plan_wochen w where w.deleted_at is null order by w.tag desc limit 8))::text) > 0 as pass;
select length(public.plan_wochen_lesen(array(select w.tag from public.plan_wochen w where w.deleted_at is null order by w.tag desc limit 8))::text) > 0 as pass;
select 'Plan, 8 semaines' as quoi, json_agg(json_build_array(x.f, x.c, x.t, x.s) order by x.s desc) as nom_appels_total_propre from (
  select s.funcname f, s.calls - coalesce((v.j -> s.funcid::text ->> 0)::bigint, 0) c, round((s.total_time - coalesce((v.j -> s.funcid::text ->> 1)::float8, 0))::numeric, 1) t, round((s.self_time - coalesce((v.j -> s.funcid::text ->> 2)::float8, 0))::numeric, 1) s
    from pg_stat_xact_user_functions s cross join (select current_setting('z1.vor')::json j) v order by 4 desc limit 14) x where x.c > 0;
rollback;
