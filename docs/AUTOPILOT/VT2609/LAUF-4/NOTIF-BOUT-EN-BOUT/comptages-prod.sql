-- notif-bout-en-bout — COMPTAGES SEULEMENT, lecture seule (à jouer par A).
-- Q1 mode de lecture de la cloche
select coalesce(value->>'notifications','(absent)') as read_from_notifications,
       coalesce(value->>'notifications:kv','(absent)') as kv_schalter
  from public.app_config where key = 'read_from';
-- Q2 appareils actifs par rôle
select p.role, count(*) as appareils, count(distinct s.profile_id) as profils,
       count(*) filter (where s.abgelehnt_am is not null) as abgelehnt
  from public.push_subscriptions s join public.profiles p on p.id = s.profile_id group by 1 order by 1;
-- Q3 devenir des avis des 7 derniers jours
select coalesce(push_ergebnis, case when push_gesendet_am is not null then 'gesendet' else '(offen)' end) as ergebnis,
       count(*) as n,
       count(*) filter (where gelesen_am is not null and push_gesendet_am > gelesen_am) as gepusht_nach_lesen
  from public.notifications where created_at > now() - interval '7 days' group by 1 order by 2 desc;
-- Q4 tâches cron de la chaîne
select jobname, schedule, active from cron.job
 where jobname in ('push-uhr','push-uhr-kehraus','dokumente-ablauf','ma-fristen-glocken','unterkunft-fristen-glocken','push-abo-erinnerung','waechter-uhr') order by 1;
-- Q5 échecs des 24 dernières heures
select status, count(*) from cron.job_run_details d join cron.job j using (jobid)
 where j.jobname = 'push-uhr' and d.start_time > now() - interval '24 hours' group by 1;
