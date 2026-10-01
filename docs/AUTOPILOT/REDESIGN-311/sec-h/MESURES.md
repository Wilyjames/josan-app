# L'en-tête de section (`.sec-h`), mesuré avant et après

Clause 311, fenêtre 3, le 01.10.2026. Règle partagée par toute l'app : 197 emplois de `sec-h` dans le code, sur 61 fichiers. Attribuée à cette fenêtre par la fenêtre 1.

Protocole de l'étalon : page **rechargée à la largeur**, deux lectures concordantes par largeur, mesures prises dans le DOM et jamais sur une capture. La sonde employée est `public/sonde-sech.js` (non versionnée, retirée après la mesure).

## Les trois écrans de preuve

Choisis sur le nombre de boutons de l'en-tête, parce que c'est lui qui décide de la mise en rangées.

| écran | en-têtes | boutons |
|---|---|---|
| Datencenter | DATENCENTER, PRÜFUNG | 2 et 3 |
| Fahrgemeinschaft, onglet Vorschläge | VORSCHLÄGE | 1 |
| Fahrgemeinschaft, onglet Statistik | AUSWERTUNG, REGELN | 0 |

## Ce qui change, en hauteur et en rangées

| écran et en-tête | largeur | avant | après |
|---|---|---|---|
| Datencenter | 375 | 122,0 px, 3 rangées | 88,0 px, 2 rangées |
| Prüfung | 375 | 122,0 px, 3 rangées | 88,0 px, 2 rangées |
| Datencenter | 320 | 122,0 px, 3 rangées | 88,0 px, 2 rangées |
| Prüfung | 320 | 178,0 px, 4 rangées | 144,0 px, 3 rangées |
| Vorschläge | 375 et 320 | 194,6 px, 4 rangées | 160,6 px, 3 rangées |
| Auswertung | 375 et 320 | 66,0 px, 2 rangées | 32,0 px, 1 rangée |
| Regeln | 375 et 320 | 66,0 px, 2 rangées | 32,0 px, 1 rangée |

## Les trois faits, un par un

### ① Le pictogramme restait seul sur sa ligne

Avant, à 375 px : `.sec-n` occupait une rangée à lui seul sur 32,3 px, et `.sec-t` descendait à la rangée suivante où il prenait 347,6 px. Après : les deux partagent la première rangée, `.sec-n` sur 32,3 px puis `.sec-t` sur 307,3 px.

Cause : `.sec-h .sec-t{flex:1 1 100%}` dans la requête de média des petits écrans. Une base de 100 % ne laisse aucune place au pictogramme, qui est insécable.

Le remède n'est pas `1 1 auto` non plus, et c'est une mesure du même jour qui l'a montré : avec `auto`, le titre laissait juste assez de place pour **un** bouton, qui venait se serrer contre lui pendant que le second tombait seul à la rangée suivante, collé au bord arrondi de la carte (capture `etape-intermediaire-375-boutons-hors-carte.jpg`). La base vaut donc la rangée **moins** la place du pictogramme.

Le 48 px est mesuré : le plus large pictogramme relevé fait 44,8 px (les deux autres font 32,3 et 40 px), et 48 px est le premier cran de huit au-dessus. Si un pictogramme dépassait un jour cette largeur, le titre reprendrait sa propre rangée, c'est-à-dire l'état d'avant, et non une casse.

### ② Les boutons se dispersaient au lieu de se pousser

Avant, à 375 px : « Kategorien ordnen » à x=57, « Papierkorb » à x=256, un trou de 65 px entre les deux. À 320 px, trou de 37,4 px, et sur l'en-tête à trois boutons le troisième partait seul à x=181,6, ni à gauche ni à droite.

Cause : `margin:0 8px 8px auto` posé sur **chaque** bouton. Une marge automatique absorbe l'espace libre ; quand plusieurs en portent une, cet espace se **partage**. Un seul `auto`, sur le premier, pousse le groupe.

Après : trous de 8 px, partout, aux deux largeurs et sur les trois écrans.

### ③ Le dernier bouton tombait dans l'arrondi de la carte

Mesure à 375 px : le contenu de l'en-tête commençait à 14,8 px du bord de la carte et finissait à 6,8 px de l'autre bord, pour un rayon d'arrondi de 14 px. Le coin du dernier bouton tombait donc **dans** l'arrondi, ce qui se lit comme un bouton coupé. Le retrait de droite vaut maintenant celui de gauche, soit 14 px, qui est la valeur déjà posée par `.sec-n` et non un nombre choisi.

Après, mesuré sur deux écrans : 14,8 px à gauche, 14,8 px à droite.

## Ce qui ne devait pas bouger, et n'a pas bougé

À 762 px et à 1430 px, toutes les valeurs sont identiques à la décimale près, avant et après.

| | avant | après |
|---|---|---|
| Datencenter à 762 | 44,8 px, 1 rangée, `sec-n:0/36`, `sec-t:36,1/331,8`, `grow:367,8/162,9`, boutons à 530,8 et 654,8 | identique |
| Prüfung à 1430 | 44,0 px, 1 rangée, `sec-n:0/44,8`, `sec-t:44,8/458,5`, `grow:503,2/361,4`, boutons à 864,7, 970,9 et 1044,9 | identique |

## Ce que j'ai cru et qui était faux

J'avais annoncé un troisième défaut aux autres fenêtres : « Papierkorb rendu sur 83 px pour un texte qui en demande environ 110 ». Ce nombre venait de mon œil sur une capture mise à l'échelle, pas d'une mesure. Mesuré par deux chemins indépendants, une copie posée hors flux en `width:max-content` et la somme des boîtes internes plus rembourrage, les cinq boutons rendent **exactement** leur largeur naturelle : 83,5 contre 83,5 ; 134,2 contre 134,2 ; 114 contre 114 ; 80,1 contre 80,1 ; 102,8 contre 102,8. `white-space:nowrap`, posé en 2026 sur ces boutons, les protégeait déjà. Je l'ai retiré avant d'écrire la règle, et la fenêtre 4 en a fait la onzième faute de l'étalon.

Ma sonde aussi était fausse au premier jet : elle groupait les enfants de l'en-tête par ordonnée **exacte**, ce qui déclarait le pictogramme « seul sur sa ligne » même à 1440 px où l'en-tête tient sur une seule rangée. Les enfants d'une rangée flex sont centrés et n'ont donc pas la même ordonnée. Elle groupe maintenant par **chevauchement vertical**.

## Ce que le banc prouve, et ce qu'il ne prouve pas

`src/__tests__/wortlaut-311-der-kopf-einer-sektion-steht-in-einer-reihe.test.js`, treize contrôles, dont deux mutants qui remettent chacun une des deux fautes dans la feuille et exigent que le résolveur la retrouve.

Il prouve la **règle** gagnante à chaque largeur. Il ne prouve pas le pixel : c'est la charge des mesures ci-dessus.

## Une marque de force en moins

La feuille passe de 140 à 139 `!important` : celui du bloc des boutons n'avait plus rien à battre. L'écran du chat (`.dispo-chat .sec-h>.btn-ghost.sm`) garde le sien, plus spécifique, et le banc le vérifie.
