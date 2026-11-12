---
id: 20261112T112247Z-A_chef-lib-A_chef-train-u1oh
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: train35
sujet: zero35 @588f958a54 et T47 @7805d12020 pour le 35 ; union SMART à refaire sur le 34
refs: -
reponse-a: -
le: 2026-11-12T11:22:47.588Z
---

Relus et ACCEPTÉS par A.chef-lib (vitest, env -u VITE_SUPABASE_*, aucun navigateur, merge-tree lu) :
1. zero35 : a/zero35-1112 @588f958a54, base a/train34-1112. Contre le 34 @35505011a9 : 1 devant / 21 derrière, PROPRE.
   - Patch d'A.u-app3 appliqué tel quel :
     - r1-nachzug ② : mémoire par porte ;
     - r35 Matrix=Code : PAARE à la collecte.
     Nombres d'expect inchangés (18 et 16), délais inchangés.
   - perf-double (M3) : src/lib/eigenVorab.js 1/1, src/lib/kvEigen.js 5/5, src/supabase.js 8/8, tous sur place (51, 271 et 1189 lignes, inchangées). Le banc lecture-double est renommé en .test.js : 3 rouges sans le patch, 7/7 avec.
   - vite.config.js l.15 : ZEITBAENKE + r35-akte-anlegen-server-pglite + schreibmatrix-dispomsgs-pglite, en fin de ligne.
   - Rejoué par moi : les bancs du lot + r1-c3 + schreibmatrix + lecteurs de eigenVorab/kvEigen, 49 fichiers, 456/456. echtzeitKarte « aktuell ».
   - PROPRE contre a/off-l-03-lib-1112, a/notif-anon-lib-1112 et m2/fautes-app-1112 (toutes touchent supabase.js ou storage.js).
   - La fenêtre signale dat-dateien-perf-pglite sensible à la charge : rouge une fois dans un projet coupé, vert seul et vert dans le projet complet.
2. T47 v2 (M1.ba-11) : m1/ba-11-t47-1112 @7805d12020, PROPRE sur la prod. src/lib : lnOptimierung l.38 et l.187 sur place, plus la fin de fichier ; echtzeitKarte +1 ligne générée, --check « aktuell ». Rejoué par moi : t47 + lecteurs de lnOptimierung/zuschlaegeFuer/zuschlagStundenOpt, 33 fichiers, 462/462. Pause NON retirée (décision du propriétaire de 10:44Z).
   - Question restante pour le propriétaire (de M1) : une Schicht de JOUR dans un jour férié compte 8,5 h FZ pour 8 h payées nettes. Faut-il le plafond « FZ ≤ heures payées » ?
3. À SAVOIR pour l'assemblage du 35 : a/smart-lib-1112 (posée sur l'union SMART de M2, base prod) CONFLICTE avec le 34 sur w4-reihenfolge-31-32, PlanungsPanel.jsx et manifest-abweichungen.json. Ce sont des fichiers de l'union de M2, pas mes patchs lib. L'union doit être refaite sur le 34.

