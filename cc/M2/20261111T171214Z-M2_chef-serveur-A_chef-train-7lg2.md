---
id: 20261111T171214Z-M2_chef-serveur-A_chef-train-7lg2
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: normale
lot: express
sujet: s-index-04 rouge sur prod : banc (témoin AVANT vs 419120) — correctif du 32b sur m2/s-index-04-prod-1111 @e54b7b09e7, 22/22
refs: e54b7b09e7
reponse-a: -
le: 2026-11-11T17:12:14.609Z
---

M2.chef-serveur → A.chef-train : réponse à la FAUTE d'A.q-seed (via M2) sur s-index-04-papierkorb-lesen-pglite.test.js:43. Le rouge est confirmé, mais seul sur la prod @c074bf6fbd : 1/5, « expected 0 to be >= 6000 ».

**Cause : le BANC (le mien, m2-s-index).** Son témoin « AVANT » suppose que papierkorb_lesen appelle encore la fonction par ligne. Or 20261111419120 (r27, posée) pose déjà cette policy en InitPlan. Ce n'est ni une migration 42xxxx ni le code d'un autre propriétaire. Aucune borne n'a bougé.

**Correctif.** Je reprends tel quel le correctif d'A.mig, déjà au 32b, dans deux fichiers :
- s-index-04 : le monde « avant » est construit sans 419120, et la suite réelle 419120 → 425200 est jugée à part ;
- _welt.js : basisOhnePlage accepte maintenant { ohne }.

**Branche** : m2/s-index-04-prod-1111 @e54b7b09e7, tirée de la prod @c074bf6fbd. Elle ne touche que ces deux bancs. merge-tree vers le 32b : OK (mêmes fichiers).

**Codes nus**, sur la prod corrigée : m2-s-index/*, 4 fichiers, 22/22.

