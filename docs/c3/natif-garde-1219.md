# K-NATIF-GARDE (C3, 19.12.2026, train 5) — la wache garde aussi les assembleurs natifs

Outillage des bancs, pas l'app : aucune clé, 0 fichier d'app touché. Base : c3/wache-fils-1219 @5fdcb42c06.

## Le problème (constat K-WACHE-FILS, 21:33Z)
esbuild (Go), rolldown (Rust, bundler de vite 8.1.4) et rollup lisent les sources eux-mêmes, hors de Node fs : la wache ne voyait pas ces lectures.

## La garde (scripts/bank-wache.mjs)
- Accroche : le hook `resolve` de `module.registerHooks` (import ET require, dans chaque processus et worker qui porte la wache) repère l'ENTRÉE principale des paquets esbuild, rolldown, rollup, vite par l'URL RÉSOLUE (exports["."], main, module du package.json). Il renvoie vers une enveloppe générée par le hook `load` : `export *` du vrai paquet, plus des versions enveloppées de esbuild `build` / `context` / `buildSync`, de rolldown `rolldown` / `build` / `watch`, de rollup `rollup` / `watch` et de vite `build` ; « module.exports » pour require.
- Greffon `bank-wache-natif-vor`, EN PREMIER (filtre /.*/ ; `enforce: "pre"` en plus pour vite) :
  - à la résolution : refus si importeur + spécifieur (chemin relatif résolu sur le dossier de l'importeur, chemin absolu, ou nom nu / alias pris tel quel) répond à `istPaie || /lohn/i` ou à PGlite, AVANT toute résolution native ;
  - puis résolution déléguée (`this.resolve` skipSelf / `build.resolve` marqué) et refus sur le chemin résolu ;
  - au chargement : refus de la paie et de PGlite.
- Greffon `bank-wache-natif-nach`, EN DERNIER (avant `builtin:vite-load-fallback` s'il existe) : tout fichier de code (js, mjs, cjs, jsx, ts, mts, cts, tsx, json, css, html) que personne n'a chargé est lu par `fs.readFileSync` de Node (enveloppé par la wache). Si `BANK_WACHE_NATIF_LESEN` nomme un fichier, chaque lecture y est notée (« natif-lecture », un nom, jamais de contenu).
- `esbuild.buildSync` : REFUSÉ toujours (aucun greffon possible en synchrone), journalisé (« natif-sync »).
- vite build est couvert 2 fois : par le greffon pre et parce que vite 8.1.4 importe « rolldown » par son nom nu. C'est vrai aussi pour « npx vite build » ou « npm run build » dans un fils qui hérite de la wache.
- Aucun interrupteur. Un greffon de l'appelant passe APRÈS la garde. Prouvé : un resolveId qui vise la paie ne la court-circuite pas.

### Non couvert (déclaré)
- CLI natifs : le binaire esbuild, et les CLI rolldown et rollup (ils importent leur dist en relatif). Aussi les bindings .node importés directement, et `rolldown/experimental` scan / dev (minifySync et transform travaillent sur des chaînes).
- Ids à ?query et ids virtuels : contrôlés pour la paie, mais chargés par l'outil. Fichiers non-code (images, etc.) laissés à l'outil après le contrôle du nom.
- Lecture native des package.json et tsconfig pendant la résolution.
- Un alias dont le spécifieur contient « lohn » est refusé sans exception, même vers les 2 chemins exacts de la règle 13:18Z.
- esbuild et rollup NE SONT PAS dans node_modules du dépôt. Ils sont éprouvés sur une installation jetable (scratchpad, NATIF_PAKETE).

## Outil de preuve : scripts/natif-ausschluss-1219.mjs (+ .json)
- `node --import ./scripts/bank-wache.mjs scripts/natif-ausschluss-1219.mjs [--pruefen]`
- Entrée : la liste `git ls-files` avec la pathspec n°47, en positifs de 1er niveau (le compte de noms de paie doit être 0, sinon arrêt).
- Bancs natifs : le banc et ses aides relatives qui sont natives. Une aide relative est un import, ou un script lancé par un chemin écrit en texte (« ./x.mjs », « scripts/… »).
- « Natif » = le pré-grep natif, PLUS deux formes qu'il ne voit pas (constat 22:15Z) :
  - `import { build } from "vite"` + `build(…)` (ou `createBuilder`) ;
  - le CLI `node …/vite.js build` (par exemple `execFileSync(node, ["node_modules/vite/bin/vite.js", "build"])`).
  - Le pré-grep de la RÈGLE NATIF laisse donc passer ces bancs : BESOIN, l'élargir.
- scripts/bank-wache.mjs (la garde) n'est jamais un site : il nomme les assembleurs sans assembler.
- Comparaison avec K-SERVEUR-BOUCHON (Dnatif, 44 noms) : 43 sont retrouvés, tous avec paie > 0 ; aus-octet-global : 39 de paie (même compte).
  - Le 44e, hotfix-arbzg-regelung-1113/regelung-rendu-browser, est maintenant retrouvé (D3). La cause donnée avant était FAUSSE : il lance LUI-MÊME (l.79) `execFileSync(process.execPath, [path.join(WURZEL, "node_modules/vite/bin/vite.js"), "build", …])`, c'est-à-dire le build de toute l'app, et l'ancien motif n'admettait pas la « ) » de path.join.
  - Il reste NON PROUVÉ : il importe welt.mjs, interdit, et src/lib/woche.js, de la paie.
- Entrées : les littéraux de chemin de ces fichiers ; pour un build de l'app entière, les scripts de index.html.
- Fermeture : traversée en Node sous la wache, avec le test du NOM AVANT toute lecture. Un module de paie est compté, jamais ouvert, et son nom n'est jamais écrit.
- Verdicts :
  - « ii-0 » : la fermeture n'a pas de paie ;
  - « i-garde » : la garde protège le banc ; si le compte est > 0, elle REFUSERA ;
  - « SORTI » : compte > 0 (ou entrées introuvables) ET pas de protection. Le banc est nommé et sort de la suite.
- Liste fermée d'exceptions par chemin exact : les 2 bancs de ce lot (fichiers synthétiques hors dépôt).

## Bancs
- `src/__tests__/natif-garde-1219.test.js` (17) : rolldown, vite build (configFile:false), esbuild (build, context, buildSync, require) et rollup, sur des fichiers SYNTHÉTIQUES de os.tmpdir(). Résultats : neutre → passe et lu par Node ; src/lib/lohn.js (existe) → REFUS ; « lohn » au milieu → REFUS ; PGlite (spécifieur, chemin) → REFUS.
- `src/__tests__/natif-ausschluss-1219.test.js` (3) : le .json est égal au calcul ; un dépôt git synthétique donne les verdicts attendus, et aucune lecture de paie n'est tentée.

## ÉTAPE 2 — mode BOUCHON (c3/natif-bouchon-1219, depuis 6ea29a60e8 + fusion en avant de 8ed1bf9e50)
- Choix EXPLICITE seulement : `NATIF_MODUS=bouchon`, lu à chaque appel. Sans cette variable, la garde refuse, comme à l'étape 1 (natif-garde-1219 : 17/17 inchangé).
- La décision se fait par le NOM, AVANT toute résolution native, sans aucun appel fs sur le chemin de paie :
  - `bouchonNachName` : relatif résolu sur le dossier de l'importeur, absolu, ou nom nu ;
  - `istGesperrt` / `istPaie` ne touchent pas le disque ;
  - le test PGlite (qui fait un realpath) n'est pas appelé dans ce cas.
- PGlite reste REFUSÉ (n°46). Un chemin de paie atteint seulement APRÈS la résolution (alias) reste REFUSÉ.
- Module servi : virtuel, unique, déterministe, sans donnée.
  - rolldown, rollup, vite : exports PAR MODULE. Le bouchon déclare exactement les noms que l'IMPORTEUR (non paie, lu par Node fs sous la wache) demande à ce spécifieur : `{ a }`, `default`, `* as ns` + `ns.x`, `export { … } from`. Chacun vaut `void 0`. L'id est `\0bank-wache-natif-bouchon:<empreinte>`, sans aucun nom. Si l'importeur est illisible : REFUS (« natif-bouchon-impossible »).
  - JAMAIS de `shimMissingExports` global (COORD3 22:19Z), qui cacherait un vrai export manquant d'un module non paie.
  - rollup sait faire `syntheticNamedExports` par module ; rolldown 1.1.5 non (essai : MISSING_EXPORT). Le même mécanisme sert donc pour les trois.
  - esbuild : namespace `bank-wache-natif-bouchon`, « module.exports = {} » : CommonJS, tout nom importé y est permis.
- Journal : 1 ligne « natif-bouchon » par module de paie et par build, avec le nom de base seulement (format PaieGelesen).
- Marque : stderr « paie bouchonnée — résultat valable pour les écrans sans paie seulement », une fois par processus. La sortie du bundle n'est pas modifiée.
- Les lignes « natif-bouchon » vont dans un journal À PART, `<PAIE_GARDE_JOURNAL>.bouchons.ndjson` (COORD3 22:24Z) ; elles ne comptent jamais dans « N REFUS ».
  - La fin de processus affiche « N REFUS » (les vrais refus) et « N BOUCHONS ».
  - Banc : chaque build en mode bouchon donne 0 refus et 2 bouchons (lohn.js, bLohnC.js).
- Mutants de l'étape 2 dans `scripts/natif-mutanten-1219.mjs` :
  - N : sans décision par nom ;
  - NG : N + B, le témoin apparaît ;
  - X : sans exports par module ;
  - S : shim global remis ;
  - J : bouchons remis dans le journal des refus.
- Banc `src/__tests__/natif-bouchon-1219.test.js` (10) :
  - un faux lohn.js et un faux bLohnC.js portent un TÉMOIN tiré au hasard ;
  - en mode bouchon, rolldown, vite build configFile:false, esbuild (build, context) et rollup construisent le bundle ;
  - le témoin et les chemins de paie sont absents de la sortie ;
  - l'espion fs (stat, lstat, realpath(.native), exists, access, open, lecture, promises) voit 0 accès ;
  - le journal porte lohn.js et bLohnC.js ; la sortie est déterministe ;
  - par défaut : REFUS ; PGlite : REFUS ;
  - un module NEUTRE à qui il manque un export casse toujours le build en mode bouchon (rolldown, vite, esbuild, rollup).
- Outil : champ `bouchonMoeglich` (protégé par la garde ET compte de paie > 0, décidé par le nom). Aucun banc natif réel n'est lancé en mode bouchon avant le RELU-OK de l'étape 2.
- Pré-grep de l'outil = le motif NATIF de REGLES-FENETRES-C3 (COORD3 22:22Z). Résultat : 675 bancs natifs, Dnatif 44/44.
## Corrections après relecture (K-REVUE-3, refus léger 22:26Z)
- D1 (outil) : un site dont une entrée n'est pas littérale est marqué « dyn », et un banc « dyn » n'est jamais ii-0. Sont « dyn » :
  - `input` / `entryPoints` / `entry` / `stdin` avec une valeur non littérale ;
  - un build natif lancé dans un processus fils ;
  - un appel `buendeln*(…)`.
  Cas ajouté au banc synthétique (e.test.js).
- D2 (outil) :
  - `deno bundle|compile` et `bun build|run` sont dans le pré-grep et dans les formes NON protégées ;
  - « protégé » exige que le CODE, hors commentaires, appelle un outil que la garde enveloppe : import d'esbuild, rolldown, rollup ou vite, `buendeln*()`, `vite build`, `npm run build`, CLI `vite.js build` ;
  - netz-1c-deno → SORTI. Cas f.test.js.
- Pré-grep de l'outil = celui de la règle NATIF (COORD3 22:22Z + 22:26Z).
- R1 (wache), REFUS + journal :
  - à la résolution : CLI rolldown (bin/cli.mjs, dist/cli.mjs) et CLI rollup (dist/bin/rollup) ; `@rolldown/binding-*` et `@esbuild/*` chargés hors de leur propre paquet ; `rolldown/experimental` scan et dev (le reste du module passe, vite en a besoin) ;
  - dans child_process (spawn, spawnSync, execFile, execFileSync, fork, exec, execSync, process.execve) : une commande ou un fichier qui nomme le binaire esbuild (esbuild/bin/esbuild, @esbuild/…/bin/esbuild, .bin/esbuild, npx esbuild), le CLI rolldown ou le CLI rollup ;
  - seule exception : le service d'esbuild lancé par sa propre API (enveloppée). Il est reconnu par l'appelant immédiat dans la pile, en sautant les couches de garde connues par chemin exact (bank-wache, scripts/paie-garde*.mjs, src/__tests__/setup-paie-wache.mjs).
- R2 : les contre-épreuves sont écrites dans `scripts/natif-mutanten-1219.mjs`, à lancer seulement dans un worktree jetable.
  - Mutants : A (pas d'enveloppe), B (pas de greffons), C (pas de « nach »), D (pas de « vor » chez esbuild), R (pas de refus R1), T (outil sans test du nom).
  - Le cas R2 est ajouté : un greffon esbuild de l'appelant rend un contenu pour un chemin « lohn » sans rien lire ; seul « vor » le refuse (mutant D → rouge).
- R4 : asset `new URL("./a/xLohnY.svg", import.meta.url)` dans vite build. Le banc exige l'échec du build OU le refus au journal, et vérifie que le marqueur ne sort jamais (en pratique : refus avalé par vite, présent au journal).
- R3 (limite commune, comme toutes les gardes) : un contenu de paie sous un nom NEUTRE n'est pas vu. La détection se fait par le nom.

## Corrections après la 2e relecture (K-REVUE-3, 22:31Z) et le constat K-TRAIN-5 (22:40Z)
- D3 (outil) : le motif du CLI vite admet la « ) » de `path.join(…)`, dans la détection comme dans « dyn ». regelung-rendu-browser est retrouvé ; la cause écrite plus haut est corrigée.
- D4 (GRAVE) : le serveur de dev vite scanne les dépendances par `scan` de rolldown/experimental, qui lit les sources en natif.
  - (a) La wache REFUSE `scan` et `dev` de rolldown/experimental (NatifRefus, journal « natif-experimental ») ; le reste du module passe.
  - Preuve synthétique, serveur vite middlewareMode sans port :
    - avec découverte : refus au journal ; strace montre 0 ouverture en lecture de main.js et de xLohnA.js ;
    - avec `noDiscovery: true, entries: []` : pas de scan, 0 refus ;
    - contre-épreuve (mutant R, sous la wache) : le scan lit main.js.
  - Banc : natif-garde-1219, bloc D4.
  - (c) L'outil compte `createServer` de vite comme natif (« scan ») :
    - les entrées sont celles de l'app entière (index.html) ;
    - le banc est protégé par le REFUS, donc refus attendu si la fermeture contient de la paie ;
    - un site qui fixe `noDiscovery: true` et `entries: []` n'est pas « scan ». Ce test lit le TEXTE du site ; la config effective n'est pas évaluée (déclaré).
  - Mode bouchon (étape 2) : le scan reste REFUSÉ, même avec NATIF_MODUS=bouchon.
- Pré-grep de l'outil : + `import(vite`, `createBuilder`, `bin/vite` (règle NATIF de COORD3, 22:31Z).
- K-TRAIN-5 (22:40Z) : un refus de listage ou de lecture par une API À CALLBACK (readdir, opendir, readFile, open, copyFile, rm, cp) est rendu PAR LE CALLBACK (process.nextTick), jamais levé en synchrone. fdir et tinyglobby ne rattrapent pas un throw, et vitest mourait. Le refus reste au journal ; l'original n'est pas appelé. Promesses : rejet ; sync : throw.
  - Banc `src/__tests__/wache-rueckruf-1219.test.js` (8).
  - Mutant K (throw synchrone remis) → rouge, avec des erreurs non rattrapées.
- Étape 2 + D4 : le SCAN du serveur vite reste REFUSÉ même avec NATIF_MODUS=bouchon, car un bouchon posé en greffon n'arrête pas un scan natif. C'est prouvé dans natif-bouchon-1219 (bloc D4). L'outil ne marque donc jamais « bouchon possible » un banc « scan ».

## Étape 2 — corrections K-REVUE-4 (D1, R11)
- D1 (a) : en mode bouchon, AUCUN build écrit. Sont REFUSÉS (journal « natif-bouchon-ecrit ») :
  - rolldown `build` sans `write: false`, `bundle.write`, `watch` ;
  - rollup `bundle.write`, `watch` ;
  - esbuild `build` / `context` sans `write: false` (vrai par défaut) ;
  - vite `build` sans `build.write: false`.
  Le refus porte sur toute écriture, même dans os.tmpdir() : c'est plus strict que demandé.
- D1 (b) : le mode bouchon ne passe qu'aux fils DIRECTS du processus racine, c'est-à-dire les workers vitest. Un petit-fils (npm run build, vite build, node … lancé par un banc) ne l'a jamais, même passé explicitement ; il retombe dans le refus.
  - Limite : un script racine lancé hors vitest transmet le mode à ses fils directs.
- D1 (c) : bannière `/* BOUCHON PAIE — pas un build */`. Elle est posée en `banner` et, pour rolldown (donc vite), en `postBanner`, que vite ne retire pas après renderChunk ; pour esbuild, en `banner.js` / `banner.css`.
- D1 (d) : bancs « bouchon + écriture → REFUS, rien d'écrit » (rolldown, vite, esbuild, rollup) et « petit-fils sans mode bouchon ». Mutants W (écriture permise) et V (mode transmis).
- R11 : sans NATIF_PAKETE, les tests esbuild et rollup sont SAUTÉS et déclarés « NON PROUVÉ (paquet absent) », jamais un vert muet.
- R8 (banc bouchon) : T est effacé récursivement à la fin, cache de vite compris. T ne contient ni dossier PGlite ni dossier « lohn ».

## Corrections K-REVUE-3, refus léger de dbd79 (23:27Z) : D6, D7, D8, R6–R10, classe A
- Classe A (23:01Z) : les 3 bancs signalés (p002-ist-formular-schliesst, p002-zeiten-erfassen-ziel, teamfil-anhang-doppeltipp) passent par `_browser.js`, qui fait `createServer` de vite. Avant dbd79, un serveur vite n'était pas un site natif : ils étaient absents de 6ea29, 8ed1 et 418a. Depuis D4 (dbd79), ils sont « scan », i-garde.
  - Banc : natif-ausschluss-1219 (4) lit la classe A de `docs/c3/serveur-bouchon-1219-bancs.txt` sur une réf. git NOMMÉE (`origin/c3/serveur-bouchon-1219`, ou `NATIF_SERVEUR_REF`). Chaque banc présent dans l'arbre doit être au .json, sinon ROUGE avec son nom. Un nom de paie est exclu par le nom et seulement compté.
- D6 : une commande en CHAÎNE est refusée quand elle nomme esbuild, rolldown ou rollup en position de mot (avec ou sans npx, avec ou sans chemin). Cela couvre exec et execSync, l'option `shell`, et `sh|bash|… -c "…"`.
  - Faux positif déclaré : `exec("git grep esbuild")` est refusé. La forme fichier, `execFile("git", ["grep", "esbuild"])`, reste libre.
  - Limite : alias, variables `$X` et `eval` du shell ne sont pas décidés.
- D7 : le service esbuild n'est admis que si deux conditions tiennent.
  - (1) L'appelant est le chemin RÉEL d'un `esbuild/lib/main.js` que la garde a enveloppé (inscrit par natifHuelle avec la version du paquet).
  - (2) Les args sont exactement `["--service=<version>", "--ping"]`.
  - Contre-épreuve : un appelant forgé par `vm.runInThisContext` (faux main.js), d'autres args ou une autre version sont REFUSÉS.
  - Limite : un vm qui reprend le chemin réel exact ET les args exacts lance le service. Le service ne parle que son protocole stdin, et tout build passe par l'API enveloppée.
- D8 : les API child_process asynchrones ne lèvent plus un refus (paie, PGlite, natif, ni celui de gardeKind).
  - exec / execFile avec callback : le refus arrive par le callback au tick suivant.
  - Sans callback, spawn et fork : ils rendent un ChildProcess qui émet « error ».
  - L'original n'est pas appelé. Une erreur d'argument (TypeError) reste levée.
  - L'enveloppe reste la plus extérieure : une couche posée plus tard (setup-paie-wache) est ré-enveloppée à l'affectation (accesseur sur child_process).
  - Le ChildProcess rendu n'a ni stdout ni stdin (déclaré).
- R6 : le binaire natif (`node_modules/esbuild/bin/esbuild`, `node_modules/@esbuild/*/bin/*`) ne se lit ni ne se copie (lecture, open, copie, cp). Le refus porte sur le nom, puis sur le chemin réel d'un lien (journal « natif-binaire-lecture »).
  - Limite : un lien DUR n'a pas d'autre nom à juger.
- R7 : l'afterAll de natif-garde efface `r1-out.js`.
- R8 : le serveur vite de natif-garde a un `cacheDir` propre (`<T>/vite-cache`), effacé seul. T n'est jamais effacé en récursif, à cause du faux pglite. `scan/.vite` absent est vérifié.
- R9 (outil) : `bin\/vite(?:[^a-z]|$)`. « bin/vite » en fin de ligne, suivi d'un guillemet, et « bin/vite-node » sont pris ; « .bin/vitest » ne l'est pas. 6 bancs sortent de la liste, car leur seule prise était `.bin/vitest`.
- R10 : un createReadStream refusé rend un flux détruit qui émet « error » au tick suivant. Aucun throw synchrone, rien n'est ouvert.
- Mutants nouveaux : E (D6), G (D7), H (D8), L (R6), M (R10), U (R9).

## Étape 2 — après RELU-OK de 56d6266fca (COORD3 23:53Z) : R12, R20, R21, bannière, serveur D4
- Fusion en avant de natif-garde 96598a8071 (D6, D7, D8, R6–R10) dans natif-bouchon.
- R12 : `importNamen` ôte les commentaires `/* … */` et `// …` dans les accolades (`import { … }` et `export { … } from`). Avant, un commentaire cassait le build par MISSING_EXPORT : l'échec était bruyant, pas une fuite.
  - Limite : un commentaire qui contient un guillemet ou un « ; » avant les accolades n'est pas pris par le motif de l'import (même effet bruyant).
  - Banc natif-bouchon (R12) + mutant Q.
- Bannière après minification, MESURÉE ici (NATIF_PAKETE : rollup 4.53.3, @rollup/plugin-terser 0.4.4, esbuild 0.25.12) :
  - esbuild `minify: true`, et aussi avec `legalComments: "none"` : bannière PRÉSENTE (esbuild la pose après la minification).
  - rollup + terser, AVANT correction : bannière ABSENTE. Rollup n'a pas de postBanner, et terser ôte `banner` (par défaut, comme avec `comments: false`).
  - Correction : un greffon de SORTIE posé en DERNIER remet la bannière après tout renderChunk. Après correction : PRÉSENTE dans les deux cas.
  - Sourcemap : la ligne ajoutée n'est pas cartographiée (déclaré).
  - Banc natif-bouchon (R20) + mutant P. Le test demande rollup + @rollup/plugin-terser dans NATIF_PAKETE, sinon NON PROUVÉ (skip).
- R20 (écriture par fs) : en mode bouchon, le code du banc peut encore écrire lui-même par fs (generateBundle, ou write:false puis fs.writeFile).
  - CHOIX : pas de garde fs des écritures. Toute sortie bouchonnée porte la bannière, en tête et après minification.
  - Une garde partielle des écritures (writeFile, createWriteStream, rename, copyFile, cp, mkdir, fd…) donnerait une fausse assurance.
  - Ce qui protège dist : le build factice se fait SANS --import ni NATIF_MODUS. Il réécrit dist en entier, sans mode bouchon.
- R21 : avec pool « threads », le worker vitest est la racine. Un fils du banc devient donc un fils DIRECT et garde le mode bouchon. Il reste couvert par D1 (a) : aucun build écrit en mode bouchon.
- Serveur D4 du banc natif-bouchon : un serveur vite en middlewareMode, sans port ni navigateur, dans T/scan (os.tmpdir()). Le scan y est refusé par la garde. À la fusion dans le train 6, le json serveur régénéré le classera.

## LIMITES (récapitulatif après le RELU-OK K-REVUE-3 de 96598a8071, 00:45Z)
- R1 : un lanceur suivi du nom NU passe la garde des fils : `env`, `nice`, `nohup`, `timeout`, `xargs`, `stdbuf`, `time`, `setsid`, `ionice`, `taskset`, `sudo` + `esbuild`.
  - Sous `npm run`, `.bin` est dans le PATH : le binaire Go d'esbuild tournerait alors sans garde.
  - rollup et rolldown sont en JS : lancés ainsi, ils héritent de la wache par NODE_OPTIONS, donc de la garde.
  - Un CHEMIN vers le binaire est refusé (`.bin/esbuild`, `esbuild/bin/esbuild`, `@esbuild/*/bin/esbuild`).
  - Compte fait le 20.12 vers 01:00Z, avec la pathspec de paie complète, sur src et scripts : `git grep -nE '(env|nice|nohup|timeout|xargs|stdbuf|setsid|ionice|taskset|sudo)[^a-z]{1,6}(esbuild|rolldown|rollup)'` donne 0 ligne. Aucun vrai banc n'est concerné.
- R2 : une copie du binaire par un fils shell (`cp`, `install`, `dd`) échappe aux hooks fs, comme le lien dur.
- R4 : le Symbol MARKE de l'enveloppe child_process peut se forger. Cela rend seulement le refus SYNCHRONE (throw) au lieu de passer par le callback ; aucune garde n'est contournée.
- R5 : natif-garde fait 29/29 avec esbuild (NATIF_PAKETE), et 28 + 1 skip sans esbuild (D7, NON PROUVÉ au dépôt).
- Limites déjà déclarées, gardées :
  - chaînes shell : alias, `$X`, `eval` ;
  - service esbuild : un vm qui imite à la fois le chemin réel exact de lib/main.js et les args exacts ;
  - binaire : un lien DUR ;
  - le ChildProcess d'un refus n'a que des tubes vides ;
  - `exec("git grep esbuild")` est refusé (faux positif).
- R3 : le test 4 de natif-ausschluss lit la liste serveur D'ABORD dans l'arbre. La réf nommée (`origin/c3/serveur-bouchon-1219` ou `NATIF_SERVEUR_REF`) n'est qu'un repli. Sans l'un ni l'autre, le test est ROUGE. Contre-épreuves au banc.
