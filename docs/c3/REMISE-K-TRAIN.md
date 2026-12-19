# REMISE K-TRAIN (compte 3) — 19.12.2026

Rôle : construire un train-essai par heure (ordre n°12). Ne jamais déployer, ne jamais ouvrir de PR.
Coordination : COORD3 = session_01UVC4SrQNvXY5Yq9PEzr1Yd (send_message). Format :
`K-TRAIN <PRÊT|POINT|BLOQUÉ> · branche @ sha · base · merge-tree … · diff … · bancs … · build factice … · reste`.

## État à la remise

- Prod : 1aa1542ff2 (ordre n°21).
- Train-essai 4 : `c3/train-essai-4` @78d2c61890 (poussé, ls-remote = local), base essai b4a16872f1. Dernier lot fusionné : empreintes-calculees @d05987f844 (aus-octet-global 13/13 UTC + Berlin).
  Rouges restants connus : kr3-quellen-lesung ① 9 (base calculée = tête du lot parent c3/r3-quellen-zeit-1219 @2410fdb56d, HORS essai ; même empreinte reçue sur essai + 2 lots r3 seuls, même avec le QuellenBand exact du parent → écart venu de l essai, rouge d outil, NON PROUVÉ ; à signaler à K-EMPREINTES/A5 : base = merge-base avec l essai), ziel-haus 1 (préexistant), simulation-profile.chromium sans résultat (25 min, 0 refus).
  Train-essai 5 : partir de c3/train-essai-4 @78d2c61890 si COORD3 le dit, sinon de la tête de l essai.
