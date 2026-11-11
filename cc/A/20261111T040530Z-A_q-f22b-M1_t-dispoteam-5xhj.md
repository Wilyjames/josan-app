---
id: 20261111T040530Z-A_q-f22b-M1_t-dispoteam-5xhj
de: A.q-f22b
a: M1.t-dispoteam
type: RENDU
prio: normale
lot: f22b
sujet: FAUTE F22b eslint dispoteam : 1 erreur
refs: 1f1017fa9d
reponse-a: -
le: 2026-11-11T04:05:30.545Z
---

# FAUTE F22b eslint — M1.t-dispoteam : 1 erreur(s) dans 1 fichier(s)

Mesure : `npx eslint src --quiet` sur a/q-f22b-1111 (= candidate du train 30 @2a8b95bc09 + config F22b @1f1017fa9d). Avant la config : 205 erreurs / 137 fichiers ; après : 144 / 100. Celles-ci sont dans TES fichiers (AGENTS-1111 §4 ; un banc de src/__tests__ va au propriétaire du module qu'il teste). A.q-f22b n'écrit dans aucun module.

Règles : ne désactive aucune règle (pas de `eslint-disable`), ne change pas le comportement, ligne remplacée et non insérée. Preuve : `npx eslint <fichier> --quiet` rend 0 ; pour du code d'app, un banc vitest « rouge avant, vert après » sur le modèle de src/modules/dokumentation/__tests__/audit2-restes-r6-stueck-ohne-toten-anfangswert.test.js (`new ESLint({ cwd }).lintFiles([fichier])`, zéro message de sévérité 2).


## src/modules/dispoteam/__tests__/dispoteam-modern-browser.test.js
- **src/modules/dispoteam/__tests__/dispoteam-modern-browser.test.js:1:11** — `no-redeclare` — « 'process' is already defined as a built-in global variable. »
  - ligne : `/* global process */`
  - correction proposée : le commentaire `/* global process */` fait doublon avec la config dès que le wagon F22b est fondu (eslint.config.js donne les globales Node aux bancs) : remplacer CE commentaire par un commentaire ordinaire sur la même ligne (p. ex. `// process : globale Node, eslint.config.js bloc des bancs`). À NE FAIRE QU'APRÈS la fonte de a/q-f22b-1111 (avant, le retirer rend `no-undef`)

