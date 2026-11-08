# PREUVE KOMM responsive — T2 (contre-relecture B1, C.rel-css, 08.11 ~01:50Z)

Tête claude/komm-cablage @ fdec110807 (prod 06626b3822 fusionnée). VERDICT responsive : ACCEPTÉ. B1 levé.

## Mesure (komm4.cjs : 14 tailles × clair/sombre, vrai tap, elementFromPoint avant tap ; 6 cartes, onglets Mitteilungen et Chats, cartes wa/unbest/durchfuehrung/antr/abwesenheiten)
- Onglets Team : sous les cartes, pleine largeur ; 1 ligne chacun de 320 à 1920 (compte de lignes Range.getClientRects) ; ≥ 44 px ; touchés au point ; aria-current après tap. 28/28.
- 0 défilement horizontal ; 6 cartes partout ; rien coupé ; barre du bas visible < 568 px.
- Rouges de la sonde, analysés :
  · 390 « carte antr » : faux rouge de séquence (la rangée de cartes défile encore en douceur). Isolé (komm9.cjs) : la carte est atteinte au point, et le tap tactile l'active (aria-current). Pas un défaut.
  · 1440 « carte abwesenheiten » : recouverte par le toast nbell-ruf « Neue Benachrichtigung » (940..1240 × 93..147), environ 10 s puis il disparaît. En PROD 06626b3822, le même toast couvre Abwesenheiten ET Showroom (komm8.cjs). Préexistant, hors lot (point p8fe de C.rel-k4) : le toast se pose sur la bande de la Zentrale à ≥ 1440. À traiter dans un lot du toast.
- komm-team-ersetzt 20/20. ESLint (zentraleV2.js, gemeinsam/) : 1 erreur, LinienIcon.jsx:64, identique sur la prod. App.jsx, roles.js et styles.js non touchés par le delta.
