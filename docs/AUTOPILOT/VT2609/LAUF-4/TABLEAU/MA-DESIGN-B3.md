# MA-DESIGN-B3 — écrans Tank + Material (app MA)

Branche `claude/ma-design-b3`, base `coord/hotfix-accueil @ d74040e7a0`. Montage : App.jsx L20023 (jeton A requis).

## État
- 08.11.2026 · `deaad0e047` conversion brute poussée : `scripts/maquette/umwandeln.mjs` (profil `ma-b3`, généralisé du script B1), `src/modules/maB3/roh/` (tank, tankAnfrage, tankDetail, material, materialScan), `ma-b3.css` (préfixe `.mab3`, contre-vérifié à l'octet). ESLint 0. App.jsx non touché.
- En attente : jeton App.jsx L20023 ; carte cmp/INTERACTIONS.md ; réponse de A sur ma-maquette.css. Aucun branchement avant.
- Hors périmètre : formulaire Tankbeleg (C2). Reste chez B3 : bloc « Tankbeleg fehlt » et son bouton d'ouverture.

## Manque serveur
(à remplir après la carte)

- B3-r2 (08.11) : CSS à la main déplacé de ma-app.js (identique à la coque 50680e65f6) vers maB3/ma-b3.css, jetons --sp/--mx-ziel ; m1 mutant sur la SOURCE ; semis : QR figés, Schätzung 1 Fahrt 152 km. OUVERT : Verlauf 7→6 (la ligne Absperrgitter 4 St. est aussi la source de la position « Noch bei mir »).
- B3-r2 suite : Verlauf = fenêtre 7 jours (verlaufFenster.js, vue seule) → 6 lignes ; héros Material sans coupe ; « Lager Süd · MA-5 ». Brut bandes120+tol3 : Tank 390 3,1 / bureau 3,4 ; Material 390 3,6 / bureau 4,7.
- B3-r2 (verdicts 14:10Z) : QR-Matrix stable (ids de position fixes), date « 29.10. », Konto −, Schließen 44, Besonderheit « Wofür / Besonderheit · Grund », titres < 360 px.

## REPRENDRE ICI (B3-r2 → B3-r3, 08.11 15:50Z, tête 58a48bc739 + ce commit)
Livré et poussé : QR figés + ids stables, Schätzung 28,05 € (paires lues dans le monde, vert sur b407 + tête), Verlauf 6 (fenêtre 7 j, verlaufFenster.js), ma-b3.css (jetons), viewAs absent, R1 fragment, R3/R5, B3-5/6, emoji R4 (KraftstoffAnfrage), paletteSaatWarten pour seedPalette.maB3 (setTimeout 2 s).
DÛ (message B 15:49Z, tout obligatoire, une tête, un banc + un mutant ROUGE par point, mesures sur b407 + tête en fusion locale) :
A. seedAlles (modules/demo/maB3Palette.js : semis Material ET Fuhrpark à 4,7 s) doit passer par paletteSaatWarten (déjà fait pour le setTimeout du fragment ; vérifier ce qui écrit encore après, notamment fahrzeugMa13/fuhrparkRepository.speichern). Dire à B qui tient le semis Fuhrpark.
B. Fait (58a48bc739). Reste : FINITIONS 28 (kraftstoff/meineWoche.js:22-25), prouver sur b407 + tête.
C. FINITIONS-PREMIUM (coord/uebergabe 73c701d1e6) : n°8/9 Tank → Senden/Neue Anfrage doivent ouvrir les feuilles palette tkDet/tkNew (TankMa.jsx:52-56), pas MeineAnfragen/KraftstoffAnfrage ; n°15 Profil → Rückgabe/Protokoll (FahrzeugProtokollSheet.jsx:115, emoji) → feuille palette ; n°17 Material « Ins Lager zurückbringen » (MaterialMaBereich:225) + toast sur la barre du bas ; n°21/22/46 disparaissent si Tank n'ouvre plus les anciens écrans (styles.js .kf-liste = jeton de A) ; n°42 « × Ablehnen » désactivé = rouge pâle (MaterialMa.jsx ~L241).
D. p1.schirme-premium écrans 4/5 Material : légende illisible, encre du bouton < 4,5:1 : vérifier si B3 ou jetons hex-digue.
Outils : /tmp/claude-0/serie.cjs (série 6 largeurs × clair/sombre), scripts/maquette/captures/b3-app-schirm.cjs + ecart-baender.cjs (images : git show b23a2f299d:maquettes/palette/ecrans/*.png ; bureau dk-* de 9977f2c6a5) — /tmp n'est pas conservé : à recréer.
Rouges hors B3 : ChatTermin (KOMM-9), MaTeamHeld (B1 fd3645e706), audit-knopf-ohne-grund (ChatTermin, maDesign2/plan/Plan.jsx).
