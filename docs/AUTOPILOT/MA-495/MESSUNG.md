# Wortlaut 495 · le Mitarbeiter au téléphone, mesuré AVANT

Relevé du 08.10.2026, app locale (Vite, arbre w495-ma-telefon, tête 3c0dfa9bb, la même feuille que l'app en ligne index-Ciki54au.js pour le compte Mitarbeiter), harnais `?dev=ma&mid=<premier Mitarbeiter de la démo>`, Chrome headless, 375 x 812, facteur 3, clair et sombre, sept onglets. Outil : `scripts/handbuch/ma-495-messen.mjs vorher`. Chiffres : `vorher/messung.json`. Captures : `vorher/<onglet>-<thème>.png`.

Les mots de le propriétaire : « non le menu en bas du tel n es pas ok » (494) ; « sur ton tel l app a l air trop serrer et touffu » ; « sur ton tel tt doit etre moderne et beau » (495).

## 1. Ce que les chiffres disent

### La tête (.mahead)

| Mesure | Valeur |
|---|---|
| Hauteur | 67 px (sous une bannière d'anniversaire de 40 px : la démo fête ce jour) |
| Lignes de texte | salutation 11,5 px en capitales dorées, nom 15 px |
| Gestes à droite | quatre boîtes sombres de 44 x 44 px (Tutorial, Suchen, Glocke, Abmelden), liseré clair, 5 px d'écart |
| Avatar, langue | masqués sous 430 px (règle antérieure) |

Lecture : la tête tient en une rangée, mais quatre pavés sombres bord à bord pèsent plus que le nom. Rien n'y est coupé.

### La barre du bas (.tabbar, data-anker ma-tabbar)

| Mesure | Valeur |
|---|---|
| Hauteur | 55 px (boutons 54 px), sans zone sûre visible dans la capture (env() vaut 0 en headless) |
| Rembourrage de la barre | 0 4 px ; aucun écart entre les boutons |
| Largeur d'un onglet | 52,4 px pour sept |
| Icône | 20 x 20 px, 4 px au-dessus du libellé |
| Libellé | 11,5 px, graisse 600 (800 pour l'actif), espacement .01em |
| Libellés les plus larges | « Stunden » 47,4 px, « Material » 46,1 px, « Anträge » 45,3 px dans 52,4 px : 2 à 3 px de marge de chaque côté |
| Coupés ou débordants | 0 sur 7 à 375 px (à 360 px l'onglet fait 50,3 px : « Stunden » n'aurait plus que 1,5 px de marge ; la capture refusée venait d'une largeur plus étroite ou d'un autre paquet) |
| Cibles sous 44 px | 0 |

Lecture : les sept libellés tiennent au pixel près et se touchent visuellement (« Material Anträge » lus comme un seul mot). C'est le « serré » de la barre : pas une coupe, une absence d'écart et un lettrage trop petit avec de l'espacement de lettres.

### La bande « Josan denkt mit » (.jd-band), présente sur les sept onglets

| Mesure | Valeur |
|---|---|
| Hauteur | 215 px sur 650 px utiles entre la tête et la barre : un tiers du premier écran, sur CHAQUE onglet |
| Gestes | « Warum? » et « Erledigen » en deux pavés de 48 px de haut, pleine largeur partagée |
| Rail | un trait d'or de 2 px à gauche, ombre, bord |

Lecture : c'est la première cause du « touffu ». Un homme qui ouvre « Stunden » voit d'abord la même bande que sur « Heute », puis seulement 435 px de son onglet.

### Les cartes

| Onglet | Cartes mesurées | Rembourrage | Rayon | Bord |
|---|---|---|---|---|
| Heute | .lma.card, .sm-zu.card, .sm-schicht.card | 12 px | 10 px | 1 px, ombre |
| Plan | .uk-karte 13 x 15 px ; .mcard 13 px | 13 px | 14 px | 1 px, rail doré de 4 px à gauche |
| Stunden, Profil, Material | .sec | 0 (corps .sec-b à 17 x 20 px) | 14 px | 1 px, ombre |
| Chat | .ma-an-item | 10 x 12 px | 14 px | rail doré de 4 px |
| Anträge | .antr-item | 10 x 0 px | 0 | filet |

Cadres dans des cadres encore comptés : 2 sur Material (.ma-mat-history-row), 1 sur Profil (.kf-item.blau). L'alerte « Leistungsnachweis fehlt » (Plan) est un pavé rouge plein, bord rouge de 2 px, 11 lignes de haut.

### La typographie en usage (onglet, nombre de blocs de texte par taille)

| Onglet | Tailles en usage | Blocs sous 12 px | Interligne « normal » (non posé) |
|---|---|---|---|
| Heute | 11,5 (30), 13 (58), 14 (22), 15 (7), 16 (11), 19 (1) | 30 | 112 sur 129 |
| Plan | 11 (8), 11,5 (21), 12 (37), 13 (106), 14 (24), 15 (14), 17, 19 | 29 | 116 sur 213 |
| Stunden | 11,5 (9), 12 (3), 13 (10), 14 (17), 26 (1) | 9 | 29 sur 40 |
| Chat | 8 (5), 11 (6), 11,5 (24), 12 (15), 13 (11), 14 (13), 15 (7), 19 (9) | 35 | 63 sur 90 |
| Material | 11 (4), 11,5 (16), 12 (4), 13 (10), 14 (5), 15 (2), 22 (2), 30 | 20 | 32 sur 44 |
| Anträge | 11 (4), 11,5 (3), 12 (10), 13 (4), 14, 15, 22 (7) | 7 | 16 sur 30 |
| Profil | 11 (21), 11,5 (51), 12 (3), 13 (29), 14 (27), 15 (3), 30 | 72 | 87 sur 135 |

Lecture : le corps vit à 13 et 14 px, les étiquettes à 11 et 11,5 px, et sur le Profil plus de la moitié des textes sont sous 12 px. Huit tailles cohabitent sur Chat. L'interligne n'est posé presque nulle part.

### Le premier écran (entre la tête et la barre, 650 px)

| Onglet | Éléments visibles | Blocs de texte | Gestes | Hauteur de page |
|---|---|---|---|---|
| Heute | 72 | 32 | 5 | 4 164 px |
| Plan | 46 | 20 | 10 | 7 022 px |
| Stunden | 38 | 18 | 5 | 1 537 px |
| Chat | 36 | 18 | 6 | 2 632 px |
| Material | 41 | 17 | 3 | 1 823 px |
| Anträge | 38 | 23 | 10 | 1 093 px |
| Profil | 53 | 17 | 5 | 4 987 px |

### Cibles et contrastes

| Mesure | Valeur |
|---|---|
| Cibles sous 44 px | 0 sur les sept onglets (le lot 444 les avait relevées) |
| Textes coupés | 2 sur Chat (small), 0 ailleurs |
| Contrastes sous 4,5 | Stunden 2 (le titre doré de la carte des heures, 1,06 lu sur le fond de la carte : la carte est sombre, le relevé lit le premier fond opaque au-dessus, c'est un faux rouge de méthode), Chat 3 (.ma-an-head et .linkbtn à 4,2), Material 7 (l'avant-titre .ma-mat-eyebrow à 1,37 sur fond blanc, le h2 à 1,06 : la carte ouverte a un fond sombre non opaque pour le relevé), Profil 3 (l'avatar) |

Lecture : les vrais rouges de contraste sont l'avant-titre doré sur blanc (2,7 à 1,4 selon l'opacité) et les liens dorés du chat (4,2). Ils appartiennent à des règles qui citent `--akzent` pour du texte ; le lot 495 ne les touche pas (ils sont de la charte 4B, section « l'or de la marque n'est pas l'or du texte »), il les nomme pour la suite.

## 2. Ce qui est serré ou touffu, à l'œil, avec les chiffres

1. La barre du bas : sept onglets de 52 px sans écart, lettrage de 11,5 px espacé, « Material » et « Anträge » bord à bord. Rien n'est coupé à 375 px, mais rien ne respire.
2. La tête : quatre boîtes sombres de 44 px alignées à droite, plus lourdes que le nom.
3. La bande « Josan denkt mit » : 215 px sur 650, sur chaque onglet, deux pavés de gestes de 48 px.
4. Les cartes : 12 à 13 px de rembourrage, rail doré de 4 px, alerte en pavé rouge, 8 px entre deux cartes de plan.
5. Le texte : corps à 13 et 14 px, 7 à 72 blocs sous 12 px par onglet, interligne non posé.
6. Le bouton flottant de Josan (56 px) recouvre la dernière ligne de la Lage (« Erfahrung nicht gemessen » coupé sous lui).

## 3. Ce que le relevé ne dit pas

Le pixel réel d'un téléphone : la zone sûre du bas vaut 0 en headless, elle s'ajoute sur l'appareil. Le relevé lit le DOM, pas le rendu d'une police par le système.
