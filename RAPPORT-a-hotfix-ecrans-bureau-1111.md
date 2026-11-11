# RAPPORT — A.hotfix-bureau · hotfix « tous les écrans, tablettes et iPad » (11.11)

Ordre (11.11 ~10:20Z) : « Hotfix très très urgent : vérifie que l'application s'adapte bien à tous les écrans
et est responsive, notamment même pour les tablettes et les iPad. »
Ma part : écrans de BUREAU (Cockpit, Dispo, Stammdaten, Verwaltung, Fuhrpark, Material, Statistik, Lohn,
réglages/droits, dialogues, tableaux, menus et navigation). L'autre fenêtre (A.hotfix-ma) : connexion + Mitarbeiter.

Branche : a/hotfix-ecrans-bureau-1111, depuis origin/coord/train-ecrans-5 @fddbebab1e.

## Instrument
`HOTFIX-ECRANS/outils/ecrans-bureau.mjs` — copie élargie de `HOTFIX-TEAM-CSS/outils/ecrans.mjs` (M2) :
app BÂTIE localement (vite build, Supabase factice bank.supabase.co), double pgrest sur PGlite, comptes
p-rolle-<drole>@bank.test ; tout appel hors 127.0.0.1 abandonné et compté. Toutes les vues du menu latéral
du rôle, 35 profils (téléphones, iPad portrait/paysage joués deux fois : UA iPad ET UA Mac + tactile
maxTouchPoints 5, tablette Android, bureau), rotation sans rechargement sur les tablettes.
Mesures par vue : défilement horizontal de page, éléments hors écran (sans défileur), tableaux sans
défileur propre, boutons cachés par une barre fixe (haut au début, bas en fin de défilement), dialogues
plus hauts que l'écran sans défilement, textes rognés sans « … », cibles tactiles < 44 px, navigation.

## Tableau AVANT (fddbebab1e, rôle Administrator, 67 vues × 33 profils)
Fichier complet : `HOTFIX-ECRANS/mesures/tableau-avant-fddbebab1e.md`.
- 🟢 partout : défilement horizontal de page, éléments hors écran, navigation (tiroir ☰ ≤ 1020 px, menu latéral au-delà ;
  barre basse seulement ≤ 430 px), et cela à l'identique en UA iPad et en UA Mac + tactile (la mise en page ne lit
  jamais le user-agent : media queries de largeur / pointeur seulement). Rotation portrait → paysage sans rechargement :
  la mise en page suit (seule la Wochenbilanz reste rouge, F1).
- 🔴 tableau rogné : Wochenbilanz (F1) à 360/390/430, 744, 1024 portrait et paysage.
- 🟠 cibles < 44 px sur 67/67 vues à chaque profil tactile (F4).
- « caché par une barre » : colonne NON fiable dans ce passage (l'instrument mesurait pendant un défilement `smooth`) ;
  remesurée avec défilement instantané : il ne reste que le rappel de notification passager (F3) et, au téléphone,
  la barre basse sur un champ amené par le focus (F2).

## Fautes
| n° | gravité | écran / tailles | mesure | cause |
|---|---|---|---|---|
| F1 | BLOQUANT | Wochenbilanz, tableau « Auto · Kraftstoff » ; tél. 360-430, iPad 744, 1024 portrait/paysage | table 728-794 px dans 674 px, colonnes km/Liter/Kosten inatteignables | `src/styles/breiteFein.js:58` overflow-x:hidden sur `.wb-bilanz .sec-b>.table-scroll` |
| F4 | GÊNANT | toutes vues, tout écran tactile (iPad UA iPad ET Mac, Android) | .mbt/.nbell 40 px, ◀▶ semaine 32 px, bouton de semaine 32 px de haut, recherche 34 px, ☆ 28 px | `src/styles/refonte/kopf.js:50-63` tailles « bureau » dès 621 px sans regarder le pointeur |
| F2 | GÊNANT | téléphone 360/390, 13 formulaires sur 16 | champ / « Speichern » sous la barre basse après focus (clavier simulé : hauteur 55 %) | pas de scroll-padding-bottom pour `.mobbar` |
| H7 | GÊNANT | Datencenter, tablette 768/820 | ligne de 335 px, 2 pièces visibles sur 29 | colonne Aktionen 81 px (relevé M1.r30a, correction A.u-styles) |
| F5 | GÊNANT (statique) | menu latéral ≥ 1021 px (iPad paysage), `.lnd-file` | `height:100vh` sans dvh | `styles.js:230`, `styles.js:13419` |
| F3 | COSMÉTIQUE | toutes, au téléphone surtout | le rappel « Neue Benachrichtigung » recouvre ‹ KW › tant qu'il est là | toast passager (se ferme seul, ✕) — non corrigé, ✕ porté à 44 px |

## Corrections (lot 1)
- `src/styles/breiteFein.js` (+3 lignes, fichier libre) : `.wb-bilanz .sec-b>.table-scroll{overflow-x:auto}` (F1).
- `src/styles/bueroEcrans.js` (NEUF) accroché en dernier par `src/styles/mobilFein.js` (fin de MOBIL_FEIN_CSS) :
  ① `@media (pointer:coarse)` cibles 44 px (F4) ; ② `@media screen and (max-width:430px)` scroll-padding-bottom quand
  la barre basse existe (F2) ; ③ Datencenter colonne Aktionen 232 px dès 621 px (H7). Aucun !important, aucun UA.
- `src/styles.js` (2 lignes REMPLACÉES, 21440 inchangé) : 230 `.side` + `height:100dvh` ; 13419 `.lnd-file` + `100dvh` (F5).
- `src/legacy/App.jsx` : non touché (22520).

## Bancs
- `src/__tests__/hotfix-ecrans-bureau-1111/lot1.test.js` (F1, F2, F4, F5 : forme et place des règles) — 4/4.
- `src/__tests__/hotfix-ecrans-bureau-1111/h7-datencenter-tablette.test.js` (repris de a/rev-datencenter @2afea92308) :
  rouge 2/3 sur fddbebab1e (ligne 335 px), vert 3/3 après.
- Instrument navigateur `HOTFIX-ECRANS/outils/ecrans-bureau.mjs` : avant/après (voir tableau APRÈS).
- Bancs existants qui lisent mobilFein/breiteFein : 5 fichiers, 51/51.

## Hors de ma part / non repris
- Lignes de A.u-styles @6d332694de (styles.js 4389, 8132, 18865-18866 : champs 16 px ≤ 1024/coarse, onglets Lohn,
  ☆ et ✎ des tableaux) : NON contenues dans coord/train-ecrans-5, non refaites ici ; les bancs M2 PR-dispo-f-04,
  PR-tl-f-01, PR-lohn-f-03 attendent ce wagon.

## POINT D'ARRÊT
Lot 1 + H7 commités et poussés ; mesure « après » complète en cours (35 profils, dialogues compris).
