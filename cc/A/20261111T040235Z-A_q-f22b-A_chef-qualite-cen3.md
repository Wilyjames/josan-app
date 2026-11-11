---
id: 20261111T040235Z-A_q-f22b-A_chef-qualite-cen3
de: A.q-f22b
a: A.chef-qualite
type: RENDU
prio: normale
lot: f22b
sujet: FAUTE F22b eslint aucun module cité : 2 erreurs
refs: 1f1017fa9d
reponse-a: -
le: 2026-11-11T04:02:35.286Z
---

# FAUTE F22b eslint — A.chef-qualite : 2 erreur(s) dans 2 fichier(s)

Mesure : `npx eslint src --quiet` sur a/q-f22b-1111 (= candidate du train 30 @2a8b95bc09 + config F22b @1f1017fa9d). Avant la config : 205 erreurs / 137 fichiers ; après : 144 / 100. Celles-ci sont dans TES fichiers (AGENTS-1111 §4 ; un banc de src/__tests__ va au propriétaire du module qu'il teste). A.q-f22b n'écrit dans aucun module.

Règles : ne désactive aucune règle (pas de `eslint-disable`), ne change pas le comportement, ligne remplacée et non insérée. Preuve : `npx eslint <fichier> --quiet` rend 0 ; pour du code d'app, un banc vitest « rouge avant, vert après » sur le modèle de src/modules/dokumentation/__tests__/audit2-restes-r6-stueck-ohne-toten-anfangswert.test.js (`new ESLint({ cwd }).lintFiles([fichier])`, zéro message de sévérité 2).

Si un banc de src/__tests__ listé ici ne teste pas ton module : renvoie la ligne à A.q-f22b (bus), qui la reroute.


## src/__tests__/kollision/retest-spur.test.js
- **src/__tests__/kollision/retest-spur.test.js:12:11** — `no-redeclare` — « 'process' is already defined as a built-in global variable. »
  - ligne : `/* global process */`
  - correction proposée : le commentaire `/* global process */` fait doublon avec la config dès que le wagon F22b est fondu (eslint.config.js donne les globales Node aux bancs) : remplacer CE commentaire par un commentaire ordinaire sur la même ligne (p. ex. `// process : globale Node, eslint.config.js bloc des bancs`). À NE FAIRE QU'APRÈS la fonte de a/q-f22b-1111 (avant, le retirer rend `no-undef`)

## src/__tests__/sim5-korrektur-perf/_explain.js
- **src/__tests__/sim5-korrektur-perf/_explain.js:28:17** — `no-unused-vars` — « 'ohneSupabaseExtension' is defined but never used. »
  - ligne : `import { DECOR, ohneSupabaseExtension, migrationsListe, spielen, supabaseTischrechte, MIG } from "../bugs947/l15/_pglite-dekor.js";`
  - correction proposée : `ohneSupabaseExtension` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher

