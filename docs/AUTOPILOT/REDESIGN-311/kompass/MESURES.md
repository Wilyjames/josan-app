# Kompass — redessin de la clause 311

Composant : `src/components/Kompass.jsx`, habillé par le bloc `REDESIGN-311-KP` de `src/styles.js`. Mesuré au navigateur le 01.10.2026 sur l'écran d'accueil du profil master (`gfcockpit`), page rechargée à chaque largeur, données de démonstration masquées avant chaque cliché. Même monde dans l'avant et dans l'après : trois tâches, vingt-deux règles muettes.

## Ce que les chiffres disent

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Bouton « Öffnen » | 1 090 px | 80 px | 1440 |
| Règles muettes, colonnes | 1 (en tas) | 2 de 543 px | 1440 |
| Règles muettes, hauteur | 360 px | 408 px | 1440 |
| Rangée d'actions, position | sticky | static | 375 |
| Rangée d'actions, hauteur | 65 px | 53 px | 375 |
| Première carte | 250 px | 238 px | 375 |
| Kompass entier | 2 017 px | 1 981 px | 375 |

## Les trois changements, et la raison de chacun

**Le bouton de 1 090 pixels pour un mot de 81.** À 1440 px, le bouton d'ouverture de chaque tâche occupait toute la largeur de sa carte, treize fois et demie la place que son libellé demande. La cause n'est pas dans le Kompass : la classe `.btn-prim` de la maison porte `width:100%`, parce qu'elle a été dessinée pour le bouton unique d'un formulaire. Dans une file, le même bouton revient à chaque ligne et la page devient un mur. La classe de la maison n'est pas touchée, quinze écrans s'en servent à bon droit : elle est bornée dans la file seulement. Au téléphone elle garde sa pleine largeur, parce que la règle du pouce est juste quand il n'y a qu'une carte sous les yeux.

**Dix-huit pieds d'écran empilés dans une liste.** Mesuré au téléphone : la rangée d'actions de chaque carte était `position:sticky`, `bottom:0`, `z-index:15`, avec un fond opaque. La pièce commune `.aktionen-unten` a été écrite pour le pied d'un écran, où il n'y en a qu'un ; le Kompass l'emprunte à l'intérieur d'une carte répétée. Chacune peignait sa bande par-dessus la carte suivante. La rangée redevient ordinaire dans ce composant, et seulement dans lui.

**Les règles muettes, lisibles au lieu d'être en tas.** Vingt-deux phrases se suivaient dans une rangée qui passe à la ligne, deux ou trois par ligne, sans séparation. Aucune n'est raccourcie et aucune ne disparaît : un inconnu ne se cache pas. Elles passent en colonnes, et la largeur d'une colonne est mesurée — 412 px est la largeur à partir de laquelle aucune des trente et une phrases relevées ne dépasse deux lignes, trouvée par un balayage au pixel de 160 à 760. Au bureau cela donne deux colonnes.

Ce dernier point coûte de la hauteur au lieu d'en gagner : 408 px contre 360. C'est le prix d'une phrase par cellule, et il est payé exprès. Au téléphone il n'y a qu'une colonne et rien ne change : 1 038 px dans les deux états, et ce n'est pas un oubli.

## Ce que j'ai cassé en réparant, et qui est réparé

Le plancher de colonne posé nu débordait. Mesuré au téléphone : une colonne de 412 px dans une boîte de 311, parce que `auto-fit` ne descend jamais sous le plancher qu'on lui donne, il sort du cadre. C'est la faute numéro quatre de l'étalon, fabriquée par le remède d'une autre. Le plancher est maintenant borné par la largeur disponible, et le balayage ne trouve plus rien.

## Les contrôles de l'étalon

Après, aux deux largeurs : aucun défilement horizontal de la page, aucun conteneur dont le contenu déborde, aucune pastille fendue, aucun mot coupé en son milieu, aucune cible sous 44 px. Les phrases muettes reçoivent `display:inline-block` ici et pas sur la classe partagée : une pilule en `display:inline` se fend en deux moitiés d'ovale quand elle passe à la ligne, et poser le remède sur la classe commune ajouterait deux pixels de hauteur à dix-sept pilules qui n'ont rien demandé.

Aucun `data-anker` déplacé ni renommé : ce lot ne touche aucun composant, il ne contient que des règles de mise en page.

## Ce que ces captures ne prouvent pas

Le monde de démonstration laisse vingt-deux règles sur quarante sans source. Le bloc « nicht gemessen » est donc grand parce que la démonstration est pauvre, pas parce que l'écran est mal fait ; en production, où les sources répondent, il se réduit tout seul. Je ne l'ai donc pas raccourci : on ne dessine pas contre un artefact de démonstration.
