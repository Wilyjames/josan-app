# Konditionen mit Gültig-ab, redessin de la clause 311

Composant : `src/modules/lohn/components/KonditionenGueltigAb.jsx`, habillé par le bloc `ANKER-E2-KONDITIONEN` (inchangé) et par le bloc `REDESIGN-311 · KONDITIONEN` en fin de `src/styles.js`. Mesuré au moteur (puppeteer, Chrome sans fenêtre) le 01.10.2026 sur la démonstration locale (`?dev=dispo`, vue Stundenlöhne), page rechargée à chaque largeur, le premier Mitarbeiter choisi dans le brouillon pour que les lectures du taux se montrent. Deux mesures par largeur, concordantes. Masque de la maison et masque de la fenêtre posés avant chaque cliché (15 noms et un prénom remplacés à chaque largeur).

## Ce que les chiffres disent

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Bouton « Speichern » | 1 118 px | 180 px | 1440 |
| Cibles sous 44 px | 3 (Funktion, Betrag, Notiz à 43 px) | 0 | 1440 |
| Conteneurs qui débordent | 1 (la date du Stichtag) | 0 | 1440 |
| Hauteur de l'écran | 633 px | 604 px | 1440 |
| Hauteur de l'écran | 1 051 px | 990 px | 375 |
| Bouton « Speichern » | 321 px | 321 px | 375 |
| Défilement horizontal de la page | 0 | 0 | 1440 et 375 |
| Ancres `data-anker` | 16 | 16 | 1440 et 375 |

La ligne « aide permanente » du relevé vaut 1 avant et 1 après, et ce n'est pas la même chose : avant, c'est le paragraphe « Hier wird festgehalten, ab welchem Tag ein Satz gelten soll. » sous le titre ; après, c'est la ⓘ qui le porte (la classe `kge-unter` reste, parce que le banc `e2-konditionen-schirm-charte` exige que chaque règle du bloc E2 ait sa classe posée).

## Les quatre changements

**Le bouton de 1 118 px.** `.btn-prim` porte `width:100%` à la racine. Il est borné dans l'écran seulement (180 px de large au minimum, aligné à droite) ; au téléphone il retrouve toute la largeur, parce qu'il est seul sous le pouce.

**La date rognée.** Le Stichtag se lisait « Do., 01.10.20... » : le champ de date gardait sa largeur de 16 caractères dans une colonne de 200 px. La colonne passe à 240 px et le champ prend la colonne entière ; le relevé ne trouve plus aucun débordement.

**Deux colonnes, étiquette au-dessus.** La grille `auto-fit` laissait « Gültig ab » seul et étroit sur sa rangée et « Notiz » sur toute la largeur. Elle devient deux colonnes fixes au bureau (Mitarbeiter et Art, Funktion et Betrag, Gültig ab et Notiz), une au téléphone, et chaque champ atteint 44 px.

**Une carte pour lire le taux.** « Laut Konditionen am … » et « Heute gerechnet … » étaient deux boîtes empilées ; elles deviennent deux lignes d'une même carte séparées par un filet. L'aide du titre passe derrière une ⓘ (`title` et `aria-label`, atteignable au clavier, anneau de focus `--fokus`).

## Ce que ces captures ne prouvent pas

La démonstration n'a aucune version datée : la liste des séries et le chemin de retour (« Zurücknehmen » avec motif) n'apparaissent pas sur les clichés. Ce bloc n'y touche pas, ils gardent les règles du bloc E2.

Captures : `avant/` et `apres/`, `konditionen_<largeur>_<thème>.png`, 1440 et 375, clair et sombre.
