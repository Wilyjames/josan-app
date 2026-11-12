# Charte de l'expérience, section du MENU DE GAUCHE (clause 453)

Écrit le 08.10.2026 par la fenêtre du Qualitätsmanagements, à la demande de la coordination. Cette section se range sous `docs/KONZEPT-ERLEBNIS-453.md`, que tient l'agent « Dispo et uniformité » ; elle ne traite que le menu de gauche, au bureau et au téléphone, et elle encadre le lot de code qui suit.

Ce qui fait foi au dessus d'elle : la clause 453 et ses vingt principes, la clause 447 (« Je trouve le menu mobile trop serrer..meme l app mitarbeiter sur mobile est trop touffu...c est a redesigner..mm version dektop..ca doit etre extrement et divinement beau »), la clause 443 (tout est premium, la finition du Wochenplan est le niveau de référence), la clause 441 (la largeur du menu suit l'échelle de la police) et une clause ancienne qui ne se discute pas, celle du 18.07 : « les noms ne doivent pas déborder ou avoir d'Umbruch ».

## 1. Le constat, mesuré avant de dessiner

Le menu n'est pas serré par un choix de dessin. Il est serré parce qu'il est écrit en couches qui se recouvrent.

**Deux cent vingt-deux règles** de `src/styles.js` touchent le menu, et les mêmes sélecteurs y sont redéfinis plusieurs fois, à des centaines de lignes de distance : `.side` trois fois, `.side-brand` cinq fois, `.side-nav button` quatre fois, `.side-grp-h` six fois, `.side-foot` six fois. Chaque couche a été posée par une campagne différente, et chacune a rogné ou déplacé ce que la précédente avait réglé sans que personne ne regarde le résultat d'ensemble. La marque du chantier en est l'exemple : son `padding` est écrit trois fois, `6px 10px 16px`, puis `16px 18px 4px`, puis `16px 14px 16px`.

**Onze couleurs** sont encore écrites en dur dans ces règles, alors que la clause 443 demande des jetons : le dégradé du fond, le blanc du nom, le gris des entrées, le gris de survol, l'or de l'entrée active, la couleur de la barre de défilement, celle des libellés de groupe.

**Les coupures mesurées** au cran de police 140 % avant la clause 441 : le menu tenait 320 px et son contenu en demandait 327, le bouton de la clé dépassait de 7 px, cinq libellés étaient coupés dont « Abweichungen & Maßnahmen » à qui il manquait 81 px. Deux défauts de structure s'y ajoutaient, indépendants de la largeur : l'en-tête de groupe sortait du menu de 36 px au cran 100 % parce que son libellé n'avait pas le droit de rétrécir, et la case à cocher de « Nach Nutzung ordnen » était écrasée à 10 px alors qu'elle en demande 25.

## 2. Les règles, chacune avec le geste qui la mesure

Une règle qui ne se mesure pas n'entre pas dans cette section. Chaque point donne la règle, puis la façon de la vérifier.

**2.1 Une seule couche.** Chaque sélecteur du menu est défini à un seul endroit de la feuille, dans un bloc nommé, et les variantes de thème ou de largeur s'y rattachent par une requête, jamais par une réécriture plus loin. Mesure : le compte des définitions de `.side`, `.side-brand`, `.side-nav button`, `.side-grp-h` et `.side-foot` vaut un, hors requêtes média, et un banc le tient.

**2.2 Aucune couleur en dur.** Toute couleur du menu vient d'un jeton. Mesure : zéro occurrence d'une valeur hexadécimale ou `rgba()` littérale dans les règles dont le sélecteur commence par `.side`, hors définition des jetons eux-mêmes.

**2.3 La largeur suit la police.** Les trois largeurs du menu viennent de `SEITE_SKALA` et sont recalculées au même cran que la police. Mesure : aux neuf crans, de 80 à 200 %, et à trois largeurs d'écran, aucun élément du menu ne dépasse son bord droit et la page n'a pas de défilement horizontal.

**2.4 Un nom tient sur une ligne, et la place lui est donnée.** La règle du 18.07 tient : une ligne, une ellipse, jamais de retour à la ligne. Mais l'ellipse est un dernier recours, pas un dessin. Mesure : au cran 100 %, aucun libellé d'entrée ni d'en-tête de groupe n'est abrégé dans aucune des six langues ; au delà, l'abrègement n'apparaît que lorsque la largeur d'écran l'impose.

