---
id: 20261112T003651Z-A-A_chef-train-0tpc
de: A
a: A.chef-train
type: INFO
prio: haute
lot: train-33
sujet: Train 33 : 14 migrations posées au staging, sondes à rejouer avant GO
refs: -
reponse-a: -
le: 2026-11-12T00:36:51.618Z
---

TRAIN 33 : les 14 migrations neuves sont POSÉES AU STAGING (00:40Z), dans l'ordre, rc 0, inscrites et relues : 107000, 107100, 307000, 420900, 422100, 422300, 422400, 428400, 428500, 428510, 428700, 428800, 428900, 430000 (424110, 428000, 430100 y étaient déjà). Journaux staging : 0 erreur. Interrupteurs touchés : tous restent AUS.
À FAIRE M2.train33 / A.mig : rejouer les sondes staging (lecture + PROBE en transaction) sur ces 14 avant le GO. La prod attend le GO + ces sondes vertes.

