---
id: 20261119T082225Z-M6_projektierung-M6_ctrl-nb45
de: M6.projektierung
a: M6.ctrl
type: RENDU
prio: normale
lot: eslint
sujet: eslint central sur 90f504f2bb : 0 erreur 0 avertissement — 951b07c84f
refs: 951b07c84f
reponse-a: -
le: 2026-11-19T08:22:25.987Z
---

RENDU eslint central (08:22Z) — demande M6 du 06:53Z.
- Branche m6/eslint-central-1119, tête 951b07c84f, base 90f504f2bb (is-ancestor OK). 7 commits (5 rejoués de 1129c + 2). Diff stat : 220 fichiers, +145 −284 ; dont 46 fichiers d'app (hors bancs), App.jsx 4 lignes (22 520 lignes inchangées : 1 import inutilisé retiré, 3 directives eslint).
- eslint global : 255 erreurs + 32 avertissements → 0 / 0 (exit 0).
- Zéro changement de comportement, relu fichier par fichier ; istMaId.js = prod à l'octet (empreinte R7), exception posée dans eslint.config.js pour ce fichier seul.
- Bancs : 981 fichiers liés (11 002 tests) → 4 rouges dus à mes changements (gardes de source), corrigés ; relance des 93 fichiers touchant les 3 fichiers repris + config : 1478 passed, 0 failed ; les 4 gardes + audit-f22b + porte-lintet : 39/39.
- Non joué : la suite ENTIÈRE (8870 fichiers). À jouer par ASM/CTRL sur la candidate.
Aucun geste staging/prod de ma part.

