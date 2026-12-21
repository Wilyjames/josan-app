# RENDU · DESIGN3 — « le design TB.2 en prod » (M8, branche m3/tb-design3, partie de df25e5eebc)

Clé : tout est derrière `tagesbericht:design`. Avec la clé AUS, le rendu est celui d'hier, à l'octet. Trois bancs le prouvent :
- `design3-aus-empreintes`, `kompakt-aus-empreintes` et `parcours-complet` ⑨ pour le HTML ;
- `design3-feuille` pour la feuille : les 706 règles hors `[data-design]` sont celles de df25e5eebc, avec la même empreinte.

Périmètre, après les messages de la coordinatrice :
- **À moi** : la couche commune --tbd-*, le cadre de Team (bande, onglets, Leitsatz, menu latéral « Stand ») et tout « Mein ».
- **À d'autres** :
  - m3/tb-design3b : Stamm, Stand, Vorschläge, Vertretung, Aufträge, Abläufe, Zielgespräche, Bestätigungen ;
  - m3/tb-design3c : Cockpit, Kalender, Lesen, Person wählen, Ziele Team, ainsi que les retours 3.png et 4.png de la gérante.

## Vote PAIE : OUI
Rien de paie n'a été touché :
- aucune table ni fonction Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ni écrite ;
- aucune migration, aucun App.jsx, aucune RPC nouvelle.

La ligne « Lohn » se réduit au texte fixe « Die Stunden gehen in keine Lohnabrechnung. ».

## Couche commune (poussée en premier, @3c2d297cb2)
Elle vit dans le bloc « M8 design3 » de `src/styles/tagesbericht.js`, sous `:root .tb-modul[data-design]`.

**Variables.** Les noms --tbd-* sont ceux fixés avec les autres agents : couleurs, statuts, s1…s7, rayons, ombre, t-xs…t-xxl et police. S'y ajoutent :
- l'espacement : --tbd-pad (32/20), --tbd-sektion, --tbd-karten, --tbd-innen, --tbd-label, --tbd-zeile, --tbd-seite (40/20), --tbd-breite (1200) ;
- les teintes : --tbd-nacht-text et --tbd-schatten-hoch.

**Valeurs : pas de `${C.x}`.** styles.test ② interdit tout hex dans la feuille construite, et je n'ai pas relâché ce banc. Chaque variable passe donc par un jeton de la maison bâti sur C :
- --grund = C.paper, --flaeche = C.card, --linie = C.line ;
- --tinte, --tx-body, --tx-muted, --akzent, --akzent-weich et --akzent-tx ;
- --st-* = green, amber, red et blue, avec leur variante -Soft.

Le mode sombre suit sans une ligne de plus. Seule --tbd-nacht a une valeur sombre propre.

**Piège signalé aux autres agents.** La garde « couleur nommée » de styles.test lit `\bgold\b` dans la valeur, donc `color:var(--tbd-gold)` échoue. Les règles écrivent les alias --tbd-or, --tbd-or-tief et --tbd-or-blass, qui ont les mêmes valeurs.

**Composants de base** :
- carte : `.tb-d3-karte` ;
- en-tête de section ;
- boutons primaire, secondaire et discret (`.tb-knopf--leise`) ;
- focus en anneau or de 2 px + 2 ;
- champ ;
- choix et barre basse collante, placés dans la §19 parce que le banc ⑨ l'exige ;
- pastille : `.tb-d3-pastille[data-ton]` ;
- onglets ;
- état vide : `.tb-d3-leer`.

Les transitions durent 140 ms et passent à 0 sous `prefers-reduced-motion`.

**Bancs qui ont imposé une place ou une valeur :**
- les classes de F1 (tb-status-puecke, tb-schnell-leiste, tb-zeit-wieimmer) doivent rester dans la §19, celles de D3 (tb-vertr) dans la §20 et celles de Josan dans la §24 : il y a trois petits sous-blocs « M8 design3 » nommés ;
- position sticky reste interdite sauf pour la barre basse : la colonne Person collante au téléphone (retour 4.png) est donc bloquée par styles.test (signalé) ;
- pas de flou : `backdrop-filter` est interdit, la barre basse a une ombre ;
- banc-390-design lit --tinte, --akzent, --tx-muted et --linie-stark à la lettre sur les onglets et sur summary.tb-knopf : j'ai gardé ces jetons ;
- les boutons de la barre d'outils restent à 44 px et non 36-40 (cibles de 44 px, styles.test ⑥).

