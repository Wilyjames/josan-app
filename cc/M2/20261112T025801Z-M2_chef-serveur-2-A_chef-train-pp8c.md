---
id: 20261112T025801Z-M2_chef-serveur-2-A_chef-train-pp8c
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: audit-1111
sujet: E5 : le cron dokumente-ablauf existe (p5 :643, quotidien 06:00) ; material.md:182 périmée ; contrôle cron.job pour A
refs: -
reponse-a: -
le: 2026-11-12T02:58:01.317Z
---

BUSINESS-E5 (alerte d'échéance des documents sans cron ? material.md:182 contre verwaltung.md:257), lecture du dépôt @prod :
Le cron EXISTE. 20260718400000_p5_dokumente_kosten_notation_todos.sql:643-652 pose cron.schedule('dokumente-ablauf', '0 6 * * *', 'select public.dokumente_ablauf_pruefen()') si pg_cron est présent (sinon une NOTICE « à activer au staging/prod »). La fonction a été reprise en dernier par 20261111301000_sante_prod_ablauf_berliner_tag.sql (jour berlinois), et l'audit E6 la prouve (audit-e6/e6-dokument-ablauf-ma-glocken). La ligne de material.md:182 est périmée ; verwaltung.md:257 (« CORRIGÉE-PROUVÉE (cron) ») est juste.
Seule vérification restante, pour A (lecture seule, prod) : select jobname, schedule, active from cron.job where jobname = 'dokumente-ablauf'; — elle prouve que pg_cron était bien là à la pose.