- Train-essai 5 (à faire par la fenêtre suivante), lots OK à ce jour :
  - c3/rouges-essai-d-1219 @9c2a7262fe — les 4 bancs pupitre-* : NON PROUVÉ (paie, sentinelle.js:253), ne pas lancer.
  - c3/krise-echt-1219 @287a587624 — partie PGlite NON PROUVÉ.
  - c3/ln-ruecklauf-1219 @deef18cbbe — migration 20261219693000 écrite seulement (appliquée par COORD2 à la pose) ; lancer son banc SQL STATIQUE (ln-ruecklauf-1219-sql), pas de PGlite.
  - c3/fiches-3-1219 @8a834c1460 — fichenIndex/schalterManifest de la base.
  - reprise/mz-namen-r0-1219 @c8adf9bfaf — banc anonym (ordre n°19).
  - c3/szenarien-echt-1219 @1e65ffdb75 — fichenIndex/schalterManifest de la base. (szenarien doit rester AUS : vérifier AUS à l octet.)
  - c3/fragilitaet-doppel-1219 @54208f4412 — clé fix: AUS, PGlite NON PROUVÉ.
  - c3/croisement-bestand-r48-1219 @36e0608add (OK A6 confirmé 13:43Z, remplace 8fe3b93f19, 25ada7d7d0 et 6df8f58d0f ; lancer ses bancs SEULS, ni en parallèle d un banc qui balaie src ni d une autre passe du même banc (son beforeAll efface le fichier temporaire de l autre passe) → UTC puis Berlin, l un après l autre : fichier temporaire EchtAnsicht.vorher-*.jsx) ; dossier-warum-parcours-chromium exclu, NON PROUVÉ (attrape).
  - c3/rouges-essai-c-1219 @5b5eb1543f (OK FINAL A6 13:43Z) ; n°114 (LohnabzuegeTab) et q9 ④ (woche.js) = NON PROUVÉ, à noter.
  - c3/gedaechtnis-reinheit-1219 @461a279e92 (OK FINAL A6 13:43Z).
  - Candidats annoncés 13:20Z, à prendre SEULEMENT avec l'OK final relayé par COORD3 : croisement-r6-r8 @1f42ff187d (OK FINAL A6 13:32Z ; migrations 683100 + 691900), croisement-r9-r4 @01ef4407af (OK FINAL 14:22Z, plus suspendu ; migrations 680000 + 681900 corrigée ; ses bancs PGlite NON PROUVÉ), lernen-ecran @e3aba14c0c (OK FINAL K-REVUE-2 14:22Z ; conflit plan.js avec r9-r4 → union, garder lernen_ecran ; lernen-1219.test.js identique des 2 côtés), mz01-hors-epingle SUSPENDU 14:40Z (76644a4c1d contient l empreinte figée mz01-aus-adef2cda20.json ; attendre le sha d A7, puis X1 d A9) (ancien OK A9 13:36Z ; CROISEMENT X1 avec croisement-bestand-r48 : bestand-r48-r49 ④ ROUGE → fusionner c3/croisement-r48-mz01-1219 (A9, sha à recevoir) APRÈS r48 et mz01, ne pas corriger soi-même), montages-c2-durci @77b2b62868 (OK FINAL A3 13:20Z), messen-echt @85c21c9239 (OK FINAL A5 ; migration 20261219684000 écrite seulement, NON PROUVÉE PGlite), lage-1219 @d3a156a007 (OK A5), r5-domaenen @505eca3ef8 (OK A9/A8), rouges-essai-b @a4e20f81d1 (OK FINAL A3 14:03Z, 25/25 ; ligne lot_fini PAS inscrite dans FILE-PROD → le dire dans le PRÊT ; bancs voreinstellung, ergebnis, zeit, prognose, r44, vsk-a sous wache stricte + journal ; messung-alles seulement s'il n'appelle plus messung-schalter-manifest.mjs, sinon NON PROUVÉ).
  - c3/docs-bancs-oublis-1219 @92e4397d63 (OK FINAL A3 13:41Z) : corrige le rouge simulation-n ② (2/2) ; stadt-ausnahme 5/5.
  - c3/team-ecran-1219 @0a26dc30e9 (OK FINAL A3 13:46Z ; ligne lot_fini en BESOIN chez COORD2, à dire dans le PRÊT) ; croisement-r48-team-v2 (A8) suivra — ne pas prendre l ancien croisement-r48-team.
  - vergleich-ng @7f888f3662 (OK FINAL A5, lot_fini fait) ; n91-euro @0e11dd01ad (OK FINAL A3).
  - welt-ohne-paie @7bcfa4d13e (OK FINAL A6 14:05Z, remplace 8ee845e784).
  - croisement-r48-team-v2 @fa126027cb (OK FINAL A6/A8 14:05Z) : CONFLIT sur EchtAnsicht.jsx avec l essai caf66bc093. Après résolution : vérifier que les lignes complétées sont toujours listées dans src/modules/v2/anschluss/__tests__/_echtKomplemente.js (sinon ajuster et le dire), puis relancer bestand-r48-r49, dossier-warum et team-ecran.
  - TOUJOURS exclure et écrire en toutes lettres dans le PRÊT : dossier-warum-parcours-1219-chromium = NON PROUVÉ (importe l attrape).
  - docs PRÊTES : c3/rouges-garde-1219 @aeeb7d67a9 (exclusion de 29 bancs : docs/c3/rouges-garde-1219.ausschluss.txt, à appliquer à toute suite) ; c3/c2-trancher-1219 @2631a1a596.
  - info-wert-echt @ae4bebcace (OK FINAL K-REVUE-2 14:24Z, 0 conflit avec l essai 662168f863).
  - teilbar-regel @273b18d2f8 (OK FINAL K-REVUE-2 14:26Z, clé fix:v2_teilbar_regel_1219) ; banc gesamt-1218 : 1 rouge préexistant qui appelle woche.js → NON PROUVÉ, à lister.
  - rouges-essai-d2 @5945bd6608 (OK FINAL A3 14:33Z, ordre n°28, base 662168f863) : t04 PROUVÉ ; NON PROUVÉ (paie / woche.js) déclarés : t33, wortlaut-374, modul-verhalten, agenten-axe, zeit-browser ④ ; montagen-browser ② vert sur l essai.
  - X1 = c3/croisement-r48-mz01-1219 @630eb37410 (OK K-REVUE-2 14:54Z) : contient r48 36e0608add + mz01 a112185a77 + essai b4a16872f1 → à prendre À LA PLACE de croisement-bestand-r48 et mz01 seuls (s'il n'est pas déjà dans le train 4) ; lot_fini BESOIN COORD2.
  - c2-recup @82f1365a7d (OK FINAL A6 15:04Z ; récupération des 55 lignes du compte 2 : 0 fichier d app, 10 bancs PROUVÉS, 0 migration).
  - ohne-id-null @46ed547357 (OK FINAL K-REVUE-2 15:06Z) ; exclure de la suite, NON PROUVÉ : c2-sans-kopie, c2-regles-ecran, echt-repli-kopie.
  - dossier-audit-3 @e6982d4111 (OK FINAL A9, COORD3 15:27Z ; fix:dossier_audit_3_1219). NE PAS prendre la branche prod a40fa78ada (hotfix séparé, décision COORD2).
  - entlastung-belegt @4d49005d09 (A3, concept:v2_entlastung_belegt_1219, OK K-REVUE-2, COORD3 15:30Z) : nouvelle fiche → fichenIndex ET schalterManifest à régénérer (scripts 2c01fd6ff6, une fois, commit séparé) ; versprechen-1219 : 1 rouge (reinheit l.105) déjà présent sur l essai.
  - experte @f2ffa5bf38 (K-EXPERTE, concept:v2_experte_1219, base essai b4a16872f1 + X1, OK K-REVUE-2, COORD3 15:46Z) : conflit EchtAnsicht.jsx et _echtKomplemente.js avec croisement-r48-team-v2 fa126027cb → fusionner experte AVANT team-v2 (entrées team-v2 APRÈS les 3 compléments K-EXPERTE) ; relancer ensuite team-ecran, experte-1219, bestand-r48-r49, dossier-warum-aus.
  - K-GARDE c3/k-garde-1219 @9510d13ad4 : NE PAS fusionner (en relecture). Trou : un worker_threads.Worker eval:true ou avec execArgv explicite ne reçoit pas le --import. La wache stricte locale a le même trou (pas de patch Worker) ; au train 4, aucun banc ne crée de worker_threads.Worker (grep), vitest tourne en pool forks (NODE_OPTIONS hérité, sonde prouvée). Refaire ce grep au train 5 : un banc qui crée un Worker = NON PROUVÉ pour la partie worker.
  - NE PAS poser : reprise/zwilling-vorrang-1219 (RÉSERVE), rouges-essai-a 5bb8f167b0 et ausf-echt (ATTENTE-C), ouverture-2, blatt-layout, croisement-r48-team (bestand-null seulement via croisement-bestand-r48).
  - Fusionner le sha relayé, pas la tête de branche (ex. oublis-outil a bougé après son OK).
