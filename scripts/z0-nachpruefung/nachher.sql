-- Z0 · 24.12.2026 — APRÈS l'allumage de server:selbstheilung_1224 et zwilling:nachpruefung_1224 : ce que les deux ont fait.
--   LECTURE SEULE. Aucun nom de personne, aucun identifiant : des comptes, des noms de tâche du serveur, des heures.
begin transaction read only;
-- ① Selbstheilung : le pouls, les tâches regardées, les cas
select 'puls' as was, p.an::text as a, p.runid::text as b, to_char(p.zuletzt at time zone 'Europe/Berlin', 'DD.MM. HH24:MI') as c, null::text as d from public.server_heilung_puls p
union all
select 'stand', count(*)::text, count(*) filter (where s.letzter_lauf is not null)::text, to_char(max(s.letzter_lauf) at time zone 'Europe/Berlin', 'DD.MM. HH24:MI'), max(s.laengste)::text from public.server_heilung_stand s
union all
select 'fall ' || f.name, f.grund, f.zustand || coalesce(' / ' || f.ende, ''), count(*)::text, 'versuche ' || sum(f.versuche)::text || ', unklar ' || count(*) filter (where f.unklar)::text
  from public.server_heilung_fall f group by f.name, f.grund, f.zustand, f.ende
union all
-- ② les trois tâches tournent-elles ? (cron.job_run_details : nom, état, nombre, dernière heure)
select 'cron ' || j.jobname, coalesce(d.status, 'kein Lauf'), count(d.runid)::text, to_char(max(d.start_time) at time zone 'Europe/Berlin', 'DD.MM. HH24:MI'), max(d.end_time - d.start_time)::text
  from cron.job j left join cron.job_run_details d on d.jobid = j.jobid and d.start_time > now() - interval '2 hours'
 where j.jobname in ('server-heilung-waechter', 'server-heilung-lauf', 'zwilling-nachpruefung') group by j.jobname, d.status
union all
-- ③ Nachprüfung : faits fermés par le serveur, par règle
select 'geschlossen ' || z.regel, count(*)::text, to_char(min(z.geschlossen_am) at time zone 'Europe/Berlin', 'DD.MM. HH24:MI'), to_char(max(z.geschlossen_am) at time zone 'Europe/Berlin', 'DD.MM. HH24:MI'), null
  from public.zwilling_fakten z where not z.offen and z.quelle = 'kompass' and z.daten ->> 'abschluss' like 'Vom Server nachgeprüft%' group by z.regel
union all
-- ④ ce qui reste ouvert pour les cinq règles
select 'offen ' || z.regel, count(*)::text, coalesce(sum(nullif(z.daten ->> 'anzahl', '')::int), 0)::text, null, null
  from public.zwilling_fakten z where z.offen and z.quelle = 'kompass' and z.regel in ('traeger_ohne_recht', 'abwesenheit_offen', 'rechnung_fehlt', 'lohn_ist_abweichung', 'nachweis_laeuft_ab') group by z.regel
union all
-- ⑤ les témoins : combien de comptes ont mesuré quelle règle (sans le compte)
select 'zeuge ' || g.regel, count(*)::text, to_char(max(g.zuletzt) at time zone 'Europe/Berlin', 'DD.MM. HH24:MI'), null, null from public.zwilling_regel_zeuge g group by g.regel
order by 1, 2;
rollback;