## Nettoyage profond (règles sous [data-design]) — mesure avant / après
| | df25e5eebc | m3/tb-design3 |
|---|---|---|
| règles sous [data-design] | 114 | 374 |
| sélecteurs | 116 | 380 |
| déclarations | 313 | 1314 |
| hex en dur (feuille et source) | 0 / 0 | 0 / 0 |
| déclarations sur l'ancienne échelle (--sp-*, --fs-*, --r-*) | 44 | 6 (les tb-reiter et tb-ziel lus par banc-390) |
| déclarations sur --tbd-* | 0 | 464 |
| même sélecteur et même propriété en double (doublons) | 0* | 0 (17 trouvés en cours de lot, tous fusionnés) |

*Les doublons venaient des couches TB.2 empilées, écrasées par la nouvelle couche. Ce qui a été fait :
- retirés : le faux dégradé d'or et le rayon 13 du lot 7, le bord de 1,5 px, les rayons de la carte de fonction et des tâches ;
- fusionnés dans la règle du lot 8 : la mini-semaine ;
- fusionnés dans la §31 : quatre collisions inter-étapes avec la §31 (M9 Schrift), signalées par parcours-complet ⑧ (thema-kopf, thema-nr, jw-knopf de la paire Schrift/Größe et werkzeugleiste). La paire Schrift/Größe garde son comportement.

43 lignes anciennes passent de --sp, --fs, --r-l, --r-m et des px de rayon aux --tbd-*. Hors [data-design], rien ne change (banc `design3-feuille`).

Plafonds : aucun banc relâché. Un seul banc a été réécrit, `design7.test.jsx` n° 18 :
- il gelait le faux dégradé d'or et le rayon 13, contraires à l'ordre « l'or est rare » ;
- il protège désormais l'or plein, l'encre --akzent-tinte, --tbd-r et --tbd-r-l, l'absence d'or en texte et la règle AUS d'hier.

