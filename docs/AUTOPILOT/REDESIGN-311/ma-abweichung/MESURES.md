# Abweichung melden — la porte du Mitarbeiter

Écran : `src/modules/audit/components/MaAbweichungMelden.jsx`, habillé par le bloc `QM4-MAM` de `src/styles.js`, atteint par l'onglet Heute du Mitarbeiter. Mesuré au navigateur le 01.10.2026, en local, sur un arbre à jour du socle, compte de démonstration, masque de la clause 311 posé avant chaque cliché.

## Pourquoi il n'y a pas d'avant

Ce n'est pas un redessin, c'est une porte qui manquait. Le registre des écarts nomme sept origines, et la deuxième est le signalement d'une collaboratrice ou d'un collaborateur. Le droit existait déjà : la garde des portes se tait devant le rôle du Mitarbeiter, un mot qui ne figure dans aucun domaine de la matrice. Il n'avait aucun écran pour l'exercer, et un droit sans porte n'est pas un droit.

## Ce qui a été mesuré

| Mesure | 375 px | 1440 px |
| --- | --- | --- |
| Défilement horizontal de la page | aucun | aucun |
| Éléments sortis du cadre de la porte | 0 | 0 |
| Largeur de la porte | 355 px dans un cadre de 375 | 720 px |
| Hauteur de la porte, formulaire ouvert | 555 px | 548 px |
| Hauteur de chaque cible | 44 px au moins | 44 px au moins |
| Les deux boutons | 161 px chacun, la ligne partagée | 95 et 74 px, la largeur de leur mot |

Les deux boutons disent la différence entre les deux largeurs. Au téléphone ils prennent la ligne, parce qu'un pouce vise mal une cible étroite. À l'ordinateur ils reprennent la largeur de leur libellé, et c'est volontaire : un bouton démesuré par rapport à son mot est la dixième faute de l'étalon, celle que `.btn-prim` a coûté soixante et une fois à cette maison.

## Ce que l'écran a montré, et qui n'était pas garanti

Le champ du chantier portait « Bf Landau », et sous lui la phrase « Aus deiner heutigen Schicht übernommen. ». La proposition vient donc bien du plan que l'hôte tient déjà, pour la Schicht du jour de cette personne, et l'écran dit d'où elle vient : une erreur de plan ne doit pas devenir une erreur de signalement.

Le champ de la date portait « Do., 01.10.2026 », c'est-à-dire la forme allemande du champ de date de la maison, et non la forme ISO du navigateur. C'est le `DatumFeld` qui le rend, le seul endroit du dépôt où une date se saisit.

Le champ de la photo n'était pas rendu, et c'est le comportement voulu : la coque ne passe pas encore la fonction qui range une image, et un bouton qui ne mène nulle part est pire qu'un bouton absent.

## Les dix fautes de l'étalon, aux deux largeurs

Aucun défilement horizontal de la page, aucun conteneur dont le contenu déborde, aucune cible sous 44 px, aucun mot coupé en son milieu, aucun texte à la verticale, aucun double défilement imbriqué, aucun bouton démesuré par rapport à son libellé. Le bloc de feuille ne porte aucune couleur en dur, aucun dégradé, aucune cascade forcée, et les deux thèmes sont complets.

## Ce que ces mesures ne prouvent pas

Elles ne disent pas si la porte se tient bien au pouce d'un homme debout sur une voie, ni si quatre champs sont le bon nombre. Elles disent ce qui a été mesuré. Le jugement revient à le propriétaire.

Et elles ont été prises en LOCAL. La bascule du 01.10 au soir est partie avant la pose des lignes d'hôte : ni le staging ni la production ne servent encore cet écran. La mesure en ligne reste due, après la bascule suivante.

## Ce qui reste à poser, et qui n'est pas à moi

L'ancre de la porte, `heute.abweichung.tor`, dans l'hôte. Sans elle, l'écran n'entre pas au registre des écrans, parce qu'une recette clique la porte avant que l'écran existe, et l'ancre d'un écran ne sert jamais d'ancre de porte. Le script du registre nomme ce manque à chaque passage.
