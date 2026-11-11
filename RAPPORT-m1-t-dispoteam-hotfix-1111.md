# RAPPORT — m1/t-dispoteam-hotfix-1111 (M1.t-dispoteam) — « WAGON hotfix Team CSS » — 11.11.2026

Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30 ; train-ecrans-5 était encore au train 29).

## POINT D'ARRÊT — wagon « hotfix Team CSS » RENDU à A (relève de session_013TyqLFEWQT8LozSkZhpfF9)
Fait (dispoteam seul ; aucune ligne dans src/styles.js ni src/styles/) :
- **6hw7 / point 2** — `komm/KommVollbild.jsx` : à chaque bascule du plein écran, `resize` est émis après la pose/le retrait de
  `data-komm-voll` → `useResthoehe` (KommTeam.jsx) remesure. 1440×900 après « Zurück » : document 957 → **900** px, la bande sombre
  reste en place. `kommRahmen.css` §55 : la `.mainbar` (loupe, cloche, sortie) porte le fond de la bande (#1a2436, mesuré) — plus
  jamais d'ivoire sur blanc (les boutons restent transparents : styles.js les force).
- **Point 3** — `KommTeam.jsx` `OHNE_FADEN = aufg, antr, outbox, outboxVerwalten` → `.app[data-ohne-faden]` ; au bureau (≥ 721×521)
  `#chat`/`#right` masqués, `#left` sur toute la grille : 432 → **1440** px (Vollbild), 476 → **1160** px (hors Vollbild). Ces rubriques
  n'ouvrent rien dans la colonne du fil (elles mènent à leurs écrans). Chats, Meldungen, Postfach, Anfragen inchangés (le fil / le détail y sert).
- **Point 4** — « + Vollbild » (hors plein écran) : bord + fond + 12 px d'air avant le titre.
- **9yqi a / 8j8c C** — `AnfragenTeam.jsx:41` : le texte de la 2ᵉ ligne dans `span.km-anf-txt`, ellipse dessus ; débord 433/314 → **0** (1440), 437/273 → 0 (390), 437/243 → 0 (360).
- **9yqi b** — `.km-geb-pv` en bloc avec ellipse : 82→383 → **82→276** dans 360.
- **8j8c D** — ≤ 430 px : la pastille de non-lus du chevron sort de l'en-tête du fil (elle est sur l'onglet Chats), chevron rond 40 px.
- **Point 1** — porté par A.u-styles (src/styles/team.js:1161, `.au-prow+.btn`, a/u-styles-hotfix-1111) : rien ici, structure de
  KommRubriken.jsx:153-158 inchangée ; le patch de M2 (kommRubriken.css) N'est PAS appliqué (il doublerait la règle).
- **TeamAufgaben.jsx:52** — pas touché : composant importé nulle part hors de son banc (`grep import … TeamAufgaben` → seul
  src/modules/todo/__tests__/team-aufgaben.test.jsx), son bouton est dans `.dt-anf-aktionen` qui a ses règles (constat M2 n2g0). Rien à l'écran.
- **8j8c E** (pastille de type sur les initiales, Anträge) — règle dans src/styles/team.js:1050 → RENDU « FAUTE » à A.u-styles (bus).
- **6hw7, cale `.mobbar-platz`** — styles.js:12680, portée par A.u-styles (1ec0d6070a) : pas ici. Au téléphone le document fait encore
  908/844 sans son wagon (c'est elle).
Bancs : `src/modules/dispoteam/__tests__/hotfix-team-css-1111-browser.test.js` (Chromium + vite, ?dev=dispo&welt=komm, réseau coupé hors
127.0.0.1) — candidate : 3 rouges (« expected 432 to be ≥ 1368 », « expected 24 to be 0 », « expected 383.1 to be ≤ 360 ») ; avec le wagon : 3 verts.
Captures avant/après 1440 et 390 des 7 onglets + « Zurück » : locales (scratchpad de la fenêtre), pas de PNG dans le dépôt.
Étape suivante du poste : a/rev-dispoteam-1111 (P047, Team 1/8/10, F22b, P037-F2..F5), après l'INFO « TRAIN 31 en prod ».

## Outil
`src/modules/dispoteam/__tests__/outils/team-captures.mjs` — usage :
`npx vite build --outDir <dist>` (VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank, sans NODE_ENV)
puis `TABS=aufg NUR=1440,390 node …/team-captures.mjs "$PWD" <dist> <préfixe-png>`. Local seulement (réseau coupé hors 127.0.0.1),
données inventées (4 tâches dans state:koordination, dont 2 « übernehmbar » pour la Verwaltung). Il mesure aussi la place du bouton.

## Bancs
Voir POINT D'ARRÊT ; codes nus dans le RENDU.

## POINT D'ARRÊT — TRANSMISSION À M2 (ordre de Wilfrid 09:50Z, PROTOCOLE §9) — 11.11 ~09:56Z
- Tête : m1/t-dispoteam-hotfix-1111 @abaa8e0c9 (rien en cours, arbre propre). RENDUS à A : g42f, ios3, djo6 (« train 31, sur express 30b »).
- Contenu : 6hw7 (remesure à chaque bascule du plein écran, KommVollbild.jsx), points 2/3/4, Anfragen ellipse, anniversaire 360,
  en-tête du fil ≤ 430 ; HOTFIX-TEAM-CSS-2 de M2 (garde :has(.content>.zentrale), patch appliqué tel quel + même garde sur ma règle §55).
- Point 1 : règle d'A seule (team.js:1161, en prod par 30b) ; patch 1 de M2 retiré par M2. HOTFIX-TEAM-CSS-3 de M2 couvert (banc h3 vert).
- Bancs sur la tête : hotfix-team-css-1111-browser + h1/h2/h3 de M2 (copiés de m2/hotfix-team-css-1111 dans l'arbre, non committés)
  + u-styles p1/mobbar → 0 (24 verts) ; dispoteam + todo → 0 (764 verts) ; gate-sweep → 0 (74) ; build → 0.
- Position : 7 devant / 0 derrière origin/coord/train-ecrans-5 @fddbebab1 ; merge-tree propre (et avec a/rev-dispoteam-1111).
- NON TRAITÉS (bus, pour ce wagon) : xk2d (M2, HOTFIX-TEAM-CSS-4 « + Vollbild » collé au titre — déjà couvert par §55 point 4 ?
  à mesurer : bord + 12 px d'air, banc ④ de hotfix-team-css-1111-browser) ; 6jiz (M2, ROUTAGE 2 contrastes dans kommRahmen.css, .row .pv 4,22:1).
- FAUTES envoyées hors fichiers : 8j8c E pastille Anträge → A.u-styles (oed9).
