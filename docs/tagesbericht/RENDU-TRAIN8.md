# RENDU train8 (m3/tb-train8, sur 4ed4232282, la prod de 03:42Z)

La revue complète de tous les écrans du module, aux largeurs 390, 1024, 1440 et 1920, sur la démo de la maison.

Tout est sous la clé `tagesbericht:design`, en CSS seul, dans un bloc neuf « M3 · train8 » en fin de `src/styles/tagesbericht.js` :
- aucune règle existante n'est touchée ;
- aucun JSX n'est modifié, donc la clé éteinte donne les mêmes octets, et aucune empreinte n'a été remesurée ;
- aucune migration, aucun SQL, rien de la paie ;
- ni hex ni « gold », pas de sticky ajouté ;
- tailles sur --fs-* et --tbd-t-*, longueurs sur les jetons --tbd-s* (le banc design3b ③ refuse toute longueur en dur après le bloc design3b, requêtes de conteneur comprises) ;
- les sections réservées (tb-vertr* en §20, tb-auftrag* en §26) sont visées par leur `data-anker` ou par `[class$=-alarm]`, jamais par leurs classes.

## Corrections, écran par écran

### Mein › Tag
**H1, le jour d'abord.** En une colonne (téléphone, tablette, et 1024–1159 avec le menu), le jour vient en premier : date, statut, saisie.
- L'ordre est ensuite : « Seit deinem letzten Bericht », puis le contexte (Vertretung, Übergabe), puis la carte du soir, la semaine, les Ziele et le pied.
- C'est fait par `order` sur les trois cases. En deux colonnes, elles portent leur grid-area, donc l'ordre n'y change rien.
- L'ordre de lecture et de tabulation reste celui du DOM.
- Mesuré à 390 et à 1024 : la date est la première carte sous l'en-tête.

