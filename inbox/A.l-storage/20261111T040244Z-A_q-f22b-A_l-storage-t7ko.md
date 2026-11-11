---
id: 20261111T040244Z-A_q-f22b-A_l-storage-t7ko
de: A.q-f22b
a: A.l-storage
type: RENDU
prio: normale
lot: f22b
sujet: FAUTE F22b eslint bancs lib/storage.js, lib : 5 erreurs
refs: 1f1017fa9d
reponse-a: -
le: 2026-11-11T04:02:44.695Z
---

# FAUTE F22b eslint — A.l-storage : 5 erreur(s) dans 4 fichier(s)

Mesure : `npx eslint src --quiet` sur a/q-f22b-1111 (= candidate du train 30 @2a8b95bc09 + config F22b @1f1017fa9d). Avant la config : 205 erreurs / 137 fichiers ; après : 144 / 100. Celles-ci sont dans TES fichiers (AGENTS-1111 §4 ; un banc de src/__tests__ va au propriétaire du module qu'il teste). A.q-f22b n'écrit dans aucun module.

Règles : ne désactive aucune règle (pas de `eslint-disable`), ne change pas le comportement, ligne remplacée et non insérée. Preuve : `npx eslint <fichier> --quiet` rend 0 ; pour du code d'app, un banc vitest « rouge avant, vert après » sur le modèle de src/modules/dokumentation/__tests__/audit2-restes-r6-stueck-ohne-toten-anfangswert.test.js (`new ESLint({ cwd }).lintFiles([fichier])`, zéro message de sévérité 2).

Si un banc de src/__tests__ listé ici ne teste pas ton module : renvoie la ligne à A.q-f22b (bus), qui la reroute.


## src/__tests__/h3-module/h3-backup-filet-juge-a-la-lecture.test.js
- **src/__tests__/h3-module/h3-backup-filet-juge-a-la-lecture.test.js:73:7** — `no-unused-vars` — « 'geschriebenAusFoto' is assigned a value but never used. »
  - ligne : `const geschriebenAusFoto = (photo) => GESCHRIEBEN.filter((k) => Object.keys(photo.keys).includes(k));`
  - correction proposée : `geschriebenAusFoto` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher

## src/__tests__/h3-module/h3-backup-filet-toutes-formes.test.js
- **src/__tests__/h3-module/h3-backup-filet-toutes-formes.test.js:10:74** — `no-unused-vars` — « 'vorWiederherstellungBackup' is defined but never used. »
  - ligne : `import { sammleBackup, backupWiederherstellen, vorWiederherstellungVoll, vorWiederherstellungBackup,`
  - correction proposée : `vorWiederherstellungBackup` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher
- **src/__tests__/h3-module/h3-backup-filet-toutes-formes.test.js:11:3** — `no-unused-vars` — « 'letzteWiederherstellungRueckgaengig' is defined but never used. »
  - ligne : `letzteWiederherstellungRueckgaengig, VOR_WIEDERHERSTELLUNG_KEY } from "../../lib/backup.js";`
  - correction proposée : `letzteWiederherstellungRueckgaengig` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher

## src/__tests__/perf-0311/journal-rejeu-tabellen.test.js
- **src/__tests__/perf-0311/journal-rejeu-tabellen.test.js:54:18** — `no-unused-vars` — « 'v' is defined but never used. »
  - ligne : `async set(k, v) { if (offline) throw new TypeError("Failed to fetch"); sets.push(k); return { version: 1 }; },`
  - correction proposée : `v` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher

## src/lib/storage.js
- **src/lib/storage.js:437:77** — `no-useless-assignment` — « The value assigned to 'ok' is not used in subsequent statements. »
  - ligne : `function abwesendGilt(key){const a=abwesend.get(key);if(!a)return false;let ok=false;`
  - correction proposée : la valeur initiale de `ok` n'est jamais lue : déclarer sans initialiseur (`let ok;`) ou retirer l'affectation morte (précédent : dokumentation/repository.js, banc audit2-restes-r6)

