# K-GARDES-T6 — deux gardes d'outillage (R1 de K-REVUE-5, R9 de K-REVUE-4)

Fenêtre C3, 19.12.2026 (23:04Z = 20.12.2026 00:04 Europe/Berlin). Destination : TRAIN 6 (n°57). Décision COORD3 n°38.
Branche `c3/gardes-t6-1219`. **0 ligne dans un fichier d'app**, 0 fichier épinglé, aucune clé (outillage seulement).

## Base (déclaration)
- La tâche disait « depuis la PROD be0b77c3a3 (PROD-SHA ligne 1) ». À 22:57Z, la ligne 1 de PROD-SHA était déjà **2fc9b21219**
  (COORD2 22:52Z, n°59, ohne-id-null partie 3), qui CONTIENT be0b77c3a3. Base prise : **2fc9b212192da9b929cfc771ff019332cb87d018**.
  `git merge-base --is-ancestor be0b77c3a3 HEAD` = vrai.
- Exception déclarée à « base = essai » : les scripts visés ne sont que dans la prod (et le train 5).

## R1 — scripts qui pilotaient l'app servie

### a. Qui importe ou lance ces scripts (avant d'écrire)
`git grep -nE 'aufnahme\.mjs|portee\.mjs|befund\.mjs|_entdecken\.mjs|css-feinschliff-1219/' -- . <8 exclusions>` (compte de la
pathspec : `git ls-files -- . <pathspec> | grep -ciE 'lohn|AbwesenheitenView|vertretungQuelle'` = 0), noms filtrés en sortie :
- **Aucun banc, aucun script hors du dossier** ne les importe ni ne les lance.
- Mentions en texte seulement : `docs/c3/CSS-INVENTAIRE.md` (l. 9, 20, 30, 144, 154), `docs/schalter/css-v2-feinschliff-1219.md` (l. 49, 51).
- Dans le dossier : `aufnahme`, `befund`, `portee`, `_entdecken`, `jinventar` importent `./karte.mjs` ; `portee` importe aussi
  `src/modules/v2/ansicht/feinschliff1219.js` (FEIN_REGELN) ; tous importent `playwright` (chromium).

### b. Fonction pure à déplacer
Aucune : aucun banc n'importe une fonction de ces fichiers. Rien n'est déplacé.

### c. karte.mjs, tabelle.mjs, wache.mjs — restent en service
- `karte.mjs` : lit `src/modules/v2/recette/cssverdict/clesAnProd.txt` et importe `scripts/visuel-v2-1219/pakete.mjs` ; rend une carte de clés. Ni serveur, ni navigateur.
- `tabelle.mjs` : assemble un tableau Markdown à partir de JSON déjà écrits (`docs/c3/css-1219/befund-*.json`). Ni serveur, ni navigateur.
- `wache.mjs` : la garde fs du lot K-CSS elle-même. Ni serveur, ni navigateur.

### HORS SERVICE (5 scripts)
`aufnahme.mjs`, `befund.mjs`, `portee.mjs`, `_entdecken.mjs`, **et `jinventar.mjs`**.
- Raison : ils lançaient Chromium sur l'app servie par un serveur vite de DEV (127.0.0.1:5199). Ce serveur lit et sert les modules de
  paie, et son scan des dépendances (rolldown, natif) lit toute l'app hors de la wache. Règle serveur v3 (n°52) ; paieBouchonVite n'existe pas sur la prod.
- **jinventar.mjs (déclaration)** : la tâche le disait « déjà fait ». C'est faux sur la prod 2fc9b21219, sur be0b77c3a3 et sur la tête
  de c3/train-essai-6 (5e2b9e890b) : il y avait encore `import { chromium } from "playwright"` en tête. La version hors service n'existe
  que sur `c3/css-feinschliff-captures-1219` (6853aebdb9), et elle a `console.error(...)` AVANT `process.exit(2)`. Je l'ai donc traité
  comme les 4 autres. **Conflit probable** si `c3/css-feinschliff-captures-1219` entre au train : garder la version de ce lot.
