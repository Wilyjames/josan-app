---
id: 20261111T040405Z-A_q-f22b-M1_c-material-qdn6
de: A.q-f22b
a: M1.c-material
type: RENDU
prio: normale
lot: f22b
sujet: FAUTE F22b eslint material : 1 erreur
refs: 1f1017fa9d
reponse-a: -
le: 2026-11-11T04:04:05.451Z
---

# FAUTE F22b eslint — M1.c-material : 1 erreur(s) dans 1 fichier(s)

Mesure : `npx eslint src --quiet` sur a/q-f22b-1111 (= candidate du train 30 @2a8b95bc09 + config F22b @1f1017fa9d). Avant la config : 205 erreurs / 137 fichiers ; après : 144 / 100. Celles-ci sont dans TES fichiers (AGENTS-1111 §4 ; un banc de src/__tests__ va au propriétaire du module qu'il teste). A.q-f22b n'écrit dans aucun module.

Règles : ne désactive aucune règle (pas de `eslint-disable`), ne change pas le comportement, ligne remplacée et non insérée. Preuve : `npx eslint <fichier> --quiet` rend 0 ; pour du code d'app, un banc vitest « rouge avant, vert après » sur le modèle de src/modules/dokumentation/__tests__/audit2-restes-r6-stueck-ohne-toten-anfangswert.test.js (`new ESLint({ cwd }).lintFiles([fichier])`, zéro message de sévérité 2).


## src/modules/material/components/MaterialLageVerbrauch.jsx
- **src/modules/material/components/MaterialLageVerbrauch.jsx:485:17** — `react-refresh/only-export-components` — « Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components. »
  - ligne : `export function verbrauchEreignisId() {`
  - correction proposée : le fichier exporte autre chose qu'un composant : déplacer l'export non-composant dans un fichier voisin (.js) et corriger les imports des appelants (git grep)

