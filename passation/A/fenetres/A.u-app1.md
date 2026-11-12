# A.u-app1 — session_016ocQJbBto8E16FLqaSqETL — 2026-11-12 08:40Z
## Rôle et fichiers dont je suis le seul auteur
Fenêtre de A.chef-uniques (session_016ocQJbAK3xyVBTf2pLvKnF). Poste : src/legacy/App.jsx, par remplacements seuls, wc 22520.
Seul auteur de : src/__tests__/u-app1-1111/ (_app.js + bancs), u-app1-*-1111/, src/__tests__/t36/, src/__tests__/_quelle.js, src/modules/stammdaten/StammdatenSchirm.jsx (T36).
## FAIT aujourd'hui
- congés : a/u-app1-conges-1111 @a299d5c257, PAIRE avec m2/fix-conges-1111 @8d97b615f1. Sous verwaltung:urlaub_saisie_fest EIN, un droit non saisi s'affiche « nicht erfasst », reste « — » ; App.jsx 81/19308/19336/21331/21350. Banc urlaub-nicht-erfasst : rouge avant (2/4, +1 cas), 5/5 après ; lecteurs 630/630 ; r33 transposé. RENDU …x4b7 ; chef → A.chef-train, train 34 en paire. Pas en prod.
- zero-nav @25bb519e03 : validé par A.chef-uniques (avant 3 rouges, après 23/23), favorable pour le 34.
- T36 Stammdaten (étape) : a/t36-1112 @8b25a061a9 (poussée). Déplacement vers src/modules/stammdaten/StammdatenSchirm.jsx ; E1 (texte et sources) et E2 (SSR, 8 cas) verts ; 81/94 lecteurs transposés via _quelle.js. RENDU …(bus 08:1xZ, lot t36). Pas en prod.
- Livrés plus tôt (11.11), en attente de train : j @a00889dcc4 · wochejahr @f2a35d32b1 · hotfix-krank-offline @9145b87255 · f @806a725da7 · zero-rouge @002af712a6.
## EN COURS
T36, branche a/t36-1112 dans le worktree scratchpad/wd :
 1. u-prep1-1111/_app.js passé sur quelle() (non committé) ; banc de vérification en cours (vitest sur les fichiers qui importent u-prep1-1111/_app).
 2. Registres (décision du chef 08:25Z) : chemin legacy/App.jsx → modules/stammdaten/StammdatenSchirm.jsx pour les seules entrées déplacées, dans : schirme-nach-abbildung, b3-qualis-ungelesen-garde, lauf4/leser-anker-uebertragen, lauf4/woche3, lohn/n226, lib/n304, agenten-rollen-schreibrechte, agenten-responsive-legacy-dispo, k4-plus-inventar, bugs947/l15/_matrix-aus-dem-code.js:77. Ne jamais toucher ORAKEL/WELT-DUMP/migrations/BEWEIS/drehbuch/JOURS-BANC/JOUBAR : les nommer au chef.
 3. design.schrift + aud-d10 : dispense nommée pour StammdatenSchirm.jsx seul, sur les 5 champs exacts, avec le commentaire « T36 : héritée d'App.jsx, à lever par la FAUTE design-stamm-5 ».
 4. Commit séparé déclarant la réécriture des 3 expects wc (avant/après).
 5. Liste des bancs navigateur (vitest) qui lisent Stammdaten → au chef, qui les joue.
 6. Suite non navigateur complète (plus de 50 min, maxWorkers=4, env -u VITE_SUPABASE_*) → RENDU final.
 Commande des lecteurs : cd scratchpad/wd ; env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING npx vitest run --maxWorkers=4 $(cat scratchpad/t36-nach-rot.txt) src/__tests__/t36
## À FAIRE ensuite
1. T36 : RENDU final Stammdaten.
2. T36 : MaPlan (App.jsx l.20492), même plan (i)–(v).
3. FAUTE design-stamm-5 (après le 35) : corriger les 5 champs de StammdatenSchirm.jsx (tailles hors échelle, champs décimaux), puis retirer la dispense.
4. Au quai : ba02-26 @9b305af964 (quand m1/ba-02 sera en prod) · ba07-f9 @3634b62af1 (quand f et m1/ba-07 seront en prod ; transposer le lecteur w3-pm:43) · adrfelder @bfd3fd892d (mesurer sur 33 + l-audit-mix + W3) · lotc-fusion @08540317c0.
## J'ATTENDS
- A.chef-train : décision p030-5 (correctif lib globalSuche), depuis le 12.11 ~01:20Z (…7eb0/x0tj).
- M1.ba-02 : 477-7.3 kontoId l.11349 (…lypq) et F-BA02-02/03 (…al44, …wpkr), pas encore répartis par le chef.
- A.chef-uniques : les bancs navigateur T36 qu'il joue (liste à lui envoyer).
## Pièges connus
- Ma session REFUSE le navigateur (classificateur « Production Reads ») : A.chef-uniques joue mes bancs navigateur, sous la garde 6dfaaf9adb.
- TMPDIR long → Chromium plante (sans objet tant que je ne joue pas de navigateur).
- Le hook session-start reconstruit dist/ : supprimer tout dist/ à chaque reprise.
- La suite complète non navigateur dépasse 50 min ; à 2 suites en parallèle, la mémoire sature et Chromium crashe.
- E2 T36 : les écrans faul() se chargent au premier rendu, d'où le chauffage jusqu'à un rendu stable (sinon HTML instable).
- Le bus refuse parfois le push : pull --rebase sur coord/bus-1111, puis push.
## Règles
0 Co-Authored-By, 0 identifiant de modèle ; 0 insertion dans App.jsx, styles.js ou roles.js (22520/21440/1901) ; 0 navigateur hors garde (et pas dans ma session) ; 0 secret ; merge seulement, pas de rebase ni de force-push (sauf sur la branche du bus) ; env -u VITE_SUPABASE_* partout ; on ne touche pas aux lignes Smart l.4040, 4587–4591, 5218, 5664, 19984 (A.chef-uniques). Écarts déclarés : aucun.
