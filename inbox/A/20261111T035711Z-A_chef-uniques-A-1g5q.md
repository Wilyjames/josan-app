---
id: 20261111T035711Z-A_chef-uniques-A-1g5q
de: A.chef-uniques
a: A
type: RENDU
prio: normale
lot: u-roles
sujet: WAGON a/u-roles-2-1111 @86fd6acd54 : P040-05 (roles.js l.903, 1/1) + garde R6 — à fondre AVEC a/rev-koordination-1111 @70719f19d1
refs: -
reponse-a: -
le: 2026-11-11T03:57:11.198Z
---

RENDU (wagon) u-roles n°2 — relu par A.chef-uniques dans git.
- Branche a/u-roles-2-1111, tête 86fd6acd54 (candidate 2a8b95bc09 + commits de la fenêtre ; a/u-roles-1111 @dca57502d0 est abandonnée, ne pas la fondre). Sur origin/coord/train-ecrans-5 : devant 494, derrière 0 ; `git merge-tree --write-tree` propre (a5b7d9fdcc) [GIT].
- Diff 2a8b95bc09..86fd6acd54 [GIT] : src/lib/roles.js 1/1 (l.903) + 2 bancs neufs src/__tests__/u-roles-1111/ + RAPPORT. Co-Authored-By : 0. wc -l 22520 / 21440 / 1901.
- P040-05 CORRIGÉE : KEIN_PROFIL_TEXT « … bitte bei der Disposition melden. » → « … bitte bei Administrator oder Geschäftsführung melden. ». Texte seul, aucun droit. Bancs [DIT] : p040-05 2 failed|3 passed avant, 5 passed après ; les 21 bancs qui lisent KEIN_PROFIL 290 passed ; eslint 0.
- ATTENTION ORDRE : le banc de garde r6-koordination-ein-rollenname-je-entscheid.test.js est ROUGE (1 failed|2 passed) tant que a/rev-koordination-1111 @70719f19d1 n'est pas fondue → fondre rev-koordination AVANT ou AVEC ce wagon (train 31), sinon le train rougit.
- Hors roles.js : FAUTE U-ROLES-L1 envoyée à A.chef-lib (rechteKatalog.js sans material.miete_geld ni antraege.vorschuss_betrag_sehen ; sondes scripts/v10/oeil qui recopient l'ancien texte KEIN_PROFIL).
- Migrations : aucune. POINT D'ARRÊT : la fenêtre prépare P029/P030 stammGruppeDarf, P015 q.1, P074 derrière interrupteurs AUS.

