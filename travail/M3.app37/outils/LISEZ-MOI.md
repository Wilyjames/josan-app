# Liste blanche transitive (M3.app37, 13.11) — 2 étapes, lancées depuis la racine de l'arbre à tester
1. node blanche.mjs <liste.txt> <surs.txt> <autres.txt>
   Un banc est SÛR si ni lui ni sa fermeture d'imports relatifs (import, import(), require, new URL(…)) ne contient
   /playwright|puppeteer|chromium|google-chrome|chrome-headless|CHROME_PATH|CHROME_BIN|pw-browsers|page.(goto|waitFor|click|evaluate)|child_process|spawn(|spawnSync|execSync|execFile|execa|launch(/.
   On ne descend pas dans le code de l'app (src/ hors __tests__, fichiers .js/.jsx) ; on descend dans scripts/ et les aides de bancs. Profondeur : sans limite.
   autres.txt : banc<TAB>fichier: motif trouvé.
2. Pour les « autres » dont le motif est un PROCESSUS (child_process, spawn, exec…) : node proc-revue.mjs <proc.txt> <revus-surs.txt> <nav-possible.txt>
   Il suit en plus les chemins littéraux de scripts (« x.mjs », « y.sh ») cités dans le banc et ses aides. Si aucun ne mène à un nom de navigateur → revu sûr.
3. Final à jouer : surs.txt + revus-surs.txt, puis travail/outils/filtre-transitif.mjs --propres, puis vitest list --filesOnly (même nombre).
   Le reste (motif navigateur + nav-possible) → M2.nav37.
