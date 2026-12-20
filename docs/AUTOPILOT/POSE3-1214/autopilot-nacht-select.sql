-- =============================================================================
--  POSE 3 · AUTO-1214 — CE QUE L'AUTOPILOTE A FAIT DEPUIS L'ALLUMAGE (14.12, 21:48Z). LECTURE SEULE.
--  Aucune écriture, aucun DELETE ; des COMPTES seulement : aucun nom, aucun id de personne, aucune donnée de paie.
--  À jouer en rôle postgres (éditeur SQL). La fenêtre : de :von (21:48Z) à maintenant ; changer la date en un seul endroit.
--  Où chaque domaine écrit (vérifié sur la prod 7d2fdad49a) :
--    netz          public.netz_motor_aktionen          (aussi verw-NK : Ablauf « nichtkonformitaet », res-PSA : « materialbestellung »)
--    plan          public.autopilot_planung_spur
--    terrain       public.autopilot_terrain_1214_journal
--    geld          public.geld_autopilot_verlauf (+ geld_autopilot_vormerkung)
--    komm          public.komm_autopilot_1214_spur
--    verw          public.event_log (quelle_key 'autopilot_verwaltung_1214') + les étapes NK du Netz
--    res           les étapes « materialbestellung » du Netz (groupe D2 psa)
--  Vérifié en PGlite sur 7d2fdad49a (UTC et Europe/Berlin) : les 6 requêtes tournent, monde vide → aucune ligne, aucune erreur ;
--  ③ pg_cron : sans pg_cron (ou une table incomplète) « pg_cron absent » ; avec une table pg_cron réelle (jobid, status, start_time) →
--  les jobs en échec depuis 21:48Z, par nom.
-- =============================================================================

-- ① ACTIONS PAR DOMAINE (une ligne par domaine et par sorte ; « automatisch » = fait sans personne)
with von as (select timestamptz '2026-12-14 21:48:00+00' as t)
select 'netz' as domaene, a.ablauf_id || ' · ' || a.aktion as was, a.zustand as stand, count(*) as anzahl
  from public.netz_motor_aktionen a, von where a.erstellt_am >= von.t and not a.simuliert group by 1, 2, 3
union all
select 'plan', s.art, 'automatisch', sum(s.anzahl) from public.autopilot_planung_spur s, von where s.am >= von.t group by 1, 2, 3
union all
select 'terrain', j.art, j.stand, count(*) from public.autopilot_terrain_1214_journal j, von where j.am >= von.t group by 1, 2, 3
union all
select 'geld', g.art, case when g.automatisch then 'automatisch' else 'von Hand' end, count(*)
  from public.geld_autopilot_verlauf g, von where g.am >= von.t group by 1, 2, 3
union all
select 'geld', 'vormerkung · ' || v.art, case when v.erledigt_am is null then 'offen' else 'erledigt' end, count(*)
  from public.geld_autopilot_vormerkung v, von where v.am >= von.t group by 1, 2, 3
union all
select 'komm', k.art, 'automatisch', sum(k.anzahl) from public.komm_autopilot_1214_spur k, von where k.am >= von.t group by 1, 2, 3
union all
select 'verw', e.typ || ' · ' || coalesce(e.aktion, ''), 'automatisch', count(*)
  from public.event_log e, von where e.am >= von.t and e.quelle_key = 'autopilot_verwaltung_1214' group by 1, 2, 3
order by 1, 2, 3;

-- ② EINSPRÜCHE (ce qui attend un « Nein » possible, ce qui a été contredit)
with von as (select timestamptz '2026-12-14 21:48:00+00' as t)
select 'netz' as domaene, a.zustand as stand, a.stufe, count(*) as anzahl,
       count(*) filter (where a.zustand = 'wartet' and a.faellig_ab is not null and a.faellig_ab <= now()) as faellig_jetzt
  from public.netz_motor_aktionen a, von
 where a.erstellt_am >= von.t and not a.simuliert and (a.zustand in ('wartet', 'eingespruch') or a.stufe = 2) group by 1, 2, 3
union all
select 'terrain', j.stand, null::int, count(*), count(*) filter (where j.stand = 'einspruch' and j.faellig_am <= now())
  from public.autopilot_terrain_1214_journal j, von where j.am >= von.t and j.stand in ('einspruch', 'zurueckgenommen') group by 1, 2, 3
union all
select 'geld', g.art, null::int, count(*), null::bigint from public.geld_autopilot_verlauf g, von where g.am >= von.t and g.art like 'einspruch%' group by 1, 2, 3
order by 1, 2, 3;

-- ③ ERREURS ET HORLOGES (le dernier tour de chaque moteur, ses compteurs ; les jobs pg_cron en échec s'il y a pg_cron)
select 'zwilling_autopilot_uhr' as uhr, u.an_seit, u.letzter_lauf, u.letzte_zaehler from public.zwilling_autopilot_uhr u
union all
select 'netz_motor_uhr', u.an_seit, u.letzter_lauf, u.letzte_zaehler from public.netz_motor_uhr u;

select case when to_regclass('cron.job_run_details') is null or to_regclass('cron.job') is null
              or not exists (select 1 from information_schema.columns where table_schema = 'cron' and table_name = 'job_run_details' and column_name = 'jobid')
            then 'pg_cron absent'
            else query_to_xml('select j.jobname, d.status, count(*) as n, max(d.start_time) as zuletzt
                                 from cron.job_run_details d join cron.job j on j.jobid = d.jobid
                                where d.start_time >= timestamptz ''2026-12-14 21:48:00+00'' and d.status <> ''succeeded''
                                group by 1, 2 order by 1', true, false, '')::text end as cron_fehler;   -- appel dynamique : sans pg_cron, rien à résoudre

with von as (select timestamptz '2026-12-14 21:48:00+00' as t)
select e.typ, count(*) as anzahl from public.event_log e, von
 where e.am >= von.t and (e.typ ilike '%fehler%' or e.typ ilike '%error%' or e.aktion ilike '%fehler%') group by 1 order by 2 desc;

-- ④ LES CLOCHES DE L'AUTOPILOTE (comptes par sorte ; aucun destinataire)
with von as (select timestamptz '2026-12-14 21:48:00+00' as t)
select n.typ, count(*) as anzahl, count(*) filter (where n.zurueckgezogen_am is not null) as erloschen
  from public.notifications n, von
 where n.created_at >= von.t
   and (n.typ ilike '%autopilot%' or n.typ in ('sicherheitsrisiko') or n.typ ilike 'netz%' or n.typ ilike 'komm%')
 group by 1 order by 2 desc;
