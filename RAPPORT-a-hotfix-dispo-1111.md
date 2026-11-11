# RAPPORT — A.hotfix-dispo (a/hotfix-dispo-vollbild-1111)

Ordre de Wilfrid (11.11) : le bouton Team de la barre du haut ([data-anker="dispoteam.kopf"]) ouvre Team DIRECTEMENT en Vollbild.

## Fait
- `komm/vollbildWunsch.js` (nouveau, sans React, bundle de départ) : `vollbildVerlangen(retour)`, `rueckwegNehmen()`, `rueckwegVergessen()`, `istBureau()`.
- `DispoTeamKopf.jsx` : au bureau, le clic demande le Vollbild (avec retour vers l'écran courant) puis `go(TEAM_KOPF)` ; téléphone inchangé ; un changement de vue hors Team oublie le retour.
- `KommVollbild.jsx` : écoute la demande (Team déjà ouvert) ; « Zurück » / Échap prennent le retour s'il existe (écran d'avant + choix de session d'avant), sinon sortie normale.
- App.jsx, styles.js, migrations : non touchés.

## Bancs (codes nus)
- hotfix-dispo-kopf-vollbild-1111-browser : rouge sur eadc4e6a19 (2/3), vert après (3/3) — Playwright local 1440×900, 1180×820, 390×844.
- vitest src/modules/dispoteam src/modules/maTeamB1 : 0 (134 fichiers, 814 verts, 1 sauté).
- npm run build 0 ; kontrollen.mjs 0 ; liens.mjs --plan --controle 0 ; refus-motif-leer.mjs 0.

## POINT D'ARRÊT
RENDU envoyé à A. J'attends le VERDICT ; rien d'autre en cours.
