-- RAPPELS-PUSH · LECTURE SEULE · comptes seulement, aucune donnée personnelle.
begin read only;
select jobname, schedule, active from cron.job where jobname in ('push-uhr','push-uhr-kehraus','ma-fristen-glocken');
select aktiv, (dispatch_url is not null) as url_gesetzt, now()-letzter_tick as seit_tick,
       now()-letzter_erfolg as seit_erfolg, letzter_lauf_ok, letzter_grund from public.push_uhr;
select (select count(*) from vault.secrets where name='push_dispatch_secret') as vault_secret;
select coalesce(push_ergebnis,'(offen)') as ergebnis, count(*) from public.notifications
 where created_at > now()-interval '7 days' group by 1 order by 2 desc;
select p.role, count(distinct p.id) as konten, count(distinct s.profile_id) as mit_abo
  from public.profiles p left join public.push_subscriptions s on s.profile_id=p.id
 where coalesce(p.aktiv,true) group by 1 order by 1;
select (select count(*) from net._http_response where created > now()-interval '1 hour' and status_code between 200 and 299) as http_ok_1h,
       (select count(*) from net._http_response where created > now()-interval '1 hour' and (status_code is null or status_code>=300)) as http_fehler_1h;
rollback;
