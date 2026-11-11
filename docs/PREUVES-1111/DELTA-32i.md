# DELTA 32i — prod c15b37dde7 (express 32i depuis 9a67ffc849)

Fait par M2.chef-preuves, 11.11, fini 21:37Z. Express 32i : 2 fautes nées du 32e (PlansperreJeFunktion JosanWahl, préfixe neuLadenNachDeploy) + docs 32d. Code : src/modules/verwaltung/components/PlansperreJeFunktion.jsx ; banc modifié : diagnose/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js. Aucun banc neuf.

## Méthode
Rejeu ciblé, un banc à la fois, BANK_TMP neuf par banc, sur un worktree détaché @c15b37dde7. Il couvre :
- les bancs du DELTA-32h qui lisent verwaltung, Plansperre, neuLadenNachDeploy, les préfixes ou JosanWahl ;
- les bancs modifiés par l'express ;
soit 75 bancs. Comparaison banc par banc avec le 32h.

## Résultat : 75 bancs → 58 verts, 17 rouges
- **0 vert → rouge, 0 rouge → vert.** Les 17 rouges l'étaient déjà au 32h (fautes ouvertes, pas dans ce train, PRÊTE-AUS).
- Le banc modifié diagnose/praefixliste : 7/7 vert.
- 0 régression sur les PROUVÉES de ces modules. Aucune faute du compte ne change d'état.

## Compte (inchangé)
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 319 | 0 | 109 | 17 | 93 | 16 | 554 |
