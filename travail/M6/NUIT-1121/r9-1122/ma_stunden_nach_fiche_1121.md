# R9 · ma:stunden_nach_fiche_1121 — STAGING seul

**Verdict : IMPOSSIBLE pour la comparaison ÉCRAN contre CALCUL PAIE demandée par M3.** Le contrôle AUS/AN de l'écran, lui, est fait et propre : même affichage, 0 écriture, 0 erreur.

Version servie : `index-Cs82zpVv.js` (début de la tâche `index-BLOZHjo2.js` ; M6 a redéployé avant mes essais ; inchangé à la fin, 11:58Z). Clé présente dans le paquet (App-*.js).
Clé avant : absente (= AUS). Clé après : `an` (laissée).

## Écran Stunden vu par le MA (390, novembre 2026), 3 comptes fictifs r9
| Compte (fiche) | rôle du compte | AUS : heures du mois / Einsätze / Urlaubskonto | AN : idem |
|---|---|---|---|
| r9-ma-1118 (au5rgz4) | mitarbeiter | 0:00 h / 0 / Übertrag 0 Tage, genommen 0 Tage | **identique** |
| r9-sakra-1118 (4ht0zoz) | mitarbeiter | 0:00 h / 0 / Übertrag 0 Tage, genommen 0 Tage | **identique** |
| r9-buero-1118 (g1lkhu2) | fuhrpark | 32:00 h / 9 (dont 8-h-Minimum +23:00 h, geplant +17:00 h), cumul depuis 24.08 : 9:00 h | **identique** |
Chaque passage : 0 écriture, console 0, HTTP ≥ 400 : 0, scrollWidth = 390.

## Pourquoi la comparaison au calcul paie n'est pas faite
- `berechneLohnMonat` est dans src/modules/lohn/logic.js (pas dans src/lib/lohn.js). Il faut lui fournir einsaetze, Stammdaten, konfig, ist, statusMap… du staging. Je n'ai pas pu monter ce banc dans le temps imparti. Je n'invente aucun chiffre de calcul.
- Les données r9 ne permettent pas un essai parlant : les deux comptes de rôle `mitarbeiter` (les seuls où l'AN change le chemin : `stundenSitzungMaId` exige drole = mitarbeiter) ont **0 h**. Le seul compte qui a des heures (g1lkhu2) a le rôle `fuhrpark` : sous AN il reste sur le chemin par le nom. Son « identique » ne prouve donc rien sur la clé.
- Il n'y a aucun homonyme r9, alors que c'est le cas visé par la clé (deux fiches au même nom).

## Pour un vrai essai
Un compte r9 de rôle mitarbeiter avec des Schichten passées (heures non nulles) et un homonyme fictif. Ensuite, comparer l'écran au calcul du mois (banc Node sur `berechneLohnMonat` avec les données staging, ou l'écran Lohn du compte r9-lohn).

Scripts et sorties : r9-1122/k3/ (k3.cjs, aus-*.json, an-*.json, shots/).
