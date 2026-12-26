# Les « :has » remplacés par des attributs : mesures (K7, 26.12.2026)

## Paquet 1 : les grands cadres de la page (79 règles-questions)
Version `2657a61e8c5c448cfddfa1304fa5531665251795`, branche `c4/k7-hat-marken-1226`. Interrupteur de build `VITE_PERF_HAT_MARKEN_1226`, éteint. Éteint : rien ne change.

Un bloc ajouté dans la page, processeur ralenti 4 fois, temps milieu de 7 essais. « Éléments » : ce que Chrome recalcule.

| Écran | Endroit | Avant | Après |
|---|---|---|---|
| Lage, Chefin, 390 | dans un jour de la liste | 401 ms, 3 072 éléments | 25 ms, 38 éléments |
| Lage, Chefin, 1440 | dans un jour de la liste | 430 ms, 3 074 éléments | 100 ms, 3 éléments (80 ms de mise en page, pas de style) |
| Lage, Chefin, 390 | dans les cartes de chiffres | 400 ms, 3 090 éléments | 164 ms, 2 011 éléments |
| Lage, Chefin, 1440 | dans les cartes de chiffres | 328 ms, 3 074 éléments | 229 ms, 2 007 éléments |
| Mitarbeiter, 390 | premier bloc | 19 ms, 311 éléments | 17 ms, 299 éléments |

Une insertion coûte en plus 15 à 20 ms de code (ralenti 4 fois) : c'est ce qui pose les attributs. Compris dans les temps « après ».
Le gain est donc grand sur la Lage, partiel ailleurs, presque nul chez le Mitarbeiter. Une seule règle garde les cartes de chiffres lentes : `[data-anker="lage.schirm"]:has([data-anker="zwilling.leitstand.kette"])`. Elle est dans le paquet 2.

**Même aspect** : styles calculés comparés élément par élément, clair et sombre, 390 et 1440, tous les écrans du menu (Chefin) et tous les onglets (Mitarbeiter) : 328 états, 0 différence. Attributs contre « :has » pendant des clics : environ 431 000 comparaisons, 0 faux.
**Pas encore vu** : largeur 360, sans réseau, conversation ouverte exprès, ville du Planspiel, et les images 22.12. / aujourd'hui / après (MA-TELEFON).

**Essais** : 470 fichiers. Rouges restants, aucun ne vient de ce lot : `css-has-eben` (15 règles de `gleitTabelle1226.css`), `q9-textes-garde` (`LehrenDerWoche.jsx:25` montre un message technique brut), `serveur-ausschluss` ①② (la liste du dépôt n'a que son titre, 8 862 lignes manquent), `verw-c-sondes` (demande un build préparé). 75 fichiers à navigateur sont exclus de cette série par la configuration : pas joués.

## Paquet 2 : cartes, tableaux, listes (25 règles-questions de plus, 104 en tout)
Version `239268e9991cbd403a2307c10e5f583de02c26fb`, branche `c4/k7-hat-paket2-1226` (contient le paquet 1 et la phrase de LehrenDerWoche). Même interrupteur, éteint. 19:56.

Un ajout dans la page, processeur ralenti 4 fois, « éteint » contre « allumé » :

| Écran | éteint | allumé |
|---|---|---|
| Datencenter, chefin, 1440 | 820 ms, 11 172 éléments | 35 à 70 ms, 7 éléments (27 à 33 ms de mise en page) |
| Matverfolgung, chefin, 390 | 672 ms, 3 781 éléments | 18 ms, 23 éléments |
| Lage, chefin, 390 | 252 ms, 3 066 éléments | 18 à 44 ms, 8 à 118 éléments |
| Stamm, chefin, 390 | 262 ms, 2 927 éléments | 14 à 18 ms, 9 à 12 éléments |
| Plan, chefin, 1440 | 119 ms, 2 023 éléments | 12 ms, 6 éléments |
| Mitarbeiter, Heute, 390 | 24 ms, 311 éléments | 11 ms, 84 éléments |


**Même aspect** : styles comparés élément par élément, clair et sombre, 360, 390 et 1440 : 330 états, plus de 520 000 éléments, 0 différence (Chefin : tout le menu ; Mitarbeiter : tous les onglets).
**L'attribut dit toujours vrai** : 354 000 comparaisons pendant 2 570 clics, 0 faute. Page vide avec des blocs au hasard, toutes les 104 questions : 6,4 millions de comparaisons, 0 faute. Cet essai a prouvé qu'il voit une faute : celle que j'avais faite puis corrigée (tableau arrivé d'un bloc).
**Essais** : 624 fichiers, 6 588 verts, 1 rouge : `css-has-eben`, les 15 règles de `gleitTabelle1226.css`, déjà là avant.
**Pas encore vu** : sans réseau, conversation ouverte exprès, ville du Planspiel, et les images de MA-TELEFON. Écrans pas mesurés un par un : ceux hors du tableau.
