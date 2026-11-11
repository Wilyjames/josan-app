# RAPPORT A.u-styles — wagon n°5 (11.11.2026)

Branche `a/u-styles-5-1111`, tirée de `origin/coord/train-ecrans-5` @5f5420910f (express 31h).
Lignes REMPLACÉES seulement : styles.js 21440 avant = après. Aucun `!important`, aucun `overflow-wrap:anywhere` ajouté.

| faute | fichier:ligne | avant → après | banc (src/__tests__/u-styles-1111/) |
|---|---|---|---|
| PASSE5-ZB-01 (M1.c-zeit → A.hotfix-bureau, …6k2f / …85y2) | src/styles.js:12041 + 15436-15438 | bascule en fiches `@media (max-width:620px)` seulement → `.ze-tbl-wrap{container:ze-tbl/inline-size}` + `@container ze-tbl (max-width:1279px){…fiches…}` ; la grille des fiches (`tr{display:grid}`) est posée l. 12041, AVANT la media query du téléphone (≤ 430 px la carte reste en bloc, comme z2-rendu ① l'exige) | passe5-zb-01-zeiterfassung-cadre : 4 rouges (820/1024/1180/1440) → 5 verts (+ témoin 1900 reste tableau) |
| P051-F6 (M2, …rs3c) | src/styles.js:2734 | `.kf-k{…nowrap…}` → même règle + `.kf-lt-form .kf-k{white-space:normal}` | p051-f6-grund-label-390 (repris de a/parcours-051-1111 @5b67d14e0a) : rouge (325 px dans 284) → vert |
| PR-tl-f-01 (M2, …0eb6) | — (rien à changer) | — | tl-f-01-champs-16px-chromium : 3 verts (8 sélecteurs ≥ 16 px à 390 et 820 tactile ; témoin 1440) |
| X3b (décision M1, …xtv3) | — (rien à changer) | — | x3b-aufgabe-form-nicht-verdeckt : 2 verts (témoin) ; d2-aufgabe-panel-kette:426 vert, inchangé |

## Tranché (et pourquoi)

**PASSE5-ZB-01 — bascule en fiches par requête de conteneur, ni ≤ 1100 px ni colonne Ist compactée.**
Mesure dans l'app locale (vite, `?dev=dispo`, Durchführung › Zeiterfassung, réseau coupé hors 127.0.0.1), Administrator et Einsatzleitung identiques :

| viewport | cadre | tableau avant | colonnes hors champ avant | après |
|---|---|---|---|---|
| 390×844 | 344 | 344 (fiches) | — | fiches, 344/344 |
| 820×1180 | 758 | 1247 | Abrechnung, Präsenz, Durchführung, Mehr | fiches en grille, 758/758 |
| 1024×768 | 658 | 1252 | Abrechnung, Präsenz, Durchführung, Mehr | fiches, 658/658 |
| 1180×820 | 814 | 1252 | Präsenz, Durchführung, Mehr | fiches, 814/814 |
| 1440×900 | 1074 | 1233 | Durchführung, Mehr | fiches (4 cases par ligne), 1074/1074 |
| 1900×1000 | 1514 | 1514 | — | tableau, inchangé |

- Le tableau porte `min-width:max-content` (`.tbl-wrap table`) : son contenu MINIMAL fait 1233–1252 px (9 colonnes de commandes : deux champs heure + 2 boutons, « Stunden abrechnen », deux sélecteurs de 132/208 px, 3 boutons Mehr). Les % des colonnes (12041-12049) ne jouent pas ; lever ce min-width ne change rien (mesuré : 1252 px quand même).
- « Colonne Ist compactée » : Ist ne fait que 147 px ; il manque 160 px à 1440 et 600 px à 1024 → ne règle rien seul.
- « Bascule ≤ 1100 px » (viewport) : laisse 1180 (814/1252) et 1440 (1074/1233) cassés.
- Choix : le tableau ne s'affiche que s'il tient EN ENTIER dans son cadre (requête de conteneur à 1279 px, idiome déjà dans la feuille : `.cock-cols .sec-b`, `.bk`) ; sinon des fiches en grille `repeat(auto-fill,minmax(min(100%,13.5rem),1fr))`, la personne en tête de fiche. Le seuil suit le CADRE (barre latérale ouverte ou non), pas la fenêtre.
- Wortlaut clause 403 (l.7840) : « tous les écrans de tous les profils tiennent à toute largeur … sans texte coupé ni chevauchement ». Une colonne Präsenz/Durchführung cachée sans indice ne « tient » pas.
- Limite connue : le seuil est en px ; à police 150 % le tableau peut redemander plus que 1279 px entre 1280 et ~1900 px de cadre. À mesurer par M1.c-zeit si besoin (sonde : scripts dans le rapport, ci-dessous).

**X3b — non appliquée, motivée.** Mesuré dans l'app (Administrator, 390×844 tactile, tâche ouverte, « Blockieren » ouvert, défilement par pas de 30 px du haut en bas) : **0 recouvrement** du formulaire (label, textarea, « Bestätigen ») par la barre (332 px, sticky). Raison : dans AufgabePanel.jsx le formulaire `.aufg-d-form` SUIT la barre `.aufg-d-befehle` ; une barre `sticky; bottom` ne se décale que vers le haut, sur ce qui la PRÉCÈDE. Aucun banc « dernier champ recouvert » ne peut être rouge → pas de correction (méthode : rouge avant, vert après ; on n'ajoute pas un padding de 332 px sans preuve). Banc témoin posé (rougira si un jour la barre recouvre le formulaire). Si H4 vise autre chose (clavier iOS ouvert, autre écran), à rerouter avec le scénario exact. d2:426 vert, la barre reste collante.

