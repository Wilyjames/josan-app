# Les quatre écrans du jumeau : ce qui déborde, se répète ou se cache (24.12.2026, CSS-BUERO)

Mesuré dans l'app montée, données inventées, Geschäftsführung, 768 · 1024 · 1440 · 1906.
« Aujourd'hui » = `c4/zug20-stand-1505`. « Calme » = `c4/ruhe-zug20-1224` + `c4/jumeau3-ruhe-steuerung-1224`, clé `zwilling:ruhe_1224` allumée ; pour la ville, page bâtie depuis `c4/jumeau1-ruhe-1224` @ f99983d99b0.
Clair et sombre : Mein Überblick, Steuerung et Strategie donnent les mêmes constats dans les deux ; la ville n'a pas de version claire, elle reste sombre dans une app claire.
Images : `captures/ruhe-1224/releve-*.jpg`.

## 1. La ville (JUMEAU-1 ; 768 : MA-TELEFON)
| « Jetzt », une fois tout lu | 768 | 1024 | 1440 | 1906 |
|---|---|---|---|---|
| Boutons, aujourd'hui → calme | 66 → 24 | 94 → 96 | 112 → 109 | 116 → 111 |
| Mots, aujourd'hui → calme | 139 → 62 | 219 → 132 | 308 → 150 | 385 → 193 |
Le menu de l'app et les points de la ville sont comptés parmi les boutons.

**Réparé par la version calme** : les neuf questions tiennent sur la ligne aux quatre largeurs. Aujourd'hui, trois sont hors de vue à 1024 (1440 px dans 964) et plus de la moitié à 768 (1682 dans 768), sans signe qu'on peut défiler. Les noms sur la ville ne se serrent plus.

**Reste dans la version calme**
1. Mots à 1440 : 150, objectif 110. Le plus gros est « Das brennt » : le lieu entier vient avant le problème (« Probeheim Strecke – Hinterwalden, Streckenabschnitt km 104,350 bis 112,800 links: Handlampe ist nicht bereit »), 3 lignes à 1440, 4 à 1024. La direction dit une ligne pour les cas 2 et 3 : problème d'abord, lieu coupé par « … ».
2. 1024, « Jetzt » : la ligne « Alle 19 Fälle » est à moitié sous le bouton plein.
3. « Simulation » : la boîte « Vorschlag / keiner » en haut à gauche répète ce que dit la tafel (« Im Haus kann niemand einspringen »). « Verlauf » : trois zéros dans la même boîte, à côté de « nichts geändert ».
4. Tailles de texte visibles à la fois : 8 à 1024, 1440 et 1906 (« Jetzt »), objectif 5 : 12 · 12,5 · 13 · 14 · 15 · 18 · 22 · 24.
5. 1440 : le bouton « Folgen » flotte seul sous le groupe debout, séparé de lui.
6. 768, aujourd'hui, pendant la lecture : « Stand 15:19 » et « 61 fehlen noch » se touchent sans espace. Pas revu en calme pendant la lecture.

## 2. Mein Überblick (JUMEAU-2)
La clé calme ne change encore presque rien ici (aucun lot reçu).
1. **Coupé** : le lieu, à droite de chaque ligne : 142 px sur 510 à 1024, 165 sur 510 à 768, 336 sur 510 à 1440 ; entier à 1906. Six lignes sur sept à 768 et 1024, cinq à 1440. À 1024, il ne reste que « Beispielhausen Bf – H… ».
2. **Caché** : 7 lignes visibles sur 40, le reste défile dans la boîte ; seul le titre le dit (« 40 Zeilen »).
3. **Répété** : « Nach Dringlichkeit » et « Nach Thema » rangent la même liste que celle du haut ; à 1906, Josan redit en bas le cas le plus pressant. Huit cartes de même poids sous la liste, dont une « noch nichts » et une « nichts offen ».
4. Bon : le bouton plein est seul, la première ligne est bien ce qui presse.

## 3. Zwilling-Steuerung (JUMEAU-3)
1. Le lot calme fait ce qui est demandé : trois Bereiche, trois thèmes fermés, aucun débordement aux quatre largeurs.
2. **1024** : « Öffnen » et « Alles anhalten » prennent toute la largeur sur une ligne à eux, alors qu'à 768 ils tiennent à côté du titre.
3. **Se contredit** : « Warum geht es nicht weiter? » puis, dessous, « Alles geht weiter ».
4. **Répété** : « Zwilling-Steuerung » est dit par l'onglet et de nouveau en grand titre au milieu de la page, avec la même idée de réglage deux fois. Les pages d'hier restent (ordre du Chef) : seul leur titre est en cause.
5. À 768 et 1024, les onglets des pages d'hier sortent de l'écran (« Dossi… », « Übersicht » en dernier), sans signe.

## 4. Strategie et Zielsuche (JUMEAU-3)
Chemin : Zwilling-Steuerung, plus bas, onglet « Vergleich ».
1. **Illisible, 1024 et 1440** : chaque option est écrite en cinq colonnes serrées ; à 1024 on lit « Kos-ten: nicht ge-mes-sen » et « 7 Tage frü-her » mot par mot dans des boutons ronds de quatre lignes.
2. **Trop fort** : une phrase de six lignes en gros gras (« 26 Schichten voll besetzt, bleiben wie geplant (… und 3 weitere) … »). La décision (« Sparsam », 576 Std., +0 €) est à la fin.
3. **Répété** : « nicht gelesen: Fahrzeuge, Material, Mitarbeiter-Dokumente, Unterkunft » sous chaque option et encore sous la carte. `zwilling:ziel_alle_quellen_1224`, éteinte ici, doit déjà y répondre.
4. Longueur : la page fait 6 191 px à 768, 6 819 à 1024, 5 407 à 1440, 4 924 à 1906.

## Ce que je prends
Le style des points 3.2 et 4.1 si JUMEAU-3 n'a pas ces feuilles ouvertes, puis ce qui reste après chaque premier lot. Outils : `outils/jumeaux/` (`vier.mjs` ouvre et mesure, `stadtbau.sh` bâtit la page de la ville sans donnée réelle).
