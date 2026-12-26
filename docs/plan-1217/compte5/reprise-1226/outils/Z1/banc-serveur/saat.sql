set session_replication_role=replica;
insert into event_log(am,typ,domaene,aktion,akteur,akteur_name,rolle,ref_text,vorher,nachher,grund,payload,demo,idempotenz_key,quelle_key)
select now() - (g*interval '1 minute'), d||'.'||a, d, a, (array(select id from profiles order by id))[1+g%16], 'Person '||g%16, 'disposition',
 case when d='antraege' then '{"typ":"urlaub","name":"Test '||g%40||'"}' else 'ref-'||g%900 end, case when g%3=0 then 'alt '||g end, 'neu '||g||repeat(' Wert',g%12), case when g%5=0 then 'Grund '||g end,
 jsonb_build_object('id','v'||g,'details',jsonb_build_object('maId','ma-'||g%60,'tag','2026-12-'||(1+g%24),'baustelle','Baustelle '||g%50,'felder',jsonb_build_array(g,g+1,g+2),'text',repeat('Ein Satz über die Schicht. ',1+g%9)),'ts_client',now()::text,'akteur_client','x'), false,'verlauf:v'||g,'verlauf'
from (select g, (array['plan','durchfuehrung','antraege','ln','fuhrpark','lohn','verwaltung','notifications','material','app'])[1+g%10] d, (array['schicht_geaendert','bestaetigt','antrag_gestellt','dokument_hochgeladen','eintrag_richtiggestellt','gesendet','status_geaendert'])[1+g%7] a from generate_series(1,40000) g) x;
analyze event_log;
