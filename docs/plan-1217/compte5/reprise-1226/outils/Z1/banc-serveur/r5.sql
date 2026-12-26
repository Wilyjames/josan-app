\set p random(1,6)
begin;
select set_config('request.jwt.claims', json_build_object('sub', (array['00000000-0000-4000-8000-000000045069','00000000-0000-4000-8000-000000045059','00000000-0000-4000-8000-000000045062','00000000-0000-4000-8000-000000045061','00000000-0000-4000-8000-000000045060','00000000-0000-4000-8000-000000045064'])[:p], 'role','authenticated')::text, true);
set local role authenticated;
select count(*) from public.verlauf_seite(p_von := now() - interval '5 minutes', p_vor_am := null, p_limit := 500);
commit;
