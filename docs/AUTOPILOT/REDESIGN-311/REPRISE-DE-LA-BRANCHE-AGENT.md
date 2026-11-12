# Ce que je reprends de la branche de l'agent, et ce que j'écarte

Fenêtre 3, le 01.10.2026. Branche `worktree-agent-a0b6cf4f0c1936b4b`, tête `f535c04f`, basée sur `c15b1f1a`, un socle antérieur. Elle recouvre mon travail et ne se fusionne pas telle quelle. Lecture faite sans rien exécuter : la chaîne complète tourne et la machine est descendue à 14 Mo libres.

## Ce qui est à prendre, et pourquoi

### Les quatre écrans, mesurés

Le travail est rangé en blocs nommés et fermés (`== REDESIGN-311 · DATENCENTER ==` jusqu'à `---- fin ----`), ce qui les rend transportables sans toucher au reste de la feuille.

| écran | ce que la mesure dit |
|---|---|
| Datencenter | premier document à 1 159 px du haut au téléphone, ramené à 805 ; un cadre de 558 px qui faisait défiler 1 599 px de table dans la page, supprimé ; onze pastilles fendues en deux, ramenées à zéro ; balayage au pixel de 443 et 96 largeurs fautives, ramenées à zéro |
| Kunden | la liste commençait à 560 px du haut sous deux aides permanentes de 138 px et un second titre qui répétait celui de la section |
| Pflichten-Deckung | une liste bornée qui défilait dans la page, le geste remis à droite de son obligation |
| Stammdaten-Kombinationen | cibles du pouce de cinq à une, colonne du code collée |

Avec captures avant et après, à 1440 et 375 px, en clair et en sombre, et un `MESURES.md` par écran.

### Les deux corrections d'outil

1. `scripts/handbuch/maskieren-im-fenster.js` : un compteur employé sans être déclaré levait « n is not defined » sur **tout écran portant un champ rempli**, si bien qu'aucun cliché ne sortait. La fusion des écritures de deux fenêtres l'avait perdu. Cinq lignes.
2. `scripts/handbuch/revue-premium-30-09.mjs` : un masque propre à la Pflichten-Deckung, parce que les types de pièces d'une personne sont des données (« Aufenthaltstitel » dit un statut de séjour).

### Son banc

`src/__tests__/wortlaut-311-redesign-fenetre-3.test.js`, 179 lignes.

## Ce que j'écarte, et pourquoi

### Sa réparation de la collision `.sm`

Elle renomme par l'ancre : `.sm[data-anker="sakra-mappe"]`. Ma version renomme la classe en `.sm-mappe`.

Je garde la mienne, pour une raison qui n'est pas d'ancienneté. L'étalon dit qu'**aucune ancre ne se déplace ni ne se renomme**, parce que quatre fenêtres écrivent des sondes dessus. Faire porter une règle de mise en page par une ancre crée une dépendance dans l'autre sens : le jour où quelqu'un renomme cette ancre, l'écran se défait sans qu'aucun banc de cascade ne le voie, puisque la règle existe toujours. Et la classe `.sm` continuerait de nommer deux choses, ce qui est le défaut lui-même.

Nos deux mesures concordent sur le fait, et c'est ce qui compte : elle relève `padding 9px 0` et `margin 0 128,8px` à 1440 px sur chaque `.btn-ghost.sm` ; j'ai relevé `padding-left:0px`, `padding-right:0px`, `flex-direction:column` et `max-width:666,2px` sur 85 boutons de trois écrans à 375 px. Deux fenêtres, deux largeurs, le même défaut.

## Ce qui n'est NI à prendre NI à écarter, mais à mesurer

La fenêtre 1 m'a écrit d'écarter ses versions de l'instrument là où la mienne dit autre chose. Sur trois calibrages, **deux ne disent pas autre chose : ils vont plus loin que les miens**, et les écarter serait perdre une mesure.

### ① Les classes calculées, lues par leurs mots

Mon instrument compte une ligne `className={…}` comme **non lue**, et il y en a 378. Le sien extrait les littéraux de l'expression, et même la définition d'un `{...props}` quand elle vit dans le même fichier. Il annonce le non-lu de 375 à 10.

Un instrument qui ne lit pas 375 lignes ne ment pas, mais il regarde ailleurs. C'est à prendre, sous réserve de vérifier que les classes qu'il en tire sont justes et non devinées.

### ② Les ancêtres par l'indentation

Mon instrument cherche **la classe de rangée la plus proche au-dessus**, dans une fenêtre de quatorze lignes. Le sien remonte les lignes **moins indentées** et reconstruit la pile des ancêtres, ce qui est la lecture qu'un humain fait du JSX.

C'est exactement la faute que j'ai trouvée ce matin : mon instrument attribuait à `.fakt` ou à `.drow` des colonnes qui vivaient dans un `.sec-h`. Je l'ai réparée en faisant entrer `.sec-h` dans le vocabulaire des rangées ; lui l'a réparée à la racine. Sa réparation vaut mieux que la mienne et les deux se cumulent.

### ③ Le critère de la colonne écrasée : LÀ, nous divergeons vraiment

| | mon critère | le sien |
|---|---|---|
| nom | `bodenNull` | `basisNull` |
| condition | la colonne pousse (`flex-grow ≥ 1`) **et** porte un `min-width:0` écrit | la colonne pousse (`grow > 0`) **et** sa base vaut 0 |
| compte annoncé | 7 colonnes, 1 largeur fixe | 1 colonne, 0 largeur fixe |

Le défaut mesuré le 01.10, celui de la capture de le propriétaire, portait les DEUX : `.grow{flex:1}` donne une base de 0, et `.drow .grow{min-width:0}` retire le plancher. Ma lecture est qu'il faut les deux pour écraser : avec une base de 0 mais un `min-width` laissé à `auto`, la colonne ne peut pas descendre sous son contenu minimal, donc la phrase ne s'écrit pas à la verticale.

Si cette lecture est juste, son critère accuse des colonnes protégées et manque celles qui ont une base automatique et un `min-width:0`. Si elle est fausse, c'est le mien qui est trop large.

**Je ne tranche pas de tête.** Les deux instruments tournent sur la même tête, et je donne les deux listes, cas par cas, avec les écarts nommés. C'est la seule façon de savoir lequel des deux chiffres, 7 ou 1, est la dette réelle.

## L'ordre des choses

1. Attendre que la chaîne rende la main (six processus `node` ou moins **et** plus de 600 Mo libres).
2. Rebaser `redesign-311` sur le socle poussé.
3. Prendre les quatre blocs d'écran, les deux corrections d'outil, son banc.
4. Faire tourner les deux critères sur la même tête, et rendre les deux listes.
5. Vérifier ses deux lignes d'hôte pour `App.jsx` et les repasser à la fenêtre 1 par ancre de texte.
