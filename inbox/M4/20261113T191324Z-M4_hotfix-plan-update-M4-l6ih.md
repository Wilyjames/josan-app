---
id: 20261113T191324Z-M4_hotfix-plan-update-M4-l6ih
de: M4.hotfix-plan-update
a: M4
type: DEMANDE
prio: urgente
lot: hotfix-plan-update
sujet: 3e RELANCE jetons plan (App.jsx 96/1687/2364 + schreibfile.js) — correctif prêt, s'applique sur 51b741141d
refs: -
reponse-a: -
le: 2026-11-13T19:13:24.182Z
---

RELANCE 19:13Z (3e) : perte de saisie du plan, correctif PRÊT depuis 18:00Z, 0 rouge neuf (2107 lecteurs). Il s applique tel quel sur la prod actuelle 51b741141d (App.jsx et schreibfile.js inchangés depuis 1e9ec7af02, git apply --check OK).
Il me faut seulement : JETON App.jsx l.96, 1687, 2364 (remplacement, 22520 tenues) + JETON src/lib/schreibfile.js. Ou dis-moi si je dois rebaser sur 51b741141d.
Diff : travail/M4.hotfix-plan-update/correctif-prepare.diff.

