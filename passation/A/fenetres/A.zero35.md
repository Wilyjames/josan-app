# A.zero35 — fenêtre d'A.chef-lib — 12.11

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre de A.chef-lib (session_016ocQJb7jWixiJbn1AGmK8s) pour le train 35 (demande d'A.chef-train …s8z4).
- Seul auteur de la branche a/zero35-1112 @588f958a54 (base dce4e2e9b2) et de cette fiche.

## FAIT
- Patch A.u-app3 (…s4jj) posé tel quel : r1-nachzug-szenen ② (mémoire par porte), r35 « Matrix = Code » (PAARE à la collecte). expect 18/16 inchangés, délais inchangés.
- perf-double (m3/perf-double-1111 @d0b2722f29) posé : eigenVorab.js, kvEigen.js, supabase.js (14+/14−, sur lignes existantes). Banc renommé en src/__tests__/m3-perf-double-1111/lecture-double.test.js : 3 rouges sans patch, 7/7 avec.
- vite.config.js l.15 : r35 + schreibmatrix-dispomsgs dans ZEITBAENKE.
- Preuves : 7 fichiers avant 48/49 → après 49/49 (+ lecture-double 7/7) ; ZEITBAENKE 31/31 (sans le banc navigateur) ; lecteurs 481/481.
- Push a/zero35-1112 ; merge-tree avec origin/a/train34-1112 @35505011a9 propre. RENDU à A.chef-lib.

## EN COURS
- Rien.

## À FAIRE
- Rien pour cette fenêtre.

## J'ATTENDS
- Le verdict d'A.chef-lib / A.chef-train sur la montée au 35.

## Pièges connus
- bus.mjs : lancer avec BUS_DIR=<worktree du bus>, sinon « spawnSync git ENOENT ».
- Le projet zeitbaenke dure ~27 min ; il contient dispoteam-modern-browser (Chromium) : à exclure (--exclude '**/*-browser.test.js') sous la règle AUCUN navigateur.
- dat-dateien-perf-pglite « CONSTAT : 60 empreintes » a rougi une fois sous charge (11,9 s), vert seul et vert au projet complet.
- La base a/train34-1112 avance pendant le lot : a/zero35-1112 est sur dce4e2e9b2, 21 derrière, sans conflit.

## Règles
- rm -rf dist à chaque reprise ; vitest en liste explicite précédé de env -u des 6 VITE_SUPABASE_* ; aucun navigateur, aucun build, aucun geste staging/prod.
- Commits sans attribution ; pas de PR, stash, force-push ; main, App.jsx, styles.js, roles.js, BEWEIS/DREHBUCH/ORAKEL/WELT-DUMP : jamais.
- src/lib et supabase.js : modifier SUR une ligne existante, jamais d'insertion au milieu.

POINT D'ARRÊT : fini
