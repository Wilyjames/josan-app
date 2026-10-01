# Pflichten und Deckung (Unterlagenkasten) : mesures avant et après

Clause 311, reprise de la fenêtre 3, le 01.10.2026. Démonstration locale (`?dev=dispo`, profil Administrator), PERSONAL & KOSTEN, Dokumente & Scheine, Unterlagenkasten, le premier Mitarbeiter de la liste. Page rechargée à chaque largeur, deux mesures concordantes par largeur, balayage du conteneur au pixel (`scripts/handbuch/redesign-311-messen.mjs`, brut dans `avant/messung.json` et `apres/messung.json`).

Masque : en plus du masque des noms, les types de pièces qui disent un statut de séjour (« Aufenthalt… », « Arbeitserlaubnis ») sont remplacés par « Nachweis ··· » sur ces captures (règle du 10.09) ; c'est pourquoi une ligne se lit « Nachweis · Nachweis ··· und Nachweis ··· ».

Racine mesurée : `[data-anker="pflichten.deckung"]`.

## Les fautes mesurées avant

1. Le double défilement imbriqué (étalon §4, sixième faute) : la liste vivait dans un cadre de `max-height:min(60vh,560px)`. Mesuré : 540 px de cadre pour 806 px de contenu au bureau, 487 px pour 1 222 au téléphone. La cinquième obligation était coupée à mi-carte.
2. Au bureau, le geste « Nachweis hinzufügen » flottait au milieu de sa carte, et son libellé collait au bord du bouton (c'est la collision de classes `.sm`, voir le Datencenter).
3. Les lignes d'échéance et d'autorité en italique, du même corps que la phrase de résultat.

## Les changements

`PflichtenDeckung.jsx` : la liste reçoit `ganz` (classe existante qui lève la hauteur bornée) et `pfl-deckung`. Bloc `REDESIGN-311 · PFLICHTEN-DECKUNG` : chaque obligation en grille, le geste à droite de son obligation au bureau, pleine largeur et 44 px au téléphone ; les lignes de détail droites, en petit, la seconde plus petite encore. Aucune classe renommée, aucune ancre touchée ; les bancs de rendu (`kf-item rot`, phrases, ancres) restent verts.

## Les chiffres

| mesure | 1440 avant | 1440 après | 375 avant | 375 après |
|---|---|---|---|---|
| cadres qui défilent dans la page | 1 | 0 | 1 | 0 |
| débordements | 0 | 0 | 0 | 0 |
| mots coupés | 0 | 0 | 0 | 0 |
| cibles sous 44 px | (bureau : 5 boutons de 36 px) | (bureau : 5) | 0 | 0 |
| ancres | 14 | 14 | 14 | 14 |
| hauteur visible de la liste | 540 px (cadre) | 547 px (entière) | 487 px (cadre) | 1 149 px (entière) |
| balayage au pixel, largeurs fautives | 0 | 0 | 0 | 0 |

La hauteur au téléphone augmente parce que la liste n'est plus tronquée : tout se lit en faisant défiler la page, et seulement elle.
