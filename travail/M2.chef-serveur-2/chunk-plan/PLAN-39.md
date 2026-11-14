# PLAN COURT — lot chunk-plan du 39 (M2.chef-serveur-2, 14.11 03:45Z ; jeton M4 …rgkb)
Base : a/train39b-1113 @bfb0ff2e17 (contient la prod du 38 d1566eb86a). Mesure LOCALE (worktree jetable, rien de poussé), build factice.
## État
- 140 fichiers = borne MAX_ASSETS 140 (public/sw.js) : 127 js + 1 mjs + 8 css + 4 pdf. Aucune place libre : hotfix perf 2 (+2) et D15 fzteam (+1) sont bloqués.
- 14 morceaux « *.demodata » (src/lib/demo/*.demodata.js), 17,3 Ko gzip en tout, chargés seulement par le semis de démo (src/lib/demoWeltOktober.js) et un par App.jsx l.1450 (hostMagazine). Aucun n'est dans index.html.
## Proposition
- UN groupe « demodata » dans scripts/lib/chunk-plan.mjs, priorité 5 (APRÈS geteilt-spaet, priorité 10 : il ne prend que les restes, rien du démarrage ni du partagé). 1 ligne REMPLACÉE (celle de geteilt-spaet, la règle est ajoutée sur la même ligne), 0 insérée.
## Essai (local) : mesuré
- 140 → 127 fichiers : 13 PLACES LIBRES. Le morceau demodata : 11,8 Ko gzip (au lieu de 17,3 en 14 fichiers).
- index 144 462 → 144 466 o gz, geteilt 1 272 639 → 1 272 640, geteilt-ma 81 432 → 81 434, geteilt-spaet 303 925 → 303 930 : INCHANGÉS. Total JS gz 5 304 807 → 5 299 351 (−5,4 Ko).
- Le morceau demodata n'est appelé que par App (import dynamique, hostMagazine) et demoWeltOktober : hors démarrage.
- Lecteurs node de chunk-plan.mjs / vite.config.js / MAX_ASSETS / dist / demodata (blanche.mjs : 30 propres, 53 navigateur) : 29/30 verts, 0 sortante. Le rouge : r35-chunk-gruppen ① ÉPINGLE la liste exacte des groupes (sans demodata) → il faut une épingle RÉÉCRITE DÉCLARÉE : la liste + "demodata", l'ordre des priorités tenu, et un test du motif (un demodata oui, src/lib/rechte.js non). Aucune assertion retirée.
## Fichiers et lignes
- scripts/lib/chunk-plan.mjs : 1 ligne remplacée (jeton donné).
- src/__tests__/r35-chunk-gruppen.test.js : épingle ① réécrite déclarée (2 lignes remplacées) → ton OUI.
## Risque
- Faible : rien du démarrage ne bouge (mesuré). Le premier semis de démo charge 11,8 Ko d'un coup. Les 53 lecteurs navigateur (nav37/37b) sont à jouer avant le BON, et nav37 mesure le démarrage MA et la démo.
## Ordre
1. OUI de M4 sur l'épingle r35 ①. 2. Branche m2/chef-serveur-2-chunkplan-39-1114 depuis a/train39b-1113. 3. Commits, lecteurs node, puis les 53 navigateur par nav37/37b. 4. BON à chef-37 (copie M4, M5) avant le gel.
