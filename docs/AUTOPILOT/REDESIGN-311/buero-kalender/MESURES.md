# Büro-Kalender, redessin de la clause 311 (groupe A)

Écran : le calendrier du mois de `src/modules/lohn/components/BueroKalender.jsx` (`bk-*`), monté par `src/modules/lohn/components/BueroTab.jsx` (Lohn › Büro › Monatskalender), habillé par le bloc `REDESIGN-311 · BUERO-KALENDER` en fin de `src/styles.js`. Démonstration locale (`?dev=dispo`, Administrator), la seule personne porteuse de Büro-Konditionen choisie, page rechargée à chaque largeur, deux chargements par largeur (chiffres identiques), masque `maskieren-im-fenster.js` avant chaque mesure et chaque cliché (20 remplacements sur la page, qui montre aussi le tableau des écritures et la ventilation ; aucun résidu, la valeur interne du choix de personne n'étant pas affichée).

## Les chiffres

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| En-tête « collant » après 500 px de défilement | sorti de l'écran (-409 px) : il ne collait pas | non collant, et il ne le prétend plus | les deux |
| Pied d'actions après défilement dans le mois | à 3 981 px du haut d'une fenêtre de 812 : il ne collait pas | collé au-dessus de la barre mobile (bas à 748, barre à 750) | 375 |
| Largeur de « Monat übernehmen » | 1 076 px (toute la carte) | 194 px, à droite | 1440 |
| Cible sous 44 px | 1 sur 41 (« Klicks zurücknehmen », 36 px) | 0 sur 43 (les deux i comptent) | 1440 |
| Aides visibles, hauteur cumulée | 3, 90 px | 1, 54 px, et 2 derrière une i | 1440 |
| Aides visibles, hauteur cumulée | 3, 176 px | 1, 98 px, et 2 derrière une i | 375 |
| Hauteur de l'en-tête | 131 px | 115 px | 375 |
| Hauteur de l'écran | 1 004 px | 980 px | 1440 |
| Hauteur de l'écran | 2 873 px | 2 791 px | 375 |
| Libellés de case coupés à l'ellipse sans title, balayage 600 à 1 180 px de carte | sur 274 largeurs, jusqu'à 873 px | 0 | bureau |
| Mot coupé en son milieu, même balayage | 0 (l'ellipse le cachait) | 0 | bureau |
| Boutons pleins | 1 | 1 | les deux |
| Défilement horizontal de la page, conteneur qui déborde, pastille fendue (29), mot coupé, plage coupée, texte vertical, double défilement | 0 | 0 | les deux |
| Ancres `data-anker` | 62 | 62 | les deux |

## La cause des deux collants morts

Mesurée au navigateur à 375 px : `.sec` (`overflow:hidden`), `.sec-b` et `.content` (`overflow-x:hidden`, donc `overflow-y:auto`) sont des conteneurs de défilement qui ne défilent jamais, puisque c'est la page qui défile. Un `position:sticky` se colle à son conteneur de défilement le plus proche : celui de l'en-tête et celui du pied ne pouvaient donc coller à rien. Le défaut touche tout écran posé dans une `.sec` (voir le rapport). Ici il est réparé pour ce seul écran : `overflow:clip` coupe comme `hidden` sans créer de conteneur de défilement, posé par `:has([data-anker="bk"])` sur les trois ancêtres. L'en-tête, lui, passe en position statique : collé, il aurait glissé sous la barre de l'app (elle-même collante, 111 px au téléphone), et il ne porte que le choix d'une personne, qu'on fait une fois.

## Ce qui a changé

1. La phrase de l'en-tête (« Anwesend nach Vertrag… ») et celle du pied (« Nichts zählt vor der Prüfung… ») passent derrière une i ; leur texte reste dans l'élément.
2. La phrase sur ce qu'un clic n'est pas sort du pied d'actions (JSX) et se lit juste au-dessus de lui, à gauche, en ligne calme : collé au bas du téléphone, le pied ne porte plus que la i et le geste.
3. « Monat übernehmen » reprend sa largeur de bouton, à droite au bureau, et le reste de la ligne au téléphone.
4. « Klicks zurücknehmen » atteint 44 px.
5. Au téléphone, la barre d'outils en grille : l'étiquette sur sa ligne, les cinq exceptions et la demi-journée sur trois colonnes, le retour en arrière en pleine largeur.
6. Une case ne coupe plus son état à l'ellipse : « NACH VERTRAG » et « aus dem Vertrag » passent à la ligne entre leurs mots.
7. Sous 616 px de calendrier (requête de conteneur, la borne est celle de la carte et non de la fenêtre), le mois se couche en une case par ligne avec son jour de semaine, comme au téléphone : après la correction 6, le balayage trouvait « Vertrag » coupé en son milieu sous 648 px de carte.
8. Le pied collant du téléphone se pose au-dessus de la barre mobile : mesurée à 62 px, elle passait 10 px sur le pied tel que `--mobbar-h` (52) le plaçait.

La grille garde UNE colonne au téléphone et sept au bureau (banc `z5-buero-kalender`) : le mois en liste au téléphone reste long (31 cases), c'est noté.

## Le balayage au pixel

| Fenêtre | Largeurs de la carte | Débordement | Cadre qui défile | Pastille fendue | Plage coupée | Mot coupé |
| --- | --- | --- | --- | --- | --- | --- |
| 1440 | 600 à 1 180 px (581) | 0 | 0 | 0 | 0 | 0 |
| 375 | 240 à 359 px (120) | les choix de la barre d'outils, sous 261 px | 0 | 0 | 0 | 0 |

Un écran de 320 px donne une carte d'environ 276 px, au-dessus de la borne de 261.

## Ce que ces captures ne prouvent pas

Elles ne montrent pas un mois réel avec des absences cliquées (la démonstration n'a pas de Soll-Stunden pour cette personne, d'où « Soll fehlt » partout), ni l'effet au pouce du pied collant. Le jugement revient à le propriétaire.
