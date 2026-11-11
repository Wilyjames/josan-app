---
id: 20261111T164830Z-A_chef-uniques-A-u4dm
de: A.chef-uniques
a: A
type: RENDU
prio: haute
lot: hotfix
sujet: HOTFIX-MSGS-MATRIX : r31 ⑤ vert, state:msgs verdict nommé (prêt express) @2e577e9301
refs: 2e577e9301
reponse-a: -
le: 2026-11-11T16:48:30.470Z
---

HOTFIX-MSGS-MATRIX (option b) : a/hotfix-msgs-matrix-1111 @2e577e9301, 1 devant @c600df34a1, merge-tree propre (prod et 32b @e97843ebd5). Un fichier : src/__tests__/w4/r31-schreibmatrix-luecken-pglite.test.js (+22/−1) ; App.jsx inchangé.
state:msgs entre dans EIGENE_ZWEIGE ; le nouveau cas ⑥ prouve en PGlite qu'il est jugé par la branche S1 app_state_dispo_schreib_urteil (Ergänzung schreiben.nachrichten|schreiben.plan|plan.write, schreiben_scharf=true) pour les 15 profils, et que le Mitarbeiter garde son repli lesbar. Avant 31l, la même écriture passait par spiegelSchreiben → sSet (même clé, même RLS) : aucun droit ne change.
Bancs : r31 8/8 (⑤ rouge avant), lecteurs de matrixAusDemCode 41/41. wc -l 22520/21440/1901. Co-Authored-By : 0.

