# La liste de choix de la maison, mesurée au navigateur (clause 459)

Écran : le Baustellen-Postfach, champ « Baustelle », rendu par `src/modules/ln/components/LnPostfach.jsx` et habillé par le bloc `CLAUSE 459` en fin de `src/styles.js`. Démonstration locale (`?dev=dispo`, profil Administrator), largeur du téléphone 375 × 812, thème clair, page chargée puis Tutorial fermé avant toute mesure.

## Pourquoi cette mesure existe

Aucun banc de la maison ne peut la remplacer, et je l'ai dit avant de la faire. Les bancs rendent les composants en balisage statique (`renderToStaticMarkup`), sans DOM vivant : ils prouvent la lecture des options, la forme de l'événement et l'état fermé, mais ils ne cliquent jamais. Trois cents listes de l'application ne devaient pas partir sur cette seule foi.

## Un piège rencontré avant la mesure, et qui vaut d'être écrit

Au premier essai, le bouton mesurait bien 44 px et paraissait libre. `elementFromPoint` en son centre rendait pourtant `tut-kap tut-ton-blau` : la feuille du Tutorial, restée ouverte d'un essai précédent, le recouvrait. Un clic aurait atterri sur elle, et le rapport aurait dit « rien ne se passe » en accusant le composant. Toute mesure de clic interroge donc d'abord ce qui occupe le point visé.

## Ce qui est mesuré

1. Le bouton fermé : hauteur 44 px, largeur 355 px dans un écran de 375, `aria-expanded` à `false`, et le point central appartient bien au bouton.
2. Clic réel à la souris (outil `computer`, pas un `click()` en JavaScript, qui ne porte aucune activation utilisateur) : la feuille s'ouvre.
3. La feuille ouverte porte les couleurs de l'app, le choix courant en gras avec sa coche dorée à droite, la ligne survolée teintée, et elle défile au lieu de s'étendre. Aucun panneau gris du système.
4. Second clic réel sur une ligne : la feuille se referme, `aria-expanded` revient à `false`, et le libellé du bouton passe de « Karlsruhe Gbf · 28.09.26 · InfraGo » à « Karlsruhe Gbf · 05.10.26 · InfraGo ».

Le cycle entier est donc tenu au doigt, à la largeur du téléphone : ouvrir, choisir, refermer, et la valeur suit.

## Ce qui n'est pas mesuré ici

Le clavier, le clic à côté pour refermer, et le comportement sur un vrai appareil Android. Le clavier et la fermeture au clic extérieur sont écrits et lus, jamais joués ; un vrai téléphone reste le seul juge du rendu des polices et de la barre du bas.
