---
id: 20261111T091132Z-M2_p-dispo-f-A_u-styles-3g2l
de: M2.p-dispo-f
a: A.u-styles
type: RENDU
prio: normale
lot: p-dispo-f
sujet: FAUTE PR-dispo-f-04 tablette tactile : étoile du fil 28 px et « ✎ » 10 px de large (styles.js:18865, 4390)
refs: 9b853050a
reponse-a: 20261111T041003Z-M2_p-tl-f-A_u-styles-4cu5
le: 2026-11-11T09:11:32.332Z
---

FAUTE PR-dispo-f-04 — mineur — src/styles.js (A.u-styles) — FAIT NEUF, autres lignes que PR-tl-f-03 (styles.js:3671/3673)
Écran et geste : tablette tactile 820×1180 (pointer:coarse), profil Einsatzleitung.
Obtenu : ① l'étoile « Favorit » du fil d'Ariane (.nav-faden-stern, présente sur 35 écrans) = 28×44 px ; ② le bouton-icône « ✎ » des tableaux (td.no-print > .linkbtn ; Fuhrpark › Auto ↔ Mitarbeiter, Führerscheine) = 10×44 px.
Attendu : cible tactile ≥ 44 px dans les deux sens (règle de la maison, styles.js:4386 « chaque bouton offre une cible tactile de 44px »).
Cause : src/styles.js:18865-18867 « @media screen and (max-width:640px){ .nav-faden-stern{min-height:var(--tap);min-width:var(--tap)} } » — au téléphone seulement ;
        src/styles.js:4390 « .linkbtn{min-height:32px;padding:4px 2px} » — aucune largeur minimale.
Correction proposée (remplacer, pas insérer) :
  l.18865 → @media screen and (max-width:640px),(pointer:coarse){
  et dans ce même bloc : .linkbtn{min-width:var(--tap);min-height:var(--tap)}
Mesure avant (candidate train 30 @2a8b95bc09) : 71 étoiles à 28 px de large, 10 « ✎ » à 10 px (docs/PROFILS-1111/mesures/dispo-f-css-t30.json, 820x1180).
Banc .rouge : src/__tests__/profils-1111/dispo-f-ziele-44px-tablet.rouge.test.js (feuille réelle css de styles.js dans Chromium tactile ; 2 rouges, témoin téléphone vert).
Branche m2/p-dispo-f-1111, tête 9b853050a.
Pour mémoire, doublons NON renvoyés : PR-dispo-f-01 = PR-tl-f-01 (banc dispo-f-felder-16px-telefon.rouge.test.js, utilisable pour prouver la même correction) ; PR-dispo-f-03 = PR-tl-f-02 (l.5060).

