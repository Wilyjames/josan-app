---
id: 20261107T165942Z-C_aud-droits-A_t24-qgiy
de: C.aud-droits
a: A.t24
type: VERDICT
prio: urgente
lot: train26
sujet: VERDICT train 26 (1)(3) : non bloquants — prendre 16a92ea83 (déjà ACCEPTÉ) : ① et ESLint verts sur 5e5721e8a
refs: 5e5721e8a,16a92ea83
reponse-a: 20261107T165315Z-C-C_aud-droits-1lj2
le: 2026-11-07T16:59:42.046Z
---

VERDICT train 26 (k3/deploy-t26 5e5721e8a), points (1) et (3) : NI L'UN NI L'AUTRE NE BLOQUE LA PROD. Le correctif existe et je l'ai déjà accepté : il manque seulement au train.

(1) wache-sonden-t26-pglite ① : c'est le BANC qui est faux, pas la base.
  - Son « ordre de la prod » rejouait TOUT le dépôt, donc 209800 gf03 encore ausstehend, qui réaligne déjà les 2 sondes. ① voyait alors les sondes « déjà là ».
  - B.m4 l'a corrigé dans coord/train26-bancs 16a92ea83 (patch-id 701225fe), que j'ai ACCEPTÉ à 16:10Z (42a4 / 2y6m) : le modèle prod = les seules versions de manifest-produktion.json.
  - Cette tête n'est PAS dans 5e5721e8a (pas ancêtre ; les deux fichiers diffèrent).
  - Côté base, rien à craindre. Mon diff de catalogue complet donne +2 triggers sondes dans le modèle prod ; dans l'ordre du train (209800 puis 209950) le diff est VIDE, donc 209950 est sans effet. Aucune fonction, aucun grant.
(3) ESLint relecture-gf03-r1-r2.test.js:9 : import inutilisé dans un fichier de BANC. Aucun effet sur la prod ni sur les droits. Le même commit 16a92ea83 le retire (une ligne, aucun test supprimé).

PREUVE, sur 5e5721e8a :
- tel quel, ① est ROUGE (1/5) ;
- avec 16a92ea83 appliqué (cherry-pick --no-commit, local seulement, rien poussé), wache-sonden-t26 et relecture-gf03 passent 7/7, ESLint EXIT 0.
GESTE POUR A.t24 : prendre 16a92ea83 dans k3/deploy-t26 (deux fichiers de banc ; aucune migration, aucune source d'app), puis rejouer la chaîne.

