# Stammdaten, Kombinationen : mesures avant et après

Clause 311, reprise de la fenêtre 3, le 01.10.2026. Démonstration locale (`?dev=dispo`, profil Administrator), VERWALTUNG, Stammdaten, section KOMBINATIONEN. Page rechargée à chaque largeur, deux mesures concordantes par largeur, balayage du conteneur au pixel (`scripts/handbuch/redesign-311-messen.mjs`, brut dans `avant/messung.json` et `apres/messung.json`). Captures masquées dans `avant/` et `apres/`.

**L'écran vit entièrement dans `src/legacy/App.jsx`** (section `KOMBINATIONEN — EIGENER CODE FÜR EIN PAAR`, texte d'ancre `data-anker="stammdaten.kombinationen"`), que cette reprise ne touche pas. Le redessin passe donc par la feuille seule, bornée par cette ancre.

Racine mesurée : la `section.sec` qui contient l'ancre.

## Les fautes mesurées avant

1. Au téléphone, **cinq cibles sous 44 px** : champ du code et du Kürzel 33 px, deux choix de fonction 35 px, case « Aktiv » 24 px.
2. Le tableau de sept colonnes défile de côté dans son cadre au téléphone (792 px de plus que le cadre). C'est voulu depuis le 30.09 (la page, elle, ne déborde pas), mais en glissant la ligne perdait son code.
3. Deux aides permanentes (87 px au bureau, 210 px au téléphone) : la propriété `sub` de la section et le `.hint` sous le tableau, tous deux écrits dans l'hôte.

## Les changements

Bloc `REDESIGN-311 · STAMMDATEN-KOMBINATIONEN` : sous 760 px, les champs et choix du tableau à 44 px, le bouton de retrait à 44 × 44, la colonne du code collée à gauche quand le tableau défile ; la case « Aktiv » passe à 22 px au bureau et 28 px au téléphone (sélecteur renforcé : `.tbl td.c input[type=checkbox]` la tenait à 24).

## Les chiffres

| mesure | 1440 avant | 1440 après | 375 avant | 375 après |
|---|---|---|---|---|
| cibles sous 44 px | (bureau) | (bureau) | 5 | 1 (la case, 28 px) |
| débordements | 0 | 0 | 0 | 0 |
| défileurs voulus (de côté) | 0 | 0 | 1 | 1 |
| mots coupés | 0 | 0 | 0 | 0 |
| ancres | 11 | 11 | 11 | 11 |
| aides permanentes | 2 | 2 | 2 | 2 |

Le balayage au pixel du bureau compte 170 puis 171 largeurs de 761 à 930 px où un champ `.inp.cell` a `scrollWidth > clientWidth` de 31 px. C'est le texte d'un **champ de saisie** plus long que le champ quand le tableau se resserre (un champ défile son propre texte) : ce n'est pas une boîte qui sort de son cadre, et l'instrument le compte faute de savoir les distinguer. Inchangé par ce redessin.

## Ce qui reste, et pourquoi (lignes d'hôte)

Dans `src/legacy/App.jsx`, section dont le titre se lit « KOMBINATIONEN — EIGENER CODE FÜR EIN PAAR » :

1. La case « Aktiv » ne peut atteindre 44 px sans une étiquette autour d'elle (`<label>` dans la cellule) : une case de 44 px serait une faute de dessin.
2. Les deux aides permanentes (`sub` de la section, `.hint` « Die Reihenfolge zählt… ») passeraient derrière une ⓘ.
3. Au téléphone, des cartes plutôt qu'un tableau qui glisse demandent des étiquettes par cellule (`data-l`, comme `.tbl-karten`) : sans elles, « Erste Funktion » et « Zweite Funktion » ne se distingueraient plus, et l'ordre compte (la première fixe le Lohn).