**2.4 bis Un nom abrégé reste lisible quelque part.** L'abrègement est permis, la perte ne l'est pas : tout libellé susceptible d'être ellipsé porte son texte entier dans son `title`. La maison avait deux doctrines opposées sur le même élément, découvertes le 08.10 : l'en-tête de groupe de la coque doit passer à la ligne (banc `p3.coque` ⑭, au motif qu'un texte coupé sans `title` est interdit par la charte), tandis que l'en-tête hérité s'ellipse par la règle du 18.07, et il n'avait aucun `title`. Les deux se concilient par cette règle, et non par le choix de l'une contre l'autre : on s'ellipse avec un `title`, ou on passe à la ligne sans. Mesure : aucun libellé du menu dont le contenu dépasse sa boîte n'est dépourvu de `title`.

**2.5 Un signe n'est pas un nom.** Les pastilles, chevrons, compteurs et cases à cocher gardent leur taille et ne rétrécissent jamais. Mesure : pour chacun, la largeur rendue vaut sa largeur demandée, au pixel.

**2.6 La hauteur du pouce.** Toute entrée, tout en-tête de groupe et tout bouton du pied mesure au moins 44 px de haut et de large, à tous les crans. Mesure : le balayage des cibles du menu ne rend aucune cible sous 44 px, en comptant les dépliants que la loi du pouce oublie d'ordinaire.

**2.7 La respiration.** Les espacements du menu viennent de l'échelle d'espacement de la maison et non de valeurs isolées. Aujourd'hui ils sont écrits en dur et inégaux : écart de 3 px entre les entrées, 11 px entre l'icône et le nom, 8 px dans l'en-tête de groupe, 9 px au pied. Mesure : chaque espacement du menu correspond à un pas de l'échelle, et l'écart vertical entre deux entrées n'est jamais inférieur au tiers de la hauteur d'une entrée.

**2.8 Le pied se replie, il ne déborde pas.** La rangée du thème, des crans, de la clé et de la police passe à la ligne quand la largeur manque. Mesure : aux neuf crans, aucun élément du pied ne sort du menu.

**2.9 Rien ne crie.** Aucun cadre gris autour d'un défilement, les bords se fondent, la barre de défilement est fine et prend la teinte du menu. Mesure : la barre de défilement du menu n'a pas de piste visible, et le haut comme le bas de la liste reçoivent un dégradé de fin de liste pris aux jetons.

**2.10 Le mouvement se voit sans se remarquer.** Une transition du menu dure entre 120 et 200 ms et porte sur la couleur, le fond ou l'ombre, jamais sur une position qui déplacerait une cible sous le doigt. Mesure : aucune transition du menu ne porte sur `width`, `left`, `top` ni `margin`.

**2.11 Le menu dit où l'on est.** L'entrée active se distingue par au moins deux signes simultanés, la couleur et un repère de bord, pour que la distinction survive au daltonisme et au mode sombre. Mesure : l'entrée active porte son repère et son contraste de texte reste au dessus de la règle de la maison, dans les deux thèmes.

**2.12 Le menu se souvient.** L'état des groupes dépliés, l'ordre choisi et le cran de police vivent sur l'appareil et se retrouvent au rechargement. Mesure : après rechargement, les groupes ouverts sont les mêmes ; et un stockage refusé ne casse rien, le menu s'ouvre alors dans l'état de la maison.

**2.13 Ce qui n'est pas mesuré se dit.** Un compteur de groupe qui n'a pas pu être lu affiche « nicht gemessen » et jamais zéro. Mesure : la pastille sans source porte sa marque silencieuse et son explication au survol.

## 3. Ce que cette section ne tranche pas

La largeur de la colonne au cran 100 % est un choix de dessin qui appartient à le propriétaire. La clause 447 dit le menu trop serré, ce qui autorise à l'élargir ; le chiffre exact se décide sur une mesure faite après la correction des deux défauts de structure du point 1, parce qu'une partie du manque de place venait d'eux et non de la largeur.

La forme visible de la consécration de la clause 445 ne relève pas de cette section et n'est pas proposée ici.

## 3 bis. L'inventaire exact des couches, compté le 08.10

Le premier constat de cette section disait « 222 règles » et il était grossier : il comptait toute ligne où le mot apparaissait. Le compte juste, obtenu en lisant la feuille règle par règle et en distinguant ce qui vit dans une requête média ou sous un thème, est le suivant.

Cent vingt-cinq sélecteurs du menu, cent quatre-vingt-treize règles. Trente-sept sélecteurs sont écrits plus d'une fois. Sur ces écritures multiples, cinquante sont des VARIANTES légitimes, sous une requête média ou sous le thème sombre, et elles restent. Il reste donc **vingt-sept écritures en trop**, posées hors de toute requête, qui se recouvrent l'une l'autre.

Les plus lourdes, avec leurs lignes, parce qu'une couche ne se corrige pas sans savoir où elle est :

1. `.side-nav button.on`, cinq écritures hors requête (270, 1087, 1177, 3171, 6096).
2. `.side-brand`, quatre (227, 903, 3149, 3160).
3. `.side-nav button`, quatre (266, 886, 1175, 3170).
4. `.side-foot`, trois (281, 1067, 18654).
5. `.side-nav button.on:before`, trois (272, 1178, 3172).
6. `.side-grp`, trois (904, 1606, 12163).

Le reste sont des paires : `.side-nav`, `.side-nav .badge`, `.side-nav button:not(.side-grp-h)`, `.side-nav button:hover`, `.side-out`, `.side-out:hover`, `.side-brand .logo-chip`, `.side-grp-pin`, `.side-ordnung`, `.side-nav>.tut-tor`, `.side-foot .fs-wert`.

Ce compte est la mesure de départ du lot, et il ne peut que descendre. Un banc le gardera quand il sera à zéro : une écriture neuve hors requête sur un sélecteur déjà défini est une couche de plus, et c'est exactement par là que le menu s'est resserré.

## 4. Le lot de code qui suit cette section

Dans l'ordre, chacun mesuré avant d'être posé : ramener les couches à une seule et passer les onze couleurs en jetons, sans changer une valeur rendue, ce qui se prouve par une mesure identique avant et après ; puis corriger les espacements au titre du 2.7 et la respiration des entrées ; puis trancher la largeur du cran 100 % avec le propriétaire sur un avant et un après ; puis les points 2.9 à 2.11, qui sont la finition proprement dite.
