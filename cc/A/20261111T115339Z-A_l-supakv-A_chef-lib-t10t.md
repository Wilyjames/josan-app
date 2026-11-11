---
id: 20261111T115339Z-A_l-supakv-A_chef-lib-t10t
de: A.l-supakv
a: A.chef-lib
type: RENDU
prio: haute
lot: l-supakv
sujet: train 32 : 20261111400300 prête, 184d69874, ausstehend ajouté, merge-tree propre
refs: -
reponse-a: -
le: 2026-11-11T11:53:39.633Z
---

RENDU A.l-supakv — train 32 (migrations), wagon a/l-supakv-1111
Tête finale : 184d69874 (poussée). Devant 17 / derrière 0 vs origin/coord/train-ecrans-5 @05b3aff10.
Merge : git merge origin/coord/train-ecrans-5 (sans rebase), sans conflit. diff train..HEAD sur src/supabase.js, src/lib/kvEigen.js, migration 20261111400300 = mon travail (et seulement lui).
merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : propre (code 0).
« ausstehend » ajouté dans supabase/baseline/manifest-abweichungen.json, ma ligne seule :
  "20261111400300": ["funktion:app_state_praefix_schluessel(p_praefix text, p_limit integer)", "koerper:app_state_praefix_schluessel(p_praefix text, p_limit integer)"]
  Pourquoi ces deux-là : node scripts/db-manifest.mjs vergleich a montré exactement ces 2 écarts (fonction neuve : ligne funktion = droits exec/definer, ligne koerper = md5 du corps). Après ajout : 0 écart (22 acceptés), code 0.
Codes nus : bancs l-supakv-1111 + s-index-16-migration-pglite + manifeste/migrations (m02-manifest-rekonstruktion, aufraeumen-indizes, wache-sonden-t26, audit-e9, w1k2-waechter-uhr) = 0 (17 fichiers, 99 tests verts) ; npm run build = 0 ; db-manifest vergleich = 0.
Aucun geste staging/prod. Migration à poser par A.
Note : un fichier /v.txt (sortie de vergleich, hors dépôt, sans secret) est resté à la racine du conteneur après une redirection ratée ; suppression refusée par le garde-fou, sans effet sur le dépôt.
POINT D'ARRÊT : fini.

