# A.u-app1 — tenue par M2.u-app1-a (jumelle M2) depuis 12:12Z — mise à jour 19:21Z
## Rôle et fichiers dont je suis le seul auteur
Fenêtre de A.chef-uniques (session_016ocQJbAK3xyVBTf2pLvKnF). Poste : src/legacy/App.jsx, par remplacements seuls (wc 22520).
Seul auteur de : src/__tests__/u-app1-*-1111/ (dont u-app1-1111/_app.js), src/__tests__/t36/ (E1/E2 + _analyse.js + fixtures), src/__tests__/_quelle.js, src/modules/stammdaten/StammdatenSchirm.jsx, docs/t36/STAMMDATEN-AUS-APP-JSX.md.
## FAIT aujourd'hui
- Rouges team.kopf.umschalten p047 ①, P027-5, P067-5 : a/u-app1-zero-nav-1111 @25bb519e03. Les bancs ouvrent le kopf replié par le hotfix 88504a86bd (helper kopfAuf, +1 expect chacun). Bancs navigateur joués par A.chef-uniques : 3 rouges avant, 23/23 verts après. Avis favorable pour le 34. Pas en prod.
- Congés « nicht erfasst » : a/u-app1-conges-1111 @a299d5c257, en PAIRE avec m2/fix-conges-1111 @8d97b615f1 (livrer ensemble). App.jsx 81/19308/19336/21331/21350 ; banc rouge avant, 5/5 après ; lecteurs 630/630. Transmis par A.chef-uniques à A.chef-train pour le train 34. Pas en prod.
- T36 Stammdaten : a/t36-1112 @ed19cb6e48 (poussée). Base : 33a @bcf6e6d236, puis merges perf-stamm @8e8373c0fe, u-app3-b @26d529dc2f, zero-rouge @002af712a6, congés, m2/fix-conges @8d97b615f1, 33b @ed6b4c7ad0. Stammdaten est dans src/modules/stammdaten/StammdatenSchirm.jsx.
  · Décision A (c) : rechtUmschalten et rechteStandard restent dans App.jsx l.18485–18493, enveloppe rechteGesten sur 18484/18494.
  · E1 (texte, sources) et E2 (SSR, 8 cas) verts ; 94 lecteurs et 13 registres transposés ; dispense design-stamm-5 posée.
  · 8 bancs navigateur rejoués par A.chef-uniques sur @ed19cb6e48 : 38/38. Rapport : docs/t36/STAMMDATEN-AUS-APP-JSX.md. Pas en train.
