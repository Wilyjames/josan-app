# CSS de la page de la ville (CSS-BUERO, compte 4)

## PRÊT, lot 4 : `prets/C4-CSS-STADT-4.patch`. **À poser avec le lot 1**
1. **Une faute de mon lot 1, corrigée** : à 390, j'avais caché « Heute » et « 30 Tage » dans la barre du temps de la Vorschau. Les cinq repères sont revenus et ne se touchent plus (de 381 à 430).
2. **Plus aucun code de fonction à l'écran** : « 200 HELFER », « 100 SI », « 150 SA » se montraient à une douzaine d'endroits (cartes, « Was daran hängt », moteurs). Réglé à un seul endroit, `geh()` dans `teile/c2-malen.js` : le mot remplace le code, dans le texte seulement. Cherché dans tous les états à 390 et 1440 : 0 reste.
3. « 0 Mitteilungen vom bis , » devient « Noch keine Mitteilung in dieser Zeit ».
4. Douze règles de style mortes ôtées ; rendu identique à 390 et 1440.

**Noms très longs** (« Beispielhausen Bf Rheinhafen Westkopf (Karlsruhe) », doubles noms) : toute la page à 360, 768 et 1440, rien d'écrasé ni de coupé.
Se pose aussi par-dessus `C4-KLARE-SAETZE.patch` (essayé, les quatre lots).
**Image** : `inventaire/css-1223/stadt-lot-4-zeitleiste.png`.
**Épreuves** : dix-huit, à 390 et 1440. Mêmes résultats que la page sans mes lots, sauf 53 : verte (6/7 avant). Rouges dans les deux : 01, 02, 07, 08, 11, 19, 21, 26-tage.
**Pas joué** : la série entière, un vrai téléphone, les vraies données.

## PRÊT, lot 3 : `prets/C4-CSS-STADT-3.patch` (un seul fichier, `klar.js`)
« eine Helfer fällt aus » devient « ein Helfer fällt aus », la même règle que dans « Mein digitaler Zwilling ». Vu dans la Simulation. Épreuves 28, 52-name et 53 vertes ; 07 (5 points) et 50 (52/53) rouges pareil sans mon lot.

## Regardé, rien à corriger
**Visite guidée** : parcourue en entier dans la page directe, huit stations, à 360 × 740 et 1440 × 900. Chaque texte se lit, rien n'est couvert, la vue d'avant revient, aucune erreur.

## Vitesse au doigt
Mesuré ici à 390, processeur ralenti 4 fois : Verlauf, Simulation, Vorschau, Suche sous 150 ms ; maison 155 à 190, Legende 135 à 210, Vollbild 170 à 230. La machine varie de 30 %.
Essayé, **sans gain prouvé, donc pas livré** : écrire autrement 29 règles que le navigateur essaie sur chaque élément (rendu identique, prouvé sur 80 000 éléments, mais pas plus rapide). Ne pas refaire. Le reste vient du programme, qui redessine 5 à 15 fois par geste : c'est là qu'il faut chercher, pas dans les feuilles.

## PRÊT, lot 2 : `prets/C4-CSS-STADT-2.patch` (après le lot 1)
Des feuilles de style seulement. Regardé : dix maisons, neuf sortes de cartes, les fenêtres, à 360, 768 et 1440.

1. Cartes : l'image d'un projet était coupée ; elle est entière.
2. Tableaux au téléphone : les titres des colonnes se touchaient (« Gemeldet Geschlossen Std. bis dahin ») ; ils sont séparés.
3. Tablette debout : dans le dessin d'une maison, les noms faisaient 7 de haut, illisibles. Ils ne sont plus que dans la rangée dessous, comme au téléphone.
4. Au doigt, 44 de haut : les liens d'une carte (32 avant), « Empfohlenen Wert übernehmen » (36), les boutons vers l'app (40), les gares du tableau (15).
5. Téléphone bas (360 × 740) : le dessin de l'Einsatzleitung a plus de place ; l'épreuve 31, rouge avant, est verte (156/156).

**Image** : `inventaire/css-1223/stadt-lot-2-avant-apres.jpg` (en haut avant, en bas après).
**Épreuves** : 28, 28-menues, 31, 53 vertes, 17 et 39 vertes à 390. Rouges, pareilles sans mes lots : 10 (49/52), 35-dingkarte (3/22, s'arrête sur ces données), 36-innen (2/3).
**Reste petit, exprès** : les points de la carte (17 à 27) ; les agrandir les ferait se couvrir. Chaque lieu s'ouvre aussi par « Alles finden », à 44.

## PRÊT, lot 1 : `prets/C4-CSS-STADT-1.patch`
Se pose sur `seite/` du bus avec `git apply` (essayé sur l'état du 23.12., 19:20). Neuf feuilles de style, 31 lignes. Aucun programme, aucun texte changé.

1. **Simulation, « Dieser Fall », au téléphone : le nom de la personne s'écrivait une lettre par ligne.** C'est la faute de la photo du Chef, à un autre endroit, dès la première vue. La cause : « Kosten offen: 1 Fahrt ohne Entfernung » prenait toute la ligne. Le nom garde sa place, la phrase passe dessous. Aussi mieux à 1440.
2. Vorschau, barre du temps au téléphone : « Stand 16:59 » sortait de la barre, « 30 Tage » et « 90 Tage » se touchaient à 390.
3. « Alle Vorhersagen » : la fenêtre était plus étroite que l'écran, contrairement aux autres.
4. « Der Weg der Stunde » : « Fehlt » et « Unterwegs » se touchaient, le cadre jaune coupait le chiffre.
5. Calendrier du Verlauf : les jours sans entrée se lisent (contraste 2,6 avant).
6. « Keine Verbindung » sous « Aufzeichnung » est aligné ; l'Überblick commence aussi haut que les autres.

**L'état et « Tour » dans la tête à 390** : regardé à 360, 375, 390, 412 et 768, avec et sans réseau ; ils ne se touchent pas. Épreuve 29 à 390 : 22 sur 22.

**Image** : `inventaire/css-1223/stadt-lot-1-avant-apres.jpg`.
**Épreuves** (données inventées `muster-bew`) : 53-schmal 7/7 à 360 et 1440 (6/7 à 360 avant) ; 28, 28-menues, 29-leiste, 29-zwei-wege, 37-netz-weg vertes. Rouges, pareilles sans mon lot : 08 (83/95), 31-blatt (155/156 à 360), 50-rundgang (51/53 à 360, 52/53 à 390).
**Pas joué** : la série entière, un vrai téléphone, les vraies données.

## Vu, pas du CSS
- « Die App hat nicht geantwortet. Es ist nichts passiert. » porte une coche verte.

## Suite
Rien d'ouvert dans les feuilles de style de la ville. J'attends les défauts vus sur la vraie page.
