EN COURS · panneau de droite : Verlauf, Simulation, Vorschau, Einstellen, Autopilot, Kosten · inventaire fait (23.12.), dessin en route

## Inventaire (données inventées, 1440 et 390 ; hauteur du panneau dans une fenêtre de 836 px à 1440, nombre de boutons)
| Écran | Hauteur | Boutons | Ce qui est laid | État |
|---|---|---|---|---|
| Verlauf · Was ist passiert? (un jour) | 1013 | 20 | mur de dates (fourche HOTFIX-TAGE), ligne choisie encadrée, deux gros boutons l'un sur l'autre | à faire, attend le calendrier |
| Verlauf · 24 Std. | 1693 | 27 | pareil ; à 390 le texte passe bien | refait, images faites |
| Gelernt · Überblick | 2261 | 10 | 5 pastilles sur trois rangs, 8 tuiles encadrées | refait, images faites |
| Gelernt · Entscheidungen | 1504 | 11 | cartes encadrées, barres courtes | refait, images faites |
| Gelernt · Antworten | 3181 | 27 | tuiles, 12 barres, 12 cartes de personnes | refait, images faites |
| Gelernt · Vorhersage | 2328 | 11 | 8 cartes, une par étape | refait, images faites |
| Gelernt · Auf Dauer | – | 8 | presque vide, même tête | refait, images faites |
| Simulation · Ersatz A B C | 2282 | 30 | trois cartes encadrées, détail de la route déplié d'office, 9 icônes en boîte | refait, images faites |
| Simulation · Vom Ziel her | 4952 | 46 | 8 pastilles, 8 tuiles, pas numérotés avec colonnes de travers | refait, images faites |
| Simulation · Geht es auf? | 4294 | 32 | tuiles, phrase entière en jaune | refait, images faites |
| Simulation · Der beste Plan | 5364 | 40 | tuiles, trois cartes avec pastilles jaunes | refait, images faites |
| Simulation · Was hält es aus? et Krise | 3181 | 44 | boîtes dans des boîtes (trois niveaux), quatre bordures de couleur | refait, images faites |
| Simulation · Was kostet es? | 9146 | 116 | trois tuiles dont une dépasse à droite, 91 lignes de tableau | refait, images faites |
| Übung (fenêtre) | – | – | dans `#fenster` : le cadre est à C2-PREMIUM-MENUES, l'intérieur à moi | à faire |
| Vorschau · heure, jour, 7, 30, 90 jours | 1032 à 1345 | 8 à 13 | cinq cartes encadrées ; l'ordre est bon | refait, images faites |
| Vorschau · Mehr (13 semaines, Vorhersage gegen Ist, coûts) | – | – | tuiles, tableaux | refait, images faites |
| Autopilot · Steuern | 1926 | 14 | cinq boîtes de couleurs différentes | refait, images faites |
| Autopilot · Aktionen | 9696 | 92 | le pire : 25 cartes avec 3 ou 4 boutons chacune | refait, images faites |
| Autopilot · Rechte | 2508 | 6 | 9 cartes | refait, images faites |
| Autopilot · Protokoll | 1126 | 8 | 8 tuiles | refait, images faites |
| Einstellen · Überblick | 4666 | 25 | 8 pastilles sur quatre rangs, cartes à trait vert | refait, images faites |
| Einstellen · Ziele, Wer, Regeln | 3137 à 4388 | 43 à 55 | jusqu'à 14 pastilles avant la première ligne | refait, images faites |
| Einstellen · Selbstständigkeit | 8390 | 81 | pareil, tableau coupé à droite (« Meldet nur ») | refait, images faites |
| Einstellen · Aufgaben | 5293 | 65 | 21 pastilles sur douze rangs avant la première ligne | refait, images faites |
| Einstellen · Betriebswerte | 7629 | 73 | pareil | refait, images faites |
| Einstellen · Schalter und Uhr | 2209 | 9 | listes et tableau, correct | refait, images faites |

**En commun** : 9 tailles d'écriture, un contour autour de chaque groupe, des pastilles qui passent à la ligne, une surface de plus à chaque niveau.

## Décisions
1. Le panneau porte son mode dans `data-m` (posé dans `tafelR()`), pour que `stil-zz3-modi.css` ne touche jamais « Jetzt ».
2. Les choix de plus de quatre deviennent une liste déroulante du système (`<select>`) : clavier, doigt et lecteur d'écran compris, une seule ligne.
3. Une tuile de nombre perd sa boîte : les nombres sont dans une grille séparée par une ligne fine.
4. Une carte devient une ligne de liste ; ce qui est choisi a le fond `--p3` et un trait de 2 px.

## À savoir
Les données d'exemple portent un vieil état calculé d'avance (`vorab`) : avec lui « Geht es auf? » plante et « Der beste Plan » dit « 151 Std. von 0 Std. ». L'app ne l'envoie plus. Mes images sont faites sans lui.
5. Toutes les fonctions d'un mode sont ouvertes en tête (`funktionen()` dans `teile/b0-teile.js`) : 10 en Simulation, 8 en Einstellen, 6 dans « Gelernt », 4 en Vorschau, 4 dans l'Autopilot.
6. Autopilot, Aktionen : chaque ligne dit le cas, les heures et le jour limite ; les boutons sont dans la ligne dépliée.

