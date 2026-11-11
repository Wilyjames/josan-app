# RAPPORT A.u-styles — wagon n°5 (11.11.2026)

Branche `a/u-styles-5-1111`, tirée de `origin/coord/train-ecrans-5` @5f5420910f (express 31h).
Lignes REMPLACÉES seulement : styles.js 21440 avant = après. Aucun `!important`, aucun `overflow-wrap:anywhere` ajouté.

| faute | fichier:ligne | avant → après | banc (src/__tests__/u-styles-1111/) |
|---|---|---|---|
| PASSE5-ZB-01 (M1.c-zeit → A.hotfix-bureau, …6k2f / …85y2) | src/styles.js:15436-15438 | bascule en fiches `@media (max-width:620px)` seulement → `.ze-tbl-wrap{container:ze-tbl/inline-size}` + `@container ze-tbl (max-width:1279px){…fiches en grille…}` | passe5-zb-01-zeiterfassung-cadre : 4 rouges (820/1024/1180/1440) → 5 verts (+ témoin 1900 reste tableau) |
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

## Bancs (codes nus)
Voir la section « Rejeu » ci-dessous (rempli après le rejeu).
