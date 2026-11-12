# Kontrolle vorbereiten, redessin de la clause 311 (groupe A)

Écran : `src/modules/projekte/components/KontrolleVorbereiten.jsx`, monté par `src/modules/phasec/PhaseCSchirme.jsx` et ouvert depuis le Baustellen-Postfach (« Baustellenkontrolle für diese Baustelle vorbereiten », puis le premier jour choisi), habillé par le bloc `REDESIGN-311 · KONTROLLE VORBEREITEN` en fin de `src/styles.js`. Démonstration locale (`?dev=dispo`, Administrator), page rechargée à chaque largeur, deux chargements par largeur (chiffres identiques), masque `maskieren-im-fenster.js` avant chaque mesure et chaque cliché (16 remplacements sur la page, aucun résidu).

La démonstration ne porte aucun Kontrollbogen déjà préparé : la Dokument-Ansicht embarquée (`.kvb-dok`) et le bloc « Für diesen Umfang gibt es schon einen Bogen » n'ont pas paru, et ne sont donc ni mesurés ni photographiés ici. Le bloc pose une règle pour chacun (cadre retiré autour de la Dokument-Ansicht, i de la phrase du bloc existant), sans preuve d'écran.

## Les chiffres

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Hauteur du panneau | 955 px | 827 px | 1440 |
| Colonnes de cartes | 1 | 2 (Vorlagenstand et portée) | 1440 |
| Largeur du geste « Kontrollbogen vorbereiten » | 1 183 px | sa largeur de bouton, à droite | 1440 |
| Aides visibles, hauteur cumulée | 3, 97 px | 1, 36 px, et 2 derrière une i | 1440 |
| Aides visibles, hauteur cumulée | 3, 174 px | 1, 78 px, et 2 derrière une i | 375 |
| Hauteur du panneau | 2 046 px | 1 760 px | 375 |
| Les deux portées | l'une sous l'autre, pleine largeur | côte à côte | 375 |
| Les cinq jours | une colonne, 5 cartes empilées | deux colonnes | 375 |
| Boutons pleins | 1 | 1 | les deux |
| Défilement horizontal de la page | 0 | 0 | les deux |
| Conteneur qui déborde | 0 | 0 | les deux |
| Pastille fendue | 0 sur 2 | 0 sur 2 | les deux |
| Mot coupé en son milieu | 0 | 0 | les deux |
| Plage coupée | 0 | 0 | les deux |
| Cible sous 44 px | 0 sur 10 | 0 sur 12 (les deux i, 44 par 44) | les deux |
| Texte à la verticale, double défilement | 0 | 0 | les deux |
| En-tête collant visible après 500 px | oui | oui | les deux |
| Ancres `data-anker` | 18 | 18 | les deux |

L'en-tête du téléphone reste à 145 px (titre sur deux lignes, pastille de version sur deux lignes, méta) : ce redessin ne l'a pas réduit, il est noté au rapport.

## Ce qui a changé

1. Sections en cartes, comme le Schicht-Detail. Au bureau, Vorlagenstand et portée côte à côte ; dans sa demi-carte, le Vorlagenstand se lit en une colonne de paires (premier essai à deux colonnes mesuré puis retiré : chaque étiquette et chaque valeur s'y coupaient en deux, et le balayage trouvait « 01.06.2026 » coupé en son milieu sous 680 px de panneau).
2. Le geste de l'écran reprend sa largeur de bouton, à droite du pied (`.btn-prim` borné dans l'écran, la racine intacte).
3. Deux explications passent derrière une i : la portée (« Eine Schicht ist genau ein Tag… »), et ce qui reste au Kontrolleur. Le texte reste dans le paragraphe (`:scope > p.kvb-leer` des sondes le lit toujours). La phrase d'état du Vorlagenstand reste visible, en ligne calme ; l'avertissement des Pflichtangaben garde sa boîte de statut.
4. Les manques : libellé et raison serrés, la raison en petit.
5. Au téléphone : les deux portées côte à côte (un choix entre deux se lit d'un coup d'œil), les jours en deux colonnes, le geste en pleine largeur.

## Le balayage au pixel

| Fenêtre | Largeurs du panneau | Débordement | Cadre qui défile | Pastille fendue | Plage coupée | Mot coupé |
| --- | --- | --- | --- | --- | --- | --- |
| 1440 | 600 à 1 180 px (581) | 0 | 0 | 0 | 0 | 0 |
| 375 | 240 à 359 px (120) | 0 | 0 | 0 | 0 | 0 |

## Ce que ces captures ne prouvent pas

Elles ne disent pas si l'écran se lit bien sur un chantier, ni l'effet de la Dokument-Ansicht embarquée, absente de la démonstration. Le jugement revient à le propriétaire.
