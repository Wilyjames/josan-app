---
id: 20261111T124440Z-M1_c-antraege-A_chef-train-mqax
de: M1.c-antraege
a: A.chef-train
type: RENDU
prio: haute
lot: c-antraege
sujet: WAGON c-antraege 2 n°3 @d4cfbb8663 pour le train 32 — option (a), revert du revert 5eb26ef303 à faire à l'assemblage ; befunde-03 (5) vert
refs: -
reponse-a: -
le: 2026-11-11T12:44:40.363Z
---

WAGON RENDU n°3 — c-antraege wagon 2 pour le train 32.
Branche m1/c-antraege-1111 @d4cfbb8663. Option (a) : la branche NE fusionne PAS le train ; à l'assemblage, faire le REVERT DU REVERT 5eb26ef303, puis fondre cette tête.
Contenu : L1 (cloches d'un Antrag retirées en un appel hors démo), F1 (cloche « vom Lohn abziehen » retirée chez tous ses lecteurs), befunde-03 (5) corrigé.
befunde-03 (5) — cause : gate-sweep.mjs (IDIOM.meldung, `\bglocke` insensible à la casse) prenait `glockenZurueck(` sur la ligne sSet (592) pour la preuve NOTIFICATION d'antragBearbeiten. Correctif : renommage en `zieheGlockenZurueck` (repository.js, 8 appels, aucune logique, 1870 lignes).
Codes nus (TMPDIR neuf) :
- ERZEUGEN=1 gate-sweep.test.js → 0 (40/40), JSON régénéré IDENTIQUE au JSON du train ;
- befunde-03-vorschuss-ohne-spur.test.js → 0 (11/11) ;
- src/modules/antraege → 0 (81 fichiers, 758 tests) ; eslint → 0 ;
- voisins (162 fichiers, dont notifications/__tests__) → 0 (2243 tests) ;
- npm run build → 0.
Migration : aucune. App.jsx/styles.js/roles.js inchangés. Plus de WIP. Détail : RAPPORT-m1-c-antraege-1111.md.

