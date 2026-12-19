# K-WACHE-FILS (C3, 19.12.2026, train 6) — la wache des bancs garde aussi les processus fils

Outillage des bancs, pas l'app : aucune clé, 0 fichier d'app touché, dist identique (noms et tailles).

## Le module
`scripts/bank-wache.mjs` : module UNIQUE, versé dans le dépôt à la place de la « copie locale stricte » du scratchpad.

```
BANK_AUSSCHLUSS='**/*[lL][oO][hH][nN]*/**,**/*[lL][oO][hH][nN]*' PAIE_GARDE_JOURNAL=<scratchpad>/journal.ndjson \
TZ=<UTC|Europe/Berlin> node --import ./scripts/bank-wache.mjs node_modules/.bin/vitest run <banc> --maxWorkers=1
```

Refus (avant toute lecture, par le NOM seul ; exception + ligne au journal, jamais de contenu) :
- `istPaie(p) || /lohn/i` sur le chemin ENTIER (brut, %-décodé, URL file:// convertie, résolu), migrations comprises ; exceptions : les 2 chemins EXACTS de la règle 13:18Z, sans « . » ni « .. » ;
- readdir / opendir (sync, callback, promises) et rm récursif d'un dossier « lohn » : REFUS, jamais de filtre. Avec `{ recursive: true }` (K-REVUE-3 D1), la wache descend d'abord par le readdir NON récursif : chaque sous-dossier est vérifié AVANT d'être listé, le 1er dossier « lohn » ou PGlite lève, et l'original récursif n'est appelé que si tout le sous-arbre est permis (même descente pour rm récursif) ;
- cpSync / cp / promises.cp (K-REVUE-3 D2) : la source racine est vérifiée, puis un `filter` injecté LÈVE pour chaque source refusée (il chaîne le filter fourni) : rien n'est copié depuis un dossier « lohn » ;
- liens symboliques (K-REVUE-3 R4) : après le test du NOM, le chemin RÉEL (realpathSync.native, résolution de nom sans contenu) est jugé aussi, pour la lecture, le listage et la copie (cp avec dereference compris) ; la descente récursive suit un lien qui mène à un dossier (avec une mémoire des chemins réels contre les boucles) et juge un lien qui mène à un fichier ;
- glob / globSync / promises.glob (K-REVUE-3 R1) : glob avale l'erreur d'un readdir refusé. La wache rend le refus VISIBLE : si un refus a été compté dans le fil pendant l'appel, l'appel lève ;
- `@electric-sql/pglite` : à la résolution (spécifieur, ou URL résolue), au chargement, et à toute lecture / ouverture / listage sous `node_modules/@electric-sql/pglite` ;
- les imports natifs d'un module de paie (hook de résolution) ;
- git grep / show / … et grep / rg visant la paie (gardeKind commun, pathspec stricte).

Transmission :
- (a) `process.env.NODE_OPTIONS` reçoit une fois `--import <wache>` (l'existant gardé) ; revérifié avant chaque lancement sans env ;
- (b) spawn, spawnSync, execFile, execFileSync, fork, exec, execSync et process.execve : un env EXPLICITE (même `{}`) reçoit en plus la wache et `PAIE_GARDE_JOURNAL` ;
- (c) worker_threads : execArgv (explicite ou hérité) reçoit la wache ; un Worker eval commence par l'import de la wache ; un env explicite est complété.

Aucun interrupteur : aucune variable d'env ne coupe la garde (pas de « modus laden »).

## Bancs
- `src/__tests__/wache-fils-1219.test.js` (42) : (i) lecture de `…/xLohnY.js` (inexistant) refusée dans le fils, 7 lanceurs ; (ii) PGlite refusé à la résolution ; (iii) env `{}`, execve, variables « d'arrêt » sans effet ; (iv) petit-fils et arrière-petit-fils ; (v) fils neutre ; (a) racine sans NODE_OPTIONS (`env -u`) ; (c) Workers ; journal avec le pid du fils.
- `src/__tests__/bank-wache-revue-1219.test.js` (51) : chaque refus, dans le worker ET dans un fils (env hérité et `{}`) ; prédicat ⊇ setup-paie-wache et ⊇ copie stricte ; parité avec la garde PGlite de garde-pglite-1219 (cc7d56f9be) ; section 5, récursion (K-REVUE-3 D1/D2/R1) : 16 formes sur un parent neutre qui contient un dossier « lohn » SYNTHÉTIQUE, dans le worker ET dans un fils, plus un témoin neutre. Mutants : sans D1 9/46 rouges, sans D2 6/46 (UTC et Berlin) ; section 6, liens symboliques à nom neutre (R4) : 4 cas + témoin, mutant sans realpath 4/51 rouges.
- Mutants (worktree jetable, jamais poussé) : sans (a) 1 rouge, sans (b) 18, sans (c) 4 — UTC et Europe/Berlin.

## Mesure d'impact (essai 8246c9bf7d, sous bank-wache, UTC et Europe/Berlin)
170 bancs lancent node / vitest / Worker. Écartés avant lancement : 54 liste PGlite (K-GARDE-ABS), 51 pré-grep 13:58Z, 5 « paie » par nom, 15 serveur / navigateur, 18 staging / déploiement. Lancés : 64, verts : 45. Rouges : 19.
Aucun banc d'un autre lot n'est corrigé ici ; les corrections iront dans un lot séparé, après relecture.

### 5 vrais trous bouchés (un fils ou le chargeur touchait la paie)
- `src/__tests__/r355-css-kommentare-build.test.js` : import « ./lohn.js » refusé (pile vite loadAndTransform).
- `src/__tests__/vt2609/welt/dispo-lauf3-klasseur.test.js` : fils `scripts/dispo/lauf3-woche-klasseur.mjs` importe ./woche.js et ./lohn.js.
- `src/lib/__tests__/r3637a-sentinelle-ma-schreibt-nicht.test.js` : fils `node -e` importe ./lohnarten.js, ../lib/lohnEntscheide1111.js, ../modules/lohn/lohnGruppeQuelle.js, ./lohnKontoProfile.js.
- `src/lib/vernetzung/__tests__/stufe-v1.test.js` : git grep sans pathspec de paie (l.71) ; fils `docs/ablaeufe-1217/vernetzung-bauen.mjs` lit docs/ablaeufe-1216/dissection/lohn/DL.json.
- `src/lib/zwilling/__tests__/jumeau-fonctions-1216.test.js` : fils `scripts/adapt-jumeau-1216/entsprechung.mjs`, fdir liste src/modules/lohn/ (listage refusé, n°41).

### 3 bancs qui lisent eux-mêmes la paie (refus de setup-paie-wache, déjà rouges) — NON PROUVÉ (paie)
- `src/lib/__tests__/n429-ein-feld-geaendert-zwei-schluessel-geschrieben.test.js` (src/lib/lohnsaetze.js, l.62)
- `tests/ablaeufe-1216/katalog-banc.test.mjs` (docs/ablaeufe-1216/dissection/lohn/DL.json ; et son fils katalog-bauen.mjs)
- `tests/ablaeufe-1216/vernetzung-banc.test.mjs` (même fichier)

### 2 bancs-serveurs (serveur vite dans un fils) — NON PROUVÉ, déclarés
- `src/modules/planspiel1215/__tests__/maquette-sichtbar-1218.test.js`
- `src/modules/planspiel1215/host/__tests__/visuel-1219-browser.test.js`
Lancés vers 21:15Z sous bank-wache ; serveur tombé au démarrage (listage scripts/k3-perf-lohn refusé), 0 écran, 0 capture.

### 9 rouges anciens (0 refus ; « avant » = même wache moins le bloc (b), même résultat)
c2-langue/pruefen, c2-inventar-outils-1219, lauf4/banc-spielen, lauf4/joubar, lauf4/woche3, w2-datenschicht, planspiel1215/lesen/katalog1217, verwaltung/helfer-standard-meldung-10, tests/ablaeufe-1216/d5bis-autonomie.

## Limites (déclarées)
- Un processus lancé par un binding interne (`process.binding('spawn_sync')`, addon natif) ou par un intermédiaire qui retire NODE_OPTIONS (`env -u NODE_OPTIONS node …` sans `--import`) n'est pas gardé.
- BINAIRES NATIFS (réponse à COORD3 21:06Z, point 3) : esbuild (Go) et rolldown, le bundler de vite 8.1.4 (Rust), lisent les fichiers sources EUX-MÊMES, sans passer par le fs de node. NODE_OPTIONS ne les suit pas, et la wache ne voit pas ces lectures. Un banc peut donc leur faire lire un fichier de paie, si le graphe d'imports de ce qu'il bâtit en contient un. Recensement sur l'essai (noms) : 61 bancs appellent esbuild.build/rolldown/rollup (surtout les bancs *-chromium qui bâtissent un composant de src) ; 34 bancs lancent un build vite (dans le banc ou dans un fils). Correctif proposé (lot à part) : la wache enveloppe esbuild.build/context et vite build avec un plugin onResolve/onLoad (filtre /.*/) qui refuse istGesperrt et PGlite par le chemin résolu, avant la lecture native.
- Formes callback (readFile, readdir, opendir, cp, rm, glob… avec callback) : le refus est LEVÉ en synchrone, à l'appel, au lieu de passer par le callback (K-REVUE-3 R2). Le refus a bien lieu avant toute lecture ; seul le canal de l'erreur diffère.
- statSync / lstatSync / existsSync / accessSync sur un chemin « lohn » passent (K-REVUE-3 R3) : ils ne rendent que des métadonnées du NOM (existence, taille, dates), jamais de contenu. Non refusés, pour ne pas casser les gardes d'import qui testent l'existence.
- glob : le refus devient visible, mais APRÈS le parcours. Les dossiers « lohn » ne sont jamais listés (le readdir est refusé), et les entrées déjà rendues avant le refus restent des noms neutres.
- La détection de « lohn » est par le nom ; un contenu de paie sous un nom neutre n'est pas vu (comme toutes les gardes).
