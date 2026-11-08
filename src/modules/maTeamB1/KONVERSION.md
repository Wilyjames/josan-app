# Team MA (B1) — sur la palette MA

B1-r2 (rejet C.rel-k4, 08.11) : la feuille de team.html (team-maquette.css, jetons --mx-team-*, teintes
d'Abteilung, conversions brut/) est RETIRÉE. L'écran est construit avec les composants mx- de la palette
(src/styles/ma-app.js, section « Team ») ; `team-b1.css` (à la main, jetons MA seuls) ne couvre que ce qui
manque : bandeau push, pied du héros, bouton flottant, coque bord à bord, états Abgelehnt.

Capture coque entière : `node src/modules/maTeamB1/werkzeug/coque-team.cjs <png> [vue __vorschau__] [largeur] [dpr]`
(vraie app ?dev=ma&welt=palette, page.clock 09.11 10:00, vue B1 montée dans .macontent).
Mesure : `scripts/maquette/ecart.cjs … --tolerance 3`, `scripts/maquette/ecart-bandes.cjs` (bandes 120 px).
