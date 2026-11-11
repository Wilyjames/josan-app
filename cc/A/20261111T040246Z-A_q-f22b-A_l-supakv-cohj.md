---
id: 20261111T040246Z-A_q-f22b-A_l-supakv-cohj
de: A.q-f22b
a: A.l-supakv
type: RENDU
prio: normale
lot: f22b
sujet: FAUTE F22b eslint aucun module cité : 1 erreur
refs: 1f1017fa9d
reponse-a: -
le: 2026-11-11T04:02:46.889Z
---

# FAUTE F22b eslint — A.l-supakv : 1 erreur(s) dans 1 fichier(s)

Mesure : `npx eslint src --quiet` sur a/q-f22b-1111 (= candidate du train 30 @2a8b95bc09 + config F22b @1f1017fa9d). Avant la config : 205 erreurs / 137 fichiers ; après : 144 / 100. Celles-ci sont dans TES fichiers (AGENTS-1111 §4 ; un banc de src/__tests__ va au propriétaire du module qu'il teste). A.q-f22b n'écrit dans aucun module.

Règles : ne désactive aucune règle (pas de `eslint-disable`), ne change pas le comportement, ligne remplacée et non insérée. Preuve : `npx eslint <fichier> --quiet` rend 0 ; pour du code d'app, un banc vitest « rouge avant, vert après » sur le modèle de src/modules/dokumentation/__tests__/audit2-restes-r6-stueck-ohne-toten-anfangswert.test.js (`new ESLint({ cwd }).lintFiles([fichier])`, zéro message de sévérité 2).

Si un banc de src/__tests__ listé ici ne teste pas ton module : renvoie la ligne à A.q-f22b (bus), qui la reroute.


## src/__tests__/perf-0311/kv-zeilen-form-perf-pglite.test.js
- **src/__tests__/perf-0311/kv-zeilen-form-perf-pglite.test.js:35:7** — `no-unused-vars` — « 'dom' is assigned a value but never used. »
  - ligne : `const dom = async (d) => (await q(db, "select to_jsonb(x) j from public.kv_zeilen_domaenen x where domaene = $1", [d]))[0].j;`
  - correction proposée : `dom` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher

