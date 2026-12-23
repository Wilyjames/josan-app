EN COURS · fiche d'un cas, retour vers l'Überblick et geste de l'app sur le bus · série complète jouée sur 3d7304ed4da (tout vert sauf 10, 21, 23, rouges d'avant ; 30 et 31, verts depuis)

## Ce qui est là
- `stil-zz0-grund.css` : les mesures de PREMIUM.md et toutes les pièces, posées sur les classes qui existent. Chargé après tous les vieux fichiers.
- Les 33 vieux fichiers ont été ramenés aux mesures en une passe : tailles, arrondis, lignes et fonds écrits en dur sont devenus `var(--…)`. Rien n'a été enlevé.

## Comment prendre une pièce
| Je veux | J'écris |
|---|---|
| Bouton plein / second | `.haupt` / `.neben`, deux seconds côte à côte dans `.paar` |
| Bascule (4 au plus) | `.fragen` ou `.bascule`, la case choisie a `.an` |
| Ligne de liste | `.liste` > `.zeile` : `.sym`, `strong` avec `small` dedans, `.st` à droite ; choisie = `.an` |
| Menu | `.aufklapp` ; titre de groupe `.tt` ; choisi `.an` (la coche vient seule) |
| Feuille du téléphone | `.feuille` sur la fenêtre (poignée, 88 % au plus) ; le geste du doigt est à C2-PREMIUM-TELEFON |
| État | `.chip` avec `--t` : un point et un mot |
| Nombre | `.kz4` > `.kz` : `b` puis `small` |
| Champ | `input`, `select`, `textarea` nus |
| Marge d'un panneau | `var(--rand)` : 24, et 16 au téléphone |

## Fait
| Écran | Ce qui a changé | Planche |
|---|---|---|
| Tête, barre de gauche, nombres, légende, outils | plus de boîtes : l'état est un point et deux lignes, Tour, ⓘ et profil sont du texte, un seul onglet relevé | `captures/premium/kopf-stadt-jetzt.jpg` |
| Ville | étiquettes sans contour ; seuls le lieu du cas, sa place et l'étape en cours ont un trait de couleur | la même |
| Bulle, « Folgen », barre du temps | une seule forme, curseur blanc, repères discrets | la même |
| Panneau « Jetzt » | une surface par bloc, lignes de 52, un bouton plein | la même |
| 390 et 360 | mêmes pièces, les deux nombres restent | `captures/premium/kopf-stadt-jetzt-390.jpg` |

## Les nombres (comptés dans les feuilles de `seite/`, `stil.css` compris)
| | avant | maintenant | dont permis par PREMIUM.md |
|---|---|---|---|
| Tailles d'écriture | 31 | 7 | 22, 15, 14, 12,5, 24 ; en plus : 11 (carte au téléphone, pastilles) et 16 (champ au téléphone) |
| Arrondis | 28 | 11 | 8, 12, 18, rond ; le reste sont les mêmes sur deux coins |
| Couleurs de ligne | 125 | 22 | la ligne fine et les couleurs d'état ; le reste est sur la carte |
| Fonds | 170 | 54 | quatre surfaces ; le reste est surtout le ciel et les bords de la ville |
COORD2 comptait 28, 14, 40 et 81 : ma façon de compter prend aussi chaque mélange de couleurs et chaque dégradé.

