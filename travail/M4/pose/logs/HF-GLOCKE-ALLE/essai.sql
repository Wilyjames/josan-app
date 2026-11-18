begin;
select set_config('request.jwt.claims', '{"sub":"31a7c115-5c98-4306-90f3-af3ca1e9ebfb","role":"authenticated","user_role":"disposition"}', true);
select set_config('role', 'authenticated', true);
select public.team_alle_senden('hf-essai-1', 'essai 1');
select public.team_alle_senden('hf-essai-2', 'essai 2');
rollback;