### Team › Cockpit
- **H5, Heute.** Quand une colonne est vide (« Abgegeben · 0 · Noch niemand. »), elle tient en une ligne au-dessus. Les personnes « Noch nicht abgegeben » prennent alors toute la largeur, en 4 colonnes au bureau. Avant, 606 px de demi-carte restaient vides.
- **H6, Offene Punkte.**
  - Les lignes passent de 99 à 83 px (16 de part et d'autre au lieu de 24).
  - Au téléphone, « Ausblenden » reste sur la ligne du titre, et les pastilles passent à la ligne dans la colonne du titre. L'en-tête passe de 114 à environ 62 px. Avant, le bouton était orphelin sur sa propre ligne.
- **H7, Ungedeckte Funktionen et Wochenvorrat.**
  - Les chiffres remplissent la rangée : 2 ou 3 colonnes égales, au lieu de 2 cellules sur 4 avec une moitié vide.
  - Le bouton (« Zum Vertretungsplan », « Signale im Stamm bearbeiten ») monte sur la ligne du titre : plus de bouton isolé sous la carte.
  - Les chiffres sont teintés :
    - ungedeckt : 0 en ok, plus de 0 en gefahr ;
    - Wochenvorrat : en info ;
    - non mesuré : en muted.

### Team › Vertretung
**H8.**
- Les trois chiffres sont teintés, avec un liseré supérieur de 2 px de la même teinte : ungedeckt en ok (gefahr en alarme), « in Vertretung » en info, « ohne Ende » en nacht.
- Au téléphone, ils passent en trois colonnes compactes, au lieu de trois rangées hautes d'environ 90 px chacune.

### Team › Ziele
**H4.**
- « Zielgespräche » était à 80 px des Ziele : son `margin-top` de 40 s'ajoutait au gap de 40 du panneau. Il est maintenant à 40.
- Il est aussi en carte, comme les autres sections de l'onglet.

### Team › Lesen
- **H2, Tag.** « Rückmeldungen », « Rückmeldungen (1) », « Erledigt ohne Antwort », « Zurücknehmen » et « Rückmeldung schreiben » sont au bord gauche du texte lu.
  - Au bureau, ils étaient centrés au milieu de la carte, par un `align-items:center` d'une règle de Mein.
  - Au téléphone, ils étaient étirés sur toute la largeur.
- **H3, Monat et Jahr.** Lesen reçoit la passe couleur de Mein (train7 G3 et G4) :
  - Monat : erfasst ok, offen warn doux, heute or ;
  - Jahr : chaque mois teinté selon sa quote, les heures en chip info.
- **H12, KW.** Entre 901 et 1279, à côté de la liste des personnes (436 px), les sept cartes de 55 px coupaient la date et l'état. La semaine y devient une liste de sept lignes fines (jour · date · état · heures · marque).

### Mein › KW (et Lesen › KW)
- **H11, 901–1279** (environ 660 px de contenu avec le menu) : la grille débordait de 9 px, et samedi et dimanche étaient coupés. Elle passe en sept colonnes égales, date en 18, pastille resserrée. Plus de défilement.
- **H12, ≤ 900** (téléphone et tablette) : la grille 2 × 4 avec un dimanche orphelin devient la liste fine.

### Team › Stand
**H10.**
- Le titre « Tagesbericht · Stand » devient un titre de section (20 / 600), avec une pastille d'icône teintée ok. La phrase reste en muted 13 à côté.
- Au téléphone, les trois périodes sont sur trois colonnes égales. Avant, « Letzte 30 Tage » tombait seul sur une deuxième ligne.

### Team › Aufträge
**H13 (≥ 1280).** Le formulaire tenait dans 425 px, et la moitié droite restait vide. Il occupe maintenant la carte :
- Funktion et Titel sur une ligne (4 + 8) ;
- la Beschreibung sur toute la largeur ;
- Frist (Tag, Uhrzeit) à gauche, et « Auftrag senden » à droite sur la même ligne.

### Stamm
- **H9, Zuordnungen (≥ 1280).** Chaque ligne est posée sur une grille fixe :
  - à gauche, le nom au-dessus de sa ligne de texte ;
  - puis « endet ab » et « Beenden ab Datum » ;
  - puis « Rang » et « Rang setzen ».
  
  Les colonnes ont la même largeur d'une ligne à l'autre : les champs tombent sur les mêmes verticales, qu'une ligne ait un Rang ou non. Avant, ils étaient en drapeau et décalés de 320 px selon la ligne.
- **H14, Einstellungen (≥ 1280).** « Übernehmen » se pose sur la ligne de « von » et « bis ». Avant, une rangée de 70 px sous un filet ne portait que ce bouton.

### Revus sans défaut à corriger
- Kalender (Jahr, Monat, KW) à 1024, 1440 et 1920. Monat et KW aussi à 390.
- Lernen.
- Abläufe : la démo affiche « nicht verfügbar », c'est voulu.
- Stamm : Funktionen, Aufgaben, Funktion übergeben, Personen, et la liste Signale.
- Mein : Monat et Jahr.
- Bestätigung.
- Aucune page ne déborde, à aucune largeur (scrollWidth = clientWidth, mesuré par la sonde de l'outil de capture).

## Banc modifié à dessein (aucune empreinte)
`m9-kontext-browser` n° 16 ② exigeait, à 390, le bloc « Seit … » AVANT le jour. Il exige maintenant :
- le jour d'abord ;
- le bloc juste après le jour ;
- puis le contexte, si la case a une boîte.

C'est l'ordre de la propriétaire : « le Tagesbericht du jour doit être rapidement disponible ».

## Ce qui reste
- **Lesen, barre Schrift / Größe.** C'est une rangée à droite au-dessus du rapport, avec « Nur lesen » à gauche pour l'Administration. Sans « Nur lesen », la moitié gauche est vide. La poser sur la ligne du nom (« Ben Bauer … Abrechnung · Nur lesen ») ferait chevaucher la méta. Proposition JSX, non faite : rendre `SchriftWahl` dans l'en-tête du rapport, `header` de `.tb-lz-bericht`, à droite du nom.
- **Kalender › Jahr au téléphone.** Les 52 semaines de chaque personne sont en cartes de mois, ce qui fait plusieurs milliers de px. Une vue resserrée (les mois en pastilles de quote, un tap pour le mois) demanderait du JSX.
- **Mein › Tag, sous « Geplante Tätigkeiten ».** La barre collante réserve sa place dans le flux (environ 100 px). C'est inhérent au sticky (déjà noté en train7). Dans les captures pleine page, la barre apparaît là où la fenêtre l'arrête : c'est un artefact de capture.
- **Lernen à 1024 (2 colonnes).** Le groupe Abrechnung (3 cartes) laisse une carte seule à gauche sur sa ligne. Trois colonnes de 200 px coupaient les mots (lot responsive).
- **Cockpit › Status-Spiegel.** La colonne « Verteilung » garde ses mini-barres. La charte les écarte, mais c'est une donnée du composant.
- **Rückmeldungen zum Tag dans Mein, au téléphone.** « Annehmen » et « Ablehnen » restent étirés (règle de Mein §D), comme avant.

## Captures (`docs/tagesbericht/captures-train8/`)
Toutes les captures sont en pleine page, souris hors de l'écran, sur les données de démo (`?demo=dispo`, Administrator, clés de la prod). Outil : copie de `resp/tools/cap.mjs`, sur le port 5313. Les PNG sont réduits à 128 couleurs pour le poids, soit 19 Mo pour 146 fichiers.

- **avant** : 4ed4232282, la prod. **après** : cette branche.
- **390 et 1440** : avant et après pour chaque écran.
  - Exception : Stamm › Funktionen, Aufgaben, Funktion übergeben, Personen et la liste Signale n'ont pas changé. Ce sont des pages de 7000 px, et seul l'après est gardé.
- **1024 et 1920** : avant et après pour les écrans corrigés seulement : Cockpit, Vertretung, Ziele, Lesen (Tag, KW, Monat, Jahr), Mein Tag et KW, Stand, Aufträge.
  - Zuordnungen et Einstellungen y ont seulement 1920, car leurs règles commencent à 1280.
- **Sonde de l'outil, avant → après** :
  - aucune page qui déborde, avant comme après ;
  - deux défilements confinés disparaissent à 1024 : Mein › KW (673/664) et Lesen › KW (470/436) ;
  - ceux qui restent sont voulus : la matrice du Vertretungsplan au téléphone, et le Kalender Jahr (365 colonnes) au bureau.

## Bancs
`timeout 1500 npx vitest run src/modules/tagesbericht src/__tests__/design.schrift-einheitlich.test.js src/__tests__/styles` : 133 fichiers verts, 2780 tests verts, 1 ignoré (dernier passage à 04:51Z, sur l'état final). Aucune empreinte remesurée. Seul banc modifié : `m9-kontext-browser` n° 16 ② (voir plus haut).

droits : document de travail ; données de démo seulement ; aucun nom réel
