EN COURS · les pièces, la tête, la ville et « Jetzt » sont sur le bus @ 6ad2ed3d867 · épreuves en route sur cette version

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
