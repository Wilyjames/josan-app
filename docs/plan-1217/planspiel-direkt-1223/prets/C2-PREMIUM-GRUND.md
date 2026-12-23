EN COURS · les mesures et les pièces sont poussées (`seite/stil-zz0-grund.css`) · ensuite : la tête, la barre, la ville, « Jetzt » (`stil-zz1-kopf.css`)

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

## Décisions prises
- La bascule garde la couleur du mode sur son icône seulement ; la case choisie est relevée, sans contour.
- Au téléphone, un champ écrit en 16 : en dessous, l'iPhone agrandit toute la page.
- Les étiquettes de la ville et la ligne d'état au téléphone gardent leur petite écriture jusqu'à l'étape 2.
