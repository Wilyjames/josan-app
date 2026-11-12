# RAPPORT — M3.css-cibles-app · wagon W7-cibles-app · branche m3/css-cibles-app-1111

Base : origin/coord/train-ecrans-5 @8ccb1e3112 (train 33). **Correctif en feuilles de MODULE : AUCUNE FAUTE** (App.jsx 22520, styles.js 21440, roles.js 1901 : inchangés).

## Mesure (iPad 1180 × 820, TACTILE : hasTouch + isMobile, pointer:coarse ; admin, ?dev=dispo&welt=komm)
| Écran | Cible | Avant (visible / zone) | Après (visible / zone) |
|---|---|---|---|
| Monat & Statistik | flèches ‹ › du mois (.co-monat .mp>button) ×2 | 34×34 / 34,5 | 34×34 / ≥ 44×44 (::after) |
| Stammdaten | champs .inp (≈ 220, dont 132 visibles mesurés) | 38 à 41 px de haut | 44 px (min-height:var(--tap)) — **CHANGEMENT VISIBLE** +3 à +6 px, tactile seulement |
| Stammdaten | « + Mitarbeiter » (.btn-addp, .ma-suche) | 105×38 | visible inchangé, zone ≥ 44 |
| Stammdaten | « + hinzufügen » (.btn-addp, .sec-b) | 104×33 | visible inchangé, zone ≥ 44 (10 px d'écart avec le bouton sombre : zones sans chevauchement) |
| Stammdaten | « ✉ Alle einladbaren einladen » (.btn-dark, .wax-bar) | 231×38 | visible inchangé, zone ≥ 44 |
| (témoin) bureau, souris | flèches / champ de recherche | 34 / 38 | 34 / 38 (rien ne bouge) |
À 390 px (téléphone) les flèches font déjà 44 (styles.js:4679) : pas touchées. Vu à l'œil (photo 1180 tactile) : rien ne se superpose, pas de défilement horizontal.

## Fichiers
- `src/modules/abschluss/components/monatZiele.css` (neuve) + 1 ligne d'import dans `MonatsAbschluss.jsx` (rendu par MonatView, importé statiquement par App.jsx). Portée `.co-monat` : le .mp du Lohn-Monat (LohnBereich) n'est pas touché.
- `src/modules/stammdaten/stammFelderZiele.css` (neuve) + 1 ligne d'import dans `KontoUmhaengen.jsx` (importé statiquement). Feuille à part : `stammZiele.css` / `StammKopf.jsx` sont pris par m3/css-cibles-modules-1111 (même ligne d'import → conflit évité).
- Banc `src/__tests__/css-cibles-app-1111/cibles-app-browser.test.js` (vite + Chromium, réseau bloqué hors 127.0.0.1, zone mesurée par elementFromPoint au pas de 0,5 px).
Aucune classe neuve, aucun :has().

## Hors périmètre, notés (non corrigés)
- Stammdaten 1180 tactile : croix .edp-del 32×32 et 25×21 (.pause-row) → déjà couvertes par stammZiele.css (m3/css-cibles-modules-1111, non fondue) ; cases à cocher 13×13 dans un <label> (la cible réelle est le label).
- .mp du Lohn-Monat (LohnBereich) : non mesuré, interdit à ce wagon.

## Bancs
