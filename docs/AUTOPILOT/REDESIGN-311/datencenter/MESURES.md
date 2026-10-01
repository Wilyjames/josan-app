# Datencenter : mesures avant et après

Clause 311, reprise de la fenêtre 3, le 01.10.2026. Démonstration locale (`?dev=dispo`, profil Administrator), PLANUNG, Datencenter. Page rechargée à chaque largeur, deux mesures concordantes par largeur, balayage du conteneur au pixel (761 à 1400 px au bureau, 280 à 375 px au téléphone, ce qui couvre un téléphone de 320 px), puis une sonde directe à 320 px. Instrument : `scripts/handbuch/redesign-311-messen.mjs` ; brut dans `avant/messung.json` et `apres/messung.json`. Captures masquées dans `avant/` et `apres/` (`datencenter_<largeur>_<thème>.png`). Les deux `avant-*.jpg` plus anciens de ce dossier datent d'avant la correction de `.sec-h`.

Racine mesurée : la carte `.kf-lt` qui porte le titre « DATENCENTER ». L'écran ne porte aucune ancre (`data-anker`) : 0 avant, 0 après.

## Les fautes mesurées avant

1. **La collision de classes `.sm`, la plus lourde, et elle n'est pas propre à cet écran.** La racine de la Sakra-Mappe (bloc D5 du 30.09) était écrite `.sm{…}` : chaque petit bouton `.btn-ghost.sm` de la maison recevait `display:flex;flex-direction:column;max-width:var(--lese);margin:0 auto;padding-left/right:var(--sicher-…)`. Mesuré à 1440 px : `padding:9px 0` (le libellé collait au bord du bouton) et `margin:0 128,8px` (les trois bascules de la portée dispersées sur 1 110 px, la barre de tri éparpillée).
2. Au téléphone, le premier document à **1 159 px** du haut de l'écran : quatre tuiles d'état empilées une par rangée (la maison force une colonne sous 420 px), une aide permanente de cinq lignes (161 px), trois barres.
3. Au bureau, un **cadre qui défile dans la page** : 558 px de cadre pour 1 599 px de tableau (`.table-scroll{max-height:62vh}`).
4. Le choix du Stand tronqué (« In Bearbei », « Bearbeite ») : débordement de 13 px, et au balayage 27 sélecteurs en défaut sur 443 largeurs de 761 à 1203 px.
5. **Onze pastilles de catégorie fendues** en deux moitiés d'ovale (première faute de l'étalon).
6. Au téléphone, le nom de fichier débordait de sa carte de 22 px (175 px laissés par l'étiquette pour un mot de 220), sur les 96 largeurs du balayage ; sous 313 px de cadre, la ligne de tri débordait de 15 px et la pastille « LEISTUNGSNACHWEISE » de 9 px.

## Les changements

`src/styles.js`, bloc D5 : la racine de la Mappe se nomme par son ancre (`.sm[data-anker="sakra-mappe"]`), ses règles inchangées. `DatencenterView.jsx` : l'aide derrière une ⓘ qui s'ouvre au doigt (`details.dz-erkl`, cible de 44 px, texte inchangé dans le DOM), une classe ajoutée aux tuiles (`dz-kpis`) et un `div.dz-tabelle` qui enveloppe le cadre du tableau ; aucune classe retirée ni modifiée (deux gardes, charte 4B et ronde responsive, lisent `"table-scroll tbl-karten"` et `"tbl"` mot pour mot). Bloc `REDESIGN-311 · DATENCENTER` : quatre états sur une rangée au bureau, deux par deux au téléphone (la règle maison des 420 px exempte `.dz-kpis`, sans force nouvelle) ; la barre de tri sur une ligne ; le cadre du tableau sans hauteur bornée ; le Stand à 17ch ; la pastille d'un seul tenant ; au téléphone l'étiquette au-dessus du nom de fichier et de la pastille.

## Les chiffres

| mesure | 1440 avant | 1440 après | 375 avant | 375 après |
|---|---|---|---|---|
| premier document depuis le haut | 418 px | 401 px | 1 159 px | 805 px |
| cadres qui défilent dans la page | 1 | 0 | 0 | 0 |
| débordements | 1 | 0 | 4 | 0 |
| pastilles fendues | 11 | 0 | 0 | 0 |
| aides permanentes | 1 | 0 | 1 | 0 |
| mots coupés | 0 | 0 | 0 | 0 |
| cibles sous 44 px | (bureau) | (bureau) | 0 | 0 |
| balayage au pixel, largeurs fautives | 443 | 0 | 96 | 0 |
| sonde à 320 px, éléments qui débordent | | | | 0 |
| ancres | 0 | 0 | 0 | 0 |

La hauteur totale au bureau passe de 1 059 à 2 101 px : le tableau n'est plus enfermé dans un cadre de 558 px, il se lit en faisant défiler la page seule.

## Ce qui reste

Au téléphone, les trois barres (portée, recherche et tri, huit catégories) prennent encore environ 450 px avant le premier document. Les ramener sous le pouce demanderait une barre de catégories qui défile de côté, ce que l'étalon range parmi les débordements : laissé à décider.