- Forme : en-tête de commentaires (avertissement, raison, où lire l'ancien corps : `git show be0b77c3a3:<chemin>`), puis
  `process.exit(2);` comme **première et seule instruction**, **aucun import**. Pas de message à l'écran : ce serait déjà une instruction avant la sortie.

### d. Banc garde R1 — `src/__tests__/gardes-t6-1219/hors-service-1219.test.js` (7 tests)
- Pour chacun des 5 : nom testé (`istPaieName`) AVANT lecture, analyse par `@babel/parser` : 0 import statique (import, export … from),
  1re instruction = `process.exit(2)`.
- Le dossier n'a pas d'autre script : les 3 restants sont exactement karte/tabelle/wache, et aucun ne contient
  playwright / chromium / createServer / 127.0.0.1:5199 / import de vite.
- **Contre-épreuves** (copies synthétiques dans un dossier temporaire du système, effacé ensuite) : import statique de vite après le
  shebang → ROUGE (raison « import statique ») ; sans shebang → ROUGE ; import en FIN de fichier → ROUGE ; `export … from "playwright"`
  → ROUGE ; `console.error` avant la sortie → ROUGE (raison « 1re instruction ») ; `process.exit(1)` → ROUGE ; source illisible → ROUGE.
  Témoin : la copie exacte → VERT.

## R9 — vite.config.js est assemblé en natif par vite (configLoader « bundle »)

### a. Banc garde R9 — `src/__tests__/gardes-t6-1219/vite-config-fermeture-1219.test.js` (4 tests)
Aide pure : `scripts/gardes-t6-1219/fermeture.mjs` (node:fs, node:path, @babel/parser ; ni vite, ni vitest, ni playwright, ni esbuild/rolldown/rollup).
- Fermeture LOCALE de `vite.config.js` : imports statiques, `export … from`, `import()` et `require()` à chaîne littérale.
  Relatifs résolus comme vite : exact, puis `.mjs .js .mts .ts .jsx .tsx .cjs .json`, puis `index.*`. Paquets nus et `node:` : listés, jamais lus.
- **Le NOM de chaque candidat est testé AVANT tout accès au disque (stat compris)** : « lohn » n'importe où (toute casse) +
  AbwesenheitenView.jsx, vertretungQuelle.js, woche.js, lohnPruefung.js, maLohnSicht.js. Sans exception (plus strict que la wache).
- VERT seulement si : 0 nom de paie, 0 import calculé (import() non littéral, `import.meta.glob`, require non littéral, spécifieur « # »),
  0 import relatif non résolu. Un import calculé → **ROUGE « NON PROUVÉ (import calculé) »**.
- Relevé en plus (non importé, nom testé) : les `new URL(<littéral>, import.meta.url)`.
- **Contre-épreuves** (configs synthétiques dans un dossier temporaire du système ; aucun fichier au nom de paie n'est écrit) :
  import direct `./lohnRechner.js`, chaîne `config → lib/a.mjs → ./tief/LohnSicht`, `import("./src/lib/woche.js")`,
  `AbwesenheitenView.jsx` → les 4 ROUGE (paie). `import("./" + n)`, gabarit avec expression, `import.meta.glob`,
  `require(process.env.CFG)`, `"#intern"` → les 5 ROUGE « NON PROUVÉ (import calculé) ». Témoin propre (chaîne, index, json, paquets) → VERT, fermeture exacte.

### b. Les fermetures (worktrees détachés dans le scratchpad, retirés : `git worktree remove --force` ×2 + `git worktree prune`)
Banc lancé depuis cette branche avec `FERMETURE_WURZEL=<worktree>`, sous la wache stricte, UTC et Europe/Berlin (résultats identiques).

| racine | fichiers locaux | paie | import calculé | verdict |
|---|---|---|---|---|
| prod **be0b77c3a3** | **9** | **0** | 0 | VERT |
| cette branche (prod 2fc9b21219) | **9** | **0** | 0 | VERT |
| **c3/train-essai-6 @ 5e2b9e890b** | **11** | **0** | 0 (+1 exception exacte) | **VERT** (1re passe sans exception : ROUGE) |

- Prod (9) : vite.config.js, scripts/lib/{register-projektion, boot-wache-inline, faul-karte, ocr-dev, banc-ohne-prod, chunk-plan,
  ma-vorrat, css-kommentare}.mjs. Paquets : @vitejs/plugin-react, vite, node:crypto, node:fs, node:path, node:process, node:url.
- Train 6 (11) : les mêmes + `scripts/paie-garde.vite.mjs` + `scripts/paie-garde.mjs`. Paquets en plus : node:module, node:worker_threads.
  (K-REVUE-4 comptait 11 sur serveur-bouchon : même ensemble.)
- **Le rouge du train 6** : `scripts/paie-garde.mjs:141`, `export async function importOhnePaie(url) { … return import(url); }`.
  Ni vite.config.js ni paie-garde.vite.mjs n'appellent `importOhnePaie` (ses appelants : 6 scripts hors config). À l'assemblage,
  rolldown laisse un `import(url)` non littéral tel quel : il ne lit rien. **Mais la règle de la tâche dit ROUGE : je n'affaiblis pas
  le banc.** Conséquence : **à la fusion dans le train 6, ce banc sera ROUGE.**
  **BESOIN (C / COORD3)** : sortir `importOhnePaie` (et `hooksPoses`) de `scripts/paie-garde.mjs` vers un module à part (par ex.
  `scripts/paie-garde.laden.mjs`), que vite.config.js n'atteint pas ; mettre à jour ses 6 appelants. Ensuite le banc est VERT sur le train,
  sans exception. Autre voie (à décider par COORD3, pas par moi) : une exception par chemin+ligne EXACTS, déclarée.
- **DÉCISION COORD3 (23:07Z) : exception EXACTE dans le banc** (paie-garde.mjs n'est pas touché ; garde centrale, autre lot) :
  - fichier EXACT `scripts/paie-garde.mjs` (relatif à la racine visée) ;
  - TEXTE EXACT, octet pour octet, de la déclaration `async function importOhnePaie(url) { … return import(url); }` (4 lignes, constante
    `AUSNAHME.text` du banc), **une seule occurrence** dans le fichier, sinon ROUGE ;
  - l'`import()` non littéral doit être DANS cette fonction et avoir pour argument son paramètre `url`.
  - **Déclaration** : COORD3 citait la ligne « importOhnePaie(url) { return import(url) } ». Ce texte n'existe pas sur une seule ligne :
    la fonction tient sur 4 lignes (une ligne `register(...)` entre les deux). J'ai pris le texte exact de TOUTE la fonction (plus strict
    qu'une ligne : un changement d'un seul octet dans la fonction rend le banc ROUGE).
  - Justification (écrite aussi dans le banc) : import non littéral dans une fonction qu'aucun fichier de la fermeture n'appelle ; le
    bundle de config de rolldown ne peut pas le résoudre, il ne lit donc rien en natif ; à l'exécution, il passe par le chargeur de
    modules de Node, donc sous la wache.
  - Contre-épreuves (5e test du banc, configs synthétiques) : même texte dans un AUTRE fichier → ROUGE ; même nom `paie-garde.mjs`
    dans un autre dossier → ROUGE ; 2e occurrence du texte dans paie-garde.mjs → ROUGE ; un autre import calculé dans paie-garde.mjs →
    ROUGE ; texte modifié d'un espace → ROUGE ; argument autre que le paramètre → ROUGE ; témoin (texte exact une fois) → VERT avec
    « exception exacte admise » ; même fichier SANS exception passée → ROUGE.
- Le `module.register("./paie-garde.hooks.mjs", import.meta.url)` de la même fonction n'est pas un import (non assemblé) ; il ne s'exécute qu'à l'appel.

### c. Étude configLoader (non entrée ; le lancement de la suite ne change PAS ici)
- vite 8.1.4 (`node_modules/vite/dist/node/chunks/node.js`, `loadConfigFromFile`) accepte `bundle` (défaut), `runner`, `native`.
  - `bundle` : `bundleConfigFile` → **rolldown** lit et assemble toute la fermeture locale **en natif**, hors wache.
  - `native` : `nativeImportConfigFile` → `freshImport` (Node, `Module.registerHooks`, graphe neuf) ou `import()` : **c'est le chargeur
    de Node qui lit**, donc sous la wache. Les dépendances suivies pour le rechargement = seulement les imports statiques relatifs.
  - `runner` : `runnerImport` → environnement de dev « inline » (`resolveConfig(..., "serve")`, `consumer: "server"`, externes) :
    lecture par Node (sous la wache), transformation oxc d'une chaîne en mémoire. Marqué expérimental.
- vitest 4.1.11 l'accepte : option CLI `--configLoader <loader>` (`cac` l. 1183, décrite « bundle | runner (experimental) ») et transmise
  telle quelle à vite (`cli-api` l. 14283 `configLoader: options.configLoader`) ; `native` passe donc aussi.
- Essai unique, déclaré, sur le banc R1 seulement, sous la wache stricte, UTC (23:03:59Z / 23:04:01Z = 00:03:59 / 00:04:01 Berlin) :
  `--configLoader native` → 7/7, `[wache] 277 lectures, 0 paie` (contre 268 en `bundle` : les **9 fichiers de la fermeture lus par
  Node, donc vus par la wache**) ; `--configLoader runner` → 7/7, `295 lectures, 0 paie`. Journal : 0 refus.
- Ce que ça change : la lecture native de la config disparaît ; la wache voit et refuse toute lecture de paie dans la config.
- Ce que ça peut casser : (1) un import JSON sans `with { type: "json" }`, du TypeScript, `__dirname`/`__filename` sans définition
  (le bundle les injecte ; vite.config.js utilise déjà `import.meta.url`) ; (2) en `native`, le suivi des dépendances pour le
  rechargement de la config ne voit plus les imports dynamiques (sans effet en `vitest run`) ; (3) sur le train 6, les effets de bord de
  `paie-garde.mjs` au chargement s'exécutent par le chargeur de Node, sous la wache (à vérifier sur la suite entière) ; (4) `runner`
  est expérimental et monte un environnement de dev (plus lourd).
- **Proposition** : `--configLoader native` dans la commande standard des bancs (et dans `npm test`), après une passe complète de la
  suite sur le train sous la wache, et la garde R9 gardée (elle reste utile pour le build et le serveur de dev, qui assemblent encore).

## Lancements (wache stricte, `--maxWorkers=1`, `BANK_AUSSCHLUSS` posé)
Wache : copie locale (scratchpad) de `scripts/paie-garde.wache.mjs` + `paie-garde.mjs` + `paie-garde.hooks.mjs` de c3/train-essai-6
(5e2b9e890b), racine = dépôt (`WACHE_WURZEL`), + refus strict `istPaie(p) || /lohn/i` sur le chemin entier pour readFile/open/
createReadStream/readdir/opendir (sync, callback, promises), 2 exceptions par chemin exact, journal sur-le-champ.
Preuves avant usage (22:58:52Z) : `src/a/bLohnC.js` refusé ; `src/modules/ln/xdigitalOhneDokument.js` refusé ;
`src/modules/ln/digitalOhneDokument.js` lu ; `signalOhneAblauf.js` : ENOENT (absent de la prod, non refusé) ; readdirSync / opendirSync /
promises.readdir sur `src/xLohnY` refusés ; `import("@electric-sql/pglite")` refusé, `import("node:path")` passe. Sonde worker (23:01:22Z) :
lecture de `src/a/bLohnC.js` dans un worker vitest → refus au journal avec le pid du worker (3433), « 0 paie » dans le processus principal.

| banc | UTC | Europe/Berlin |
|---|---|---|
| hors-service-1219 | 7/7 (23:01:49Z) | 7/7 (23:01:52Z = 00:01:52) |
| vite-config-fermeture-1219 (branche) | 4/4 (23:01:51Z, relancé 23:02:06Z) | 4/4 (23:01:53Z, relancé 23:02:08Z) |
| vite-config-fermeture-1219 (prod be0b77c3a3) | 4/4 (23:02:45Z) | 4/4 (23:02:47Z) |
| vite-config-fermeture-1219 (train 6 5e2b9e890b) | 3/4, ROUGE (23:02:48Z, avant l'exception) | 3/4, ROUGE (23:02:49Z, avant l'exception) |
| **avec l'exception exacte, 5 tests** : branche | 5/5 (23:08:45Z) | 5/5 (23:08:47Z = 00:08:47) |
| prod be0b77c3a3 (worktree détaché) | 5/5 (23:08:48Z) | 5/5 (23:08:50Z) |
| train 6 5e2b9e890b (worktree détaché) | 5/5 (23:08:51Z), 11 fichiers, 0 paie, exception admise l. 141 | 5/5 (23:08:53Z) |
| hors-service-1219 (relance) | 7/7 (23:08:54Z) | 7/7 (23:08:55Z) |

Journal de refus : 0 ligne sur toutes les passes. Passes finales : 0 failed, 0 skipped.
1re passe avec l'exception (23:08:20Z–23:08:27Z) : 4/5 partout, le 5e test tombait sur le NETTOYAGE (`ENOTEMPTY` : un dossier
intermédiaire `lib/` d'une config synthétique n'était pas retiré). Corrigé (les dossiers créés sont retirés du plus profond au plus haut,
sans listage). Les 6 dossiers temporaires `/tmp/gardes-t6-r9-*` laissés par cet échec (vides sauf `lib/` vide) ont été retirés par `rmdir`.

Pré-grep 13:58Z (3 fichiers exacts : les 2 bancs + `scripts/gardes-t6-1219/fermeture.mjs`) : 0 trouvé.
Pré-grep NATIF : lignes qui sortent, toutes inertes —
- `hors-service-1219.test.js` l. 49-50 : chaînes `import { createServer } from "vite"` écrites dans des copies synthétiques, **lues
  par le parseur, jamais exécutées** ;
- `vite-config-fermeture-1219.test.js` l. 1 (commentaire) et l. 45 (chaîne d'une config synthétique, parsée, jamais chargée) ;
- `fermeture.mjs` l. 2 et 4 : commentaires.
Aucun banc n'assemble, ne lance de serveur ni de navigateur. La seule lecture native est celle de vite.config.js par vitest au
démarrage, commune à tous les bancs : sa fermeture est prouvée sans paie par le banc R9 lui-même (9 fichiers, 0 paie).

## Build factice
Non relancé : `vite build` est interdit dans ce lot, et le lot a 0 ligne d'app. Contrôle sur le `dist/` du démarrage de session
(construit à 22:56:48Z sur be0b77c3a3, adresses factices), commande 14:49Z : hôtes supabase **0**, lookbehind **0**.

## Déclarations
1. Base 2fc9b21219 au lieu de be0b77c3a3 (la prod avait avancé ; elle contient be0b77c3a3).
2. jinventar.mjs n'était PAS hors service sur la prod ni sur le train 6 ; traité ici (COORD3 23:07Z : garder cette version HORS SERVICE) ; conflit possible avec c3/css-feinschliff-captures-1219 → prendre celle-ci.
3. Le banc R9 était ROUGE sur le train 6 (import calculé dans scripts/paie-garde.mjs:141). Décision COORD3 23:07Z : exception exacte (texte de la fonction entière, pas la ligne citée, qui n'existe pas seule) → VERT sur le train 6 et sur la prod.
4. Un essai `--configLoader native` et un `--configLoader runner` (banc R1, UTC, sous la wache) pour l'étude.
5. Aucun script visé lancé ; aucun serveur, navigateur, build, esbuild ni rolldown lancé par moi.
6. `@babel/parser` est une dépendance transitive (pas dans package.json) ; elle est en JavaScript pur.

## Suite après RELU-OK (réserves R1 et R2 de K-REVUE-5, COORD3 23:16Z)

### R1 — formes d'import calculé ajoutées à `fermeture.mjs`
Le parcours de l'arbre connaît maintenant le parent de chaque nœud. Une 1re passe relève les noms liés à `require` (alias :
`q = require`, ou `let q; q = require`) et à un `createRequire(…)` (`r = createRequire(import.meta.url)`, `m.createRequire(…)`), jusqu'au point fixe.
- **Suivis, comme un import** (littéral → suivi, avec test du nom avant lecture ; sinon « calculé ») : `require(…)`, `module.require(…)`,
  les alias de require, les liaisons de createRequire, `createRequire(…)(…)`, et `register(<littéral>, import.meta.url)` (module.register).
- **Toujours « NON PROUVÉ (import calculé) »** : `import.meta.glob` et `import.meta[…]` calculé (`import.meta["glob"]`, `import.meta[k]`) ;
  `eval` sous toute forme (`eval(…)`, `(0, eval)`, `globalThis.eval`) ; `Function` / `new Function` ; require ou un alias passé comme
  valeur ; `createRequire(…)` hors liaison suivie ; `register` non littéral ou sans base `import.meta.url`.
- Contre-épreuves (test 6 du banc, configs synthétiques) : 16 formes calculées → ROUGE « NON PROUVÉ (import calculé) » ; 6 formes
  littérales suivies (`r("./x")` après createRequire, `createRequire(…)("./x")`, alias `q("./x")` par déclaration et par affectation,
  `register("./x", import.meta.url)`, `m.register(…)`) : cible neutre → VERT et présente dans la fermeture ; cible au nom de paie → ROUGE (paie).
- Effet réel : sur le train 6, `register("./paie-garde.hooks.mjs", import.meta.url)` (dans importOhnePaie) est maintenant SUIVI.
  `scripts/paie-garde.hooks.mjs` entre dans la fermeture : **12 fichiers**, 0 paie, 0 calculé hors l'exception exacte.
  Le test d'exception (test 5) pose donc aussi ce fichier voisin dans ses configs synthétiques.

### R2 — liens symboliques
`aufloesen()` résout chaque candidat **composant par composant**, par `lstat`/`readlink` (des noms, jamais de contenu). Le nom est testé
avant chaque accès : chaque préfixe, et chaque cible de lien. Un nom de paie à une étape → ROUGE (paie), sans aller plus loin ;
40 sauts au plus. La fermeture contient les chemins RÉELS. L'entrée et la racine passent aussi par là.
Contre-épreuves (test 7 ; liens au nom neutre, cibles de paie PENDANTES, jamais créées) : fichier-lien → `lohnDaten.mjs` ; candidat
sans extension → `AbwesenheitenView.jsx` ; DOSSIER-lien `lib` → `Lohnordner` ; chaîne neutre → neutre → `lohn.mjs` ; entrée
`vite.config.js` elle-même liée à `lohn.config.js` → les 5 ROUGE (paie). Témoin : lien neutre → fichier neutre → VERT, fichier réel listé.

### Bancs de la suite (wache stricte, worktrees détachés retirés + prune ; journal 0 refus)
| racine | UTC | Europe/Berlin | fermeture |
|---|---|---|---|
| branche | 7/7 (23:22:17Z) | 7/7 (23:22:19Z = 00:22:19) | 9, 0 paie |
| prod be0b77c3a3 | 7/7 (23:22:20Z) | 7/7 (23:22:21Z) | 9, 0 paie |
| train 6 5e2b9e890b | 7/7 (23:22:23Z) | 7/7 (23:22:25Z) | 12, 0 paie, exception l. 141 |
| train 6 **50093c2de2** (tête à 23:21Z) | 7/7 (23:22:26Z) | 7/7 (23:22:28Z) | 12, 0 paie, exception l. 141 |
| hors-service-1219 (branche) | 7/7 (23:22:29Z) | 7/7 (23:22:31Z) | — |
1re passe (23:21:46Z–23:22:01Z) : 6/7 partout. Le test 5 tombait parce que le fichier hooks maintenant suivi manquait dans les configs
synthétiques (« import relatif non résolu »). Corrigé dans le test, et la garde n'a pas changé.

### Déclarations de la suite
7. À 23:19Z, un contrôle rapide `node -e` de `fermetureLokal("vite.config.js")` sur ma branche a été lancé **HORS wache** (pas vitest).
   Il a lu les 9 fichiers de la fermeture, dont le nom est testé avant lecture : 0 paie, aucun fichier de paie ouvert.
8. Sur le train 6, le seul fichier ajouté par le suivi de `register` est `scripts/paie-garde.hooks.mjs` (11 → 12). Je n'ai pas compté un par un les autres appels `register` littéraux de la fermeture : un tel appel vers un fichier déjà présent ne change pas le compte.

## Correction D1 (REFUS LÉGER de K-REVUE-3, 23:30Z, sur 57f0cb4f88)
`spezifizierer()` laissait passer en silence 12 formes de chargement. Elles sont maintenant traitées.
- **« NON PROUVÉ (import calculé) »** :
  - tout membre `require` (y compris `x["require"]`) appelé sur un autre objet que `module` ou `require.main`, ou pris comme valeur
    (`process.mainModule.require`, `globalThis.require`, `const r = process.mainModule.require`, `module["require"](…)`) ;
  - toute référence à `_load` ou à `dlopen` (`module.constructor._load`, `Module._load`, `process.dlopen`) ;
  - `Worker` avec un chemin en chaîne (résolu depuis le cwd, pas depuis le fichier), un argument non littéral, ou un appel sans `new` ;
  - `vm` : tout import ou require de `vm` / `node:vm`, et tout appel ou construction de `SourceTextModule`, `SyntheticModule`, `Script`,
    `runInThisContext`, `runInNewContext`, `runInContext`, `compileFunction` ;
  - `setTimeout`, `setInterval` ou `setImmediate` dont le 1er argument est une chaîne, un gabarit ou une concaténation ;
  - `NODE_OPTIONS` / `execArgv` : affectation, `delete`, manipulation (`.push`, `.splice`…), clé d'objet (`{ ...process.env, NODE_OPTIONS }`,
    options `{ execArgv }` d'un Worker), ou chaîne littérale « NODE_OPTIONS » / « execArgv ».
- **Suivis comme des imports** (littéral, nom testé avant lecture) : `module.require("./x")`, `require.main.require("./x")`,
  `new Worker(new URL("./x", import.meta.url))`.
- Contre-épreuves (test 8) : 21 formes calculées → ROUGE « NON PROUVÉ (import calculé) ». Ce sont les 12 du relecteur, plus : require
  pris comme valeur, `module["require"]`, NODE_OPTIONS dans un objet env, `execArgv.push`, `execArgv` dans des options de Worker,
  setInterval avec un gabarit, vm par require, compileFunction importé, Worker sans new.
  Les 3 formes suivies : cible neutre → VERT et listée ; cible au nom de paie → ROUGE (paie).
  4 témoins VERTS : setTimeout/setInterval avec une fonction, lecture d'une autre variable d'env, méthodes `load` / `requireFoo`, Worker importé sans usage.
- Impact sur les fermetures réelles : aucun. Branche 9, prod 9, train 6 @50093c2de2 12 fichiers ; 0 paie ; 0 calculé hors l'exception exacte.

| racine | UTC | Europe/Berlin |
|---|---|---|
| branche | 8/8 (23:33:46Z) | 8/8 (23:33:47Z = 00:33:47) |
| prod be0b77c3a3 | 8/8 (23:33:48Z) | 8/8 (23:33:50Z) |
| train 6 @50093c2de2 | 8/8 (23:33:51Z) | 8/8 (23:33:52Z) |
| hors-service-1219 | 7/7 (23:33:54Z) | 7/7 (23:33:55Z) |
Journal : 0 refus. Worktrees retirés + prune. Aucun `node -e` hors wache.
1re passe (23:33:27Z–23:33:35Z) : 7/8 partout. Le témoin neutre de `require.main.require` écrivait `export {}` dans un fichier `.cjs`,
que le parseur rejette ; c'était donc une faute du test, pas de la garde. Corrigé : le contenu de la cible suit son extension.

## Correction D2 (REFUS LÉGER de K-REVUE-3, 23:37Z) — LISTE BLANCHE (décision C3 23:38Z, bornes COORD3 23:41Z)
On ne chasse plus les formes une par une. `weisseListe()` (dans `fermeture.mjs`) : un fichier de la fermeture n'est VERT que si
CHAQUE occurrence d'un nom sensible appartient à une forme suivie connue ; sinon « liste blanche : … » → ROUGE NON PROUVÉ (import calculé).
- **Noms sensibles** (identifiants, noms de membre, clés, spécifieurs) : require, module, Module, _load, dlopen, Worker, worker_threads,
  vm, eval, Function, Reflect, globalThis, global, arguments, createRequire, register, NODE_OPTIONS, execArgv, mainModule, binding ;
  + la même chose en chaîne littérale ; + `process.env` ; + `process` hors membre ou typeof.
- **Aussi « calculé »** : membre calculé non littéral sur module, process, process.env, globalThis, global, require, Module, Reflect ;
  déstructuration d'un objet sensible (`const { require: r } = module`, `const { env } = process`) ; tout renommage ou alias ;
  setTimeout/setInterval/setImmediate dont le 1er argument n'est ni une fonction ni une flèche ; import de node:vm ;
  import de node:module autre que `{ createRequire }` / `{ register }` sans renommage ; import de node:process autre que `import process from`.
- **Formes suivies (seules exceptions)** : import/export statiques littéraux ; `import("lit")` ; `require("lit")` nu ;
  `module.require("lit")` ; `require.main.require("lit")` ; `const r = createRequire(import.meta.url)` puis SEULEMENT `r("lit")` ;
  `register("lit", import.meta.url)`. Le nom est toujours testé avant la lecture.
  Ce qui changeait par rapport à la version précédente : `createRequire(…)("lit")` direct, alias de require, `m.register(…)`,
  `module.exports` et **`new Worker(new URL(…))`** deviennent « calculé ». Pour Worker, c'est la borne ① de COORD3 23:41Z : seuls
  `threadId` et `isMainThread` s'importent de node:worker_threads ; Worker → calculé.
- **Admissions bornées (COORD3 23:41Z)**, chacune liste fermée :
  ① node:worker_threads : imports nommés `threadId`, `isMainThread` seulement.
  ② `globalThis[X]` : X lié dans le MÊME fichier par `const X = Symbol.for("littéral")`, jamais réaffecté.
  ③ `"module"` seulement comme valeur de la clé `format` d'un objet littéral.
  ④ L'exception exacte `importOhnePaie` couvre toutes les occurrences sensibles À L'INTÉRIEUR de son texte exact (figé, 1 occurrence).
  ⑤ process.env : lectures pures (`!!process.env`, `typeof process.env`, `process.env.NOM` non sensible et non écrit, comparaisons).
     Écriture ou passage comme valeur : seulement par 4 **exceptions de ligne** (fichier EXACT + texte EXACT, 1 occurrence chacune ;
     absente ou en double → ROUGE « exception introuvable ») :
     - `vite.config.js` : `for (const [k, v] of Object.entries(bs)) if (k.startsWith('VITE_') && process.env[k] === undefined) process.env[k] = String(v)`
       → n'écrit que des clés qui COMMENCENT par `VITE_` (filtre sur la même ligne), lues dans build-schalter.json, et seulement si elles sont absentes.
     - `scripts/lib/banc-ohne-prod.mjs` : `export function umgebungEntschaerfen(env = process.env) {`,
       `export function buildPruefen(env, schreiben = process.env) {`, `      const ersetzt = umgebungEntschaerfen(process.env);`.
       **Lu (l. 54-72, 104-117)** : `umgebungEntschaerfen` écrit `env[u]` et `env[k]` pour `[u, k]` de la constante `PAARE`
       (VITE_SUPABASE_URL_PRODUKTION / _KEY_PRODUKTION, VITE_SUPABASE_URL / _KEY, VITE_SUPABASE_URL_STAGING / _KEY_STAGING), et
       `env.VITE_UMGEBUNG` (littéral) ; `buildPruefen` écrit `schreiben[u]`, `schreiben[k]` pour `PAARE.slice(0, 2)`. `PAARE` est une
       `const`, seulement lue (grep : l. 54 déclaration, l. 64 et 108 lectures). **Aucune clé ne peut être NODE_OPTIONS ni execArgv** ;
       aucune clé calculée sans borne. Le fichier est identique sur la branche, la prod et le train 6 (même empreinte de contenu).
- **Mesure avant l'écriture des bornes** (sonde sous la wache stricte, 23:39Z) : branche/prod 9 occurrences ROUGES, train 6 29. Lignes
  et décisions dans le message BLOQUÉ à COORD3. Après les bornes, il restait 1 faux ROUGE, venu de MA règle « process comme valeur » :
  `vite.config.js:7` `import process from 'node:process'`. Admis : `import process from "node:process"` seul ; tout autre import de node:process → calculé.
- **Contre-épreuves** :
  - test 9, ROUGES : V1, V2, V3, V4, V5, V6, V7, V8, V10 ; + 3 formes à moi (alias de `global`, `process.binding`,
    `const { env } = process ; env.NODE_PATH = …`) ; + `import { env } from "node:process"`, process passé comme valeur, écriture
    `process.env.NODE_PATH` sans exception, `globalThis[X]` avec X non Symbol.for ou réaffecté, « module » hors clé format, import
    par défaut ou `* as` de node:worker_threads, `module.exports`, `arguments` (22 en tout).
  - test 9, témoins VERTS : lectures pures de process.env, `import process from "node:process"`, `globalThis[Symbol.for]`,
    `format: "module"`, `require("lit")` nu + `module.require("lit")`.
  - test 10 : la ligne exacte → VERT, exception comptée ; sans exception → ROUGE ; un caractère changé (`'VITE_'` → `'VITE'`) → ROUGE
    « exception introuvable » ; ligne en double → ROUGE (trouvée 2 fois) ; exception d'un fichier absent de la fermeture → ROUGE.
  - tests 6 et 8 mis à jour : les formes qui ne sont plus suivies passent dans les ROUGES ; cibles CommonJS neutres en `exports.x = 1`.

| racine | UTC | Europe/Berlin | fermeture | exceptions utilisées |
|---|---|---|---|---|
| branche | 10/10 (23:44:23Z) | 10/10 (23:44:25Z = 00:44:25) | 9, 0 paie, 0 calculé | 4 lignes |
| prod be0b77c3a3 | 10/10 (23:44:26Z) | 10/10 (23:44:28Z) | 9, 0 paie, 0 calculé | 4 lignes |
| train 6 @50093c2de2 | 10/10 (23:44:30Z) | 10/10 (23:44:31Z) | 12, 0 paie, 0 calculé | 4 lignes + importOhnePaie |
| hors-service-1219 | 7/7 | 7/7 | — | — |
Journal 0 refus ; worktrees retirés + prune. La sonde de mesure (23:39Z, 23:42Z) a tourné sous la wache stricte.

### R1 de K-REVUE-3 — limite écrite
`spawn` / `fork` / `exec` / `execFile` (child_process), ou un `Worker`, avec `--import` (ou tout autre chargeur) dans les arguments ou
dans `NODE_OPTIONS` : c'est un AUTRE processus, hors de la fermeture de vite.config.js et hors de ce banc. **NON PROUVÉ** par ce banc.
(La liste blanche rend déjà ROUGE tout `Worker`, et toute mention de `NODE_OPTIONS` / `execArgv` dans la fermeture, mais elle ne suit pas un
`spawn("node", ["--import", …])` : les noms `spawn` et `fork` ne sont pas dans la liste des noms sensibles.)

### Déclarations D2
9. Le travail en cours a été garé hors du dépôt (copie dans le scratchpad, puis `git checkout -- <fichier>`), sans stash, pour ne rien
   pousser avant la décision de COORD3 (le hook de fin de tour demandait un commit et un push).

## Correction D3/D4 (REFUS LÉGER de K-REVUE-3, 23:49Z, sur c9255b8101)
- **D3, constructeurs de fonction** : `constructor` devient un nom sensible. Il n'est admis que comme **clé non calculée d'une méthode de
  classe** (`class A { constructor() {…} }`). Ailleurs, il est « calculé » : membre `.constructor`, `["constructor"]`, clé d'objet, chaîne.
- **D4, getBuiltinModule** : `getBuiltinModule` devient un nom sensible. Les chaînes `"module"`, `"vm"`, `"worker_threads"`,
  `"node:module"`, `"node:vm"`, `"node:worker_threads"` ne sont admises que comme source d'un import admis (ou `format: "module"`, borne ③).
- Liste fermée en plus : `_compile`, `_resolveFilename`, `_extensions`, `_linkedBinding`, `runMain` ; `require.cache` et `Module.cache`.
- **5e exception de ligne (décision C3 23:49Z, train 6)** : `scripts/paie-garde.mjs`, texte exact
  `  const m = process.getBuiltinModule("node:module");` (l. 336 sur @50093c2de2), 1 occurrence.
  - Justification : dans `pgliteHooksSetzen`, la garde de paie prend node:module pour `registerHooks`, qui pose le hook de RÉSOLUTION
    refusant le paquet de base locale (n°46). C'est une garde, pas un chargement de code.
  - Bornes : (a) exigée seulement si `scripts/paie-garde.mjs` est dans la fermeture (train 6 : oui ; branche et prod : le fichier n'y
    est pas, l'exception n'est pas exigée) ; (b) **liaison bornée** : dans la fonction qui porte la ligne, chaque référence à `m` doit
    être `m.registerHooks` (lecture `typeof` ou appel), sinon ROUGE. Bornée à la fonction, parce que le même fichier a un autre `m`
    (l. 231, un résultat de regex).
- Contre-épreuves :
  - test 11, ROUGES : D3-1 `(() => {}).constructor(…)()`, D3-2 `getPrototypeOf(async function(){}).constructor`, D3-3
    `[].map.constructor(…)()`, D4-1 `getBuiltinModule("node:module")` puis `new M(…)._compile`, D4-2 `getBuiltinModule(…).runMain()` ;
    + 2 à moi : `(() => {})["constructor"]`, `{ constructor: 1 }` ; + `require.cache`, la chaîne `"node:vm"`, `getBuiltinModule("node:fs")`,
    `_resolveFilename` / `_extensions` / `_linkedBinding` (11 en tout).
  - test 11, témoins VERTS : `constructor` de classe (avec `extends` / `super()`), import statique `{ createRequire }` + `r("lit")`.
  - test 12 (5e exception) : texte exact + `m.registerHooks` seul → VERT ; `m._load(…)`, `const n = m`, `m.createRequire(…)` → ROUGE ;
    ligne changée d'un caractère (`"node:modules"`), fichier dans la fermeture → ROUGE « exception introuvable » ; même ligne dans un
    autre fichier → ROUGE ; fichier absent de la fermeture → VERT (exception non exigée).
- Mesure sur les fermetures réelles avant les bancs (sonde sous la wache stricte, 23:50Z) : 1 faux ROUGE, venu de MA nouvelle règle sur
  les chaînes : `scripts/paie-garde.hooks.mjs:36` `format: "module"`. La règle ③ passait APRÈS la mienne ; corrigé (③ vaut aussi pour elle).

| racine | UTC | Europe/Berlin | fermeture | exceptions utilisées |
|---|---|---|---|---|
| branche | 12/12 (23:51:51Z) | 12/12 (23:51:52Z = 00:51:52) | 9, 0 paie, 0 calculé | 4 lignes |
| prod be0b77c3a3 | 12/12 (23:51:53Z) | 12/12 (23:51:55Z) | 9, 0 paie, 0 calculé | 4 lignes |
| train 6 @50093c2de2 | 12/12 (23:51:56Z) | 12/12 (23:51:57Z) | 12, 0 paie, 0 calculé | 5 lignes + importOhnePaie |
| hors-service-1219 | 7/7 (23:51:59Z) | 7/7 (23:52:00Z) | — | — |
Exceptions du train 6 : vite.config.js:17 ; scripts/paie-garde.mjs:140 (importOhnePaie) ; scripts/paie-garde.mjs:336 ;
scripts/lib/banc-ohne-prod.mjs:62, :104, :138. Journal 0 refus ; worktrees retirés + prune.

### Déclarations D3/D4
10. Une 1re passe des bancs (23:51:27Z–23:51:34Z, 12/12 partout) a été lancée **alors que le pré-grep 13:58Z sortait 4 lignes**
    (« pglite » dans 2 commentaires, le titre d'un test et le nom d'une fonction synthétique `pgliteHooksSetzen`). Ces lignes ne chargent
    rien, et la wache refusait PGlite (journal 0). Corrigé (mots retirés, fonction synthétique renommée `hooksSetzen`), pré-grep revenu à
    0 ligne sur les 3 fichiers, puis passe complète relancée (tableau ci-dessus).
11. Mon pré-grep de 23:51Z était pipé dans `cut`, ce qui masquait son code de sortie (« 0 trouvé » ne pouvait pas s'afficher). Il a été
    relancé avec un COMPTE de lignes : 0, 0, 0.

## Correction D5 (REFUS LÉGER de K-REVUE-3, 23:55Z, sur 3206f3ae4e)
- Règle unique ajoutée à la liste blanche : **un membre calculé NON littéral qui est le callee d'un appel, d'un appel optionnel ou d'un
  `new` → « calculé », quel que soit l'objet** (y compris `globalThis[X]` admis par ②, s'il est APPELÉ).
- Contre-épreuves (test 13), ROUGES : D5-1 `const k = "con" + "structor"; (() => {})[k](…)()`, D5-2
  `p[["con","structor"].join("")]("1")()` ; + 1 à moi : appel optionnel `o[k]?.()` ; + `new o[k]()`, `globalThis[Symbol.for]()` appelé.
  Témoins VERTS : membre calculé lu sans appel (`o[k]`, `o[k] + 1`) ; membre calculé LITTÉRAL appelé (`o["a"]()`).
- Pré-grep compté d'abord : 13:58Z 0/0/0 ; NATIF 3/2/3. ARRÊT, puis chaque ligne expliquée avant le lancement :
  `fermeture.mjs:2` et `:4`, `vite-config-fermeture-1219.test.js:1` et `:21` sont des commentaires ;
  `hors-service-1219.test.js:49`, `:50` et `:52`, `vite-config-fermeture-1219.test.js:85` sont des chaînes écrites dans des fichiers
  synthétiques, lues par le parseur, jamais chargées.

| racine | UTC | Europe/Berlin | fermeture | exceptions utilisées |
|---|---|---|---|---|
| branche | 13/13 (23:58:17Z) | 13/13 (23:58:18Z = 00:58:18) | 9, 0 paie, 0 calculé | 4 lignes |
| prod be0b77c3a3 | 13/13 (23:58:19Z) | 13/13 (23:58:21Z) | 9, 0 paie, 0 calculé | 4 lignes |
| train 6 @50093c2de2 | 13/13 (23:58:22Z) | 13/13 (23:58:24Z) | 12, 0 paie, 0 calculé | 5 lignes + importOhnePaie |
| hors-service-1219 | 7/7 (23:58:25Z) | 7/7 (23:58:26Z) | — | — |
Journal 0 refus ; worktrees retirés + prune.

## LIMITES (NON PROUVÉ par ce banc) — à garder à jour
1. **Une valeur calculée stockée OU passée en argument, puis appelée** : `const F = p[k]; F(…)`, `[s].map(p[k])`, `g(p[k])`. La liste
   blanche voit le membre calculé LU (admis), puis un appel ordinaire ; elle ne suit pas les valeurs. Ces cas ne sont PAS prouvés.
2. **Un autre processus** : `spawn`, `fork`, `exec` ou `execFile` avec `--import` (ou un autre chargeur) dans ses arguments (R1 de
   K-REVUE-3). C'est hors de la fermeture de vite.config.js ; `spawn` et `fork` ne sont pas des noms sensibles.
3. **Du contenu de paie sous un nom neutre** : le test de paie se fait par le NOM (chemin, et cible de chaque lien symbolique). Un fichier au
   nom neutre dont le contenu serait de la paie n'est pas détecté.
4. (Rappel) Les exceptions admises sont des textes figés : `importOhnePaie` (fonction entière) et 5 lignes exactes (4 exigées partout, la 5e
   seulement si `scripts/paie-garde.mjs` est dans la fermeture). Ce qu'elles couvrent n'est prouvé que par leur justification écrite.
5. **Le banc ne suit pas les valeurs** : une chaîne de code construite, puis donnée à un constructeur obtenu sans nom sensible, n'est vue
   que par les formes listées (noms sensibles, membres calculés appelés directement ou par .call/.apply/.bind, gabarit étiqueté, séquence).
6. **Réserve R (décision C3 00:05Z)** : D6 est la dernière correction de cette famille. Une nouvelle forme de la même famille s'ajoute
   ICI, sans bloquer le lot, SAUF si elle apparaît dans une fermeture RÉELLE (branche, prod, train).

## Correction D6 (REFUS LÉGER de K-REVUE-3, 00:04Z, sur de63a43d29) — dernière de la famille (décision C3 00:05Z)
- La règle D5 vaut aussi quand le membre calculé non littéral est : la balise d'un gabarit étiqueté ; l'objet de `.call`, `.apply` ou
  `.bind` (répété : `.call.call`) ; la dernière expression d'une séquence appelée (`(0, p[k])(…)`). `rufZiel()` déroule ces enveloppes
  jusqu'à la cible réellement appelée.
- Contre-épreuves (test 14), ROUGES : D6-1 `p[k].call(null, …)()`, D6-2 `p[k].apply(null, […])()`, D6-3 `p[k].bind(null, …)()()`,
  D6-4 `` p[k]`…`() ``, D6-5 `(0, p[k])(…)()` ; + 1 à moi : `p[k].call.call(…)`. Témoins VERTS : `o.f.call/apply/bind` non calculés,
  gabarit étiqueté par un nom, séquence sans appel calculé.
- LIMITES complétées : point 1 (valeur stockée OU passée en argument), point 5 (le banc ne suit pas les valeurs), point 6 (réserve R).
- Pré-grep compté d'abord : 13:58Z 0/0/0 ; NATIF 3/2/3 → ARRÊT ; ce sont les 8 mêmes lignes qu'à D5 (4 commentaires, 4 chaînes de
  fichiers synthétiques lues par le parseur), revérifiées ligne à ligne avant le lancement.

| racine | UTC | Europe/Berlin | fermeture | exceptions |
|---|---|---|---|---|
| branche | 14/14 (00:06:35Z) | 14/14 (00:06:36Z = 01:06:36) | 9, 0 paie, 0 calculé | 4 lignes |
| prod be0b77c3a3 (mesuré par l'auteur) | 14/14 (00:06:38Z) | 14/14 (00:06:40Z) | 9, 0 paie, 0 calculé | 4 lignes |
| **prod 2fc9b21219** (prod actuelle, n°59 ; mesuré par le relecteur K-REVUE-3) | VERT | — | 9 fichiers, VERT | — |
| train 6 @50093c2de2 | 14/14 (00:06:41Z) | 14/14 (00:06:43Z) | 12, 0 paie, 0 calculé | 5 lignes + importOhnePaie |
| hors-service-1219 | 7/7 (00:06:44Z) | 7/7 (00:06:46Z) | — | — |
Journal 0 refus ; worktrees retirés + prune ; aucun faux ROUGE.

## R1 du RELU-OK (K-REVUE-3, 00:10Z) — prod de référence
- La prod ACTUELLE est **2fc9b21219** (PROD-SHA ligne 1, n°59), qui est aussi la base de cette branche. Les tableaux de cette note
  disent « prod be0b77c3a3 » : c'est la prod nommée par la tâche, contenue dans 2fc9b21219.
- **Mesuré par l'auteur sur be0b77c3a3, par le relecteur sur 2fc9b21219.** Résultat de K-REVUE-3 sur 2fc9b21219 : fermeture de
  vite.config.js = **9 fichiers, VERT**.
- (Rappel : la colonne « branche » des tableaux est la tête de cette branche, bâtie sur 2fc9b21219 ; ses fichiers d'app sont ceux de 2fc9b21219.)
