# Outil de mesure de l'app réelle (n°124, 20.12) — mesure seulement, 0 fichier src

Mesure l'app RÉELLE (build vite de production) sur la boot-bank R33 (PGlite, migrations appliquées sans lecture),
monde inventé 150 MA / 40 Baustellen (`bb/welt.mjs`), compte chefin, Chromium 390, Europe/Berlin. Aucun réseau.

## 1. Build (config d'origine, PAS celle du mode tout)
    env -u VITE_… NODE_ENV=production VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank \
      VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_ANON_KEY=bidon \
      npx vite build --outDir <dist> --emptyOutDir
Pour un profil lisible (fichier:ligne) : ajouter `--minify false --sourcemap true`.

## 2. Lancement (mode tout : woche.js dans welt.mjs) — installer les 6 fichiers de 4329c91461, lancer, les retirer
    PAIE_ECHT=1 PAIE_EXEC_1220=1 PAIE_TOUT_1220=1 TZ=Europe/Berlin ZZ_DIST=<dist> ZZ_OUT=<sortie.json> ZZ_FAELLE=P,P1,P2 \
      node --import ./scripts/bank-wache-paie-exec.mjs scripts/zz-prof/app.mjs
Cas (`ZZ_FAELLE`) : `P` = prod réelle n°130 (`daten/karte-echt.json` = CLES-PROD-1330.tsv an/ein/aus + n°109-112 + R3,
+ dates_berlin_cache + wochenplan_v2_unten + v2_perf + les 6 clés n°130) ; `A`/`B`/`C`, `echt`, `aus`… voir `const F` dans app.mjs.
Le monde est RECONSTRUIT à chaque session (sinon la 1re session modifie la base et les suivantes ne peignent plus le plan).

Sortie par session : connexion → app visible (tApp, tâches longues), Wochenplan (visible = « Baustelle 1 » peint),
« Analyse der Woche » et ses 3 blocs, Lage (+ temps et nombre de requêtes PGlite), Leitstand. « ruhig » = 1 s sans tâche longue.

## 3. Profil CPU (build non minifié + sourcemaps)
    ZZ_PROF=1 …          → daten/prof-lage.{cpuprofile,cov.json,react.json}   (clic Lage → calme)
    ZZ_PROF_ACCUEIL=1 …  → daten/prof-accueil.{…}                            (Anmelden → app visible + 4 s)
    ZZ_DIST=<dist-prof> ZZ_WAS=lage|accueil node scripts/zz-prof/analyse-prof.cjs        (Q=<regex> : appels filtrés)
Top propre / inclusif (fichier:ligne via sourcemaps), nombre d'appels (precise coverage), rendus (crochet React DevTools).
L'instrumentation gonfle les absolus ; les proportions tiennent.

Règles : aucune paie lue (seulement des noms de fonctions dans un profil), aucune donnée réelle, ne rien committer d'autre.
