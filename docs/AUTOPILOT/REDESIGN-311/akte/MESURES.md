# Akte, redessin de la clause 311 (groupe A)

Écran : `src/modules/projekte/components/AkteAnsicht.jsx`, ouvert depuis la carte du Baustellen-Postfach (« Akte dieser Baustelle öffnen »), habillé par le bloc `REDESIGN-311 · AKTE` en fin de `src/styles.js`. Démonstration locale (`?dev=dispo`, profil Administrator), page rechargée à chaque largeur, deux mesures par largeur (deux chargements séparés, chiffres identiques), masque `scripts/handbuch/maskieren-im-fenster.js` posé avant chaque mesure et chaque cliché (16 remplacements de noms sur la page, aucun résidu au contrôle du texte visible).

## Les chiffres

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Hauteur du panneau | 1 316 px | 1 184 px | 1440 |
| Colonnes de cartes | 1 | 2 | 1440 |
| Largeur du panneau | 960 px | 1 120 px | 1440 |
| Plages coupées après leur trait d'union (« 21.09- / 27.09.26 », « 07:00- / 15:00 ») | 14 | 0 | 375 |
| Hauteur du panneau | 1 698 px | 1 639 px | 375 |
| Hauteur cumulée des aides et états vides visibles | 165 px | 101 px | 1440 |
| Hauteur cumulée des aides et états vides visibles | 193 px | 129 px | 375 |
| Boutons, dont geste principal marqué | 5, aucun | 5, un (Audit-Probe) | les deux |
| Tailles de police distinctes | 8 | 7 | les deux |
| Défilement horizontal de la page | 0 | 0 | les deux |
| Conteneur qui déborde | 0 | 0 | les deux |
| Cadre de tableau qui défile de côté | 0 | 0 | les deux |
| Pastille fendue | 0 sur 1 | 0 sur 1 | les deux |
| Mot coupé en son milieu | 0 | 0 | les deux |
| Cible sous 44 px | 0 sur 5 | 0 sur 5 | les deux |
| Texte à la verticale | 0 | 0 | les deux |
| Double défilement imbriqué | 0 | 0 | les deux |
| En-tête collant visible après 500 px de défilement | oui | oui | les deux |
| Ancres `data-anker` dans le panneau | 18 | 18 | les deux |

Ce que la mesure n'attrape pas et que le regard a vu (captures `avant/`) : l'inconnu du titre écrit en chasse fixe (« Akte zu  ergänzen » se lisait comme un numéro), un double filet entre l'en-tête et la première section, le libellé d'une décision ouverte plus grand que le titre de sa section (16 px contre 15), un second filet entre le titre « Audit-Probe » et ses boutons, et l'avertissement « Diese Aktennummer gibt es nicht » posé sous le pied d'actions.

## Ce qui a changé

1. Les sections deviennent des cartes (filet doux, rayon de la charte, `--flaeche-hoch`, `--sh-1`), comme le Schicht-Detail approuvé.
2. Au bureau, deux colonnes appariées par hauteur probable : les Schichten et les décisions ouvertes gardent la largeur, documents et contrôles, LN et matériel vont par deux. Premier essai mesuré puis retiré : les Schichten à côté des documents laissaient une carte de 340 px de vide blanc.
3. La grille d'identité passe à trois colonnes au bureau ; les semaines perdent la chasse fixe.
4. Les états vides deviennent une ligne calme (plus de boîte beige de 575 px).
5. Un seul geste plein dans le panneau : « Audit-Probe », sur l'or de la marque (`--akzent`, encre `--akzent-tinte`, 5,32:1 en clair, 9,29:1 en sombre). Le paquet et les deux portes restent en creux, les portes alignées à droite au pied.
6. L'inconnu du titre porte le mot de l'inconnu (ambre, italique), par la classe `akt-offen` déjà déclarée ; seule modification du JSX.
7. Au téléphone, les plages ne se coupent plus : les colonnes Uhrzeit et Woche restent sur une ligne, et la colonne Woche cède (la semaine se lit dans « Kalenderwochen » et se déduit du jour). La table tient dans son cadre.
8. Ce qui est dit du dossier entier passe avant le pied (`order`), sans toucher à l'ordre du DOM.

## Le balayage au pixel

Largeur du panneau balayée pixel par pixel, après redessin.

| Fenêtre | Largeurs | Débordement | Cadre qui défile | Pastille fendue | Plage coupée | Mot coupé |
| --- | --- | --- | --- | --- | --- | --- |
| 1440 | 600 à 1 180 px (581) | 0 | 0 | 0 | une plage, de 600 à 700 px | 0 |
| 375 | 240 à 359 px (120) | 0 | de 240 à 288 px | 0 | une plage, de 240 à 260 px | 0 |

Les deux intervalles restants ne se rencontrent pas sur un appareil réel, et c'est mesuré, pas supposé : un panneau de 700 px demande une fenêtre d'environ 724 px, et sous 900 px de fenêtre la grille d'identité repasse à deux colonnes, où la plage des semaines tient ; au téléphone, un écran de 320 px donne un panneau de 304 px, au-dessus des deux bornes (288 et 260).

## Ce que ces captures ne prouvent pas

Elles ne disent pas si l'écran est agréable, ni si la hiérarchie se lit du premier coup d'œil. Le jugement revient à le propriétaire.
