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

## Lot 2 (tablettes, cibles tactiles restantes)
`src/styles/bueroEcrans.js`, toujours sous `(pointer:coarse)` : fil d'Ariane `.nav-faden-teil` (18 px de haut), bandeau
Ressort `.zentrale-glied` (34 px, règle `.shell .content .zentrale .zentrale-glied{height:34px}`), `.linkbtn` (✎ 🗑),
boutons `.btn/.btn-p/.btn-prim/.btn-ghost/.jd-g/.ja-*/.chip-pick/.lage-tab`. Banc : lot1.test.js (bloc « lot 2 »).

## Tableau APRÈS lot 1 + 2 (@c3511646d, build local, instrument corrigé : défilement instantané, rogné ≠ caché)
Fichiers : `HOTFIX-ECRANS/mesures/tableau-apres-lot2.md` (Administrator, 67 vues × 33 profils, dialogues compris),
`HOTFIX-ECRANS/mesures/tableau-apres-lot2-rollen.md` (Einsatzleitung 35 vues, Verwaltung 26, Geschäftsführung 66 ×
iPad 768, 820 Mac, 1024q Mac, 1180q iPad, tél. 390, bureau 1280). JSON bruts : `HOTFIX-ECRANS/mesures/*.json.gz`.
- 🟢 PARTOUT : défilement horizontal, hors écran, tableau rogné (Wochenbilanz verte), caché par une barre fixe,
  navigation, rotation, formulaires (clavier simulé 55 % compris) — sauf « plan (Speichern caché) » à 430, 1024q,
  1133q, 1280q, 1280 : FAUX POSITIF de l'instrument en mode « formulaire en ligne » (le bouton retenu est l'ouvreur
  « ＋ Papier-Leistungsnachweis erfassen », défilé hors de sa liste) — le formulaire lui-même est vert.
- 🟠 cibles < 44 px : 67/67 vues → 13-14 vues (iPad 744-820), 35-40 vues (834 et au-delà, paysage). Reste : grilles
  denses de Lohn (jours 21×22, cellules), Assistent (puces 34 px), champs `.inp` à 38-40 px dans Dokumentation /
  Kosten / Löhne, `.ca-btn.ca-sm` 23 px, QM `.qmu-btn` 28 px. → lot 3 (gênant résiduel).
- Bureau (souris) : 0 changement de cible (règles sous pointer:coarse seulement).
- Appels hors 127.0.0.1 : 3, tous de géocodage (nominatim/photon), abandonnés ; aucun vers une base réelle.
Captures avant/après : `HOTFIX-ECRANS/captures/avant-apres/` (Wochenbilanz, Fahrzeugliste, Datencenter à 744 iPad et
820 Mac), `HOTFIX-ECRANS/captures/dialoge/` (téléphone, clavier simulé, avant), `HOTFIX-ECRANS/captures/team-tablette/`.

## Bancs (codes nus)
- `npx vitest run src/__tests__/hotfix-ecrans-bureau-1111` → 2 fichiers, 8/8 (H7 rouge 2/3 sur fddbebab1e).
- Bancs existants lisant la feuille (255 fichiers : styles.js, qualitaet, refonte, mobilFein, breiteFein) → 3723/3723.
- eslint fichiers touchés : 2 erreurs ANTÉRIEURES dans breiteFein.js:43/45 (imports débranchés, corrigées sur train-31
  par fd7a0f5e5), aucune neuve.
- Instrument navigateur : `HOTFIX-ECRANS/outils/ecrans-bureau.mjs`, tableaux ci-dessus.

## Hors de ma part / non repris
- Lignes de A.u-styles @6d332694de (styles.js 4389, 8132, 18865-18866 : champs 16 px ≤ 1024/coarse, onglets Lohn,
  ☆ et ✎ des tableaux) : NON contenues dans coord/train-ecrans-5, non refaites ici ; les bancs M2 PR-dispo-f-04,
  PR-tl-f-01, PR-lohn-f-03 attendent ce wagon.

## Lot 3 (gênant résiduel) — @d88c3f0ac8
`src/styles/bueroEcrans.js`, sous `(pointer:coarse)` : champs `.inp` / `.inp.cell` / `.w-betrag` (38-40 px) et petits
gestes de modules (`.ca-btn.ca-sm`, `.qmu-btn`, `.btn-dark.sm`, `.btn-addp`, `.dc-blick-tab`, `.btn-wa.sm`, `.sx-link`,
`.drow.klickbar`) à 44 px. Instrument : l'ouvreur d'un formulaire en ligne n'est plus pris pour son « Speichern ».
Tableau : `HOTFIX-ECRANS/mesures/tableau-apres-lot3.md` — 🟢 partout (33 profils × 67 vues, 16 formulaires, rotation),
cibles < 44 : 12 vues (iPad ≤ 820), 22-25 (≥ 834), bureau 0. Reste volontairement : jours du calendrier de Lohn
(21×22, grille dense de 31 cases) et quelques puces de l'Assistent.
Bancs : hotfix-ecrans-bureau-1111 9/9 ; 255 fichiers de style 3724/3724.

## POINT D'ARRÊT
Lots 1-3 + H7 verts et poussés, RENDU 3 envoyé. Team/Komm : T1 réglé par le wagon d620dbcf30, T2/T3 chez M2.
Reste ouvert (gênant, non bloquant) : calendrier Lohn 21×22 au doigt, puces Assistent 34 px.
