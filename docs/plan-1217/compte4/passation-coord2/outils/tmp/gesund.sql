select jsonb_build_object(
 'uhr', to_char(now() at time zone 'Europe/Berlin','HH24:MI:SS'),
 'verbindungen', (select jsonb_object_agg(coalesce(state,'-'), n) from (select state, count(*) n from pg_stat_activity group by 1) x),
 'laengste_aktiv_s', (select round(max(extract(epoch from now()-query_start))::numeric,1) from pg_stat_activity where state='active' and pid<>pg_backend_pid() and backend_type='client backend'),
 'wartet_auf_sperre', (select count(*) from pg_stat_activity where wait_event_type='Lock'),
 'cron', (select jsonb_agg(jsonb_build_object('j',j.jobname,'s',round(extract(epoch from d.end_time-d.start_time)::numeric,2),'st',d.status) order by d.start_time desc) from cron.job_run_details d join cron.job j using(jobid) where d.start_time > now()-interval '6 minutes' and (extract(epoch from d.end_time-d.start_time) > 1 or d.status <> 'succeeded')))
