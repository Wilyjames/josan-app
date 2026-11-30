begin transaction read only;
select json_build_object(
 'wa_keys',(select count(*) from public.app_state s, jsonb_object_keys(s.value::jsonb) k where s.key='state:wa'),
 'wa_hash',(select count(*) from public.app_state s, jsonb_object_keys(s.value::jsonb) k where s.key='state:wa' and k like '%#%'),
 'ksf_wa',(select count(*) from public.kv_spiegel_fehler where domaene='wa' and am >= '2026-11-30 07:29:00+00'),
 'ksf_all',(select count(*) from public.kv_spiegel_fehler where am >= '2026-11-30 07:29:00+00'),
 'glocken',(select count(*) from public.notifications where typ like 'kv_spiegel%' and created_at >= '2026-11-30 07:29:00+00'),
 'alarm',(select json_agg(json_build_object('s',d.status,'m',left(d.return_message,60),'t',d.start_time) order by d.start_time desc) from (select d.* from cron.job_run_details d join cron.job j using (jobid) where j.jobname='kv-spiegel-fehler-alarm' order by d.start_time desc limit 1) d),
 'par',(select public.kvs_wa_paritaet()));
rollback;
