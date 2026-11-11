---
id: 20261111T040532Z-A_q-f22b-M1_t-mateam-yvat
de: A.q-f22b
a: M1.t-mateam
type: RENDU
prio: normale
lot: f22b
sujet: FAUTE F22b eslint maTeamB1 : 5 erreurs
refs: 1f1017fa9d
reponse-a: -
le: 2026-11-11T04:05:32.565Z
---

# FAUTE F22b eslint — M1.t-mateam : 5 erreur(s) dans 3 fichier(s)

Mesure : `npx eslint src --quiet` sur a/q-f22b-1111 (= candidate du train 30 @2a8b95bc09 + config F22b @1f1017fa9d). Avant la config : 205 erreurs / 137 fichiers ; après : 144 / 100. Celles-ci sont dans TES fichiers (AGENTS-1111 §4 ; un banc de src/__tests__ va au propriétaire du module qu'il teste). A.q-f22b n'écrit dans aucun module.

Règles : ne désactive aucune règle (pas de `eslint-disable`), ne change pas le comportement, ligne remplacée et non insérée. Preuve : `npx eslint <fichier> --quiet` rend 0 ; pour du code d'app, un banc vitest « rouge avant, vert après » sur le modèle de src/modules/dokumentation/__tests__/audit2-restes-r6-stueck-ohne-toten-anfangswert.test.js (`new ESLint({ cwd }).lintFiles([fichier])`, zéro message de sévérité 2).


## src/modules/maTeamB1/chatsZeilen.js
- **src/modules/maTeamB1/chatsZeilen.js:16:10** — `no-unused-vars` — « 'gruppenFarbe' is defined but never used. »
  - ligne : `import { gruppenFarbe, gruppenBg, gruppenKurz } from "./gesendetGruppen.js";`
  - correction proposée : `gruppenFarbe` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher
- **src/modules/maTeamB1/chatsZeilen.js:16:24** — `no-unused-vars` — « 'gruppenBg' is defined but never used. »
  - ligne : `import { gruppenFarbe, gruppenBg, gruppenKurz } from "./gesendetGruppen.js";`
  - correction proposée : `gruppenBg` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher
- **src/modules/maTeamB1/chatsZeilen.js:109:11** — `no-unused-vars` — « 'farbeLabel' is assigned a value but never used. »
  - ligne : `const farbeLabel = Object.values(ABT_LABEL).includes(label) ? label : "";`
  - correction proposée : `farbeLabel` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher

## src/modules/maTeamB1/nachrichtText.js
- **src/modules/maTeamB1/nachrichtText.js:24:25** — `no-useless-escape` — « Unnecessary escape character: \[. »
  - ligne : `const WORTGRENZE = /[\s(\[{"'¿¡]/;`
  - correction proposée : retirer l'antislash inutile (dans une classe de caractères, `[` ne s'échappe pas) — même regex

## src/modules/maTeamB1/TeamVollbild.jsx
- **src/modules/maTeamB1/TeamVollbild.jsx:41:17** — `react-refresh/only-export-components` — « Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components. »
  - ligne : `export function useTeamVollbild() {`
  - correction proposée : le fichier exporte autre chose qu'un composant : déplacer l'export non-composant dans un fichier voisin (.js) et corriger les imports des appelants (git grep)

