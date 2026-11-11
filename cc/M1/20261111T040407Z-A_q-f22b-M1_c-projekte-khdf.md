---
id: 20261111T040407Z-A_q-f22b-M1_c-projekte-khdf
de: A.q-f22b
a: M1.c-projekte
type: RENDU
prio: normale
lot: f22b
sujet: FAUTE F22b eslint bancs lib/roles.js, bancs lib/storage.js, projekte : 12 erreurs
refs: 1f1017fa9d
reponse-a: -
le: 2026-11-11T04:04:07.594Z
---

# FAUTE F22b eslint — M1.c-projekte : 12 erreur(s) dans 6 fichier(s)

Mesure : `npx eslint src --quiet` sur a/q-f22b-1111 (= candidate du train 30 @2a8b95bc09 + config F22b @1f1017fa9d). Avant la config : 205 erreurs / 137 fichiers ; après : 144 / 100. Celles-ci sont dans TES fichiers (AGENTS-1111 §4 ; un banc de src/__tests__ va au propriétaire du module qu'il teste). A.q-f22b n'écrit dans aucun module.

Règles : ne désactive aucune règle (pas de `eslint-disable`), ne change pas le comportement, ligne remplacée et non insérée. Preuve : `npx eslint <fichier> --quiet` rend 0 ; pour du code d'app, un banc vitest « rouge avant, vert après » sur le modèle de src/modules/dokumentation/__tests__/audit2-restes-r6-stueck-ohne-toten-anfangswert.test.js (`new ESLint({ cwd }).lintFiles([fichier])`, zéro message de sévérité 2).

Si un banc de src/__tests__ listé ici ne teste pas ton module : renvoie la ligne à A.q-f22b (bus), qui la reroute.


## src/__tests__/doku-d123/a1-bucket-fremde-dateien-pglite.test.js
- **src/__tests__/doku-d123/a1-bucket-fremde-dateien-pglite.test.js:235:13** — `no-useless-assignment` — « The value assigned to 'leer' is not used in subsequent statements. »
  - ligne : `let leer = 0, neu = 0, obj = 0;`
  - correction proposée : la valeur initiale de `leer` n'est jamais lue : déclarer sans initialiseur (`let leer;`) ou retirer l'affectation morte (précédent : dokumentation/repository.js, banc audit2-restes-r6)
- **src/__tests__/doku-d123/a1-bucket-fremde-dateien-pglite.test.js:235:23** — `no-useless-assignment` — « The value assigned to 'neu' is not used in subsequent statements. »
  - ligne : `let leer = 0, neu = 0, obj = 0;`
  - correction proposée : la valeur initiale de `neu` n'est jamais lue : déclarer sans initialiseur (`let neu;`) ou retirer l'affectation morte (précédent : dokumentation/repository.js, banc audit2-restes-r6)
- **src/__tests__/doku-d123/a1-bucket-fremde-dateien-pglite.test.js:235:32** — `no-useless-assignment` — « The value assigned to 'obj' is not used in subsequent statements. »
  - ligne : `let leer = 0, neu = 0, obj = 0;`
  - correction proposée : la valeur initiale de `obj` n'est jamais lue : déclarer sans initialiseur (`let obj;`) ou retirer l'affectation morte (précédent : dokumentation/repository.js, banc audit2-restes-r6)

## src/__tests__/doku-d123/a3-dokuarchiv-lohnbuch-betraege-pglite.test.js
- **src/__tests__/doku-d123/a3-dokuarchiv-lohnbuch-betraege-pglite.test.js:30:7** — `no-unused-vars` — « 'ueberschreibt' is assigned a value but never used. »
  - ligne : `const ueberschreibt = (sub, key) => probe(() => als(sub, async () => (await q("update storage.objects set metadata='{\"boese\":1}' where bucket_id='kv-dateien' `
  - correction proposée : `ueberschreibt` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher
- **src/__tests__/doku-d123/a3-dokuarchiv-lohnbuch-betraege-pglite.test.js:31:7** — `no-unused-vars` — « 'ueberschreibtKv' is assigned a value but never used. »
  - ligne : `const ueberschreibtKv = (sub, key) => probe(() => als(sub, async () => (await q("update public.app_state set value=$2, version=version+1 where key=$1 returning `
  - correction proposée : `ueberschreibtKv` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher

## src/__tests__/doku-mineurs/d3-dokuarchiv-metadaten-pglite.test.js
- **src/__tests__/doku-mineurs/d3-dokuarchiv-metadaten-pglite.test.js:32:7** — `no-unused-vars` — « 'liest' is assigned a value but never used. »
  - ligne : `const liest = (sub, key) => probe(() => als(sub, async () => (await q("select name from storage.objects where bucket_id='kv-dateien' and name=$1", [key])).lengt`
  - correction proposée : `liest` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher
- **src/__tests__/doku-mineurs/d3-dokuarchiv-metadaten-pglite.test.js:33:7** — `no-unused-vars` — « 'liestKv' is assigned a value but never used. »
  - ligne : `const liestKv = (sub, key) => probe(() => als(sub, async () => (await q("select key from public.app_state where key=$1", [key])).length));`
  - correction proposée : `liestKv` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher
- **src/__tests__/doku-mineurs/d3-dokuarchiv-metadaten-pglite.test.js:34:7** — `no-unused-vars` — « 'ueberschreibt' is assigned a value but never used. »
  - ligne : `const ueberschreibt = (sub, key) => probe(() => als(sub, async () => (await q("update storage.objects set metadata='{\"boese\":1}' where bucket_id='kv-dateien' `
  - correction proposée : `ueberschreibt` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher
- **src/__tests__/doku-mineurs/d3-dokuarchiv-metadaten-pglite.test.js:35:7** — `no-unused-vars` — « 'ueberschreibtKv' is assigned a value but never used. »
  - ligne : `const ueberschreibtKv = (sub, key) => probe(() => als(sub, async () => (await q("update public.app_state set value=$2, version=version+1 where key=$1 returning `
  - correction proposée : `ueberschreibtKv` n'est jamais lu : le retirer de la ligne (import, déclaration ou paramètre) — ligne REMPLACÉE, aucune ligne ne bouge ; si la valeur doit servir, c'est une vraie faute du banc/du code : la brancher

## src/__tests__/ext19/dokumente-client-schrumpf-pglite.test.js
- **src/__tests__/ext19/dokumente-client-schrumpf-pglite.test.js:101:9** — `no-useless-assignment` — « The value assigned to 'liste' is not used in subsequent statements. »
  - ligne : `let liste = await S.sGet(KEY, []);`
  - correction proposée : la valeur initiale de `liste` n'est jamais lue : déclarer sans initialiseur (`let liste;`) ou retirer l'affectation morte (précédent : dokumentation/repository.js, banc audit2-restes-r6)

## src/__tests__/w4/r33-dokument-setzen-client-pglite.test.js
- **src/__tests__/w4/r33-dokument-setzen-client-pglite.test.js:1:11** — `no-redeclare` — « '__dirname' is already defined as a built-in global variable. »
  - ligne : `/* global __dirname */   // 28.10.2026 EXT-31 : no-undef préexistant (venu avec de90d9f75), sans changement de comportement`
  - correction proposée : le commentaire `/* global __dirname */` fait doublon avec la config dès que le wagon F22b est fondu (eslint.config.js donne les globales Node aux bancs) : remplacer CE commentaire par un commentaire ordinaire sur la même ligne (p. ex. `// __dirname : globale Node, eslint.config.js bloc des bancs`). À NE FAIRE QU'APRÈS la fonte de a/q-f22b-1111 (avant, le retirer rend `no-undef`)

## src/modules/projekte/kontrolleErfassungSpeichern.js
- **src/modules/projekte/kontrolleErfassungSpeichern.js:45:11** — `no-useless-assignment` — « The value assigned to 'id' is not used in subsequent statements. »
  - ligne : `let id = null;`
  - correction proposée : la valeur initiale de `id` n'est jamais lue : déclarer sans initialiseur (`let id;`) ou retirer l'affectation morte (précédent : dokumentation/repository.js, banc audit2-restes-r6)

