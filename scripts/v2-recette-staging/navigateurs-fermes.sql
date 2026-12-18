-- ============================================================
--  V2-RECETTE · R7 / R35 — « tous les navigateurs fermés pendant une échéance » : LECTURE SEULE sur STAGING.
--  Attendu (concept R35) : les contrôles PERMANENTS tournent côté serveur sans aucun navigateur, ou leur
--  indisponibilité est SIGNALÉE (échec visible) — jamais un silence.
--  Mode opératoire (la coordination, après la pose k) :
--    1. T0 : noter l'heure UTC ; fermer TOUS les navigateurs et onglets de l'app sur staging (comptes de test inclus).
--    2. Attendre au moins 65 minutes (komm-autopilot-1214 tourne à :11 et :41, l2-fristen-glocken à :41).
--    3. Sans rouvrir l'app, lancer CE fichier en lecture seule (qfull, transaction read only), avec :fenster_debut = T0.
--  Sortie : des NOMS DE JOBS, des COMPTES, des STATUTS — aucun contenu, aucun nom, aucune adresse.
--  Remplacer :fenster_debut par l'horodatage T0, ex. '2026-12-19 08:00:00+00'.
-- ============================================================

-- ① les tâches permanentes du serveur : planifiées, actives
select j.jobname, j.schedule, j.active
  from cron.job j
 where j.jobname in ('komm-autopilot-1214', 'l2-fristen-glocken', 'l3-klaerung-fristen', 'ma-fristen-glocken',
                     'ln-mail', 'au-fehlt-server', 'fuhrpark-fristen', 'n3-bg-frist')
 order by j.jobname;

-- ② ce qu'elles ont fait depuis T0, navigateurs fermés : exécutions, échecs (= indisponibilité signalée), dernière fin
select j.jobname,
       count(d.*)                                         as laeufe,
       count(d.*) filter (where d.status = 'succeeded')    as erfolgreich,
       count(d.*) filter (where d.status <> 'succeeded')   as fehlgeschlagen,
       max(d.end_time)                                    as zuletzt_beendet
  from cron.job j
  left join cron.job_run_details d on d.jobid = j.jobid and d.start_time >= :fenster_debut::timestamptz
 where j.jobname in ('komm-autopilot-1214', 'l2-fristen-glocken', 'l3-klaerung-fristen', 'ln-mail')
 group by j.jobname
 order by j.jobname;

-- ③ leurs effets depuis T0 (comptes seulement) : la trace du tic komm, les cloches posées par le serveur
select 'komm_autopilot_1214_spur' as quelle, art as art, count(*) as anzahl
  from public.komm_autopilot_1214_spur where am >= :fenster_debut::timestamptz group by art
union all
select 'notifications', coalesce(typ, '—'), count(*)
  from public.notifications where created_at >= :fenster_debut::timestamptz group by typ
 order by 1, 2;

-- ④ contrôle : aucune session navigateur pendant la fenêtre (rafraîchissements de jetons des comptes depuis T0 + 5 min)
select count(*) as sitzungen_aktualisiert
  from auth.sessions where updated_at >= (:fenster_debut::timestamptz + interval '5 minutes');
