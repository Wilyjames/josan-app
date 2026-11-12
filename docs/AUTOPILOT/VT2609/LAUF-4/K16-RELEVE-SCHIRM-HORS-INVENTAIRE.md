# K16 · relevé de la famille « schirm hors inventaire », par porte et par cause

13.10.2026. Modèle (clause 548) : `claude-opus-5`. Mesuré sur la tête du socle `3f2d84297`, fusionnée dans `lauf4-k16-tutorial`. Aucune preuve d'écran ici : aucun Vite lancé, aucun navigateur ouvert ; tout est lu par le résolveur de la maison (`schirmForm`) sur les gestes du Drehbuch.

## Ce que j'ai mesuré, et comment

Les 7 280 gestes du Drehbuch citent 17 630 noms d'écran (`lesen[].schirm` et `rezept.schirm`). Je les ai TOUS passés au résolveur, y compris ceux des gestes écartés : le juge `pruefen.mjs`, lui, saute tout geste marqué `ecran.spielbar: false`, et n'en voit donc que 3. Compter par le juge aurait sous-estimé le gisement d'un facteur soixante.

RÉSULTAT : 197 noms refusés sur 17 630 cités, soit 1,1 %, en 26 têtes distinctes.

## Les causes, et la troisième que la question n'attendait pas

On me demandait de séparer NOM FAUTIF (requalifiable par une pose mécanique) et ÉCRAN À CONSTRUIRE (décision groupée à le propriétaire). La mesure en fait apparaître une troisième, et c'est elle qui porte tout.

| cause | messages | portes |
|---|---|---|
| A · PAS D'ÉCRAN : la porte n'a aucun appelant dans l'interface, et le champ `schirm` porte la PHRASE qui l'explique | 195 | 39 |
| B · NOM FAUTIF : un écran existant caché derrière un nom mal écrit | 0 | 0 |
| C · INDÉCIDABLE depuis le seul Drehbuch | 2 | gestes sans porte |

B EST À ZÉRO, et c'est le fait le plus utile de ce relevé : aucun écran existant ne se cache derrière un nom mal écrit. La pose mécanique de requalification envisagée n'a donc AUCUN objet. Le travail de nommage a déjà été fait ailleurs, ce qui recoupe le mouvement signalé par la coordination (les refus passés de 725 à 197).

A N'EST PAS UN DÉFAUT DE NOMMAGE. Les 195 disent, dans le champ même, qu'il n'y a pas d'écran : « cascade de Stammdaten », « cascade de Durchführung », « effet au montage de VerwaltungBereich », « porte atteignable seulement par le hook useKoordination », « seuls les semis de démonstration appellent la porte », « jamais appelée par l'interface ». Ce sont des portes que l'app appelle en cascade, au montage ou par un hook. La question n'est pas comment les nommer, c'est s'il doit exister un écran pour elles : décision de produit, donc groupe K16V, en une fois pour les 39 portes.

C, NOMMÉ ET CE QUI ME MANQUE : deux messages, les noms « anmeldung » et « session », cités par des gestes qui ne portent aucune porte. Il me manque de savoir si ce sont les écrans d'authentification, qui vivent hors de la matrice des vues, ou deux noms à requalifier. Je ne tranche pas et je ne les compte ni en A ni en B.

## Le levier, chiffré

SUR LES 195 DE LA CATÉGORIE A, 192 SONT DÉJÀ ÉCARTÉS avec leur motif (`ecran.spielbar: false`) et ne comptent donc pas comme fautifs au juge. Il en reste TROIS, sur trois portes, toutes de la même famille, la cascade de l'Austritt : `verwaltungRepository.mitarbeiterEntfernt`, `fahrgemeinschaftenRepository.mitarbeiterEntfernt`, `fahrgemeinschaftRepository.mitarbeiterEntfernt` et `materialRepository.mitarbeiterEntfernt`.

LE LEVIER EST DONC PETIT ET PRÉCIS, et c'est une bonne nouvelle : trois gestes à qualifier, pas 489 à requalifier. Un seul geste de qualification (poser `ecran.spielbar: false` avec le motif déjà écrit dans le champ, comme les 192 autres) ferme la famille entière. Ce n'est pas une pose d'ancre et cela ne demande aucun schéma.

CE QUE JE NE FAIS PAS : je ne qualifie pas ces trois gestes, parce que ce relevé est un relevé et que les correctifs se placent par la coordination. Les gestes sont nommés, la forme à appliquer est celle des 192 voisins, et le motif est déjà dans leur champ `schirm`.

## Les 190 « inconnu de l'app »

Je ne retrouve pas ce compte sur la tête `3f2d84297`, et je ne l'invente pas : le relevé ci-dessus EST la mesure d'aujourd'hui de cette matière, et il donne 197 messages dont 0 nom fautif. Si les 190 viennent d'une autre mesure (un banc, un autre arbre, une autre définition de « inconnu »), il me manque laquelle pour les rapprocher, et je l'écris comme indécidable plutôt que de faire coïncider deux chiffres de sources différentes.