## Décisions prises
- La bascule garde la couleur du mode sur son icône seulement ; la case choisie est relevée, sans contour.
- Au téléphone, un champ écrit en 16 : en dessous, l'iPhone agrandit toute la page.
- La carte au téléphone et les pastilles écrivent en 11 : à 12,5, les noms se recouvrent.
- En plein écran jusqu'à 1700 de large, « Planspiel » s'efface de la tête et « Geführte Tour » devient « Tour » ; jusqu'à 1500, le profil n'est plus que son icône (son nom est dans l'info-bulle). Sinon les onglets touchaient l'état.
- À 360, dans la Vorschau, la barre du temps montre trois repères sur cinq ; « Heute » et « 30 Tage » restent dans « Zeitraum wählen ».
- Quand la place manque dans les nombres : d'abord le petit texte, puis un nombre, jamais « In Gefahr » (mesuré de 320 à 1906).
- « Änderungen ansehen » se met sous les nombres et la légende.
- Au-dessus de 740 de large, deux boutons en bas du panneau se mettent côte à côte.

## La fiche d'un cas dans « Jetzt » (`seite/lage.js`)
Ordre : titre (Was), conséquence en couleur, Wen, Wann, Warum, le meilleur geste, qui est dran, la source. Une liste sans boîte ; seule la proposition garde une surface, parce qu'on la touche.
- Le texte de l'app (`lage`, CONTRAT-DIRECT-1223.md) a priorité. Sans lui, la fiche prend ce que le cas contient déjà. Ce qui manque se dit : « Der Grund ist nicht eingetragen ».
- « Wen » ouvre la liste exacte pour les cas du bureau, sinon la Schicht ou la maison.
- Vu à 1440×900 avec la bande des moteurs : tout tient sans défiler avec les données de l'exemplaire. Avec une `lage` inventée plus longue, « Dran » et la source passent sous le bouton. À 1440 en plein écran et à 1024, la fin de la proposition aussi.
- Pas essayé : une vraie `lage` envoyée par l'app.
- Planche : `captures/premium/jetzt-sieben-antworten-1440.jpg`.

## Les places
| Quoi | Où |
|---|---|
| Bande des neuf moteurs | sous la tête, pleine largeur, 96 de haut au plus ; elle glisse sous 1240 et au téléphone ; en plein écran au téléphone, une ligne de 44 |
| Première vue « Überblick » | dans le panneau de droite de « Jetzt », à la place du cas à l'ouverture, aussi en plein écran ; au téléphone, en haut de la feuille du bas ; jamais sur la ville |

## Ajouté à la fiche d'un cas
- Hors cas qui coûtent une Schicht : `lage.tun` est la carte, `lage.geste` le grand bouton (ouvre `lage.ziel`), le remplaçant vient dessous. Un seul responsable : « Dran ».
- Quand l'app dit quoi faire, la page ne dit pas autre chose à côté ; elle ajoute seulement ses raisons.
- Véhicule : si la page ne trouve rien, c'est une réserve. Son calcul s'arrête au dimanche ; pour une Schicht d'après, elle dit « noch nicht nachgerechnet ».
- Pas essayé : l'ouverture réelle de `lage.ziel` dans l'app.

## Quand un nouvel état arrive (page du Leitwerk)
Chaque état construit une deuxième ville, invisible, qui remplace la première. On garde ce principe : appliquer l'état en place obligerait à reprendre presque tous les fichiers, avec un risque de nombres anciens mêlés aux nouveaux (accepté par COORD2, 17:49).
- `bauen.py` : une pause après chaque fichier, et là où un fichier écrit `/*LUFT*/` au premier niveau. Minuteurs et observateurs attendent la fin de la construction (`BAU`).
- `buehne-direkt.js` : l'échange se fait en quatre étapes. Si la personne touche l'ancienne ville entre deux étapes, il recommence plus tard.
- `echt.js` : le genre d'une entrée du Verlauf n'est cherché qu'une fois.
- Qui remplace `PSDIREKT.zeig` doit passer le troisième argument et rendre ce que `zeig` rend (exemple : `dokumente.js`).

Pièce la plus longue, 20 000 entrées de Verlauf, deuxième état changé, un tour ou deux par mesure :
| | avant | après | but |
|---|---|---|---|
| 1440 | 133 ms | 69 ms | 200 |
| téléphone ×4 | 870 à 1044 ms | 270 à 296 ms | 400 |

Mesurer : `abnahme/tempo-stand.mjs`. Vérifier : `abnahme/test-50-tausch.mjs`. Toute la série sur un commit : `abnahme/reihe.sh`.
Pour `gel-2-fix`, `bauen.py` diffère d'une ligne : prendre `C2-PREMIUM-GRUND-pauses-gel-2-fix.patch`. Il est essayé sur le gel 18350d405ee avec cinq corrections, pas sur 4300cb6, qui n'est pas sur le serveur.

## Vitesse des clics contre la page en ligne (h97a), cinq tours, médianes
« Jetzt » au téléphone : +11 ms (elle avait +161). Restent plus lentes et acceptées par COORD2 : l'ouverture (+15 ms à 1440, +53 au téléphone) et la maison Einsatzleitung à 1440 (+16).

## Reste ouvert
- Les pièces de 2 à 4,6 s vues en production : pas reproduites. La page n'en fait pas de si longues ici ; l'hôte n'est pas mesuré (C2-PLAN-BILD).
- Mesuré avec un Verlauf grossi seulement, pas avec 1 160 Std. de plan.
- Texte du navigateur à 200 % : sans effet, la page fixe sa taille à 14 px.
- Sans données d'exemple, donc rien de prouvé : épreuves 06, 12, 13 et 33-nur-ansehen.
- `pruefen-direkt` sur le bus : « Letzte Lesung mit Datum » est rouge depuis que la tête dit « Live wird neu gelesen » (9ba9c91682a probable). Choisir le mot, puis corriger la page ou l'épreuve.
- L'ouverture réelle de `lage.ziel` dans l'app n'est pas essayée.
- Sur le bus, épreuve 29 à 390 (21/22) : le texte de l'état et « Tour » se touchent dans la tête du téléphone. Rouge aussi sans les pauses ; sur le gel avec 8b21a1b9167 elle était verte.
- Anciens rouges, pas repris : épreuves 10 (57/60 sur l'exemplaire ; 60/60 sur la page directe selon C2-PREMIUM-TELEFON) et 21 (14/16).
- La série entière est jouée sur le bus avec les pauses ; sur la variante pour le gel, seulement l'ensemble (130/130, 78/78) et l'épreuve 50.
