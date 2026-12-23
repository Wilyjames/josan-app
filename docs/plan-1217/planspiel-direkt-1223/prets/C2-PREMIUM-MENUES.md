# C2-PREMIUM-MENUES : tout ce qui s'ouvre

Fenêtre du compte 2, 23.12. Style : `seite/stil-zz2-menues.css`. Images d'avant : `captures/premium/menues-vorher-*.jpg` (données inventées).

## Fait
| Ce qui s'ouvre | Avant | Maintenant |
|---|---|---|
| Ebenen | 17 lignes en colonne, couvre la barre du temps, ni titre ni croix | sous son bouton, titre et croix, deux colonnes : « Auf der Karte » en interrupteurs, « Andere Ansichten » |
| Alles finden, Liste aller Orte | 27 boîtes, saute de hauteur | haut fixe, une ligne par résultat, groupes nommés, flèches, Entrée ouvre le premier ; « rien trouvé » dit quoi essayer |
| Mit wessen Augen? | mur de 17 boîtes, texte qui sort à 390 | sous le profil, deux colonnes de lignes, le choix a la coche et le trait |
| Geführte Tour, Josan | grande fenêtre au milieu, encadrés | sous leur bouton |
| Legende, Prüfen | un long rouleau | sommaire à gauche qui suit la lecture ; au téléphone un choix « Abschnitt » |
| Motoren, Mitteilungen, Übung, Fälle, In Gefahr, Baustellen | boîtes dans une boîte | lignes et trait fin |
| Regelkreis, Weg der Stunde, Welche Zeit sehe ich | boîtes étroites, barres inégales | quatre colonnes, barres de même longueur, tableau entier à 390 |
| Toutes les fenêtres | titre qui part, « Schließen » en bouton plein | titre, croix et boutons restent en place ; « Schließen » est un bouton second |
| Message court | boîte verte ou brune, cachée sous la tête à 390 | surface calme, la couleur est dans l'icône ; à 390 au-dessus du bouton du bas |
| Menu de gauche | la ville disparaissait à 1440 | la ville reste en place |
| Intérieurs | 7 à 10 boutons encadrés sur deux lignes, la figure sautait dans le coin | le chemin des pièces : une ligne et des stations (couleur de l'état, nom, nombre). Le dessin est intact |
| Fiches, pièces, choses, gens, modules | étiquettes et boîtes de 11 px | lignes, points d'état, 14 et 12,5 |
| Alle Folgen | pastilles et tuiles | une bascule de deux sur deux, deux nombres |

## Décisions
1. `fenster(titre, html, art)` a un troisième mot : `menue:<bouton>` (sous ce bouton), `suche`, `breit` (avec sommaire), rien (au milieu). Tout nouveau menu prend un de ces mots, le reste vient seul (`seite/menues.js`).
2. Téléphone : chaque fenêtre et Ebenen sont une feuille qui vient du bas ; le doigt la ferme en tirant sa tête. C2-PREMIUM-TELEFON peut la régler dans `stil-zz4-telefon.css`.
3. Le voile derrière un menu est léger, celui derrière une fenêtre est sombre : on voit encore la ville quand on choisit.
4. La figure d'un intérieur reste cachée jusqu'à son départ (`haus.js`) : avant, elle attendait dans le coin en haut à gauche.
5. Au téléphone les stations n'ont que leur chiffre et leur nombre ; le nom de la pièce ouverte est écrit au-dessus.

## Épreuve
`node abnahme/test-28-menues.mjs <page>` : titre, croix, Esc, clic à côté, flèches, place sous le bouton, rien en travers, le doigt ferme.

## Deuxième lot : chaque pièce dit ce qui s'y passe (INFO-STANDARD.md)
`seite/raum-lage.js`. Le dessin n'a pas changé. Dans la pièce ouverte, une cause = une ligne : combien, quoi, ce qui arrive si personne ne fait rien, les heures en jeu, depuis quand ou jusqu'à quand, qui. Puis UN geste, sur la chose à faire d'abord. Toucher une ligne ne montre que ses choses. Une pièce sans souci le dit en une phrase, une réponse absente est dite (« Seit wann, ist nicht eingetragen »). Les pièces fermées portent leur cause principale. Choisir une pièce amène sa situation en haut du panneau.

Preuve, dix pièces (données inventées), réponses présentes sur sept :
| Pièce | Avant | Après | Ce qui manque encore |
|---|---|---|---|
| Einsatzleitung, Bedarf | 1 | 6 | la source |
| Einsatzleitung, Bereitstellung | 1 | 6 | la source |
| Wochenplan, Bestätigung | 1 | 6 | la source |
| Wochenplan, Einsatz | 1 | 6 | la source |
| Fuhrpark, Prüfen und verlängern | 1 | 6 | la source |
| Anträge, Annahme | 1 | 6 | la source |
| Kraftstoff, Tankbeleg fehlt | 1 | 6 | la source |
| Kraftstoff, Tankbeleg prüfen | 1 | 6 | la source |
| Unterkunft, Bewohnt | 1 | 5 | la source, la suite (dit « nicht eingetragen ») |
| Mitarbeiter, Wartet auf eine Schicht | 1 | rien à faire, dit en une phrase | |

Compté sur le texte de la pièce. « Avant » : seulement le nombre ; la phrase disait à quoi sert la pièce, et la cause se lisait chose par chose dans la liste.

- Nombre = liste ouverte : contrôlé pour chaque cause de dix maisons (`test-28`).
- Temps : la situation d'une maison se calcule en 2 ms environ.
- Les phrases « si personne ne fait rien » (`FOLGE`) sont écrites à la main, une par cause : à relire par qui connaît le métier.
- Les heures ne comptent que les Schichten, pour ne pas compter deux fois la même ; « mindestens » quand une durée manque.

## Ebenen : plus rien d'important caché
- « Die neun Motoren » est sorti : la bande de C2-MOTOREN-VORNE est toujours visible, 1 clic au lieu de 2.
- « Andere Ansichten » n'existe plus. Deux groupes qui disent ce qu'ils sont : « Nachsehen », « Lernen und üben ».
- Mitteilungen a sa cloche au-dessus de la carte (écran large) : 1 clic au lieu de 2.
- « Alles finden » commence par les fonctions (Motoren, Mitteilungen, Wiedergabe, Organisation, Übung, Prüfen), trouvables par leur nom : 2 clics partout.

Épreuves : test-28 64/64 et 71/71 et version en direct sur l'état final. Sur l'état juste avant les deux dernières retouches de texte : vertes à 1440 : test-08, 15, 16, 23, 25-stellen, 30 ; vertes à 390 : test-15, 16, 17. test-07 77/78 : « Je Bahnhof » dans la Vorschau, écrit par la rangée de fonctions de `motoren-vorn.js`, rouge aussi sans ce lot.

Images : `menues-5-raeume.jpg`, `menues-6-raeume-telefon.jpg` (avant à gauche, après à droite), `menues-7-ebenen-suche.jpg`.

## Pour SEITE : la ville disparaissait quand on ouvre le menu de gauche (1440)
Ouvert, `#leiste` passe en `position:fixed` et sort de la grille ; la tête et `#flaeche` glissent alors dans sa colonne étroite. Le remède est de fixer leur place : `#rahmen.menue>header{grid-column:2;grid-row:1}` et `#rahmen.menue>#flaeche{grid-column:2;grid-row:2}`. Il est dans `stil-zz2-menues.css`, section 10. Si ta nouvelle barre reste dans la grille, enlève ces deux lignes. `leiste.js` est à toi, je n'y touche pas.

## Troisième lot : la carte de chaque chose
`seite/dingkarte.js`, `seite/stil-zz7-dingkarte.css`, épreuve `test-35-dingkarte.mjs`. Images : `karten-1-gross.jpg`, `karten-2-telefon.jpg` (avant à gauche, après à droite).

La même Schicht existe dans plusieurs maisons, et chacune en sait un morceau. La carte les réunit. Elle dit dans l'ordre : une phrase sur maintenant ou la suite ; ce qui bloque, la suite si personne n'agit, qui et la Frist ; les lignes utiles ; les Handgriffe ; ce qui n'est pas lu, avec le geste pour le compléter ; la source. L'ancienne carte entière reste derrière « Alles dazu ».

| Carte | Ce qu'elle dit maintenant | Pas encore dans la donnée |
|---|---|---|
| Person | maintenant, ensuite, Zusage, départ au plus tard, la semaine en sept cases, heures, véhicule, lit, Nachweise à voir, Anträge, Tankbelege | heures du contrat |
| Baustelle | équipe d'aujourd'hui et de demain avec Zusage, places vides, prochain début, trajet, LN, Rechnung, Material, Projekt | point de rendez-vous et interlocuteur |
| Schicht | qui, fonction, Zusage, départ au plus tard, véhicule, conditions qui manquent, LN | point de rendez-vous et interlocuteur, Unterkunft |
| Fahrzeug | qui conduit, prochaine Fahrt, TÜV, Versicherung, Panne, Werkstatt | kilomètres, défauts notés |
| Dokument, Beleg, Antrag, Bett, Projekt, LN | la personne, la Baustelle, la Schicht touchée, les dates, ce qui manque | fonction qui demande le papier ; station et détour ; raison du lit ; numéro d'attribution |

Décisions :
1. La carte ouverte passe **au-dessus** du résumé de la maison. Avant, à 1440, elle s'ouvrait hors de la vue.
2. Toucher un nom ouvre sa carte, « Zurück zu … » ramène au même endroit (douze pas en mémoire).
3. Les Nachweise d'une personne : Geschäftsführung, Administrator, Verwaltung, Einsatzleitung, QM. Les autres profils lisent « Dein Profil sieht sie nicht ». **Remplacé à 15:50 (COORD2) : tous les profils du bureau lisent, le médical reste fermé à tous.** Elle vaut pour l'affichage de la carte ; « ce que la page reçoit » se règle côté app.
4. « Arbeitet gerade laut Plan » : la page connaît le plan, pas l'arrivée réelle.
5. Les Meldungen, Abläufe et coûts sans personne ni Baustelle gardent leur ancienne carte.

Contrôlé : toutes les cartes se construisent sans ligne vide ni lien mort ; Schichten et heures de la semaine égales à celles de l'app pour les 22 personnes qui en ont ; aller et retour ; moins de 5 ms par carte.

## Champs demandés à C2-STUFE4 (par ordre d'utilité)
1. Par Schicht, pas seulement par cas : `treffpunkt`, `kontakt` (nom seul, selon le droit).
2. Par personne : heures du contrat par semaine ; par Schicht, sa Zusage (ja / nein / offen) quand il y a plusieurs personnes.
3. Par Schicht : heure d'arrivée réelle (`ma_checkin_status`).
4. Par Fahrzeug : dernier kilométrage avec sa date, défauts de la dernière remise.
5. Par Nachweis : la fonction qui le demande. Par lit : la raison du besoin. Par Beleg : station, détour et raison. Par Projekt : numéro d'attribution et Maßnahme.

## Quatrième lot : les sept réponses sur chaque carte
`seite/ding-sieben.js` (neuf), `seite/dingkarte.js`, `seite/raum-lage.js`. Images : `karten-3-sieben.jpg` (huit sortes, avant en haut, après en bas), `karten-4-sieben-telefon.jpg`.

Ordre de la carte : nom et état en un mot de couleur ; ce qui compte maintenant ; les sept réponses ; **un seul bouton plein**, le geste qui aide le plus et que ce profil peut ouvrir ; les liens ; le reste. Quand ce bouton est là, « Nächster Schritt » devient discret.

Réponses par carte où quelque chose attend (données inventées, sans `lage`). « Avant » = la page poussée à 14:55.

| Sorte | Cartes | Avant | Après | Ce qui reste dit « nicht eingetragen » |
|---|---|---|---|---|
| Person | 21 | 4,9 | 5,9 | Grund 21, Beginn und Frist 2 |
| Fahrzeug | 15 | 4,7 | 5,7 | Grund 15, Beginn und Frist 4 |
| Baustelle | 87 | 4,0 | 6,0 | Grund 86 |
| Bett | 3 | 4,0 | 7,0 | |
| Dokument | 101 | 4,8 | 6,8 | Beginn und Frist 11, Grund 9, Person 4 |
| Material | 4 | 5,0 | 7,0 | |
| Rechnung, Leistungsnachweis | 324 (249 avant, 75 coûts n'avaient pas la nouvelle carte) | 4,0 | 6,2 | Grund 140, Beginn und Frist 106, Wen 1 |
| Projekt | 8 | 4,3 | 5,3 | Grund 8, Beginn und Frist 6 |

Décisions :
1. **Le Grund n'est jamais deviné.** Un second point ouvert de la même chose n'est pas la cause du premier. Sans cause lue, la carte dit « nicht eingetragen » ; toucher ce mot ouvre la feuille qui nomme qui peut l'écrire et les fenêtres de l'app.
2. Si le cas a sa `lage`, c'est elle qui répond (was, wen, seit, bis, warum, folge, tun, wer, quelle, versucht, geste). Mes phrases FOLGE ne servent que sans elle. Même règle dans les pièces, où « Aus: … » dit maintenant la source.
3. Si rien n'attend : une ligne « Hier wartet nichts, du musst nichts tun » tient lieu de Grund, Folge et Tun.
4. Champs neufs déjà dessinés, visibles dès que la donnée arrive : `D1.inf` (`i` : le plan de la Schicht, `m` : ce que l'app sait encore, sous « Alles dazu »), `Vertragsstunden`, `Urlaub`, `PSA`, « Verlangt für … ». Le lien « /?ort=… » passe par le canal de l'app. Contrôlé avec des valeurs d'essai au format annoncé, pas encore avec une vraie livraison des deux branches.

5. Ajouté à 15:30, pour C2-ANSCHLUSS-PLAN lot 3 et C2-ANSCHLUSS-MITTEL lot 2 : `vorort` est la première phrase de la carte (Schicht, Person), le plan descend d'une ligne ; `sipla_stand`, `kontrolle`, `fall`, `akte`, `note`, `worum`, `erledigt`, `geplant` ont leur ligne ; Fahrzeug : Kilometer, Mängel, Schlüssel, Vertrag, Beitrag, Verbrauch ; Tankbeleg : Tankstelle, Beleg, Tacho, Umweg, Sonderfahrt, Buchhaltung. Les identifiants des `bedingungen` n'arrivent pas dans la page : ces lignes sont reconnues à leur phrase. Si une phrase change, la valeur reste sous « Alles dazu », mais sa ligne disparaît. Les anciennes demandes de Tankgeld restent repliées sous « Alles dazu ». Contrôlé avec leurs phrases et des valeurs inventées, pas avec une vraie livraison.

6. Ajouté à 16:10, pour C2-ANSCHLUSS-MITTEL lots 3 à 5 (`RESTR`, `PERSR` dans `dingkarte.js`) : raison du lit, stock, fichier du Leistungsnachweis, rappels, Auftraggeber, Vergabe, Verzeichnis, Lose, réponse et trajets de la personne, points et Stellungnahme (QM). Contrôlé avec leurs phrases sur Bett, Material, Projekt, Leistungsnachweis et Person ; pas contrôlé : rappels, Verzeichnis, QM.

## Cinquième lot : les intérieurs (24 maisons, 144 pièces)
Fichiers : `haus.js`, `teile/c1-haus.js`, `raum-lage.js`, `stil-zz2-menues.css`. Épreuve neuve : `test-36-innen.mjs`, qui ouvre chaque pièce dans la maison entière et en grand. Images avant (gauche) / après (droite) : `innen-1-haus.jpg` à `innen-6-telefon-raum.jpg`.

| Textes en défaut, 144 pièces | 1440 avant | 1440 après | 390 avant | 390 après |
|---|---|---|---|---|
| cachés par le dessin | 228 | 0 | 179 | 0 |
| coupés | 300 | 0 | 300 | 0 |
| l'un sur l'autre | 238 | 0 | 5 | 0 |
| pièces touchées | 43 | 0 | 43 | 0 |

(Les onglets sous le dessin, 55 pièces chez C4-ABNAHME-3, étaient déjà réglés par `z-index` : 0 avant, 0 après. « Avant » compte aussi un texte caché plusieurs fois si on le voit dans plusieurs pièces de la même maison.)

- **Noms** : dessinés en dernier, entiers, sur un petit panneau de la couleur des menus. D'abord la chose choisie, puis ce qui attend. Sans place, le nom ne s'affiche pas à moitié : une phrase dit « 68 weitere Namen stehen in der Liste ».
- **Ce qui attend** : une lumière sur le sol, rouge ou jaune, et « 6 stehen still » ou « 19 warten » à côté du numéro. Une pièce calme reste sombre. Au téléphone, le nombre reste sous le dessin.
- **Pièce vide** : « leer » ou « nicht gelesen » à côté du numéro ; ouverte, elle dit pourquoi et qui inscrit ici. Quand l'app ne nomme personne, la page dit le profil : Baustelle et Sakra → Einsatzleitung, Finanzen → Geschäftsführung, Zwilling → Administrator (décidé par COORD2 à 16:09).
- Changé : dans la maison entière, les panneaux des pièces du fond n'ont plus leur petit texte (« Di niemand »), les meubles de devant le cachaient. Il se lit au survol, en grand et dans la liste.

**Nachweise** : la liste de cinq profils est enlevée. Les papiers médicaux restent fermés à tous dans la carte, reconnus à leur nom (Psychologische Eignung …). C'est une seconde barrière : un papier médical au nom inhabituel passerait. La vraie barrière doit être la catégorie, au serveur.

## Sixième lot : la revue visuelle complète (23.12., 17:20)
66 états ouverts à 1440, 1906, 390 et 360 (264 images), plus 5 états spéciaux de la page directe à 1440 et 390 : chargement, « wird gelesen », « nicht gelesen », aucun cas, « Verbindung unterbrochen ». Données inventées. Planches avant (gauche) / après (droite) : `revue-1-ansichten.jpg`, `revue-2-fenster.jpg`, `revue-3-zustaende.jpg`, `revue-4-telefon.jpg`.

Notes de 0 à 3 : la plus basse des cinq (alignement, espace, taille du texte, couleur, une seule action principale). C'est mon jugement sur les images, pas une mesure.

| État | Avant | Ce qui clochait | Après |
|---|---|---|---|
| Aperçu, 4 onglets | 1 | aucun onglet actif ; au téléphone, coupés par la poignée | 3 |
| En-tête | 1 | « Nicht verbunden » en vert ; les quatre vues changeaient de place | 3 |
| Wer ist dran? | 1 | nombres au milieu du vide | 3 |
| Im Einsatz | 1 | triangle d'alerte devant chaque personne | 3 |
| In Gefahr | 2 | « 27.12.. » | 3 |
| Entscheidungskarte | 1 | la date poussait son mot dans la phrase suivante | 3 |
| Nach deinem Ja | 1 | trois valeurs à trois hauteurs ; numéro et signe décalés | 3 |
| Was daran hängt | 1 | choix sans marge, coche collée au texte | 3 |
| Steuerpult | 0 | moins et plus invisibles | 3 |
| Was wäre wenn? | 1 | textes centrés de travers | 3 |
| Ziel und Maßnahmen | 1 | texte écrasé dans une colonne étroite | 3 |
| Josan | 2 | deux boutons principaux | 3 |
| Ebenen, message bref | 1 | cachaient les chiffres | 3 |
| Zwei Wege | 1 | liste au dessin du navigateur | 2 |
| Chargement | 1 | une ligne nue | 3 |
| Aucun cas | 0 | « läuft … » sans fin ; « Ruhig » en vert avec 7 Schichten rouges | 3 |
| Nicht gelesen | 1 | un tiret muet, « Verlau » coupé, « Fristen wird gelesen » | 3 |
| Téléphone, en-tête incomplet | 0 | « 14:038 nicht gelesen » | 3 |
| Les autres états | 2 ou 3 | textes de 11 px | 3 |

**Reste à 2** : « Zwei Wege », « Was wäre wenn? » et « Vorlieben » gardent un `<select>`. Il a maintenant notre dessin, mais la liste ouverte reste celle du navigateur. Le remplacer touche `zwei-wege.js`, `was-waere.js`, `spielen.js`, `vorlieben.js`, qui sont à d'autres.
Sous 360 px de large, l'heure de l'en-tête reste à 11 px : à 12 px, elle poussait le menu hors de l'écran.

Presque tout est dans un seul fichier neuf, `stil-zz9-schau.css`. Épreuves des autres touchées : `test-47-drehen` (la barre d'onglets collée en haut n'est pas un endroit du texte), et ma `test-36-innen` (la phrase de la pièce vide est maintenant dans le titre).

## Règle de la maison
Plus de `<select>` au téléphone dans Legende et Prüfen : une rangée de boutons que le doigt fait glisser.

## Le calendrier du « Verlauf » (23.12., soir), points 1 à 3

- Ouvert d'office, sur ordinateur et au téléphone ; replié, il le reste sur cet appareil (`josan-ps-kal`). Fichiers : `teile/b8k-tagwahl.js`, `stil-w9-tage.css`, et une à six lignes dans `teile/b8-verlauf.js`, `teile/c3-bild.js`, `kommt.js`.
- Mois entier, semaines (KW) à gauche, jours fériés de Rhénanie-Palatinat nommés (Fronleichnam et Allerheiligen compris), plus Heiligabend et Silvester. Aujourd'hui cerclé, jour choisi plein, jours sans entrée en retrait.
- L'intensité compte les changements sur les chantiers, par quarts. Point rouge : une Absage ou un Notfall inscrit. Point ambre : un cas du profil, commencé ce jour-là, encore ouvert. « 14 Schichten » n'est pas affiché : le Verlauf connaît des changements, pas le nombre de Schichten du jour.
- Bulle au survol, au focus ou à l'appui long. Glisser choisit une période (« 14. bis 18.12. ») ; au doigt : appui long puis glisser ; au clavier : Umschalt et flèches, puis Enter ; Umschalt et clic va du jour choisi au jour cliqué. La ville joue les changements de ces jours à la suite et s'arrête au dernier.
- Mesure avec 20 139 entrées inventées : ouverture 24 ms à 1440, 12 ms à 390 ; entrer dans « Verlauf » 56 et 61 ms.
- Épreuve `abnahme/test-26-tage.mjs` : 38/38 à 1440 et 1906, 29/29 à 390 et 360. `test-07` lisait les jours en ouvrant le calendrier : il l'ouvre maintenant seulement s'il est fermé.
- Pour la page en production (18350d405ee) : `prets/kalender-auf-18350d405ee.patch`, essayé sur cette page ; pas essayé sur 4300cb6 ni h-zwei, absents de GitHub.
- Planches : `captures/premium/kalender-1` à `kalender-4`.

## Les listes du navigateur remplacées (23.12., soir)

- Une seule pièce, `seite/wahlknopf.js` et `seite/stil-zzb-wahl.css`, pose notre bouton et notre liste sur CHAQUE `<select>` de la page : `zwei-wege.js`, `was-waere.js`, `spielen.js`, `vorlieben.js`, et aussi Simulation, Einstellen et Autopilot (`auswahl()`). Le `<select>` reste caché et garde la valeur : aucun de ces fichiers n'est modifié. Une ligne en plus dans `reihenfolge.txt`.
- Recherche au-dessus de 10 entrées ; clavier complet ; Esc ne ferme que la liste ; la liste reste ouverte quand un calcul redessine le panneau.
- Le texte de l'heure de lecture passe à 12 px aussi sous 360 (`stil-zz9-schau.css`).
- Épreuve `abnahme/test-53-auswahl.mjs` : 14/14 à 1440, 12/12 à 390 et 360. `test-37-vorlieben` 24/24 sur la page directe. Planche `captures/premium/auswahl-1-vorher-nachher.jpg`.

## Ce qui reste ouvert

- Calendrier, point 4 : la vue « Jahr » (la période est faite).
- Calendrier, point 6 : la même pièce dans Vorschau, Simulation et Steuerpult ; les champs de date de « Was wäre wenn? » sont encore ceux du navigateur.
- Autre mur de boutons trouvé : « Woche wählen » (`.wochz`, `vergangen.js`, 12 boutons).
- Carte du véhicule : une vingtaine de lignes à grouper par thème (`dingkarte.js`).
- Au téléphone, le mois est sous le pli du panneau : il faut faire défiler pour le voir entier.
