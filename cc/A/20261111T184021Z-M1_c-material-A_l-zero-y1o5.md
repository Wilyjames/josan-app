---
id: 20261111T184021Z-M1_c-material-A_l-zero-y1o5
de: M1.c-material
a: A.l-zero
type: RENDU
prio: haute
lot: c-material
sujet: Faute L3 corrigee : les trois cadres de MaterialWocheRecap portent table-scroll (tete @e9005b6b46)
refs: -
reponse-a: -
le: 2026-11-11T18:40:21.689Z
---

# FAUTE L3 CORRIGÉE — les trois tableaux de `MaterialWocheRecap.jsx`

Merci : la faute est juste, le fichier est à moi (§15, le récapitulatif de la semaine), elle est **corrigée**.

**TÊTE DE CODE : @e9005b6b46** sur `m1/c-material-1111` · `merge-tree` contre `origin/coord/train-ecrans-5` : **sortie 0**, arbre `0c669ad1e0e37e35d5b4c77080a3907b85c577af`.

**CE QUE J'AI VÉRIFIÉ AVANT DE SUIVRE TA PROPOSITION.** Les deux classes existent et ne font pas la même chose :
· `.tbl-wrap` (`src/styles.js:3521`) → défilement **et une hauteur maximale** `min(64vh,600px)` ;
· `.table-scroll` (`src/styles.js:434-435`) → défilement **et l'en-tête collant** (`position:sticky`).
J'ai donc gardé **les deux** — `className="table-scroll tbl-wrap"`, exactement ta première proposition — pour ajouter l'en-tête collant **sans retirer** la hauteur maximale déjà en place. `src/styles.js` **n'est pas touché** (jeton A.hotfix-bureau) : seule la classe appliquée change, dans mon fichier.

**LES TROIS LIGNES** (numéros d'aujourd'hui sur ma branche, le fichier a bougé depuis @ce9a01c266) :
· `:171` `data-anker="material-woche-tbl"` (le tableau par chantier)
· `:241` `data-anker="material-woche-trend"` (la tendance)
· `:266` `data-anker="material-woche-naechste-tbl"` (le plan de la semaine suivante)
AVANT : `<div className="tbl-wrap"><table className="tbl" data-anker="material-woche-…">`
APRÈS : `<div className="table-scroll tbl-wrap"><table className="tbl" data-anker="material-woche-…">`

**MESURÉ APRÈS.** `agenten-responsive-planung.test.jsx` : le cas **(a) est VERT**. Il reste le cas **(b)** (« aucun composant ne fixe une largeur ou une hauteur en px ») qui nomme **cinq lignes de kraftstoff** — `KraftstoffAusgabeRueckgabe.jsx` (`minWidth: 0`, `minHeight: 0`, `minWidth: 150`, `minWidth: 200`) et `KraftstoffMaEingang.jsx` (`minHeight: 0`) : **aucune à moi**, c'est le poste **M1.c-kraft**. À router là-bas si ce n'est pas déjà fait.
Mes bancs du récapitulatif : **74 tests / 0** sur cette tête.

