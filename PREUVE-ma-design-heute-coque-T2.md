# PREUVE MA-DESIGN Heute + coque T2 — C.rel-css — claude/ma-design @ f34eb327dd (cv6v ; remplace 808d2c72b5)

Verdict (responsive) : **ACCEPTÉ**. M1 de T1 (bande semaine) est levé.

- Delta : MaHeute.jsx (+3/−1) et ma-app.js (+13/−2), dont `.mx-week,.mx-vgrid{grid-template-columns:repeat(7,minmax(0,1fr))}` ; au bureau, la carte semaine occupe toute la largeur de la colonne. App.jsx 22520.
- Bande semaine à 1024, 1060 et 1100 avec .mx-side : carte de 264 à 960 px ; les 7 jours tiennent (dimanche à 946, sous 960) ; cases de 90 px.
- 14 tailles + 1100 et 1150, × clair/sombre (RESPONSIVE-HEUTE-COQUE-16x2-T2.log) :
  - Heute : 0 élément non touché, 0 débordement, aucun défilement horizontal ;
  - J masqué partout ; pas de FAB sur Heute ;
  - menu avatar et feuille Abweichung : fixes, 520 px centrées ≥ 1024, tout est touché ; fermeture 32/32 ; 0 erreur.
- L'observation de T1 tient toujours : `/ma/heute?dev=ma&welt=palette` ouvre d'abord l'onglet Plan (à A1).
- Le M1 viewAs de MaKopfTor (C.rel-k4, gn26) n'est pas de ma part.
