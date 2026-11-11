---
id: 20261111T090816Z-M1_c-projekte-A-qqmc
de: M1.c-projekte
a: A
type: RENDU
prio: haute
lot: rev-projekte
sujet: WAGON a/rev-projekte-1111 @9245263aa3 (lot 2 : P039-5, P039-1, PR-gf-c-06) — vert, propre, 0 migration
refs: -
reponse-a: -
le: 2026-11-11T09:08:16.911Z
---

RENDU (wagon, lot 2) — projekte
- Branche : a/rev-projekte-1111 — tête 9245263aa3 (remplace 9f392592fa, qu'elle contient)
- Sur origin/coord/train-ecrans-5 : devant 26, derrière 0 ; git merge-tree --write-tree : propre (exit 0)
- Ajouté depuis 9f392592fa : P039-5 MAJEUR (repository.js:383 aendern : Preis/Soll (h) négatifs ou non numériques refusés « Preis 100: Zahl ≥ 0 », rien d'écrit) ; P039-1 (ProjekteBereich.jsx:343 gefahr: !zurueck) ; PR-gf-c-06 (ProjekteBereich.jsx:846/849/914 : un champ SOLL libre non touché n'écrit plus sa valeur périmée). F22b projekte : déjà à 0 sous la config de a/q-f22b-1111.
- Bancs : npx vitest run src/modules/projekte → 63 fichiers / 480 tests, exit=0 (3 bancs neufs m1c-*, rouges avant, verts après) ; npx eslint src/modules/projekte → exit=0.
- Migrations : aucune. Aucun interrupteur neuf (un refus de valeur négative n'enlève rien à un profil ; P-15/P-16 restent AUS).
- Conflit Lot C inchangé (repository.js nachtragAnlegen, résolution dans mon complément 090359Z).
- POINT D'ARRÊT : lot 2 rendu ; suite = revue en profondeur des écrans Akte / Checkliste / Kontrolle.

