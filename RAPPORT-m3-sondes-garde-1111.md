# RAPPORT m3/sondes-garde-1111 (M3.chef-perf, 12.11.2026)
Base : la 33a @07932fa883 (elle contient la garde @6dfaaf9adb). Tête de travail : 6a3e10c424.
Périmètre : 88 scripts navigateur de scripts/css-mobil et scripts/maquette, ceux qui contiennent .launch( / launchPersistentContext / connectOverCDP. Fichiers touchés : ces 88 (une ligne de porte chacun ; plus 2 lignes SONDE_BASIS pour 6 scripts maquette), scripts/sondes-garde/**, src/__tests__/sondes-garde/**. Rien dans src/lib/**, ni dans la garde, ni dans vite.config.js, App.jsx, styles.js ou roles.js.

## Preuves
- Arbre : `git merge-base --is-ancestor 6dfaaf9adb HEAD && echo GARDE-OK` → GARDE-OK.
- Sentinelle, sans navigateur : `env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING npx vitest run src/__tests__/sondes-garde/sonde-lauf.test.js` → 6/6. Elle vérifie que :
  - les 88 scripts commencent par la porte ;
  - aucun n'utilise executablePath ;
  - aucun ne lance de vite enfant hors SONDE_BASIS ;
  - la règle refuse chaque condition manquante, y compris le proxy du conteneur sur 127.0.0.1, qui n'est pas le piège ;
  - **lancé par node, un script sort en erreur avant tout navigateur** (mjs, cjs, maquette), avec en plus un proxy mort et PLAYWRIGHT_BROWSERS_PATH introuvable.
- Essais sous le lanceur-piège M2 (m2/chef-profils-2-1111 @dbe02f51c0), commande :
  `PIEGE_LOG=… SONDE=<script> SONDE_ARGS=… scripts/profils-1111/lanceur-sur.sh npx vitest run src/__tests__/sondes-garde/sonde-lauf.test.js`
  - type A, mjs css-mobil, bureau-ziel-44.mjs : vert, **tentatives sortantes : 0** ;
  - type A, cjs css-mobil, ma-c2-suche.cjs : **tentatives sortantes : 0**. Le script conclut lui-même rouge (« rouges N » puis process.exit(1)), et le lanceur le rend rouge, comme prévu. C'est une mesure de l'écran MA Suche, pas un défaut du lanceur.
  - type B, maquette avec vite enfant supprimé, team-breiten.mjs : vert, **tentatives sortantes : 0**.
  - Type C (Chromium complet) : il n'en reste aucun dans le périmètre (sentinelle), et le lanceur refuse executablePath.
- dist/ supprimé après chaque course ; aucun chrome ne restait après chaque course.

## Hors périmètre / à décider par A
deploy-probe : jamais branché. v10, r363, ext*, hotfix4, recette, suche-module, r35 : porteurs à fixer. Ils restent interdits tant qu'ils ne passent pas par la porte.

## Lecteurs (zéro rouge)
Les 60 tests de src/ qui citent scripts/css-mobil ou scripts/maquette (hors la sentinelle) donnent 60/60 fichiers et 244/244 tests ; aucun navigateur. Avec la sentinelle, 61/61.
