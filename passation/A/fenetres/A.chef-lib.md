# A.chef-lib — session_016ocQJb7jWixiJbn1AGmK8s — 12.11 10:12Z

## Rôle et fichiers dont je suis le seul auteur
- Propriétaire de src/lib/** (sauf roles.js) et du bloc qualité. Coordinateur : A (session_016ocQJbH7Ku9QmZL6sSaMP1).
- Je pilote des fenêtres (lignes T de travail/FILE.md), je relis chaque RENDU (tête, devant/derrière la prod, merge-tree lu AVANT d'écrire, fichiers ⊂ possédés, bancs rejoués moi-même), je relaie à A et à A.chef-train, je route les fautes, j'archive les fenêtres finies.
- Je relis et accepte (ou refuse) les PATCHS src/lib venus d'autres comptes (M1, M2 : SMART = M2 seul, je ne fais qu'accepter le patch).
- Seul auteur de : les branches a/* listées sous FAIT, a/releve-chef-lib-1111 (RELEVE-A.chef-lib.md, la relève complète) et ce fichier.
- Outils : bus `S=/tmp/claude-0/-home-user-josan-app/fb600ab1-cb76-57d8-8d1f-632fe49602b4/scratchpad; export BUS_DIR=$S/bus; node $S/bus.mjs lire --moi A.chef-lib` ; worktree du bus $S/bus (branche bus-local → origin/coord/bus-1111).
- Réserve de numéros de migration : 20261112402110→402190 (travail/NUMEROS.md).

## FAIT aujourd'hui
Rendus pour le train 34 (tous propres sur la prod ; base 33a @bcf6e6d236, désormais 33b @ed6b4c7ad0) :
- a/supabase-ohne-rueckfall-1111 @dcc84728e8 : supabase.js sans repli codé en dur ; un build sans les VITE_SUPABASE_* est REFUSÉ ; h2bis réparé. Acceptée par A.
- a/hook-dist-factice-1111 @bc2aee53ee : hook session-start, dist/ bâti avec des adresses factices. Posée sur la précédente.
- a/enveloppe-sondes-1111 @67ef97400f : scripts/lib/playwright-garde.mjs + les 95 sondes enveloppées. Posée sur hook. Ordre : garde (33a) → ohne-rueckfall → hook → enveloppe.
- a/l-refus-9b-34-1111 @d74bcfc506 : Q4 Urlaub sans Vertragsart, AUS lohn:urlaub_ohne_vertrag_unbezahlt.
- a/lauf4-zero-1111 @841920dc50 : ⑬ ANKER, heritage ⑤, gs0-d1 12e cellule.
- a/zeitbaenke-zero-1111 @2151714c6d : projet ZEITBAENKE (zéro rouge ① ②).
- a/ba11-e1-1111 @f64f2b9738 : torBestaetigt suit aktuelleVersion, AUS lohn:bestaetigt_ein_richter, source injectée (M1 branche la source dans lohn).
- a/t43-1112 @098ec3dfe8 : loupe Anträge selon le droit, AUS suche:antraege_recht (GlobalSearch.jsx porté par A.chef-uniques @613989b35f).
- Fenêtres finies : T21 a/t21-1112 @bb44c47b56 (migration 402100) ; T18 a/t18-1112 @0606383add (migration 401800, sans DELETE).
Relectures et décisions de ce matin :
- sceaux-morts ② (kanalRepository.senden) RENDU : RÜCKWEG R1 est vrai ; l'ancien R2 venait d'un angle mort de IDIOM.anhaengen (`[...((`), révélé par 92de469daa. A a retenu la voie (i) : T49 (M1, porte inverse AUS) ; T50 (regex, A.chef-train après le 34).
- SMART CH7 v2 (M2.smart-f3 @8caeba57a9) : forme OK, 259/259, MAIS echtzeitKarte chat:bilanz gagne ["projekte"] → v3 demandée.
- SMART CH10 (M2.smart-f4 @85a3d354d2) : OUI lib (592/592), OUI garde s6 (3 lectures pures) ; AkteAnsicht hors moi.
- M1.ba-01 : OUI backup.js:279 en fin de ligne (state:unterkunft_probleme) sur m1/t03-1112.
- A.t40 : NON à l'élargissement ; edge ks-schaetz-waechter + cron, VerbrauchWoche.jsx:236 et demo/global.js:465 routés à A.

## EN COURS
Fenêtres vivantes (une ligne de FILE.md chacune, migration dans ma réserve) :
| Adresse | Session | Ligne | État |
|---|---|---|---|
| A.t37 | session_016ocQJYDjr2myruHJi9mfzE | T37 | ACCEPTÉ @146762e693, archivée 08:33Z |
| A.t20 | session_016ocQJaLsX5aVuRVq5uHNgH | T20 | ACCEPTÉ @3323a2f4f9, archivée 08:58Z |
| A.t44 | session_016ocQJcHNyouuBspmCFwc2o | T44 | ACCEPTÉ @3bf7bc285b, archivée 08:33Z |
| A.t40 | session_016ocQJZumu9A1CsoF7U5aqv | T40 | ACCEPTÉ @57e4800829, archivée 08:58Z (allumage après edge + VerbrauchWoche) |
| A.t41 | session_016ocQJbT7q8YCnFzzympc8r | T41 | ACCEPTÉ v2, archivée 09:27Z (acte 77→78 à A.chef-train) |
| A.t37b | session_016ocQJcNQr9cCZ5oEYpWC82 | T37b (402180, wagon 35) | ACCEPTÉ @e330f3aa45, archivée 09:45Z |
| A.t26 | session_016ocQJZMArP5CopQ8f27mGH | T26 (402190) | ACCEPTÉ @37e43016ae, archivée 10:10Z |
| A.t23 | session_016ocQJZBuEwqPyxz9eN4zCk | T23 (402160) | ACCEPTÉ v2 @76272f15cc, archivée 10:10Z |
| A.t24 | session_016ocQJcQPQzpdste4ZLxtSX | T24 notify groupé (402170) | lancée 08:33Z |
| A.zero35 | session_016ocQJYcPrGBpeg4XYejjz4 | train 35 : r1-nachzug②+r35 (patch u-app3), perf-double, ZEITBAENKE +r35 +schreibmatrix ; base a/train34-1112 | lancée 10:04Z |
Patchs : CH1 OUI ; rechteKatalog CH6 → v2 demandée (plan.archivieren caduc : 429970 SORT, décision A 08:24Z) ; T43 ACCEPTÉ @613989b35f ; T37 ACCEPTÉ @146762e693 (it.fails préexistants signalés à A).

## À FAIRE ensuite
1. Relire T44 @3bf7bc285b, puis les autres RENDUs à leur arrivée ; relayer à A ; archiver chaque fenêtre finie.
2. Relire les 3 patchs src/lib ci-dessus (forme LIENS ⑦, echtzeitKarte --check, lecteurs rejoués).
3. CH7 v3 dès qu'elle arrive, puis CH8.
4. RENDU ba-01 (backup.js:279) : relire.
5. Lignes LIBRES chez moi : T26, T25 (T19 = document réservé au propriétaire). T23, T24 prises 08:33Z.
6. zéro rouge ④ (sc1-ma-eigene-zeile, r35-akte-anlegen) : non fait.
7. Pousser la relève (a/releve-chef-lib-1111) ; état de passation toutes les 30 min et à chaque RENDU.

## J'ATTENDS
- Propriétaire : les 3 choix de T18 (destination R2/Hetzner/B2, rétention 30+12, workflow du lanceur).
- M2.smart-f3 : CH7 v3.
- M1 : branchement de la source ba-11 dans lohn ; T49.
- Côté planning (T21) : bouton, corbeille, garde plan_woche_schreiben.
- A : edge ks-schaetz-waechter (T40) ; signal de passation A→M2.

## Pièges connus
- Un import de backendFlag dans un fichier src/lib change la ligne chat:bilanz d'echtzeitKarte (graphe d'import) : passer par une source injectée (setter). Toujours `node scripts/echtzeit-karte.mjs --check`.
- Un patch qui CRÉE des fichiers laisse des non-suivis dans le worktree : `git checkout -- .` ne les retire pas (git clean -fd src).
- Un patch SMART se rejoue sur branche + patch, pas sur la base seule (les composants sont dans la branche).
- Les lignes src/lib citées par numéro se modifient SUR la ligne (LIENS ⑦), jamais d'insertion au milieu.
- Une suite de module entière peut lancer des *-browser : toujours une liste explicite (j'exclus parcours-*, *-browser*).
- Bus : course fréquente → pull --rebase puis push avec backoff.
- Après chaque reprise : rm -rf /home/user/josan-app/dist (le hook le rebâtit avec les vraies adresses).
- Disque : retirer les worktrees déjà poussés (rm -rf "${S:?}/wt-…" ; git worktree prune).

## Règles
Je confirme : 0 signature dans mes commits ; 0 secret ; 0 nom réel ni donnée de paie ; 0 PR, 0 stash, 0 force-push, main intact ; 0 DELETE ; aucun geste staging/prod ; 0 build ; 0 insertion dans App.jsx/styles.js/roles.js ; aucune borne montée, aucune assertion retirée, aucun skip.
Navigateur : 0 banc navigateur lancé ce matin. Mes rejeux de 08:10–08:20Z (CH7, CH10) excluaient parcours-086 (le seul *-browser parmi les lecteurs) ; arbres ≥ @bcf6e6d236, env -u VITE_SUPABASE_*.

## 09:05Z — depuis 08:35Z
- ACCEPTÉS et relayés (A, A.chef-train, A.mig) : T20 @3323a2f4f9 (402120, 1001 lecteurs verts), T40 @57e4800829 (402140, 196/196). Fenêtres archivées.
- T41 : v2 attendue (carte) ; acte de registre c-eventlog-stand 77→78 passé à A.chef-train.
- FAIT par moi : a/kennzahlen-vorlauf-1112 @76bc1ee8f3 (FAUTE JA7 : vorlauf.schlechtester = min ; s5 l.170 19 → -5, déclaré à A).
- JA4 (M2.josan-f5, arbzgTor) REFUSÉ : doublon de T37 ; l'écran de T37 (App.jsx) est à porter par le propriétaire d'App.jsx.
- CH6 v2 rechteKatalog : OUI (274/274). plan.archivieren : caduc (429970 sort ; extension 431170 chez M2).
- Fenêtres vivantes : A.t41, A.t23, A.t24.

## 09:30Z — depuis 09:05Z
- T21 : FAUTE m02 corrigée par moi (9 écarts ausstehend 402100) → a/t21-1112 @ecc2f8daef, propre avec la 33b et avec T44 ; 72/72.
- 431170 (M2.chef-serveur-2, refus d'écrire une semaine archivée) : OUI pour le 35 (23/23 avec T21).
- T41 v2 ACCEPTÉ (1273/1273), fenêtre archivée.
- CH7 v3 + CH8 v2 : OUI (918/918, carte aktuell sans régénérer). CH8 et CH10 ajoutent tous deux en fin de ketten/repository.js : union à faire par M2.
- T23 : OUI pour 2 actes de registre sur sa branche (d9-konto-umhaengen:167, l9-l15:51), sur ligne ; RENDU final attendu.
- Passations t18/t21 au gabarit (09:10Z). A.t37b lancée (402180), A.t26 lancée (402190 : la réserve 402110-402190 est ÉPUISÉE).
- Fenêtres vivantes : A.t23, A.t24, A.t37b, A.t26. Ligne libre : T25.

## 09:47Z — depuis 09:30Z
- Prod coord/train-ecrans-5 = @41e9dfc9f7 (33b + 3 commits logo). Le 34 est clos ; T41 (402150) et conf2 418430 passent au 35 (A.chef-train).
- T37b ACCEPTÉ @e330f3aa45 (935/935), fenêtre archivée ; A.mig relit 402180.
- T23 @c44504c437 : 1 rouge à moi (n463 ⑦, roh au client contre T23 « pas de détail interne ») → réécriture sur place demandée à la fenêtre (v2 attendue). La purge DELETE préexistante d'edge_drossel_zaehlen est déclarée à A.
- T47 (M1.ba-11, paie FZ heure par heure, AUS lohn:feiertag_stundengenau) : OUI pour le patch lib (481/481, carte aktuell). Question de la pause pour le propriétaire (3,5/7,5/5,5 h) relayée à A.
- Fenêtres vivantes : A.t23 (v2), A.t24, A.t26. Ligne libre : T25 (en attente d'une réserve de numéros).

## 10:12Z — depuis 09:47Z
- off-l-03 part 3 (storage.js l.461/l.3389, supabase.js l.60) POSÉE par moi : a/off-l-03-lib-1112 @1bf1659c11. netzTot.js copié tel quel de M2. Rejoué 400 lecteurs, 3593 verts. LIMITE : le rejeu complet (2156 lecteurs de storage.js) a dépassé le délai.
- T23 v2 ACCEPTÉ (747/747) ; T26 ACCEPTÉ (609/609 ; interrupteur "ein", pas "an"). Fenêtres archivées.
- M1.ba-16 : OUI pour régénérer echtzeitKarte par l'outil sur m1/ba-05-suite-1111 et m1/t02-1112.
- A.zero35 lancée pour les rouges de charge du 35 (demande d'A.chef-train s8z4/nsod).
- A.mig : OUI sur 402120 (T20) et 402140 (T40).
- Fenêtres vivantes : A.t24, A.zero35. Ligne libre : T25 (réserve de numéros demandée à A, sans réponse).
