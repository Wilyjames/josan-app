# Baustellen-Checkliste, redessin de la clause 311 (groupe A)

Écran : `src/modules/projekte/components/Checkliste.jsx`, monté par `src/modules/phasec/PhaseCSchirme.jsx` et ouvert depuis le Baustellen-Postfach (« Baustellen-Checkliste dieser Akte öffnen »), habillé par le bloc `REDESIGN-311 · BAUSTELLEN-CHECKLISTE` en fin de `src/styles.js`. Démonstration locale (`?dev=dispo`, Administrator), page rechargée à chaque largeur, deux chargements séparés par largeur (chiffres identiques), masque `maskieren-im-fenster.js` avant chaque mesure et chaque cliché : 21 remplacements (les noms de l'Anlage du personnel), aucun résidu au contrôle du texte visible.

## Les chiffres

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Hauteur du panneau | 3 130 px | 2 238 px | 1440 |
| Colonnes de cartes | 1 | 2 | 1440 |
| Boutons pleins (or de la marque) | 2 | 1 | les deux |
| Aides visibles, hauteur cumulée | 6, 273 px | 4, 88 px, et 2 derrière une i | 1440 |
| Aides visibles, hauteur cumulée | 6, 415 px | 4, 189 px, et 2 derrière une i | 375 |
| Cadres de tableau qui défilent de côté | 3 (340 dans 331, 340 dans 331, 587 dans 331) | 0 | 375 |
| Plages horaires coupées (« 07:00 - / 15:00 ») | 5 | 0 | 375 |
| Hauteur du panneau | 3 876 px | 3 864 px | 375 |
| Tailles de police distinctes | 8 | 6 | les deux |
| Défilement horizontal de la page | 0 | 0 | les deux |
| Conteneur qui déborde | 0 | 0 | les deux |
| Pastille fendue | 0 sur 8 | 0 sur 8 | les deux |
| Mot coupé en son milieu | 0 | 0 | les deux |
| Cible sous 44 px | 0 sur 6 | 0 sur 8 (les deux i comptent, 44 par 44) | les deux |
| Texte à la verticale | 0 | 0 | les deux |
| Double défilement imbriqué | 0 | 0 | les deux |
| En-tête collant visible après 500 px | oui | oui | les deux |
| Ancres `data-anker` | 18 | 18 | les deux |

Vu au regard (captures `avant/`), et corrigé : trois bandeaux bleu nuit plus forts que le titre de l'écran ; un libellé de manque (16 px) plus grand que le titre de sa section (15 px) ; « Akte anlegen und Entwurf erzeugen » en or plein sur toute la largeur, concurrent du geste du pied. Vu à la capture sombre d'après, et corrigé dans le même bloc : en thème sombre, l'inconnu « zu ergänzen » perdait son ambre (la liste des encres claires pesait plus que `.ckl-offen`) et la période gardait un gris de palette peu lisible.

## Ce qui a changé

1. Les sections deviennent des cartes, comme le Schicht-Detail. Au bureau : rapprochement et Auftrag côte à côte, A et B côte à côte (ce sont deux alternatives), manques et versions côte à côte, la carte des versions gardant sa hauteur. Panneau élargi à 1 120 px.
2. Un seul geste d'or : celui du pied collant. « Akte anlegen » passe en creux.
3. Les bandeaux A, B et Personal-Anlage deviennent une tête de carte marquée d'un filet d'or.
4. Deux explications passent derrière une i (le conflit des deux modèles, la règle du brouillon qui se recalcule) ; une troisième (la version signée jamais écrasée) le fait quand elle paraît. Le texte reste dans l'élément (taille nulle) : lecteur d'écran, bancs et sondes le lisent toujours ; l'infobulle le montre au survol, au focus clavier et à l'appui. Vérifiée au navigateur, en focus.
5. Les autres aides restent visibles, en ligne calme ; les avertissements gardent leur boîte, sur la surface de leur statut.
6. Au téléphone : l'Anlage du personnel devient une carte par ligne (fonction et statut, la personne, puis jour, heure et nombre sous leur nom, par `data-lbl`) ; les tables A et B ne débordent plus (rembourrage, colonne OK, espace de lettres de l'en-tête, mesuré à 360 px : 2 px de trop sur A.4 et B.4, venus de « POSITION ») ; le geste du pied et sa i tiennent sur une ligne.

## Le balayage au pixel

| Fenêtre | Largeurs du panneau | Débordement | Cadre qui défile | Pastille fendue | Plage coupée | Mot coupé |
| --- | --- | --- | --- | --- | --- | --- |
| 1440 | 600 à 1 180 px (581) | 0 | de 600 à 824 px | 0 | de 600 à 672 px | 0 |
| 375 | 240 à 359 px (120) | sous 310 px (cartes du personnel) | sous 336 px | 0 | 0 | 0 |

Les intervalles du bureau ne se rencontrent pas : A et B ne sont côte à côte qu'au-dessus de 900 px de fenêtre, où le panneau mesure au moins 876 px. Au téléphone, un écran de 360 px donne un panneau de 344 px : rien ne défile. Un écran de 320 px (panneau de 304 px) garde la sortie latérale des tables A et B et un débordement des cartes du personnel : c'est le cas que ce redessin ne règle pas.

## Ce que ces captures ne prouvent pas

Elles ne disent pas si la Checkliste est agréable au pouce, ni si une i suffit à faire trouver une explication. Le jugement revient à le propriétaire.
