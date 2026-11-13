# PROCÉDURES (celles qu'A applique aujourd'hui)

Variables : `REPO` = clone de josan-app ; `OUT=$PASSATION_OUTILS` ; `U="env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY"`.

## Bus
- Écrire : `BUS_DIR=<bus> node outils/bus.mjs ecrire --de A --a <dest> --type INFO|DEMANDE --lot <lot> --prio haute|normale|urgente --sujet "…" --corps <fichier.md>`. Ensuite, dans une boucle de 5 essais : `git pull -q --rebase && git push -q origin HEAD:coord/bus-1111`.
- Lire : `node outils/bus.mjs lire --moi A` ; `voir --id <id>` ; `ack --moi A --id <id>`.
- Registre : ajouter une ligne `- HH:MMZ A : …` à registre/jetons.md à chaque décision ou geste en prod.

## Mise en prod d'un express ou d'un train (le GO vient d'A.chef-train, avec un hash)
1. `git fetch` ; ne poser QUE le hash donné. Puis vérifier :
   - `git merge-base --is-ancestor <prod> <hash>` ;
   - 0 signature : `git log --format=%B <prod>..<hash> | grep -ciE 'co-authored-by|claude-session'` doit rendre 0 ;
   - wc App.jsx/styles.js/roles.js = 22520/21440/1901 ;
   - les migrations neuves (`git diff --name-only --diff-filter=A <prod> <hash> -- supabase/migrations`) sont DÉJÀ posées en prod (md5 identique au fichier posé).
2. Si A.chef-train n'a pas tout joué : `ERZEUGEN=1 $U npx vitest run src/__tests__/gate-sweep.test.js`, puis `$U bash outils/kette.sh $REPO <logdir>`. Les 2 portes doivent rendre 0 :
   - `liens.mjs --plan --controle` ;
   - `refus-motif-leer.mjs`.
3. `npm run build` (assets ≤ 140, on ne monte jamais la borne).
4. Bancs : `$U npx vitest run $(cat outils/x31b-bancs.txt) src/__tests__/hotfix-* <tests changés> <TOUS les lecteurs des fichiers touchés (grep)> src/modules/diagnose src/__tests__/wortlaut-* src/__tests__/v10.loi* src/lib/__tests__ src/__tests__/rechte* src/__tests__/design* src/__tests__/banc-ohne-prod --maxWorkers=4`.
   Tout rouge doit être prouvé PRÉEXISTANT (rouge aussi sur la prod), sinon on corrige avant.
4 bis. OBLIGATOIRE à chaque train et à chaque express, en vigueur à partir du train 37 (le 36 a joué la suite entière en parties A, B, C + les 340 PGlite) : `node scripts/train/lecteurs-complets.mjs <tête de prod> <tête candidate> --bus <bus> --sortie lecteurs.txt` (outil de m2/s-methode-1113 jusqu'à sa fusion). On joue TOUTE la liste, sous le piège ; si la liste dépasse 80 % de la suite, on joue la suite entière. Le RENDU et le GO citent le md5 qu'il imprime. Un banc de la liste non joué = pas de GO. Le choix des lecteurs « à la main », par nom de fichier, ne suffit plus (régressions du 36, 13.11).
5. `git add -A docs src/diagnose/gate-sweep.json` → commit A → `git push origin HEAD:coord/train-ecrans-5`.
6. `npm run deploy:beide` (staging puis prod). Ensuite, les 3 URL doivent servir le nouveau bundle : `curl -s <url>/ | grep -o 'index-[A-Za-z0-9_-]*\.js'` sur https://josan-cockpit.de, https://www.josan-cockpit.de et https://josan-app-staging.josan-cockpit.workers.dev.
7. Journaux : `node outils/err24.mjs production 0.25`. Anon : `node outils/rest.mjs` / `anon-profiles.mjs` doivent rendre 401.
8. Bus INFO à tous + ligne de registre.

## Migration (après le OUI d'A.mig, dans SON ordre de pose)
`cd $REPO && node scripts/v10/balayage/migration-anwenden.mjs staging <fichier> --anwenden`, puis la sonde, puis la même chose en `production`. La sonde d'A.mig est lue avant et après. Elle rend rc 0. Jamais de réécriture d'une migration posée.

## Interrupteur (accord permanent du propriétaire)
- `node scripts/v10/balayage/sql-mondes.mjs staging "update public.app_config set value = value || '{\"<clé>\":\"<an|ein>\"}'::jsonb where key='read_from' returning value->>'<clé>' as v"`, puis la sonde de la fiche, puis la même chose en production. La valeur attendue (an ou ein) est celle que LE CODE lit : vérifier avec `git grep "<clé>"`.
- Ensuite : `err24.mjs production 0.3` après 15 min.
- En cas de problème, le retour : `update public.app_config set value = value - '<clé>' where key='read_from'`.
- Pour un lot de bascules, il y a outils/schalter-lot.cjs avec outils/LOTS.json (preuve avant/après, retour auto).

## Lecture seule de la base
`node scripts/v10/balayage/sql-mondes.mjs <staging|production> "<select …>"` (cwd = REPO).

## Hotfix sans src/ (exemple : le logo du 12.11)
- Une branche a/<nom> depuis la tête de prod ; seulement public/ ou desktop/.
- Lancer TOUS les lecteurs : `grep -rlE "<fichiers touchés>" src scripts --include=*.test.*`, puis `$U npx vitest run <liste>`.
- `npm run build` (le bundle ne change pas si src/ ne bouge pas). Commit A, push sur la branche, puis `git push origin HEAD:coord/train-ecrans-5` (avance rapide seulement) ; `npm run deploy:beide` ; curl des 3 URL et du fichier changé ; err24.
- Prévenir A.chef-train : le train suivant part de la nouvelle tête.

## Bancs navigateur (règle durcie le 12.11, décision (b) de 09:31Z)
- Seulement par vitest, dans un arbre qui contient la garde @6dfaaf9adb, avec env -u des 6 VITE_SUPABASE_*, le lanceur-piège (mur réseau) et le guetteur des IP de prod.
- Chromium (Playwright) sonde Google tout seul au démarrage, et rien ne l'en empêche. Ces sondes sont REFUSÉES par le mur, journalisées et comptées.
- Arrêt IMMÉDIAT si UNE connexion sortante est ACCEPTÉE (hors localhost), quel que soit l'hôte.
- Jamais d'URL réelle (staging ou prod). Jamais un script node qui lance Chromium hors de la garde (cas c-stat-08).
- Une 2e infraction de la même fenêtre = la fenêtre est arrêtée (exemple : M3.audit-gf).

## Rappels de battement (sur TON compte)
- La photo de passation d'A (trig_01SXKQY9R4mMjk4qKHnfQnCA) vit sur le compte A. Après le signal, M2 crée son propre rappel toutes les 30 min avec send_later.
