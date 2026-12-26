begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true); 
\o /dev/null
select public.authorize('verlauf.select');
\timing on
select count(verlauf_direkt_verdeckt(aktion,payload)) from (select * from event_log limit 5000) x;
select count(verlauf_direkt_verdeckt(aktion,payload)) from (select * from event_log limit 5000) x;
select count(verlauf_med_verdeckt(aktion,ref_text,payload,tabelle)) from (select * from event_log limit 5000) x;
select count(verlauf_med_verdeckt(aktion,ref_text,payload,tabelle)) from (select * from event_log limit 5000) x;
select count(payload->'a') from (select * from event_log limit 5000) x;
set local role authenticated;
select count(*)::int from (select 1 from public.event_log limit 2001) x;
select count(*)::int from (select 1 from public.event_log limit 2001) x;
select count(*)::int from (select 1 from public.event_log limit 2001) x;
commit;