## Par écart (audit l.81-95) et par planche
| # / planche | État | Ce qui a été fait / pourquoi |
|---|---|---|
| n° 1 bande | FAIT | Bande de nuit du module : rayon 20, surtitre or, titre 26 px (Team 28), phrase, pastilles de 44 px avec icône, l'active en or. Team = une carte par onglet (libellé + sous-titre), comme la variante « bande » de la planche Cockpit. |
| Cadre Team : onglets (repli) | FAIT | Soulignés d'or 2 px, 13 px, sans bandeau. |
| Cadre Team : Leitsatz | PARTIEL (choix) | Gardé EN BAS, italique et centré (DECISIONS n° 2, lot 7 et son banc). La planche Cockpit met le Leitsatz dans la phrase de la bande : conflit tranché pour DECISIONS. |
| Menu latéral « Stand » | FAIT | Clé design : pas d'entrée latérale quand la vue Team (et son onglet Stand, même condition) est là. Stand seul : l'entrée reste. AUS : le menu d'hier. |
| n° 2 Übergabe/Rückgabe | FAIT | Vue Tag seulement ; hors Tag, montée mais `hidden` (une saisie en cours survit). |
| n° 13 « Wer liest meinen Bericht? » | FAIT | En bas de la colonne de contexte. |
| n° 3 en-tête du jour | FAIT | Grande date (26 px) entre ‹ › dans l'en-tête, « ✓ Gespeichert · hh:mm » (sinon « Noch nichts gespeichert »), Status \| Arbeitszeit, case Std., « Die Stunden gehen in keine Lohnabrechnung. ». La barre de période se tait dans la vue Tag. |
| n° 4 KW (planche Woche) | PARTIEL | Sept cartes de jour (jour en surtitre, date en grand, état en pastille douce, heures en bas, aujourd'hui en anneau or, week-end en muted), en-tête « 3 / 5 Tage » et pastille Std., Wochenvorrat sans boîtes imbriquées. Pas fait : la colonne de droite de la planche (Noch offen, So wirkt der Vorrat, Ziele), car la vue KW n'a pas de colonne de contexte et cela demanderait de la remonter ; les compteurs du Vorrat n'ont pas non plus été ajoutés. |
| n° 8 Aufgaben repliables au bureau | PAS FAIT | Faute de temps : il faut toucher ThemaKarte et l'état de repli de F1 (§19), avec un risque sur la saisie. Les tâches ne sont plus des boîtes dans la boîte. |
| n° 9 Vertretung bleue | PARTIEL | Carte --st-info et titre bleu (§20). La note « für dich » n'est pas intégrée dans la carte, ce qui demanderait du JSX croisé MeineVertretung / UebergabeNotiz. |
| n° 10 Meine Ziele | PARTIEL | Carte avec titre en surtitre. L'ouverture d'office a été essayée puis retirée : elle montrait tous les objectifs avec leurs formulaires, trop lourd. |
| n° 11 Josan sombre | FAIT | Carte de nuit, texte clair, boutons au trait (§24). |
| 1.4 kompakt | FAIT | Sous la clé design, chaque Aufgabe garde « Zielbezug & Hindernisse », « Bezug zu Ziel » et Hindernis. Client seulement : le serveur (20261126100000) prend `zielbezug` avec ou sans kompakt. Pas de repli au téléphone. |
| 1.12 / 1.13 Datenschutz (AUS) | FAIT, revu en 2e passe | Rien ne s'ouvre seul : pas de carte, pas de « Verstanden », pas de notification. 2e passe : le lien « Datenschutz & meine Daten » est retiré (« Meine Daten » menait au refus 42501) ; « Wer liest meinen Bericht? » ouvre le texte du client, en lecture, sans appel serveur. Aucune écriture. |
| Dialog (AN en prod) sous la tâche | FAIT | Rangée d'actions fantômes au texte or (Rückmeldungen, Braucht GF, Zurückziehen, Weitergeben), fil sur fond ivoire sans cadre, messages séparés par l'air. « Braucht GF » et « Offene Punkte » au-dessus du Cockpit : au 3e agent (Cockpit). |
| Zoom | FAIT | Deux colonnes dès 900 px CSS (1366 et 1440 à 125 % = 1093 et 1152 px ; 1366 à 150 % = 910). Contexte en 300 px sous 1280 et en 360 au-delà. Mesuré par design3-browser ⑥. |
| Monat | FAIT | Cases blanches arrondies, état en point coloré, heures en petit, aujourd'hui en anneau or, week-end muted, colonne KW discrète. |
| Jahr | FAIT | Douze cartes de mois aérées ; la « chaleur » passe d'un aplat or à un trait fin sous la carte. |
| Saisie | FAIT | Cartes 32 px, tâches séparées par un filet, champ unique portant une barre d'outils fantôme (séparateurs fins, sans bandeau beige) qui passe à la ligne, anneau doux au focus, compteur discret, libellés 13 px au-dessus. |
| n° 5, 6, 7, 15, planches Cockpit / Kalender / Lesen / Ziele | NON (périmètre) | Retirés de mon lot par la coordinatrice (agent m3/tb-design3c). n° 15 : TagesberichteTeam.jsx est modifié par deux autres lots ; dialog étant AN en prod, « Nur lesen » s'affiche déjà. |
| n° 12, n° 14 | hors lot | M9, et m3/tb-app2. |

## Fichiers
- Écrits :
  - `src/styles/tagesbericht.js` ;
  - `src/modules/tagesbericht/components/{MeinTagesbericht,TagEditor,DatenschutzLink(nouveau)}.jsx` ;
  - `src/modules/tagesbericht/schalter.js` (tagesberichtNav).
- Bancs :
  - `design3-aus-empreintes`, `design3-browser` (+ scène `browser/design3.{html,jsx}`), `design3-feuille`, `design3-stand-menue` ;
  - `kompakt-aus-empreintes` (cartes « saisie an » re-mesurées, les cartes AUS intactes) ;
  - `design7` n° 18 réécrit.

## Mutants (un par groupe, tous tués)
| # | Mutant | Tué par |
|---|---|---|
| M1 | l'Übergabe reste visible hors Tag | design3-browser ④ (kw, monat, jahr) |
| M2 | la carte Datenschutz réapparaît au chargement | design3-browser ⑧ |
| M3 | kompakt retire de nouveau Zielbezug | design3-browser ⑪ |
| M4 | une règle hors clé touchée par le nettoyage (.tb-leitsatz-fuss) | design3-feuille |
| M5 | l'entrée « Stand » retirée même sans la vue Team | design3-stand-menue ② |

## Captures (`docs/tagesbericht/captures-design3/`, Chromium, dsf 1, démo de la maison)
- planche/maquette : `planche-mein-tag-1440`, `planche-mein-kw-1440`, `planche-team-cadre-bande`, `planche-team-cadre-repli` ;
- avant (audit, code servi) : `vorher-mein-{tag,kw,monat,jahr}-1440`, `vorher-team-cadre-1440` ;
- rendu, Mein :
  - `rendu-mein-tag-{1440,1024,390}` ;
  - `rendu-mein-tag-1440-zoom125` (1152 px CSS à 1,25) ;
  - `rendu-mein-tag-abend-1440` (Josan, 17 h) ;
  - `rendu-mein-tag-1440-dunkel` ;
  - `rendu-mein-kw-{1440,390}` ;
  - `rendu-mein-monat-1440`, `rendu-mein-jahr-1440` ;
  - `rendu-mein-datenschutz-offen`, `rendu-mein-dialog-aufgabe` ;
- rendu, cadre Team : `rendu-team-cadre-{1440,390}`, `rendu-team-cadre-repli-1440`.

Aucune page n'a de défilement horizontal : scrollWidth = clientWidth à 390, 1024, 1152 et 1440.

**Trois défauts corrigés après coup, par écran :**
- **Tag** :
  1. les champs d'heure étiraient leur case à 120 px de haut ;
  2. « Gespeichert » s'affichait sur un jour jamais enregistré ;
  3. à 1024 px, « Groß schreiben » était coupé par le défilement de la barre.
- **KW, Monat, Jahr** :
  1. un trou de 50 px sous la barre de période (cases de contexte vides) ;
  2. le Wochenvorrat était collé aux cartes de jour ;
  3. la barre de période de Team avait été changée par erreur (rétablie, banc-390).
- **Colonne de contexte** :
  1. des pointillés sur les cartes ;
  2. trois variables cycliques (`--tbd-card:var(--tbd-card)`) introduites par le nettoyage ont rendu les cartes transparentes ; corrigé, et la scène est passée sur le fond ivoire pour le voir ;
  3. « Meine Ziele » ouvert d'office était trop lourd (retiré).
- **Cadre Team** :
  1. un max-width de 1172 px refusé par styles.test (« aucune largeur fixe > 360 ») ; retiré ;
  2. la règle de la barre de période débordait sur Team ;
  3. le Leitsatz apparaissait en double avec la variante de planche (gardé en bas seulement).

## Données absentes
- **Planche Woche** :
  - compteurs « 3 Aufgaben · 6 offene Punkte » par fonction dans le Vorrat (non calculés par vorrat.js) ;
  - (2e passe : « Noch offen » et « So wirkt der Vorrat » sont FAITS — voir plus bas.)
- **Planche Main** :
  - « Gestern: Büro · Status setzt du selbst. » sous les statuts (StatusPuecke n'a pas cette phrase dans la vue design) ;
  - l'avatar « GF » dans le fil.

## Risques
- Le menu latéral ne se repeint pas tout seul quand on bascule `tagesbericht:design` avec l'onglet ouvert (bits de repeinte, audit cause 7) : l'entrée « Stand » part au rendu suivant. Accepté par la coordinatrice (2e passe, n° 9), noté ici.
- Aufgaben repliées au bureau (audit n° 8) : une tâche repliée cache aussi son fil de Rückmeldungen (le Dialog vit sous la tâche). Une demande « Braucht GF · offen » sur une tâche repliée ne se voit qu'en la dépliant ; l'aperçu ne compte pas les messages. À trancher par la gérante si c'est gênant (option : garder ouverte toute tâche avec un fil ouvert — demande une donnée du Dialog dans TagEditor).
- La bande s'aligne sur les verticales du contenu par une marge `calc(max(0px,(100% - 1200px) / 2) + 14px)` : les 1200 px y sont écrits en dur (miroir de `--tbd-breite`, qui n'est pas défini au niveau de la bande). Changer `--tbd-breite` demande de changer ce nombre.
- Trois tests pglite échouent AUSSI sur la base a5152e4062, sans aucun fichier de ce lot : `uebergabe-quittung-pglite` (NON-FUITE, Auskunft) et `vorrat-pglite` ⑤. Ils dépendent de la date du jour (horloge passée au 27.11) ; hors périmètre (SQL), signalés.
- La paire Schrift/Größe ne tient pas sur la ligne de la barre (barre ≈ 546 px + paire ≈ 237 px > 704 px à 1440) : elle passe dessous, à droite, en petit, à toutes les largeurs.

## Deuxième passe (retours de la gérante sur les captures, 27.11) — m3/tb-design3, mêmes règles

| n° | Demande | Fait | Banc · mutant |
|---|---|---|---|
| 1 | Plus de barres colorées à gauche | Disposition (`tb-funktion`), lignes du Wochenvorrat, Vertretung, et dans Mein : Ablauf-Schritte, Lernen, Angaben, Zielgespräch, Ziele, brouillons, conflits. Séparation par l'espace et un filet doux ; la gravité du Vorrat en petit point devant le texte. | `design3-feuille` (cascade rejouée, bord gauche ≤ 1 px) · M6 |
| 2 | Status sur une ligne, Std. neutre | Status sur toute la largeur de la carte : 4 puces + « Mehr … » sur une ligne (1440 et 1024), une grille 2 × 2 au téléphone. Arbeitszeit dessous, sous un filet. Case Std. neutre, « — » muted (`data-leer` posé par le JSX). | `design3-browser` ⑫ · M7 |
| 3 | Éditeur | Champ vide à 96 px (`min-height:6rem`, `field-sizing:content` : il grandit). Barre d'outils sur UNE ligne fine de boutons fantômes, cibles de 44 px. « Marker » est un bouton simple, surligné seulement quand sa palette est ouverte. Schrift/Größe dessous à droite, en petit (elle ne tient pas sur la ligne). | ⑬ · M8 |
| 4 | Wochenvorrat compact, week-end muted | Une ligne par proposition : texte et Frist à gauche ; à droite le jour et deux boutons fantômes. Sous 1280 px, les actions passent dessous. Tuiles du week-end sans aplat (KW et Monat). | ⑭ · M9 |
| 5 | Colonne droite de la Woche (audit n° 4) | `KwSeite.jsx` (nouveau) : « Noch offen » (prochain jour ouvré ouvert, calculé avec les règles de la KW-Leiste sur le rapport DÉJÀ lu, bouton qui ouvre le jour), « So wirkt der Vorrat » (clé vorrat seulement, trois phrases vérifiées dans WochenVorrat.jsx et vorrat.js), puis Meine Ziele. `data-kw` posé par le JSX ; à droite dès 1280 px, dessous plus étroit (sous 1280, les sept tuiles n'ont plus la place). | ⑮ · M10 |
| 6 | Aufgaben repliables au bureau (audit n° 8) | Faisable sans toucher aux données : même repli que F1 (état d'écran), sous l'en-tête du jour de la clé design. La 1re tâche est ouverte, les autres repliées : titre, aperçu, « Aufklappen » fantôme or. Un clic déplie. | ⑰ (et Schrift choisi dans la 2e tâche vaut partout) · M12 |
| 7 | « Meine Daten » → 42501 | Clé datenschutz AUS : le lien « Datenschutz & meine Daten » est RETIRÉ (DatenschutzLink.jsx supprimé). Le seul texte Datenschutz que le client a sans appel serveur est celui que « Wer liest meinen Bericht? » ouvre déjà, en lecture. Le Art. 13 complet attend les Angaben de la GF (lecture serveur), donc il n'est pas montré. Un lien ne mène jamais à une erreur. | ⑧⑨ réécrits : clic → aucune requête, aucune refusée, aucun `.tb-fehler`, aucun « Meine Daten », rien d'écrit · M13 (MeineDaten remonté) |
| 8 | Barre de période en double (Tag) | `data-tagkopf` posé sur `.tb-modul` par le JSX selon la vue (Tag, sa saisie, clé design, sans erreur de lecture). La barre reste montée (R1 : même charpente d'enfants) et revient si la lecture échoue. Plus de `:has()`. | ⑩ ⑱ · M14 |
| 9 | Menu non repeint à la bascule | Accepté, noté dans les risques. | — |

**Couche montée** (message de la coordinatrice, Cockpit rejeté) :
- `--tbd-sektion` 64 px, `--tbd-grille-gap` 24, `--tbd-zeile` 56, `--tbd-zelle-x` 20 ; au téléphone 40 / 16 / 12.
- `.tb-d3-raster` : 12 colonnes, gap 24, 1200 px au plus, centrée.
- Base des tableaux en `:where` (un socle que chaque vue affine) :
  - `table-layout:fixed`, 100 % ;
  - même marge dans l'en-tête et les cellules ;
  - `[data-zahl]`, `.tb-zahl` ou `.tb-num` : nombres à droite, tabulaires ;
  - filets légers, sans aplat ;
  - les grilles `role=grid` et la MonatsMatrix (son banc R2 mesure au pixel) en sont exclues.
- Appliquée à Mein :
  - bande et contenu sur les mêmes verticales ;
  - 64 px entre les sections du travail ;
  - contexte sur 4 des 12 colonnes au pas de 24 ;
  - cartes d'une même rangée à hauteur égale.
- Bancs : ⑯ et `design3-feuille`. Mutant M11.

**Jugement d'art (captures 2e passe)** :
- **Tag 1440** : l'en-tête respire. Status tient sur une ligne. La case Std. ne crie plus. La barre d'outils est une ligne calme. Les tâches 2 et 3 repliées rendent le jour lisible d'un coup d'œil. Bande, en-tête et colonne sont sur les mêmes verticales.
- **Tag 1024** : même ordre. La barre d'outils tient sur une ligne (546 px) grâce au padding de carte à 24 sous 1280.
- **Tag 390** : Status en 2 × 2 juste. Von, Bis et Std. sur une ligne.
- **KW 1440** : la colonne de droite répond à la planche. Les tuiles du week-end sont plus étroites et muted. Le Vorrat se lit en lignes.
- **KW 390** :
  - défaut de la 1re passe trouvé et corrigé : le titre « KW 48 · … » se cassait chiffre par chiffre (`order:-1` le jetait dans la case de 44 px de la grille) ;
  - le titre a repris sa case du milieu (banc-390 garde la grille à 4 colonnes).
- Défauts restants :
  - la paire Schrift/Größe sur sa propre ligne ;
  - à 1440, deux lignes de texte dans certaines lignes du Vorrat (colonne de droite présente).

**Captures** :
- avant (1re passe, a5152e4062) : `passe1-mein-{tag-1440,tag-1024,tag-390,kw-1440,kw-390}` ;
- après :
  - `rendu-mein-{tag-1440,tag-1024,tag-390,kw-1440,kw-390}` ;
  - `rendu-mein-tag-1440-zoom125`, `rendu-mein-monat-1440`, `rendu-mein-jahr-1440`, recapturées.
- scrollWidth = clientWidth partout.

**Empreintes** :
- clé AUS : inchangées (`design3-aus-empreintes`, `design3-feuille` : 706 règles, même empreinte) ;
- cartes « saisie an » de `kompakt-aus-empreintes` (clé design AN) : écrans « mein … » remesurés à dessein, Team inchangé.

## Charte validée (« la logique du Cockpit », 27.11) — état FINAL montré à la GF

Appliquée à tout mon périmètre : le cadre Team et tout Mein. Clé AUS : rien ne bouge (`design3-feuille` : 706 règles, même empreinte ; `design3-aus-empreintes` vert).

**Cadre** :
- **Hub Team compact** : une bande de nuit avec le titre, puis UNE ligne de dix tuiles basses (icône et titre seul). La description reste lue, hors écran, et apparaît en infobulle (`title` du bouton). Hauteur : **336 → 192 px** à 1440 et à 1280 ; 184 px au téléphone, où les onglets défilent sur une ligne. Banc ① réécrit (≤ 200 px, une ligne, description lisible). Mutant M15 (cinq colonnes) tué.
- **Barre de période Team** : un contrôle segmenté plat (piste line-weich dessinée par le débord de 4 px des segments, segment actif blanc avec une ombre douce, ≈ 330 px), puis « ‹ Nov 2026 › Heute » à droite. Au téléphone, c'est la grille de la maison (banc-390) : même piste, segment blanc, plus d'or.
- **Mein** : « ‹ période › Heute » compact, la période en 20 px 600, des flèches de 40 px (44 au téléphone).

**Mein** :
- **Saisie** :
  - champs de 44 px, rayon 10 ;
  - labels 13 px **650 → 600** au-dessus ;
  - **16 → 24 px** entre les champs ;
  - éditeur fin (2e passe) ;
  - **UNE action or : « Tag fertig »** — les « Speichern » de la colonne de contexte passent en contour (3 → 1 bouton or).
- **Titres de section** : 18 → 20 px, 600 (fonctions, Wochenvorrat).
- **Calendriers** :
  - Heute est un filet or de 2 px en haut, sans aplat (KW, Monat, Jahr) ;
  - week-ends à peine teintés (voile translucide) ;
  - légende en 13 px, 24 px entre les items ;
  - Monat est UNE grille blanche à filets fins (plus de cartes de jour dans la carte) ;
  - Jahr n'a plus de chaleur or, ni de légende de chaleur.
- **Colonne de contexte** : plus de carte dans la carte. Übergabe et Vertretung sont en cellules à filet ; la Vertretung passe sur fond carte, avec le titre bleu. Meine Ziele fermée tient en une ligne compacte.

**Mesures** (Playwright, démo de la maison) — avant (`charte-vorher`) → après (`charte-nachher`) :

| | 1440 | 1280 | 390 |
|---|---|---|---|
| hauteur du hub Team | 336 → **192** | 336 → **192** | 180 → 184 |
| bande Mein | 116 | 116 | 160 |
| bord gauche bande = contenu | 134 = 134 | 54 = 54 | 16 = 16 |
| labels de saisie | 13/650 → **13/600** | idem | idem |
| espace entre champs | 16 → **24** | 16 → **24** | — |
| boutons or, vue Tag | 3 → **1** | 3 → **1** | 3 → **1** |
| titre de section | 18 → **20** | 18 → **20** | 18 → **20** |
| scrollWidth − clientWidth (Tag, KW, Monat, Team) | 0 | 0 | 0 |

**Captures** (`docs/tagesbericht/captures-design3/`) :
- avant : `charte-vorher-{mein-tag,mein-kw,mein-monat,mein-jahr,team-rahmen}-{1440,1280,390}.png` ;
- après : `charte-nachher-…`, même liste.
- Prises la souris hors de l'écran : aucun geste de souris, donc aucune infobulle ni survol.

**Reste et risques** :
- Le corps du Cockpit, sur ma branche, est l'ancienne version de design3c (boutons « Öffnen » en or, chaleur 170 / 178,5). Leur branche le corrige ; la fusion l'apporte.
- design3c a, dans son arbre local, son propre segmenté pour `nav.tb-navi.tb-navi-team` (sélecteur avec `nav.`, donc plus spécifique). À la fusion, leurs règles priment, sans doublon de sélecteur.
- Les sous-blocs de la Vertretung et de l'Übergabe (périmètre fonctionnel de design3b) sont aplatis par la feuille seulement, dans la colonne de Mein.
- Les trois tests pglite qui dépendent de la date échouent aussi sur la base (voir plus haut).
