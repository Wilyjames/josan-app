# Sakra-Mappe (et l'en-tête de la vacation, le Kompass du Mitarbeiter), redessin de la clause 311

Composant : `src/components/SakraMappe.jsx` (vue Mitarbeiter, onglet Heute), habillé par le bloc `ANKER-D5-MAPPE` (inchangé) et par le bloc `REDESIGN-311 · SAKRA-MAPPE` en fin de `src/styles.js`. L'en-tête « Noch offen vor der Schicht » (§5 du concept, S4) est la part Mitarbeiter du Kompass et vit dans ce même composant.

Mesuré au moteur (puppeteer, Chrome sans fenêtre) le 01.10.2026 sur la démonstration locale `?dev=ma&mid=dorian-hellmann`, page rechargée à chaque largeur, deux mesures concordantes par largeur. L'horloge de la page est posée à 06:00 du jour : la démonstration date ses Schichten d'après la date du jour, et à 17 h toutes les Schichten du jeudi avaient commencé depuis plus de six heures, si bien que `nextShifts` les écartait et que la Mappe disait « Für heute steht keine Schicht in deinem Plan ». L'avant est photographié sur le même monde, depuis un build du commit de départ (même recette, même horloge). Masque de la maison et masque de la fenêtre avant chaque cliché (deux noms, un prénom, un téléphone, un courriel remplacés), et les initiales de la pastille d'avatar vidées (limite 3 du masque : « DH » nomme une personne réelle).

## Ce que les chiffres disent

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Largeur de la Mappe | 575 px | 1 080 px | 1440 |
| Hauteur de la Mappe | 1 166 px | 819 px | 1440 |
| Bouton « Zum Schicht-Chat » | 541 px | 191 px | 1440 |
| Cibles sous 44 px | 2 (« Zum Leistungsnachweis », « Zu meinem Material », 38 px) | 0 | 1440 |
| Sections disposées | une pile | deux colonnes de cartes | 1440 |
| Hauteur de la Mappe | 1 492 px | 1 560 px | 375 |
| Bouton « Zum Schicht-Chat » | 329 px | 305 px | 375 |
| Défilement horizontal, débordements, pastilles fendues, mots coupés | 0 | 0 | 1440 et 375 |
| Ancres `data-anker` | 32 | 32 | 1440 et 375 |

## Les changements

**Une colonne de 575 px au milieu d'un écran de 1440.** Le bloc D5 bornait la Mappe à la mesure de lecture (`--lese`) partout. Au bureau elle prend maintenant la largeur d'un écran de travail (1 080 px au plus) et ses neuf sections deviennent des cartes calmes rangées en deux colonnes équilibrées (multicolonne, une carte ne se coupe jamais). La Mappe perd 347 px de hauteur. Au téléphone rien ne change de forme : une colonne, comme le voulait le bloc D5.

**Cinq boîtes en pointillés pour dire « nicht gemessen ».** Les sections muettes gardent leur place et leur mot exact, mais sans fond teinté : une seule bordure fine en pointillés, pour qu'on les distingue des sections lues (sur `--flaeche-tief`, sans bordure) sans qu'elles crient.

**La boîte dans la boîte de l'en-tête de la vacation.** Le bloc « Nicht gemessen » de l'en-tête était une boîte en pointillés dans la boîte d'avertissement. Il devient une simple liste sous son titre, dans la couleur de statut de l'en-tête.

**Les gestes.** Les boutons de section atteignent 44 px à toute largeur ; le bouton plein du chat est borné à sa taille au bureau et garde la pleine largeur au téléphone. L'heure de la Schicht passe dans une pastille d'accent à côté du chantier.

## Défaut d'application constaté, rapporté et non corrigé

La section « Kontakte » écrit « Hr. Keller · 0170 … · keller@… » comme NOM du contact, puis « keine Nummer hinterlegt » : l'Ansprechpartner de la cellule est une phrase libre (nom, téléphone et courriel séparés par « · »), et `kontakteDerSchicht` (`src/lib/sakra-mappe.js`) ne la découpe pas. Le numéro est donc à l'écran mais ne se compose pas au pouce, et la Mappe affirme qu'il manque.

## Ce que ces captures ne prouvent pas

Le monde de démonstration laisse cinq sections sans source (Hinweise, Eigentum, Einweisung, Checkliste, Material der Maßnahme) : la moitié des cartes dit « nicht gemessen ». En production elles se remplissent ; la grille ne dépend pas de leur contenu.

Captures : `avant/` et `apres/`, `sakra_<largeur>_<thème>.png`, 1440 et 375, clair et sombre (le thème est posé sur la racine : la vue Mitarbeiter de la démonstration n'a pas de bouton Hell / Dunkel).
