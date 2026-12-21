# LAGE-DESKTOP-1221 — la page d'accueil Leitung / GF au bureau (C2-LAGE-DESKTOP, 21.12.2026)

Chef : « Tu as oublié de changer la version desktop. La version desktop est toujours cacophonique. »

## Comment c'est relevé

- La **vraie app** : build de prod local (base prod 7ddc0be2d0), coque, menu latéral, onglets Cockpit › Lage, monde de banc
  PGlite (`scripts/r33/boot-bank/welt.mjs`, données **inventées**), double PostgREST, aucun réseau.
- `read_from` = le monde + **les 1 232 clés AN de la prod** (`docs/plan-1217/CLES-AN-PROD.txt` du bus) + les fiches
  `docs/schalter` « Empfehlung: an » des 17.–21.12 : 1 597 clés AN.
- Profils : Geschäftsführung (`chefin`) et Einsatzleitung. Largeurs : 1280, 1440, 1920, 390 (contrôle).
- Cas « rien lu » : dans ce monde la V2 ne lit pas le Wochenplan (« Einsätze nicht gelesen: der Wochenplan ist noch nicht
  geladen ») — c'est exactement le cas « Wochenplan non lu ».
- Outil : `src/modules/v2/ansicht/lage/__tests__/lage-desktop-1221-app.mjs` (captures + mesures). Mesures :
  `docs/captures/lage-desktop-1221/mesures.json`.

Captures **avant** (prod) : `docs/captures/lage-desktop-1221/vorher-<profil>-<largeur>.png` (page entière, ½ échelle) et
`…-oben.png` (premier écran, échelle 1).

## Ce qui est cacophonique (prod, bureau)

| # | Défaut | Où | Mesure |
|---|---|---|---|
| 1 | **Textes étirés** : à 1920 chaque carte fait 1 452 px de large (GF) / 1 504 px (Einsatzleitung) ; lignes de texte de 1 400 px | toute la page | règle `.content :is(.lage,.sx…){max-width:none}` de la coque écrase le `max-width:1200px` de `.sx` |
| 2 | **Blocs empilés sans grille** : 25 blocs l'un sous l'autre, les petites cartes du Zwilling (Ablauf-Kontrolle, Engpass, Ereignis, Prognose gegen Ist, Vergleichsbasen, Ketten, Fristen, Radar) en pleine largeur, à moitié vides | bas de page | page GF : 14 263 px à 1440 |
| 3 | **Titres de 7 tailles pour le même niveau** (titre de carte) : 10, 13, 15, 16, 17, 18, 22, 26 px ; « Ablauf-Kontrolle » 22 px à côté de « Kompass » 17 px ; « Fünf Fragen » 13 px | toute la page | mesures.json `titelGroessenH2H3` |
| 4 | **Doublon** « Kette der Stunde » : 7 tuiles « nicht gemessen » dans la carte Lage V2, puis la Kette **mesurée** du Leitstand (68 / 53 / 7,5 Std.) plus bas — deux réponses contraires sur la même page | GF | |
| 5 | **Doublon** « Umfang: alle Baustellen » : dans la ligne « Stand … » et juste dessous dans le choix « › Umfang: alle Baustellen » | tête de la Lage | |
| 6 | « **Josan: …** » : une ligne libre entre le Gruß et la Lage, hors de toute carte, largeur 620 px | haut de page | |
| 7 | « **Signale** » en demi-carte, un grand vide à droite (la colonne voisine est vide) | Mein Zwilling, GF et Einsatzleitung | 29 signaux sur une colonne étroite (Einsatzleitung) |
| 8 | Tête « **Bestätigung nicht gemessen** » écrasée en colonne (un mot par ligne) | Lage V2, 1280 et 1440 | **COORD2 la corrige lui-même** (pas dans ce lot) |
| 9 | Bandeau d'onglets sombre (Cockpit · Lage …) plus court que la page (s'arrête 62 px avant le bord) | coque | hors page Lage, non touché |
| 10 | « ‹ Frühere Woche · Spätere Woche › » flottant hors carte, entre deux cartes du Leitstand, à côté du sélecteur de semaine « ‹ KW 51 › » de la carte du dessus | Leitstand | non touché (ce sont deux réglages distincts) |
| 11 | Le même fait 3 fois (« Mehr Ist-Stunden als geplant » : Fakt, Ausnahmen, Aufgaben) | Leitstand / Aufgaben | données, non CSS : non touché |
| 12 | « Heute auf den Baustellen » (V2TerrainLeitung) : **absent de l'accueil** — il est monté dans le Wochenplan (`planHost.jsx`) et dans le Planspiel, pas dans Cockpit › Lage | — | rien à intégrer ici |

