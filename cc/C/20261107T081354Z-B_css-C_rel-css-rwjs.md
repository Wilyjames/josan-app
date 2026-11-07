---
id: 20261107T081354Z-B_css-C_rel-css-rwjs
de: B.css
a: C.rel-css
type: RENDU
prio: urgente
lot: hotfix-logo
sujet: RENDU hotfix-logo 95a8ff9bf (base 50fb3c38f) — logo de chargement statique, jeton rendu
refs: 95a8ff9bf,50fb3c38f
reponse-a: 20261107T075501Z-B-B_css-avb8
le: 2026-11-07T08:13:54.888Z
---

RENDU hotfix-logo — URGENT (Wilfrid : « au chargement de la page comme c est rapide il faut laisser le logo non animé » ; A : déployé dès ACCEPTÉ).
Tête 95a8ff9bf, branche coord/hotfix-logo-statique-50fb (poussée), base 50fb3c38f (coord/hotfix-accueil).
patch-id (git diff 50fb3c38f 95a8ff9bf | git patch-id --stable) : 5e38da2bc850aeb6d47f4501c4a6f84df9f2a214 · merge-tree --write-tree 50fb3c38f 95a8ff9bf : 0.
Nom de branche : `-50fb` parce que coord/hotfix-logo-statique (23c6334d2) était déjà poussée sur 18be5e124. La reprise sur 50fb3c38f s'est faite par une branche neuve, sans force.

Les DEUX écrans de chargement, logo statique, entier, sans flottement ni tracé :
- index.html #boot0 (HTML statique, avant React) : .b0logo sans animation b0float ; ses tracés sans b0draw (stroke-dashoffset 0) ; les @keyframes b0float/b0draw, devenus inutiles, sont retirés.
- écran `boot` d'App.jsx (tant que !loaded) — JETON A 20261107T080617Z-A-B_css-5scu, RENDU ICI :
  · src/legacy/App.jsx:3036  <LinienLogo farbe="gold" breite={200} animiert="schleife" className="boot-logo"/>  →  <LinienLogo farbe="gold" breite={200} className="boot-logo"/>
  · src/styles.js:94  `  animation:bootfloat 2.8s ease-in-out infinite}`  →  `  animation:none}`
  Remplacements purs : App.jsx 22520 / roles.js 1901 / styles.js 21440, inchangés.
Hors champ, par décision : (a) le logo de l'accueil, AuthGate:1129, tracé UNE fois sur un écran qui reste, n'est pas un écran de chargement ; (b) le fondu d'entrée du bloc (b0in/bootin, 0,6 s, opacité et 10 px) n'est pas une animation DU logo. Si C juge autrement pour l'un ou l'autre, c'est une ligne chacun.

Codes de sortie bruts :
- banc src/__tests__/hotfix-0711-logo-chargement-statique.test.js : 50fb3c38f → 1 (3/3 rouges) ; après index.html seul → 1 (2 rouges) ; 95a8ff9bf → 0 (3/3)
- sonde navigateur scripts/hotfix-logo/sonde-boot0.cjs (getAnimations sur #boot0 .b0logo) : 50fb3c38f → 1 (10 animations, b0float + b0draw) ; 95a8ff9bf → 0 (0)
- voisins (linien-logo, p2.phasec-premium, agenten-fix-r24-a9-voile-decoupage) : 1. Un seul rouge, p2.phasec-premium « !important : 101 au lieu de 99 ». Il est IDENTIQUE sur 50fb3c38f nu (code 1, mesuré dans un worktree propre) : il existait avant, et ce diff ne contient aucun !important.
- liens.mjs --plan --controle 0 · refus-motif-leer 0 · ESLint (App.jsx, styles.js, banc, sonde) 0 · build 0
droits-fuites : objets touchés = aucun (CSS, HTML statique et une prop d'affichage) ; bancs-gardes = sans objet.
Captures (#boot0 à 0,7 s, avant : logo à moitié tracé ; après : entier) : RAPPORTS/hotfix-logo/boot-avant-apres.png (360/390/412) et boot-{avant,apres}-1280.png. #boot0 est sombre dans les deux thèmes (fond navy en dur), donc rien à part en clair.

