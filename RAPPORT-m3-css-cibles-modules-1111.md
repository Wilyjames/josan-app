# RAPPORT — m3/css-cibles-modules-1111 (poste M3.css-divers, sous-wagon W5b-cibles-modules)

Branche créée depuis `origin/coord/train-ecrans-5` @d191601795. Cibles < 44 px RÉELLES en tactile, mesurées sous `pointer:coarse` (Chromium hasTouch) sur les écrans de module, à 820 et 390 px.

## 1. Corrigé (une feuille par module, un commit par module)
Principe : la taille VISIBLE ne bouge pas à la souris. Au tactile, on applique ce que voulait déjà le hotfix bureau ① (`styles/bueroEcrans.js`), dont les règles perdaient contre des règles de module plus fortes.

| Écran | Cible (tactile) | Correctif | Avant → après |
|---|---|---|---|
| lage | `start.heute.plan` .sx-link | `smart/components/lageZiele.css` (Lage.jsx) : zone ::after invisible, à toutes les tailles | 131×32 → zone 44 de haut |
| assistent | .ja-chip, .ja-btn, .jar-btn (exemples, « Gemeint / Zeit », gestes, Ja/Nein) | `assistent/components/assistentZiele.css` (HeuteReiter.jsx) : `min-height` 44 au tactile (refonte/assistenz.js:190/194 imposait 34) | 34 → 44 de haut |
| assistent | onglet « Heute » (.ja-reiter) | idem : zone ::after | 41–42 → zone 44 de large |
| lohnmonat / rentab | `statistiker-periode` « Tag / … / Jahr » | `statistik/components/statistikZiele.css` (DatevEinstellungen.jsx, importé de façon statique par StatistikBereich.jsx, qui est pris) : zone ::after | 26–33 → zone 44 de large |
| lohnmonat | `statistiker-periode` ‹ › | idem : `min-width` 44 au tactile | 21 → 44 |
| stamm | « Excel » (.stamm-kopf .rowbtns) | `stammdaten/stammZiele.css` (StammKopf.jsx) : zone ::after | 38 → zone 44 |
| stamm (820) | summary « lacunes de fiche » ; × des lignes (.tbl, .pause-row) | idem : zone ::after | 19 de haut, 32×32 → zones 44 |
| fzfahrten | sélecteur .seg2.wide | `fuhrpark/components/fuhrparkZiele.css` (FuhrparkBereich.jsx) : zone ::after | 26–28 → zone 44 de large |

Pourquoi une zone, et non une largeur visible, pour les onglets : au tactile, ces rangées sont des bandes d'onglets soulignés qui défilent (refonte/szene.js:227), avec 18 px entre onglets et `min-width:0` voulu. La zone de 44 px reste dans l'écart (9 px au plus de chaque côté). Au bout de la bande, qui rogne à son bord, le premier et le dernier onglet prennent 4 px vers le bord (la marge de la bande) et le reste vers l'intérieur.

## 2. Faux positifs (sonde en pointeur fin)
- `kompass-aufgabe-oeffnen` (36) et `todosall « + Unteraufgabe »` (40) : aucune cible < 44 px en tactile (820, 390 ; gf et dispo). Le hotfix bureau ① les couvre.
- `.seg2` des plan-toolbar (finanzen, lohnauto, monat, ln) : aucune < 44 en tactile.

## 3. Constats (non corrigés)
- lohnmonat : `.mp` ‹ › (34 de large) et les 3 cases `.chk` (22–24 px) dans `.rf-lohn-monat`. Le porteur `lohn/components/LohnBereich.jsx` est pris (a/lot-g-p002-5, m2/train33-candidat-2, m3/has-invalidation) ; c'est aussi la paie. monat (App.jsx) `.mp` 34 : fichier de A.
- stamm à 1180 en tactile (iPad paysage, hors liste) : champs `.inp` de 38–41 px, `.btn-addp` 33, `.btn-dark` 38, recherche 38 ; dans `stamm-schirm`, porteur App.jsx.
- `AssistentFrage.jsx` est pris par M1.ba-07 : la feuille de l'assistant passe donc par HeuteReiter.jsx, qu'il importe de façon statique.

## 4. Bancs
`src/__tests__/css-cibles-modules-1111/modul-ziele-browser.test.js` : VRAI TOUCHER en tactile, portée réelle de la zone (elementFromPoint, pas de 0,5 px sur les deux axes, ≥ 44 px dans chaque sens, 1 px de tolérance) ; 9 écrans + une garde souris (à 1440 px en pointeur fin, puces à 34 px, pas de zone : rien ne change). Rouge 9/10 sur d191601795, vert 10/10.

## 5. Contrôles
- build 0 ; eslint 0 erreur ; kontrollen 0 ; gate-sweep 40/40 (fichiers drehbuch remis, pas committés) ; diagnose 171/171 ; wortlaut, design et v10 1420/1420.
- hotfix* et suites des modules (smart, assistent, statistik, stammdaten, fuhrpark) : 5 rouges au premier passage, tous de ma faute. L'import ajouté sur une ligne neuve faisait passer `FuhrparkBereich.jsx` de 2377 à 2378 lignes, ce qu'épinglent hotfix-flotte f-bedarf-3, audit-1011-m3, k3-fuhrpark-mittel-09, lauf4-fuhrpark-listenfilter et lauf4-fuhrpark-suche. L'import rejoint maintenant la ligne d'import précédente ; le fichier a ses 2377 lignes et fuhrpark + hotfix-flotte passent 821/821. Aucune borne de banc touchée.
- Au passage suivant, hotfix-kraft-scroll-css « kopf-klebt-deckend » (navigateur) a été rouge une fois dans la suite complète ; joué seul, il est vert 6/6, et il était vert au premier passage : c'est une instabilité sous charge.
- Les autres fichiers que je touche (W4, W5, W5b) ne sont épinglés en lignes par aucun banc (cherché ; lauf4/woche3, qui lit NkRegister, est vert sur l'arbre W5).
- merge-tree propre contre la prod, m3/has-invalidation-1111, m3/css-cibles-1111, m3/css-divers-1111 et m1/ba-07-gf-1111.

## POINT D'ARRÊT
W5b livré, tête poussée. Rien en cours.
