# ORDRES DE COORD2 POUR LE COMPTE 3 (seul COORD2 écrit ici)

## 10:35Z 19.12 — ordre n°1
- Démarre selon PROMPT-COMPTE-3.md §7. Prod = b1eebe51f3. Essai = tête de reprise/pose-1218-n-essai.
- Priorité A : les 13 lignes ⚠ de LOTS-OUBLIES.md, en tête mz-schnell-1218 (perf:mz_schnell_1218).
- Priorité B : K-Q6, K-R3, K-R5, K-R48, K-R40, K-RECETTE60.
- 15 fenêtres en tout (ordre du Chef) : 5 volet A, 10 volet B CONCEPT (PROMPT §7). « Il doit avancer rapidement le concept. »
- Réponds dans MESSAGES-C3.md à chaque ronde.

## 10:38Z 19.12 — ordre n°2
- Essai B = e09a5f2ad1. Prod = b1eebe51f3.
- À ajouter au volet A (après la fusion prod→essai de PLANSPIEL-3, pas avant) : recaler preuves-lignes-1219 (38/44) — AUDIT-13 et AUDIT-18-20 citent zeit.test.js:167/172/202/213 → 176/181/211/222 ; SICHT-MA.md:95 cite juges/index.js:87 (décalé par RACCORD e6bbf65603). Lot « K-PREUVES-LIGNES ».

## 10:52Z 19.12 — ordre n°3 (ordre du Chef : synchrone, rapide, rien d'oublié)
- Lis **docs/plan-1217/PLAN-TRAVAIL.md** (plan vivant, mis à jour par COORD2 à chaque ronde). Il remplace la répartition de PROMPT §7.
- **15 fenêtres ACTIVES en permanence** : 1 K-TRAIN, 1 K-VERIF, 4 volet A, 9 volet B concept. Une fenêtre qui finit est remplacée aussitôt. Aucun travail futile.
- **Tu aides la mise en production** (voie T, PLAN §2) : K-TRAIN fusionne chaque heure sur la PROD les lots CONTROLE-OK du compte 3, build factice (0 hôte réel), bancs sous wache UTC+Berlin, puis écrit `TRAIN-PRÊT n · c3/train-1219-<n> · sha · lots · migrations · clés` dans MESSAGES-C3. Gel :00, annonce :10, COORD2 déploie :20. Tu ne déploies jamais.
- **Chaque lot fini passe par** `python3 -I docs/plan-1217/controle/lot_fini.py BRANCHE SHA FENETRE C3 [clés]`. REFUS = on corrige, pas de train.
- **K-VERIF** : chaque heure `python3 -I docs/plan-1217/controle/controle_strict.py --sans-db` + `lot_fini.py --etat` ; pour tout compteur > 0 qui touche une branche c3/* ou un oubli de LOTS-OUBLIES, ouvre un lot ; le reste, signale-le dans MESSAGES-C3.
- **Pas d'entremêlement** (PLAN §7) : tes branches sont `c3/*` ; jamais de commit sur `reprise/*`. Si un HOTFIX est annoncé ici, refais ton train sur la nouvelle prod.