**PR-tl-f-01 — déjà corrigée (wagon n°4, styles.js:4389).** Les 8 sélecteurs rouges du banc statique de M2 (`.inp.cell`, `.inp.sm`, `.inp.mini`, `textarea.inp`, `.inp.ta`, `.fsearch-bar input`, `.ja-inp`, `.kat-suche`) mesurés par Chromium avec la feuille de la maison : tous ≥ 16 px à 390 et 820 tactile. Le banc statique ne lit pas `:is(…):not(#ios-zoom)` (même constat que M2.chef-profils-b, …v3nl). Rien à corriger ; banc Chromium posé comme preuve.

**P051-F6** : le libellé d'un champ dans un formulaire `.kf-lt-form` passe à la ligne ; `.kf-k` garde `nowrap` ailleurs (fiches clé/valeur). La correction en ligne de M1.c-durch n'est pas dans le train (DurchfuehrungBoard.jsx:614 sans style) : la règle de styles.js suffit, plus besoin du style en ligne.

Hors file : `src/__tests__/u-styles-1111/026-2-refus-motif-telefon.test.js` — retiré `/* global process */` (eslint no-redeclare, seul rouge eslint du dossier).

Note de résolveur : `src/__tests__/_kaskade.js` (résolveur statique) ignore les conditions `@container` et applique ces règles à toute largeur. D'où l'ordre choisi : la grille avant le bloc ≤ 430 px (téléphone = bloc, pour Chromium comme pour le résolveur), le reste après. Le banc ZB-01 cite la ligne du Wortlaut (l.7840) et non « clause N » : une citation « clause N » dans src/ change le document calculé `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` (v10.loi ③c), qui n'est pas à moi.

## Bancs (codes nus) — tête 91ea19edec (dernier commit de code ; le commit suivant ne touche que ce RAPPORT)
- Rejeu 15:26:24Z → 15:31:28Z, `npx vitest run <286 fichiers>` = tous les lecteurs de styles.js (`git grep -lE "styles\.js|src/styles/|from ['\"][./]*styles['\"]" -- '*.test.js' '*.test.jsx' '*.test.mjs'`) + v10.ein-wort-bricht-nicht-in-der-mitte + d2-aufgabe-panel-kette + src/__tests__/u-styles-1111/* → 285 fichiers verts, 3855 tests verts, 1 rouge, code 1.
- Le rouge : `src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx` (a) « tout tableau … dans un cadre à défilement » — lit le JSX de datencenter (aucune lecture de règle) ; ROUGE AUSSI sur origin/coord/train-ecrans-5 @5f5420910f (worktree, même commande). Pas à moi.
- Arbre fusionné = HEAD : origin/coord/train-ecrans-5 est ancêtre (derrière 0).
- Avant correction : passe5-zb-01 4 rouges / 5 ; p051-f6 1 rouge / 1 (texte 325 px dans 284).
- d2-aufgabe-panel-kette (dont :426 collante) vert ; v10.ein-wort-bricht-nicht-in-der-mitte vert ; v10.loi 8/8 vert ; z2-rendu-bureau-und-telefon 25/25 vert.
- `npx eslint --quiet src/__tests__/u-styles-1111/` → 0.
- `git diff origin/coord/train-ecrans-5 HEAD -- src/styles.js | grep '^+' | grep -c anywhere` → 0 ; `!important` ajoutés → 0.
- Mesure app locale (vite 127.0.0.1, `?dev=dispo`, réseau coupé) après correction : .ze-tbl-wrap scrollWidth = clientWidth à 390/820/1024/1180/1440/1900, Administrator et Einsatzleitung ; cibles ≥ 44 px ; tableau conservé à 1900.

## merge-tree (`git merge-tree --write-tree HEAD <b>`)
- origin/coord/train-ecrans-5 @5f5420910f : code 0 (derrière 0, devant 7 avant ce RAPPORT).
- origin/a/hotfix-dispo-standard-1111 @68e57ef210 : code 0 (ne touche pas styles.js).
- origin/m1/hotfix-kraft-ordnen-1111 @ea58076f7f : code 0 (ne touche pas styles.js).

## Les trois `wc -l`
- src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901
- Co-Authored-By dans les commits de la branche : 0.

## Boîte
Six messages traités et ackés (…xtv3, …0eb6, …fhfv, …rs3c, …v3nl, …mhwn). Boîte vide. F91, F16, X3 non rouvertes.

## POINT D'ARRÊT
Wagon n°5 rendu (A, A.chef-train, copie A.chef-uniques). Jeton styles.js toujours chez moi jusqu'au train. Reste ouvert hors de ma file : V-04/05/22/23 et H7 (relayés à A.hotfix-bureau au wagon 4) ; X3b à rerouter par M1 seulement avec un scénario qui montre le recouvrement (clavier iOS ouvert ?). Fini.
