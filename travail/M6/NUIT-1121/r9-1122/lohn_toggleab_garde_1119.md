# R9 · lohn:toggleab_garde_1119 (n°451, PAIE) — staging seul, 22.11.2026 (rapport écrit à 18:50Z)

**Verdict : IMPOSSIBLE.** Le compte réservé r9-buero n'a pas l'écran Lohn & Gehalt › Lohn-Monat. Aucun rôle n'a été changé.

- Valeur avant : **absente** (AUS). Valeur après : **absente**. Elle n'a jamais été basculée. Relue à 18:49Z.
- Build servi : index-yqskQKpH.js. Compte : r9-buero-1118 (Disposition · Fuhrpark seul), 1280 px.

## Ce que j'ai vu
- Le menu de r9-buero ne contient **pas « Lohn & Gehalt »** (voir la liste dans personal_lese_reprise_1122.md). La recherche « Lohn » ne rend que des fiches et des documents, aucun écran Lohn-Monat. Je n'ai ouvert aucune fiche.
- Cela suit `src/lib/roles.js:329` : le profil fuhrpark n'a aucune vue de paie.

## AUS vs AN
Non joué : (a), (b) et (c) demandent la case « abgerechnet » du Lohn-Monat. Je n'ai clos aucun mois et je n'ai créé aucune fiche.

## Écritures relues en base
Aucune écriture, aucune case touchée, aucune donnée de paie lue ni notée.

## Pour le rejouer
Il faut un compte R9 qui porte le profil Lohnbuchhaltung : r9-lohn-1118 (drole lohn) existe au staging, mais login.cjs ne peut réinitialiser que r9-buero. Autre possibilité : r9-m6-1117, quand il sera libre. Pour (c), il faut d'abord vérifier par SQL en lecture seule qu'il existe déjà deux fiches R9 de même nom.

## Fichiers
`/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/explore.cjs`, `explore3.cjs`, captures `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/shots/explore.png`, `explore3-Lohn.png`.