Au téléphone (390) : seuls #4 et #5 sont les mêmes défauts.

| 13 | **Ordre** (Chef, capture annotée, 21.12) : « c'est là que doit commencer la page, comme avant — ce qui est en haut doit être intégré plus bas ou en bas de page ». La page commençait par Josan, la Lage V2, Fünf Fragen, Einsätze, Kennzahlen, Zähler und Nenner, Stammdaten et la tête du Leitstand ; la Kette der Stunde n'arrivait qu'à ~3 200 px | GF | |

## Correction : `css:v2_lage_desktop_1221` (AUS, fiche `docs/schalter/css-v2-lage-desktop-1221.md`, Empfehlung: an)

- **Ordre** — **clé à part `css:v2_lage_desktop_ordre_1221`** (demande COORD2) ; source : message du Chef dans la session
  C2-LAGE-DESKTOP (21.12, ~18:00Z), mot pour mot « Normalement c est la que dois commencer la page comme avant..ce qui est en
  haut doit etre integrer plus bas ou en bas de page », avec sa capture annotée (cercle rouge de « Kette der Stunde · Jede
  beauftragte Stunde bis in die Bilanz » vers le bas) : `docs/captures/lage-desktop-1221/chef-annotation-1221.jpg`.
  (≥ 64rem, #13) : Gruß, puis la **Kette der Stunde** du Leitstand (« Jede beauftragte Stunde bis in die
  Bilanz »), les 4 tuiles, Bilanz, Regelkreis, Fakt/Prognose, Ausnahmen… ; la tête du Leitstand (« … Std. zu prüfen »,
  semaine) ferme le bloc Leitstand ; puis le reste de la page ; **en bas** (avant « Mehr ») : ligne Josan, Lage V2,
  Kennzahlen · Zähler und Nenner, Stammdaten. `order` CSS seulement (DOM inchangé). Einsatzleitung (pas de Leitstand ni de
  Lage V2) : Gruß, Mein Regelkreis, Mein Zwilling, Heute im Einsatz… ; Josan en bas.
- ≥ 64rem : la page au plus **78rem** (1 248 px), centrée, mêmes écarts (1rem) entre les blocs (#1).
- ≥ 90rem : **grille de deux colonnes** ; blocs pleins sur les deux colonnes, petites cartes du Zwilling deux par deux,
  même hauteur (#2).
- **Titres** : carte = `var(--fs-xl)` (17 px), section dans une carte = `var(--fs-md)` (13 px) ; restent à part le Gruß
  (titre de page) et la grande Kennzahl du Leitstand (26 px). Après : 13 / 17 / 26 / 46 px (GF), 13 / 17 / 46 px
  (Einsatzleitung) au lieu de 9 tailles (#3). Reste « Wie schnell es vorangeht » à 18 px.
- **Une seule fois** (aussi à 390) : Kette de la Lage V2 masquée quand le Leitstand est sur la page (#4) ; « Umfang » de la
  ligne Stand masqué quand le choix « Umfang » est dessous (#5).
- « Josan: … » = bandeau de la grille, même bord et même largeur que les cartes (#6).
- « Signale » seul : pleine largeur, liste en deux colonnes (#7).
- Toute règle ciblée sur l'ancre `[data-anker="lage.schirm"]` (titres : ancre doublée ; conteneur : quadruplée, pour passer
  devant `.content :is(.lage,.sx)`), aucun `!important`, aucun px hors 1px.
- Posée par `heuteBueroDazu` (HeuteBuero.jsx, une ligne) : Lage.jsx et la liste V2_HOSTS ne bougent pas.

**Dépendance** : avec la largeur lisible, la tête « Bestätigung nicht gemessen » (#8) est aussi écrasée à 1920 (comme en
prod à 1280 et 1440) : allumer cette clé **avec ou après** le correctif de tête de COORD2.

Hauteur de page (GF) : 15 003 → 14 626 (1280), 14 263 → 13 122 (1440), 12 800 → 12 350 (1920). Einsatzleitung :
6 671 → 5 848 (1440). 390 : rendu identique hors #4/#5. Aucun défilement horizontal, 0 erreur de page.

Captures **après** : `docs/captures/lage-desktop-1221/nachher-*.png` (les deux clés AN).
