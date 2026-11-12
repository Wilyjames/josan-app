# RAPPORT a/u-app3-1111 — 2e fenêtre App.jsx, wagon 7 (réduit)

Branche tirée de la prod 3b3815f013 (32e). Elle a fusionné la prod jusqu'à la 32j (ba579f7185). Fichiers : `src/legacy/App.jsx`
(remplacements seuls, 22520 lignes), `src/__tests__/u-app3-1111/`, `src/__tests__/lot-c-app-1111/` et ce rapport.

## Réduction (décision acceptée par A)
Les fautes déjà posées par A.u-app1 sur lotc-fusion (@4317ff10e5) sont retirées d'ici avec leurs bancs copiés. Cela couvre
P001-3/P008-2, P002-7, P005-02, P008-1, P010-3 Telefon, P011-2/3/4, 021-F2/F3 et 019-F1/F2.
Pourquoi : deux poses de la même ligne entrent en conflit au train, et la pose du lot C est la première.
- P076-F1/F3/086-1 sont retirés sur ordre d'A : ils doublonnent m2/zero-p076-086-1111. Le revert est 0e68683633, les bancs sont retirés en 09befa97b6.
- 025-F4 est reporté au wagon c (a/u-app3-c-1111), car sa ligne est voisine de P067-3.
- 015-F1..3 sont rejoués seulement : la faute est à A.u-app1 et rien n'est posé ici.

## Fait (faute → correction)
| # | Faute | Correction (App.jsx) | Banc |
|---|---|---|---|
| 1 | P010-3 (part App, Notfall-Telefon) | l.21834 : à l'onBlur, une saisie non vide hors de 6 à 15 chiffres est refusée. Le champ reprend l'ancienne valeur et un avertissement s'affiche. | u-app3-1111/p010-3-app-telefon-onblur (32i rouge → vert) |
| 2 | P020-F10 | l.5414 : « Passwort ändern » ferme le menu. La ligne est identique à celle du lot C, donc la fusion se fait sans conflit. | lot-c-app-1111/p020-f10-passwort-schliesst-menue (prod rouge → vert) |

Interrupteurs : aucun. Pourquoi : P010-3 refuse une saisie que le dépôt refuse déjà, et rien ne réduit un droit ni ne touche la paie.
Transpositions : aucune. Celles des fautes retirées ont été revertées (4c55fde7a9, eacc1facf0, f2c4486d01).

## POINT D'ARRÊT
Voir le RENDU (bus et chef) : merge-tree, suite entière, rollen-inventar-wache, wc -l et co-authored-by.
