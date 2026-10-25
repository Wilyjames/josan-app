---
name: defilement-anime-trompe-la-mesure
description: "12e faux rouge (17.09) : html{scroll-behavior:smooth} anime scrollIntoView, et le rectangle lu juste apres est celui d AVANT le mouvement ; elementFromPoint rend null (« recouvert par rien »), la garde de fenetre dit « bouton HORS de la fenetre (466,1794 dans 1280x900) ». Onze rouges sur lnb, einsatzleiter, fuhrpark. Toute recette defile en behavior:\"instant\" et mesure apres."
metadata: 
  node_type: memory
  type: project
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-17T12:19:36.560Z
---

Le second tour du bloc BE (17.09) a rendu onze rouges d une meme forme : « ↩ Feststellung zurücknehmen est recouvert en 552,1192 par rien » (einsatzleiter-3), « le bouton 📨 LN anfordern est HORS de la fenetre (480,2396 dans 1280x900) » (lnb-2, quatre ancres), et la meme chose sur fuhrpark-2. L agent d einsatzleiter-3 a trouve la cause dans `src/styles.js:1006` : `html{scroll-behavior:smooth}`. `el.scrollIntoView({block:"center"})` lance une animation ; `getBoundingClientRect()` lu dans le meme `evaluate` rend la position d avant, hors de la fenetre de 900 px, et `document.elementFromPoint` y rend null. La garde « un clic hors ecran reste vert » (7e forme) faisait alors son travail sur une mesure fausse.

**Why:** une garde n est juste que si sa mesure l est ; ici la garde etait bonne et la mesure prise trop tot. Le defaut n est pas dans l app (le defilement doux est un choix d ecran) mais dans la recette qui mesure pendant le mouvement.

**How to apply:** dans une recette, toujours `scrollIntoView({ block: "center", behavior: "instant" })` puis mesurer ; fait le 17.09 sur les 619 sites des lots et des helpers communs (commit « tout defilement de recette est instantane »). Un rouge « recouvert par rien » ou « HORS de la fenetre » avec un y superieur a la hauteur de la fenetre est cette forme, pas un defaut d app. Voir [[clic-hors-ecran-vert]], [[clic-sur-l-emballage]], [[rouge-se-corrige-sans-demander]].
