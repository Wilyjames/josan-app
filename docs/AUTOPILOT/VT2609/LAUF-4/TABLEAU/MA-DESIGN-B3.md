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
