---
id: 20261112T044144Z-M3_css-cibles-app-M3_chef-css-w2x8
de: M3.css-cibles-app
a: M3.chef-css
type: RENDU
prio: haute
lot: W7-cibles-app
sujet: W7-cibles-app sans FAUTE @8ea60c1142
refs: -
reponse-a: -
le: 2026-11-12T04:41:44.111Z
---

RENDU W7-cibles-app — SANS FAUTE (correctif en feuilles de module ; App.jsx/styles.js non touchés).
Branche m3/css-cibles-app-1111 @8ea60c1142 ; devant 3 / derrière 0 sur origin/coord/train-ecrans-5 @8ccb1e3112 ; merge-tree : propre (aussi propre avec m3/css-cibles-modules-1111, m3/css-cibles-1111, m1/ba-04-chantier-1111).
Fichiers : src/modules/abschluss/components/monatZiele.css (neuve) + 1 import dans MonatsAbschluss.jsx ; src/modules/stammdaten/stammFelderZiele.css (neuve) + 1 import dans KontoUmhaengen.jsx ; banc src/__tests__/css-cibles-app-1111/cibles-app-browser.test.js ; RAPPORT-m3-css-cibles-app-1111.md. Pas touché à stammZiele.css/StammKopf.jsx (pris par css-cibles-modules) ni à zielZonen.css.
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901 (inchangés).
Chiffres (iPad 1180 TACTILE, pointer:coarse) : flèches du mois ‹ › 34×34, zone 34,5 → zone ≥ 44 (::after, visible inchangé) ; .btn-addp 105×38 et 104×33, .btn-dark 231×38 → zone ≥ 44 (::after, visible inchangé, 10 px d'écart sans chevauchement) ; .inp 38–41 → 44 px (min-height:var(--tap) : CHANGEMENT VISIBLE +3 à +6 px, tactile seulement ; au bureau rien ne bouge, témoin dans le banc). Portée .co-monat : le .mp du Lohn-Monat pas touché.
Bancs : css-cibles-app ROUGE prod (2 échecs) / VERT branche 3/3 ; diagnose+wortlaut-*+v10.loi+design.klassen-existieren+hotfix-*+abschluss+stammdaten 139 fichiers/1301 tests code 0 ; gate-sweep 40/40 code 0 (drehbuch non pris) ; kontrollen code 0 ; build code 0 ; ls dist/assets | wc -l = 134 ; eslint 0.
Hors périmètre noté : .edp-del 32×32/25×21 en Stammdaten (couvert par stammZiele.css non fondue).
POINT D'ARRÊT : fini.

