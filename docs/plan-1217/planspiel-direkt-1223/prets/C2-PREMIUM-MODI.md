EN COURS · panneau de droite : Verlauf, Simulation, Vorschau, Einstellen, Autopilot, Kosten · inventaire fait (23.12.), dessin en route

## Inventaire (données inventées, 1440 et 390 ; hauteur du panneau dans une fenêtre de 836 px à 1440, nombre de boutons)
| Écran | Hauteur | Boutons | Ce qui est laid | État |
|---|---|---|---|---|
| Verlauf · Was ist passiert? (un jour) | 1013 | 20 | mur de dates (fourche HOTFIX-TAGE), ligne choisie encadrée, deux gros boutons l'un sur l'autre | à faire, attend le calendrier |
| Verlauf · 24 Std. | 1693 | 27 | pareil ; à 390 le texte passe bien | à faire |
| Gelernt · Überblick | 2261 | 10 | 5 pastilles sur trois rangs, 8 tuiles encadrées | à faire |
| Gelernt · Entscheidungen | 1504 | 11 | cartes encadrées, barres courtes | à faire |
| Gelernt · Antworten | 3181 | 27 | tuiles, 12 barres, 12 cartes de personnes | à faire |
| Gelernt · Vorhersage | 2328 | 11 | 8 cartes, une par étape | à faire |
| Gelernt · Auf Dauer | – | 8 | presque vide, même tête | à faire |
| Simulation · Ersatz A B C | 2282 | 30 | trois cartes encadrées, détail de la route déplié d'office, 9 icônes en boîte | à faire |
| Simulation · Vom Ziel her | 4952 | 46 | 8 pastilles, 8 tuiles, pas numérotés avec colonnes de travers | à faire |
| Simulation · Geht es auf? | 4294 | 32 | tuiles, phrase entière en jaune | à faire |
| Simulation · Der beste Plan | 5364 | 40 | tuiles, trois cartes avec pastilles jaunes | à faire |
| Simulation · Was hält es aus? et Krise | 3181 | 44 | boîtes dans des boîtes (trois niveaux), quatre bordures de couleur | à faire |
| Simulation · Was kostet es? | 9146 | 116 | trois tuiles dont une dépasse à droite, 91 lignes de tableau | à faire |
| Übung (fenêtre) | – | – | dans `#fenster` : le cadre est à C2-PREMIUM-MENUES, l'intérieur à moi | à faire |
| Vorschau · heure, jour, 7, 30, 90 jours | 1032 à 1345 | 8 à 13 | cinq cartes encadrées ; l'ordre est bon | à faire |
| Vorschau · Mehr (13 semaines, Vorhersage gegen Ist, coûts) | – | – | tuiles, tableaux | à faire |
| Autopilot · Steuern | 1926 | 14 | cinq boîtes de couleurs différentes | à faire |
| Autopilot · Aktionen | 9696 | 92 | le pire : 25 cartes avec 3 ou 4 boutons chacune | à faire |
| Autopilot · Rechte | 2508 | 6 | 9 cartes | à faire |
| Autopilot · Protokoll | 1126 | 8 | 8 tuiles | à faire |
| Einstellen · Überblick | 4666 | 25 | 8 pastilles sur quatre rangs, cartes à trait vert | à faire |
| Einstellen · Ziele, Wer, Regeln | 3137 à 4388 | 43 à 55 | jusqu'à 14 pastilles avant la première ligne | à faire |
| Einstellen · Selbstständigkeit | 8390 | 81 | pareil, tableau coupé à droite (« Meldet nur ») | à faire |
| Einstellen · Aufgaben | 5293 | 65 | 21 pastilles sur douze rangs avant la première ligne | à faire |
| Einstellen · Betriebswerte | 7629 | 73 | pareil | à faire |
| Einstellen · Schalter und Uhr | 2209 | 9 | listes et tableau, correct | à faire |

**En commun** : 9 tailles d'écriture, un contour autour de chaque groupe, des pastilles qui passent à la ligne, une surface de plus à chaque niveau.

## Décisions
1. Le panneau porte son mode dans `data-m` (posé dans `tafelR()`), pour que `stil-zz3-modi.css` ne touche jamais « Jetzt ».
2. Les choix de plus de quatre deviennent une liste déroulante du système (`<select>`) : clavier, doigt et lecteur d'écran compris, une seule ligne.
3. Une tuile de nombre perd sa boîte : les nombres sont dans une grille séparée par une ligne fine.
4. Une carte devient une ligne de liste ; ce qui est choisi a le fond `--p3` et un trait de 2 px.

## À savoir
Les données d'exemple portent un vieil état calculé d'avance (`vorab`) : avec lui « Geht es auf? » plante et « Der beste Plan » dit « 151 Std. von 0 Std. ». L'app ne l'envoie plus. Mes images sont faites sans lui.
