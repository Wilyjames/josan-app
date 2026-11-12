# Kunden (Stammdaten) : mesures avant et après

Clause 311, reprise de la fenêtre 3, le 01.10.2026. Démonstration locale (`?dev=dispo`, profil Administrator), build `dist-demo`, page rechargée à chaque largeur, deux mesures par largeur (elles concordent toutes), balayage du conteneur au pixel. Instrument : `scripts/handbuch/redesign-311-messen.mjs`, résultats bruts dans `avant/messung.json` et `apres/messung.json`. Captures : `avant/` et `apres/`, `kunden_<largeur>_<thème>.png`, masquées (noms de la démonstration remplacés).

Racine mesurée : la section `[data-anker="stammdaten.kunden"]`.

## Les fautes mesurées avant

1. Deux titres pour un écran : la section de l'hôte « KUNDEN — LNW-TYP, ROLLENCODES, PERIODIZITÄT », puis un second « Kunden » dans la carte (étalon §1.1).
2. Deux aides permanentes, 60 px au bureau et 138 px au téléphone (étalon §1.2).
3. Au téléphone, le premier client à 560 px du haut de l'écran.
4. Au bureau, chaque client était une barre de 1 076 px, son statut collé au bord droit : l'œil traverse l'écran pour lire une ligne.

Aucun débordement, aucun mot coupé, aucune cible sous 44 px au téléphone : ces points étaient déjà tenus.

## Les changements

`KundenStammdaten.jsx` : le second titre reste au lecteur d'écran (`kst-sr`), la phrase d'aide passe derrière une ⓘ qui s'ouvre au doigt (cible de 44 px). Bloc `REDESIGN-311 · KUNDEN` en fin de `styles.js` : la liste devient une grille de fiches au bureau (`auto-fill`, 240 px au moins), une colonne au téléphone. Aucune classe renommée, aucune ancre touchée.

## Les chiffres

| mesure | 1440 avant | 1440 après | 375 avant | 375 après |
|---|---|---|---|---|
| aides permanentes | 2 | 1 | 2 | 1 |
| premier client depuis le haut | 305 px | 291 px | 560 px | 528 px |
| hauteur de l'écran | 700 px | 540 px | 1 114 px | 1 102 px |
| débordements | 0 | 0 | 0 | 0 |
| mots coupés | 0 | 0 | 0 | 0 |
| cibles sous 44 px | (bureau) | (bureau) | 0 | 0 |
| ancres | 20 | 20 | 20 | 20 |
| balayage au pixel, largeurs fautives | 0 | 0 | 0 | 0 |

L'aide qui reste est celle de la section de l'hôte (`Sec` de `src/legacy/App.jsx`, propriété `sub`), que cette reprise ne touche pas.

## Ce qui reste

Au téléphone, le bandeau « Ohne LNW-Typ » répète en boutons les six noms que la liste montre juste dessous (environ 500 px). Les deux portes ouvrent la même fiche ; en retirer une est une décision de conception, laissée à le propriétaire.