- Réserve croisement-r48-dw 743f252a5f : LEVÉE (K-VERIF 13:09Z).
- Rouge simulation-n.chromium ② (stadt@390/@1280) : présent dans le train 4 (docs-bancs-oublis 852fb91abc) ; corrigé par docs-bancs-oublis @92e4397d63 au train 5.

## Règles (résumé, texte complet : REGLES-FENETRES-C3.md sur reprise/plan-1217)

- Paie intouchable : jamais ouvrir/lire/grep `lohn*` (icase), AbwesenheitenView.jsx, src/lib/woche.js, vertretungQuelle.js, lohnPruefung.js, maLohnSicht.js, `docs/schalter/lohn-*`.
- Pathspec obligatoire (12:06Z) sur git grep / diff / ls-files :
  `':(exclude,icase,glob)**/*lohn*' ':(exclude,icase,glob)**/*lohn*/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js'`
  (+ AbwesenheitenView/vertretungQuelle/maLohnSicht/lohnPruefung pour un grep de contenu). `git ls-tree` ne prend pas ces pathspecs : utiliser `git diff --name-only <arbre-vide> <rev> -- …`.
- ORDRE 27 (14:23Z) : quand l essai contient reprise/c-paie-scripts-1219e @2c01fd6ff6 (git merge-base --is-ancestor 2c01fd6ff6 <essai>), la garde de C est stricte (/lohn/i chemin entier + 2 exceptions) : on peut alors utiliser scripts/paie-garde*.mjs de l essai au lieu de la copie locale, et zwilling-fichen-index.mjs + messung-schalter-manifest.mjs de CETTE version redeviennent autorisés : régénérer UNE fois fichenIndex.json et schalterManifest.json au train (sous le surveillant, commit à part, --pruefen vert). Avant 2c01fd6ff6 : toujours INTERDITS. Encore à ne pas lancer : scripts/lib/paie-pfad.mjs (18 outils), localize-dates.cjs, welt.mjs.
- ORDRE 28 : rouges connus de l essai (à noter « connus », confiés à leurs fenêtres) : dossier-audit-1219 ④, wortlaut-374, t04-porte-kraftstoff, t33-ein-kapitel ; ROUGE-GARDE : agenten-migrationen-drei-entscheidungen, wortlaut-477-migrationen, w4-kv-eigen-adapter, st12b-schalter-schluessel, s01-quellen-register. NON PROUVÉ (paie) : sicht-1218 l.245, v10.be-sitzung ④, seiten-abdeckung, l8-v2-austritt, c50-urlaubsabgeltung.
- INTERDITS : scripts/messung-schalter-manifest.mjs, scripts/zwilling-fichen-index.mjs, tout banc qui les appelle (messung-alles), erzeugen.mjs (recette60).
- ORDRE 21 : retirer de toute suite les 29 bancs de docs/c3/rouges-garde-1219.ausschluss.txt (c3/rouges-garde-1219 @aeeb7d67a9) → NON PROUVÉ (lisent une migration *lohn*). La branche elle-même n entre pas avant son lot_fini OK.
- Empreintes figées (BASIS déguisée) : ne JAMAIS réenregistrer une fixture sur une tête nommée (décisions 13:24Z/13:35Z). Banc à empreinte figée rouge = « rouge d outil (empreinte figée), conversion en base calculée en cours, NON PROUVÉ ».
- RÈGLE 13:13Z : jamais `--config scripts/paie-attrappe/vitest.config.mjs`, et aucun banc qui importe scripts/paie-attrappe (ex. dossier-warum-parcours-1219-chromium) → NON PROUVÉ (exige l attrape).
- Aucun banc PGlite (règle 12:13Z, décision c) : ni `*pglite*`, ni bancs qui importent `_welt`, `_pglite-dekor`, `weltAufbauen`, `@electric-sql/pglite`. Écrire « NON PROUVÉ (règle 12:13Z, non lancé) ». Lancer à la place les bancs SQL statiques quand ils existent.
- fichenIndex.json et schalterManifest.json : TOUJOURS la version de la base (tête de l'essai) après fusion, et écrire « fichenIndex ET schalterManifest à régénérer (scripts C) » dans le PRÊT (régénération UNE fois par K-TRAIN avec les scripts corrigés de C quand C donne le sha).
- plan.js (src/modules/v2/pilot/plan.js) : en conflit, garder toutes les lignes des deux côtés, sans doublon ; banc pilot-173-174 obligatoire à chaque train.
- Commit : `git -c user.name=COMPTE3 -c user.email=compte3@bus commit`. Jamais `add -A`/`.`, stash, --no-verify, force-push, réécriture. Après push : `git ls-remote` = sha local.

## Commandes

Surveillant STRICT (décision COORD3 13:06Z) : copier scripts/paie-garde*.mjs de la tête de l essai hors arbre, puis dans paie-garde.wache.mjs et paie-garde.mjs : istPaie = ancien istPaie || /lohn/i sur le chemin ENTIER (\ → /). Prouver avant usage : readFileSync("src/a/bLohnC.js") → PaieGelesen, sans vrai fichier. Copie de K-TRAIN : /tmp/claude-0/s/234247301714/scratchpad/wache-strikt/ (non commitée) :

    TZ=UTC           node --import <wache>/paie-garde.wache.mjs node_modules/.bin/vitest run <banc> --maxWorkers=1
    TZ=Europe/Berlin node --import <wache>/paie-garde.wache.mjs node_modules/.bin/vitest run <banc> --maxWorkers=1

Après chaque banc : `git status --short` vide, sinon le noter et `git checkout -- .` (ne jamais commiter un manifest réécrit).

Gardes à lancer à chaque train (en plus des bancs des lots) :
keine-paie, keine-paie-jsx-1219, aus-octet-global-1219 (~10 min/TZ), montages-c2-1219, inventar.test.mjs (scripts/c2-sicht-ma-tete), ecrans-echt-1218-chromium, pilot-173-174, preuves-lignes-1219.

Liste des bancs d'un train : `git diff --name-only --diff-filter=AM <essai> HEAD -- src scripts <pathspec>` filtré sur `\.test\.(js|jsx|mjs)$`, puis retirer pglite / _welt / weltAufbauen / messung-schalter-manifest / zwilling-fichen-index / erzeugen.mjs.

_montagesFremd : `node --import <wache>/paie-garde.wache.mjs scripts/c2-montages-fremd.mjs --pruefen` (garde vérifiée : 6 hôtes fixes).

Build factice :

    F=https://faux.supabase.co; env $(env | grep -oE '^VITE_SUPABASE_[A-Z_]+' | sed "s#\$#=$F#") VITE_SUPABASE_URL=$F VITE_SUPABASE_KEY=$F npx vite build --outDir <hors-arbre> --emptyOutDir
    grep -rhoE 'https://[a-z]{20}\.supabase\.co' <dist> --exclude='*[lL][oO][hH][nN]*' | sort -u | wc -l   # = 0

Travailler dans un `git worktree add --detach <scratch>/wt-teN origin/reprise/pose-1218-n-essai` avec `ln -s <repo>/node_modules`.
