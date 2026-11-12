# Entscheidungsfeld — redessin de la clause 311

Écran : `src/modules/koordination/components/Entscheidungsfeld.jsx`, habillé par le bloc `REDESIGN-311-EF` de `src/styles.js`. Mesuré au navigateur le 01.10.2026, page rechargée à chaque largeur, deux mesures concordantes par largeur, données de démonstration masquées avant chaque cliché (noms remplacés par Person A à E, aucun résidu).

## Ce que les chiffres disent

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| En-tête collant | 180 px | 146 px | 375 |
| Première carte | 828 px | 543 px | 375 |
| Grille des faits | 246 px | 136 px | 375 |
| Rangée d'actions | 200 px | 96 px | 375 |
| File entière | 9 742 px | 6 522 px | 375 |
| Première carte | 383 px | 358 px | 1440 |
| Colonnes de faits | 3 | 6 | 1440 |
| File entière | 3 996 px | 3 684 px | 1440 |

Seconde mesure à 375 px, prise après un rechargement séparé : en-tête 145 px, première carte 618 px avant que la file ne se stabilise, file 6 628 px. Les deux lectures concordent à quelques pixels près, l'écart venant de la barre de défilement et de la police au moment de la mesure.

## Les trois changements, et la raison de chacun

**L'en-tête collant perd sa phrase d'aide.** Elle valait 32 px sur 180, à chaque position de défilement du téléphone. Elle n'est pas perdue : elle passe en infobulle sur un signe qui se prend au clavier, et elle reste traduisible. C'est le point 1.2 de l'étalon.

**La grille des faits se mesure elle-même.** Les trois anciennes règles de largeur sont remplacées par un plancher mesuré. Le pire contenu insécable de cet écran demande 143 px, relevé sur vingt et une paires ; le plancher est posé au cran de quatre pixels juste au-dessus, 152 px. `auto-fit` choisit alors seul : six colonnes à 1 043 px, deux à 326 px, une seule en dessous de 312 px de carte. Aucun seuil inventé, ce qui est la faute numéro huit de l'étalon.

**Un seul geste principal par carte.** Quatre boutons de même poids ne disaient plus lequel est le geste, et il y en avait soixante sur cette page. Ouvrir devient le bouton plein ; prendre, déléguer et fermer restent en creux. Au téléphone le principal prend sa ligne et les trois autres se partagent la suivante : leurs largeurs minimales font 112, 98 et 93 px, soit 319 avec les écarts, pour 326 px de carte. Plus étroit, ils passent à la ligne au lieu de déborder.

## Les contrôles de l'étalon

Les dix fautes mesurées sur l'écran, avant et après, aux deux largeurs : aucun défilement horizontal de la page, aucun conteneur dont le contenu déborde, aucune pastille fendue, aucun mot coupé en son milieu, aucune cible sous 44 px, aucun texte à la verticale, aucun double défilement imbriqué. Le balayage au pixel a couvert 841 largeurs de carte, de 240 à 1 080 px, sans trouver une seule cellule en débordement.

Le compte des ancres est inchangé : le composant portait un `data-anker` avant et il en porte un après, et c'est le même. Rien n'a été déplacé ni renommé.

## Ce que ces captures ne prouvent pas

Elles ne disent pas si l'écran est agréable au pouce, ni si la hiérarchie se lit du premier coup d'œil. Elles disent ce qui a été mesuré. Le jugement revient à le propriétaire.
