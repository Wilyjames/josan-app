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
- readdir / opendir (sync, callback, promises) et rm récursif d'un dossier « lohn » : REFUS, jamais de filtre ;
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
- `src/__tests__/bank-wache-revue-1219.test.js` (29) : chaque refus, dans le worker ET dans un fils (env hérité et `{}`) ; prédicat ⊇ setup-paie-wache et ⊇ copie stricte ; parité avec la garde PGlite de garde-pglite-1219 (cc7d56f9be).
- Mutants (worktree jetable, jamais poussé) : sans (a) 1 rouge, sans (b) 18, sans (c) 4 — UTC et Europe/Berlin.

## Limites (déclarées)
- Un processus lancé par un binding interne (`process.binding('spawn_sync')`, addon natif) ou par un intermédiaire qui retire NODE_OPTIONS (`env -u NODE_OPTIONS node …` sans `--import`) n'est pas gardé.
- BINAIRES NATIFS (réponse à COORD3 21:06Z, point 3) : esbuild (Go) et rolldown, le bundler de vite 8.1.4 (Rust), lisent les fichiers sources EUX-MÊMES, sans passer par le fs de node. NODE_OPTIONS ne les suit pas, et la wache ne voit pas ces lectures. Un banc peut donc leur faire lire un fichier de paie, si le graphe d'imports de ce qu'il bâtit en contient un. Recensement sur l'essai (noms) : 61 bancs appellent esbuild.build/rolldown/rollup (surtout les bancs *-chromium qui bâtissent un composant de src) ; 34 bancs lancent un build vite (dans le banc ou dans un fils). Correctif proposé (lot à part) : la wache enveloppe esbuild.build/context et vite build avec un plugin onResolve/onLoad (filtre /.*/) qui refuse istGesperrt et PGlite par le chemin résolu, avant la lecture native.
- La détection de « lohn » est par le nom ; un contenu de paie sous un nom neutre n'est pas vu (comme toutes les gardes).