- Plus tôt (11.11), en attente de train : j @a00889dcc4 · wochejahr @f2a35d32b1 · hotfix-krank-offline @9145b87255 · f @806a725da7 · zero-rouge @002af712a6.
## REPRISE M2.u-app1-a (12:12Z)
- 19:21Z : MaPlan @cf0220160b vérifié poussé par M2 ; chef-preuves rejoue les 21 NAV. NAV rouge → correctif en remplacement sur a/t36-maplan-1112 (nouvelle tête) ; tout vert → je me déclare LIBRE (M2 archive). Jeton : AUCUN.
- 18:43Z : ROUGE BLOQUANT MaPlan (…u4m8 : import() push.js non suivis, l.330/343/350 ; verdict chef-uniques RETIRÉ …ngei). Corrigé sur a/t36-maplan-1112 @cf0220160b : 6a234c8270 = 3 chemins seuls ; cf0220160b = E1 compare la cible résolue des import() (fixture refaite sur mpbase) + banc neuf t36/importe-aufgeloest (rouge avant, vert après). 1093 lecteurs 11605/0. RENDU …uc6e/…horq/…v8um. Attente : 21 NAV chef-preuves, relecture chef-uniques (build vite à part). Ajout M2 après GO 35 : rejouer sceaux-morts ② et r1-nachzug ② sur la tête posée. Jeton : AUCUN.
- 18:12Z : VEILLE jusqu au GO du 35 (M2 17:58Z). T36 @7a3ad26362 dans le 35 (chef-train-a 11324/0) ; aucun commit dessus ; après GO, rejouer les lecteurs T36 sur la tête posée. MaPlan @550e9e2295 : BON chef-uniques (…kh3g, 143/143 hors NAV), 20 NAV chez chef-preuves. zero-nav @f045473766 : 3/3 verts navigateur (…1npn). Jeton : AUCUN. FAUTES au 36 sur branche neuve basée sur le 35 posé (import mort App.jsx:314, design-stamm-5, emport MaBestZaehler/maSichtbareKarten, 15 imports muets) ; jeton chez chef-uniques-a, file : reste-non-fait, smart-f3, puis moi.
- PASSÉ reçu (12:03Z, @c1979c3b8d). INFO « a la main » envoyée à M2 et A.chef-uniques (bus …zld4, …xnp0).
- Jeton App.jsx : NON tenu. Aucun commit sur les branches de code depuis la reprise.
- EN COURS : suite complète non navigateur de T36 sur @c1979c3b8d, worktree scratchpad/wd, tranche 1/3 lancée 12:16Z (12:48Z : toujours en cours, pas de FAIL vu) (une tranche par tâche de fond, sorties scratchpad/t36-voll-<i>.json). Exclus : 136 fichiers chromium/playwright + **/*browser*. env -u des 6 VITE_SUPABASE_*. dist/ supprimé entre tranches.
- 12:48Z ÉCART (1re infraction de la fenêtre, déclaré …ipfa/…lj8g) : le --exclude CLI ne s'applique pas aux projects de vite.config → 52 bancs Chromium ont tourné dans la tranche 1 sans lanceur-piège (garde 6dfaaf9adb présente, vitest, env -u ; 0 trace supabase.co/josan-cockpit). Tranches 2/3 SUSPENDUES jusqu'à l'OK de M2. PIÈGE : ne jamais exclure par --exclude ; passer une liste explicite vérifiée par vitest list.
- Tranche 1 : 7922 fichiers, 21973 tests, 6 rouges (v10.oeil-sol-propre-port-libre ×3, leser-anker-poser ⑬, sceaux-morts ②, p047 ① connu).
- 13:1xZ : OK de M2 et de chef-uniques-a (…tns0). Listes refaites : filtre transitif élargi (scratchpad/filtre-large.mjs) → 364 écartés, 4626 à jouer en parts a et b de 2313 ; preuve vitest list --filesOnly 0 écarté ; lancer par « node node_modules/vitest/vitest.mjs run » (npx refuse la longue liste, rc 249). Part a relancée vers 13:07Z (scratchpad/liste.sh a), puis liste.sh b.
- Les 5 rouges de la tranche 1 sont aussi rouges sur la prod @ed7fbec01e : préexistants.
- zero-nav @25bb519e03 : relu OK par chef-uniques-a, routé au 35 sous condition de la preuve sous piège (chef-preuves …tbzv). Bancs navigateur T36 (8) envoyés à chef-preuves (…71k8).
- Prod = coord/train-ecrans-5 @ed7fbec01e.
- 17:42Z : MaPlan (36) RENDU à chef-uniques (…cg0d, copie M2 …lp52) : a/t36-maplan-1112 @550e9e2295, rapport docs/t36/MAPLAN-AUS-APP-JSX.md ; 70 lecteurs transposés, 1078 verts ; JETON App.jsx RENDU (je n'en tiens aucun). 5 bancs navigateur demandés à chef-preuves (…11ae). J'attends : verdict MaPlan, preuves chef-preuves (MaPlan 5 bancs, zero-nav-35 …6h2j), chef-train sur T36 @7a3ad26362.
- 16:58Z : T36 POUR LE 35 = a/t36-35-1112 @7a3ad26362 (union chef-uniques @81a1752953 = T36+m3t2, + prod c502), 22520, 0 signature ; 1072 lecteurs App.jsx, 11324 tests, 0 rouge → RENDU …qchi (copies …yowr/…wq0j). Lancer vitest par ./node_modules/.bin/vitest (consigne chef-train).
- MaPlan (36) : lecteurs relancés 16:58Z (scratchpad/mp).
- 16:25Z : prod = c502a3e5b3 (le 34). RÈGLE proxys (M2 16:03Z) appliquée : env -u des npm_config_*proxy, YARN_*, GLOBAL_AGENT_*, DOCKER_*PROXY, ELECTRON_GET_USE_PROXY (liste scratchpad/envu.txt), jamais npx (eslint = node node_modules/eslint/bin/eslint.js). MaPlan : fusions hasinval @58134bb44d + prod c502 ; 15 suffixes eslint (extension …jarm) ; @651be629e3 ; eslint 0 erreur ; E1/E2 verts. (iv) lecteurs : 1074 en cours (scratchpad/mp, mp-lect.json) ; base de comparaison scratchpad/mpbase @ffd86b2d87 (même fusions, SANS déplacement).
- 16:10Z : JETON App.jsx TENU (MaPlan, …be96) : l.20491–21220 + l.6933, sur a/t36-maplan-1112 seulement. (iii) fait @f6fe19fa87 : src/modules/ma/MaPlan.jsx, App.jsx 20491–20492 + vides, 6933 export. E1/E2 verts. Reste 37 no-unused-vars sur 15 lignes d'import → extension demandée (MaPlan iii). Puis (iv) lecteurs/registres, (v) rapport, RENDU, jeton rendu.
- zero-nav : conflit p047 sur le 34 (déjà corrigé par M1.ba-02) → a/u-app1-zero-nav-35-1112 @f045473766 ; chef-train prévenu (…ooac), nouvelle preuve demandée à chef-preuves (…6h2j). T36 propre sur c502a3e5b3.
- 15:40Z : T36 MaPlan (train 36). Base @81a1752953 (chef-uniques …x4iv). (i) analyse rendue (…zufr) ; point 3 = EXPORT par l.6933 (…azsr). (ii) E1+E2 posés et verts : a/t36-maplan-1112 @cc8dfb9ac4 (worktree scratchpad/mp). JETON demandé (…selt) : App.jsx l.20491–21220 + l.6933 → module src/modules/ma/MaPlan.jsx. FAUTE notée : MaBestZaehler/maSichtbareKarten peut-être propres à MaPlan (à mesurer après le 35).
- 15:01Z : vt2609 voie (b2) (…irkq) : jeton App.jsx:314 RENDU (App.jsx inchangée) ; messung.js l.675/677 → @81cd443fc7 ; 16 lecteurs verts. RENDU 35 T36 @81cd443fc7 envoyé (…91h4, copies …qcbh/…dqq7), note kette.sh. JETON App.jsx : NON tenu.
- Ensuite : T36 MaPlan, analyse en lecture seule ; feu vert et base demandés à chef-uniques (DEMANDE MaPlan).
- 14:45Z : écart 2 = faute d'OUTIL (M2, prod+staging 0 contact), pas d'arrêt. Filtre étendu m2/filtre-nav-1112 @f020af9521 OBLIGATOIRE (scratchpad/filtre-nav.mjs) + filtre-large ; p068 et k4/duplikat écartés.
- zero-nav : chef-preuves VERT 22/22 sous piège (…vhy0) → RENDU 35 envoyé (…28q2, copies M2/chef-uniques).
- T36 : chef-preuves 38/38 N=0 (…2lr8). vt2609 voie (b) faite dans scratchpad/wd2 (NON committée) : vorkommen=5, vt2609 vert, MAIS 3 lecteurs rouges (m16-kette-wurzel ①, konf2-S45 ㉑, s21 ⑩ exigent l'import dans App.jsx). STOP posé (…b4xe) : b1 (lecteurs suivent l'écran) ou b2 (retour voie a, jeton rendu, reco). Jeton App.jsx:314 encore chez moi.
- #9 g9wt : DÉJÀ EN PROD (81c6360475 + c47c497242), ba07-05 vert 15/15 → fermeture proposée (…i02t/…1kgy).
- 14:34Z ÉCART 2 déclaré (…aw2p/…ofll) : trou du filtre officiel (sous-processus, …d5gv) → 3 sondes p068 ont lancé Chromium en part a (13:08–13:47Z, build local 127.0.0.1, sans piège) ; k4/duplikat-staging-skript en tranche 1. Plus AUCUN vitest. Décision M2 attendue (règle : 2e infraction = arrêt).
- Verdicts reçus : T36 OUI sous 2 conditions (…mqp1) ; chef-preuves T36 38/38 N=0 (…2lr8) ; zero-nav ⊕ prod : pas encore.
- vt2609 : voie (b) choisie (…wgfy), JETON App.jsx:314 PRÊTÉ, NON UTILISÉ. À faire : retirer l'import mort `neuerMitarbeiterMitSpur as ficheMitSpurAnlegen` de la l.314 (remplacement, wc 22520), messung.js l.675 → [App.jsx, StammdatenSchirm.jsx] + grund l.677, vorkommen=5, rejouer vt2609 + eslint + lecteurs (filtre ÉTENDU m2/filtre-nav-1112 @f020af9521 OBLIGATOIRE). Le jeton revient à chef-uniques au RENDU.
- Nouvelle demande (…uxrm, M2 via josan-f5) : porter le patch g9wt « Grün 100 % » paie provisoire (wirtschaft.js:1475, WirtschaftCockpit.jsx:149), banc rouge puis vert, RENDU 35.
- 14:03Z : part b FINIE 0 rouge ; RENDU T36 @3301555400 envoyé à chef-uniques-a (…7i0c, copie M2 …suve). J attends : verdict T36, arbitrage orakel vt2609, verdicts chef-preuves (T36 8 bancs, zero-nav 22). Puis RENDU 35 à A.chef-train. Ensuite : MaPlan.
- 13:59Z : part a FINIE (8 rouges : 3 préexistants, 3 chaîne kette.sh, rollen-inventar corrigé @3301555400, vt2609 orakel.json protégé → chef-uniques …zmx5). Part b en cours (13:47Z). Tête T36 = @3301555400. Chef-preuves : T36 (8 bancs) + zero-nav ⊕ prod en file (…jdu0). Si tout vert → RENDU 35 à A.chef-train, copie M2.
- Ensuite : parts a et b, puis RENDU final T36 à A.chef-uniques, puis MaPlan.
## EN COURS (arrêté à 12:05Z pour la passation)
- T36 Stammdaten : a/t36-1112 @c1979c3b8d (poussée, propre ; depuis ed19cb6e48, seul le rapport docs/t36 a changé). Tout est fait sauf la SUITE COMPLÈTE non navigateur, qui reste à jouer :
  · la passe d'un bloc a été tuée par mon délai de 7000 s (> 2 h à 4 workers), aucun FAIL vu dans le log ;
  · la passe en 3 tranches (scratchpad/shard.sh : --shard i/3, dist/ supprimé entre les tranches) a été arrêtée pendant la tranche 1 par la passation ; aucun résultat.
  · ATTENTION : un banc de la suite fait un vite build et crée dist/ dans le worktree ; le supprimer après chaque passe.
- Prochaine étape : jouer la suite (ou la laisser à la porte du train 35), puis RENDU final T36 à A.chef-uniques ; les 8 bancs navigateur sont déjà verts (38/38 sur @ed19cb6e48, joués par A.chef-uniques).
## À FAIRE ensuite
1. T36 : RENDU final Stammdaten (dès la fin de la suite).
2. T36 : MaPlan (App.jsx l.20492), même plan (i)–(v).
3. FAUTE design-stamm-5 (après le 35) : corriger dans StammdatenSchirm.jsx les 2 fontSize:13 et les 3 champs Kraftstoff type=number, puis retirer la dispense (design.schrift-einheitlich + aud-d10).
4. Au quai :
   · ba02-26 @9b305af964 (quand m1/ba-02 sera en prod) ;
   · ba07-f9 @3634b62af1 (quand f et m1/ba-07 seront en prod ; transposer le lecteur w3-pm:43) ;
   · adrfelder @bfd3fd892d (mesurer sur 33 + l-audit-mix + W3) ;
   · lotc-fusion @08540317c0.
## J'ATTENDS
- A.chef-uniques : verdict T36 après mon RENDU final.
- A.chef-train : décision p030-5, depuis ~01:20Z (bus …7eb0, …x0tj).
- A.chef-uniques : répartition des demandes M1.ba-02 (477-7.3 kontoId l.11349 …lypq ; F-BA02-02/03 …al44, …wpkr) et M1.ba-01 (BA01-APP-1 onBrett …zgry).
- A.u-app3 : diagnostic des timeouts préexistants r35-akte-anlegen et schreibmatrix-dispomsgs (inventaire ZÉRO ROUGE).
## Pièges connus
- Ma session REFUSE le navigateur (classificateur) : A.chef-uniques joue mes bancs navigateur, sous la garde 6dfaaf9adb, par vitest, avec env -u.
- Le hook session-start reconstruit dist/ : supprimer tout dist/ à chaque reprise.
- La suite complète prend plus de 50 min ; deux suites en même temps saturent la mémoire. Ne jamais modifier un worktree pendant qu'une suite y tourne.
- T36 E2 : les écrans faul() se chargent au 1er rendu, d'où le chauffage jusqu'à un rendu stable.
- Ne jamais toucher le DREHBUCH (règle permanente de A). Une citation qui glisse se dit, elle ne se corrige pas.
- vitest sans liste de fichiers lance TOUTE la suite (piège d'une liste vide).
- Le push du bus échoue parfois : pull --rebase sur coord/bus-1111, puis push.
## Règles
0 Co-Authored-By, 0 identifiant de modèle ; 0 insertion dans App.jsx, styles.js ou roles.js (22520/21440/1901) ; 0 navigateur (A.chef-uniques les joue) ; 0 secret ; merge seulement, ni rebase ni force-push (sauf sur la branche du bus) ; env -u VITE_SUPABASE_* partout ; pas touche aux lignes Smart 4040, 4587–4591, 5218, 5664, 19984 ; pas touche à ORAKEL, WELT-DUMP, aux migrations posées, ni aux fichiers BEWEIS/drehbuch/JOURS-BANC/JOUBAR. Écart déclaré : aucun.