## Contrôles (23.12.)
Aucun débordement à 1440 et 390 sur les vues mesurées. Avec les données d'exemple, les épreuves 06, 12, 13, 17 et deux points de la 21 (A3, A16) échouent. 12, 13, 17 et 21 échouent pareil sur la page sans mes changements ; 06 s'arrêtait à la même erreur sur une page d'avant plus ancienne.

## Reste
Vieilles règles de style à retirer.

## Droits (`RECHTE-PLANSPIEL-1223.md`)
`seite/rechte-planspiel.js` est le seul endroit qui lit les droits : `RECHTP.sim()`, `RECHTP.ein()`, `RECHTP.tief()`. Il cache les boutons et les champs fermés par une règle de style, arrête le même ordre venu d'ailleurs, et pose une seule phrase en tête. Le serveur vérifie à l'écriture ; la page ne fait que montrer.
- « Tief » : Soll, Soll d'un profil, Stufen, Netz, Schwellen, Abläufe, et la bascule des Betriebswerte. À remplacer par la liste de C2-ROLLEN16 quand elle existe (`TIEFE` dans `einstell.js`).
- Dans un bâtiment, une ligne dont la page ne connaît pas la sorte compte comme « tief ».
- L'arrêt réel d'un domaine (`stopp-app.js`) garde ses propres droits, donnés par l'app.
- Épreuve : `abnahme/test-38-rechte.mjs`, lire, Einsatzleitung, direction, Administrator, et le champ absent.

## Dernier passage (57812a3265c, 23.12.)
Vertes à 1440 et 390 : 07, 08, 10, 19, 23, 25-was-waere, 27, 29-zwei-wege, 30, 31, 33-nur-ansehen (119/119, bloc « gestes » vide), 38-rechte.
Rouges : 11 à 390 (Legende, 17 éléments dépassent), 24 à 390 (des maisons disent « nicht gelesen » au lieu de « wird gelesen »).
Pas repassées sur cette tête, rouges sur a02630669df : 06, 12, 13, 21 (A3, A16), 09 (M3 : l'épreuve compte les lignes ajoutées par L11).

## Suite du 23.12., 16:44 (trois points de COORD2)
- **Chiffres en tête** : dans « Vom Ziel her » et « Der beste Plan », les quatre chiffres du plan sont sous le titre, puis les fonctions en trois groupes, deux colonnes. À 1440 × 900 et au téléphone, les groupes sont repliés : une fonction y demande un clic de plus. Ouverts dès 1000 de haut. Une fonction nouvelle tombe dans le dernier groupe.
- **« Nur ansehen »** : une seule fois, en tête ; plus rien en bas.
- **Réglages selon les droits** : plus de liste de profils dans `einstell.js`, `b11-einst.js`, `proben.js`. Même partage que `tiefe.json` : frist, vertretung, traeger, verteilung sont simples, tout le reste est à l'Administrator (« Nur der Administrator »).
- **À faire côté app pour l'Einsatzleitung** : `direkt/bauer/einst.js` rend `Z_einst: null` quand le Steuerpult n'est pas lu, donc la page n'a pas les clés des réglages. La page accepte maintenant la clé dans le champ 18 de chaque ligne de `ei.g[…].l`. `teile/einstellen.js` connaît cette clé (`id`), il faut la transmettre. Sans elle, pas de bouton « In der App übernehmen » pour ce profil.
- Planche : `captures/premium/modi-6-chiffres-droits.jpg`.

## Rundgang (visite guidée refaite, 23.12.)
`seite/rundgang.js`, `seite/stil-zz9-rundgang.css`. Huit stations, 72 secondes, avec les nombres du moment. Les quatre visites d'avant restent dessous, sous « Mehr Touren ».
- Pause, suite, retour, arrêt : boutons, flèches, espace, Esc, balayage. À la fin, la vue d'avant revient.
- « Ohne Bewegung » : rien n'avance seul, la caméra ne vole pas.
- L'invitation d'une ligne vient une fois par profil et par appareil : l'app ne donne pas de compte à la page.
- Un profil sans liste « Das brennt » (Lohnbuchhaltung) lit une autre phrase à la station 3.
- Épreuve : `abnahme/test-50-rundgang.mjs`, vertes à 1440, 1906, 390, 360 (tous les profils, en « nur ansehen »).
- Vertes aussi, 1440 et 390 : 07, 15, 23-stadt, 28, 28-menues, 33-handy, 33-nur-ansehen, 38-rechte, 40-faden.
- Pas vérifiables ici : 06 et 12, les données d'exemple n'ont pas `ZUSATZ.bew`. Même arrêt avant le Rundgang. L'épreuve 50 démarre les quatre visites d'avant, sans plus. `pruefen-direkt.mjs` pas relancé.
- Planche : `captures/premium/modi-7-rundgang.jpg`.

## Reste ouvert à la fermeture (23.12.)
- Rundgang : à parcourir une fois dans l'app, à travers la page directe ; `pruefen-direkt.mjs` à relancer.
- Épreuves 06 et 12 : à passer avec des données qui portent `ZUSATZ.bew`.
- 07, 23-stadt, 28, 33-handy, 33-nur-ansehen, 38-rechte, 40-faden : vertes juste avant la dernière fusion, pas repassées après.
- Épreuve 09, points M3 : à adapter par C2-SIM-FREI.
- Champ 18 (clé du réglage pour l'Einsatzleitung) : chez C2-ANTWORTEN.
- Vieilles règles de style remplacées : à retirer.
- Nom « Leitwerk » : les textes du Rundgang ne nomment nulle part « Planspiel », rien à changer là.
