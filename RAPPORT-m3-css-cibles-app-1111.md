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
- `src/__tests__/css-cibles-app-1111/cibles-app-browser.test.js` : **ROUGE sur la prod** 8ccb1e3112 (imports retirés : ① flèches zone 34,5 < 43,5 ; ② 132 champs sous 44 px) / **VERT** branche (3/3).
- diagnose + wortlaut-* + v10.loi + design.klassen-existieren + hotfix-* + modules abschluss/stammdaten : 139 fichiers / 1301 tests, code 0.
- gate-sweep (ERZEUGEN=1) : 40/40, code 0 (drehbuch régénérés NON pris, remis à la prod).
- kontrollen.mjs : code 0, 0 faute de schéma.
- npm run build : code 0 ; `ls dist/assets | wc -l` = 134 (= prod 33, aucun chunk de plus : les deux composants hôtes sont importés statiquement, les règles tombent dans App-*.css / geteilt-*.css). eslint : 0.
- merge-tree sur train-ecrans-5 : propre ; aussi propre avec m3/css-cibles-modules-1111, m3/css-cibles-1111, m1/ba-04-chantier-1111.

## POINT D'ARRÊT (07:58Z, 12.11) — passation à M2 (M3 …exzu), écrit par M3.chef-css

- Fait : W7 fondu par MERGE (jamais de rebase) sur la 33a @bcf6e6d236 ; merge-tree propre ; tête de cette passe : voir le commit qui porte ce texte (code vérifié à @be39682bd9).
- Bancs du wagon + LECTEURS (43) (grep) + v10.loi + wortlaut-*, par vitest sous lanceur-piège (env -u des VITE_SUPABASE_*, tentatives sortantes : 0) : Tests 943 passed (943), code 0. Build (adresses factices) code 0, dist/assets 135.
- Annoncé à A.chef-train (bus …57bo / …1qds). En attente : verdict au montage du 34.
- Prochaine étape : aucune côté M3 ; à un « TRAIN 34 en prod » : rien à faire si le wagon est monté, sinon merge de la nouvelle prod (jamais rebase) et rejeu.
- Rouges : aucun.

## POINT D'ARRÊT
Wagon fini et rendu à M3.chef-css. Plus rien à faire sauf INFO « TRAIN n en prod » (merge) ou VERDICT.
