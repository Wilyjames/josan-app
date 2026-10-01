# Les quatre écrans, mesurés APRÈS la fusion

Fenêtre 3, le 01.10.2026. Les quatre blocs d'écran venaient d'une branche d'agent basée sur un socle antérieur ; mes corrections d'en-tête et le renommage de `.sm` venaient d'ici. **La combinaison n'avait jamais été mesurée.** Elle l'est.

Protocole de l'étalon : page rechargée à la largeur, deux mesures concordantes par largeur, balayage du conteneur au pixel. Les relevés sont dans `<écran>/apres-fusion/messung.json`, à côté de ceux de l'agent, qui ne sont pas écrasés.

## Le relevé

| écran | largeur | débordements | cibles sous 44 px | balayage au pixel |
|---|---|---|---|---|
| Datencenter | 1440 | 0 | 150 (bureau) | 0 sur 640 |
| Datencenter | 375 | 0 | **0** | 0 sur 96 |
| Kunden | 1440 | 0 | 0 | 0 sur 640 |
| Kunden | 375 | 0 | **0** | 0 sur 96 |
| Pflichten-Deckung | 1440 | 0 | 5 (bureau) | 0 sur 640 |
| Pflichten-Deckung | 375 | 0 | **0** | 0 sur 96 |
| Stammdaten-Kombinationen | 1440 | 0 | 6 (bureau) | 0 sur 640 |
| Stammdaten-Kombinationen | 375 | 0 | **0** | 0 sur 96 |

Aux quatre écrans et aux deux largeurs : aucun défilement horizontal de la page, aucun mot coupé en son milieu, aucun texte écrit à la verticale, aucune pastille fendue, aucun défilement imbriqué, et le compte des ancres inchangé.

Les cibles sous 44 px qui restent sont toutes **au bureau**, où la loi du pouce de l'étalon (§3.2) ne s'applique pas : elle est écrite sous le titre « Le téléphone, qui n'est pas une réduction ».

## Ce qu'il a fallu corriger pour y arriver

### Un défaut d'écran : deux dates tronquées

Le balayage annonçait **640 largeurs fautives** au bureau et 96 au téléphone sur le Datencenter. Or 1400 − 761 + 1 fait 640, et 375 − 280 + 1 fait 96 : c'était le **même élément compté à chaque largeur**, et il débordait d'un montant constant. Un débordement qui ne varie pas avec la largeur ne vient pas de la mise en page.

Deux calques de date, dans la porte du Nachweis-Paket que le socle a posée **après** la base de l'agent, qui ne pouvait donc pas les voir. Et le calque, quand le champ est vide, n'affiche pas une date mais une **invitation** : 89 px de texte pour 75 et 71 px rendus. L'invitation la plus large des six langues est la **française**, 101,6 px contre 88,8 pour l'allemande.

Corrigé en deux endroits : le plancher de `.datum-feld` ne comptait pas les 52 px de retraits de son propre calque ; et, dans la porte, les deux champs reçoivent 160 px, soit 102 px pour le français plus ces 52 px, arrondis au cran de huit.

### Trois défauts d'instrument

Aucun des trois ne touche à l'écran : ils touchent à ce que la mesure dit.

1. **Un dépassement sans ses largeurs ne se corrige pas.** L'instrument rendait le seul écart. Sans la largeur rendue, la largeur demandée et le corps de la police, on ne peut que l'estimer, et un seuil estimé est la faute n°8 de l'étalon. Il rend les quatre, et c'est ce qui a fait trouver l'invitation.

2. **Un champ de saisie fait défiler son propre texte.** C'est le comportement natif d'un `input` : sa boîte ne sort pas de son cadre, c'est sa valeur qui est plus longue que lui. L'instrument le comptait comme un débordement et rendait 186 largeurs fautives sur les Kombinationen, toutes le même champ. Il est maintenant **rangé à part, pas jeté** : une valeur qu'on ne voit pas reste un sujet, mais ce n'est pas celui-là. Le compteur des cas rangés à part le montre.

3. **La cible du pouce est ce que le DOIGT touche.** L'instrument mesurait la case à cocher, 28 px, alors que c'est l'étiquette de 44 px qui l'enveloppe que le doigt atteint. Une case de 44 px serait une faute de dessin ; la charte veut une étiquette de 44 px autour d'une case qui garde sa taille. Corrigé, le compte des cibles trop petites au téléphone tombe de 1 à **0**. C'est la même famille que le dépliant que la loi du pouce ne voyait pas : la mesure était juste, le critère visait le mauvais objet.

## Ce que ce relevé ne dit pas

Il mesure quatre écrans dans l'état où la démonstration les ouvre, en clair, avec le profil Administrateur. Il ne dit rien des autres profils, ni du thème sombre, ni des cinq autres langues au-delà de la largeur de l'invitation du champ de date.
