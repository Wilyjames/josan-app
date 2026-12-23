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

## Reste à faire
- Texte du navigateur à 200 % : sans effet aujourd'hui.
- `stil-was-waere.css` écrit encore ses mesures en dur.

## Ajouté à la fiche d'un cas
- Hors cas qui coûtent une Schicht : `lage.tun` est la carte, `lage.geste` le grand bouton (ouvre `lage.ziel`), le remplaçant vient dessous. Un seul responsable : « Dran ».
- Quand l'app dit quoi faire, la page ne dit pas autre chose à côté ; elle ajoute seulement ses raisons.
- Véhicule : si la page ne trouve rien, c'est une réserve. Son calcul s'arrête au dimanche ; pour une Schicht d'après, elle dit « noch nicht nachgerechnet ».
- Pas essayé : l'ouverture réelle de `lage.ziel` dans l'app.
