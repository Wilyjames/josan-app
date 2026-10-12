# K16 · le schéma de nommage des ancres, proposé à vérification

13.10.2026. Modèle (clause 548) : `claude-opus-5`. Branche `lauf4-k16-tutorial`, partie du socle 439002bca.

UN ÉCART À DIRE D'ABORD : la coordination exige que le schéma soit PROPOSÉ et VÉRIFIÉ AVANT la pose. Les deux premiers paquets ont été posés AVANT que cette exigence m'arrive, donc ce document arrive après eux. Je ne le présente pas comme une vérification faite : c'est la proposition, soumise maintenant, pour les ancres déjà posées ET pour celles qui suivront. S'il est refusé, les deux paquets se reprennent, et le banc dira où.

## La règle, en une phrase

L'ANCRE EST STABLE, L'IDENTITÉ EST À CÔTÉ. L'ancre nomme un CHAMP ou une valeur d'ÉNUMÉRATION du code ; elle ne porte jamais un indice, un chiffre, une date, un nom propre ni un mot traduit. Ce qui désigne l'OBJET vit dans des attributs de donnée, à côté de l'ancre, jamais dedans. Le joueur vise les deux ensemble dans un seul sélecteur d'attributs, ce que `selektorVon` accepte déjà (`istSelektor`, `scripts/v10/schirm/proben/_hauswahl.mjs`).

POURQUOI PAS DANS L'ANCRE : une ancre indicée (« k2-gemeldet-3-2 ») se périme au premier réordonnancement et rend illisible toute recette d'écran. C'est la raison pour laquelle les ancres de la grille sont stables aujourd'hui, et ce n'est pas ce défaut qu'il faut corriger : il manquait seulement de quoi désigner la cellule.

## Le schéma par module

| Module | Ancre (stable) | Identité (attributs) | Pourquoi ces attributs |
|---|---|---|---|
| Statut de trajet du Mitarbeiter | `ma-anwesenheit-<statut>`, le statut venant de `FAHRT_STATUS` | `data-schicht` | une Schicht porte un id unique : il suffit |
| Grille du Wochenplan | `k2-funktion`, `k2-gemeldet`, `k2-abgerechnet` | `data-tag`, `data-kasten`, `data-zeile`, et `data-ma`, `data-baustelle` en lecture | JOUR + CHAMP + LIGNE, comme exigé. Mesuré : deux lignes VIDES du même Kasten, le même jour, n'ont ni homme ni chantier distinct, et poser une Schicht COMMENCE sur une ligne vide. Le Kasten et la ligne sont les identifiants que l'app emploie déjà (`<semaine>:<kasten>:<ligne>:<jour>` pour les lignes fraîches, et la même paire pour la couleur de Bestätigung) |

## La preuve de pose, à la discipline de M7

Le banc `src/__tests__/lauf4/k16-anker-fahrtstatus.test.js` (11 essais) a été REJOUÉ sur le PARENT de la pose (`1c188f33a`, les deux fichiers source ramenés à cet état) : HUIT essais sur onze ont rougi, chacun sur sa propre pose. Les trois qui passent sont les témoins de lecture (la source est lue, la grille est bien celle-là, l'ancre ne porte pas de chiffre), et c'est juste : ils doivent passer des deux côtés. Le correctif a ensuite été restauré, DIFF VÉRIFIÉ NUL contre la tête, et le banc rend 11 sur 11.

## Ce que ce banc ne prouve pas

Il lit la SOURCE, et il le dit dans son en-tête : la maison n'a ni jsdom ni happy-dom, et la fonction de l'app Mitarbeiter ne se rend pas sans la moitié de l'état de l'app. Que ces ancres soient ATTEIGNABLES à l'écran reste à mesurer, et aucune preuve d'écran n'entre dans cette livraison : aucun Vite lancé, aucun navigateur ouvert.

## Questions avant la suite

1. Le schéma ci-dessus est-il vérifié ? Le troisième gisement (44 gestes, les cartes de Kraftstoff, dont l'ancre existe mais se répète sur chaque carte d'une liste) attend ce feu vert, parce qu'il appliquera exactement la même règle avec `data-anfrage` et `data-beleg`.
2. Les gestes ne visent encore AUCUNE de ces ancres : le câblage est le périmètre des lots de gestes. Qui le prend ?
