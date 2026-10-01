# `.sm` nommait deux choses, et la mauvaise gagnait

Clause 311, fenêtre 3, le 01.10.2026. Trouvé en cherchant pourquoi un libellé paraissait collé au bord de son bouton, alors que la mesure disait qu'il n'était pas comprimé.

## La collision

| | ligne | ce que c'est | ce qu'elle pose |
|---|---|---|---|
| ancienne | 76 | le modificateur « petit bouton », employé partout sous la forme `btn-ghost sm` | `padding:9px 13px;font-size:var(--fs-sm)` |
| neuve, du 30.09 | 11892 | le conteneur d'écran de la Sakra-Mappe | `display:flex;flex-direction:column;max-width:var(--lese);margin:0 auto;padding-left:var(--sicher-links);padding-right:var(--sicher-rechts)` |

Même nom, même spécificité, et le bloc neuf vient plus tard dans la feuille. Il gagnait.

## Ce que ça coûtait, mesuré au navigateur à 375 px

Deux lectures concordantes par écran, page rechargée à la largeur.

| écran | petits boutons | sans rembourrage horizontal | en `flex-direction:column` |
|---|---|---|---|
| Datencenter | 16 | 16 | 16 |
| Durchführung, Klärungen des LN-Managements | 51 | 51 | 51 |
| Baustellen-Chat | 18 | 18 | 18 |

Quatre-vingt-cinq boutons, tous rendus avec `padding-left:0px` et `padding-right:0px` là où leur propre règle écrit `9px 13px`, tous bornés à `max-width:666,2px`, et tous en colonne.

Deux d'entre eux tombaient exactement sur le plancher de 44 px du pouce, c'est-à-dire que leur libellé touchait les deux bords sans un pixel de marge : « Alle », dans les Klärungen et dans le Baustellen-Chat.

Le `flex-direction:column` ne se voyait pas encore, et c'est ce qui rendait la collision difficile à trouver : un bouton dont le contenu est un seul nœud de texte n'a qu'un seul élément de flux, et le sens de l'axe ne change alors rien. Il aurait empilé l'icône au-dessus du libellé dès qu'un bouton aurait porté deux éléments enfants.

## Après le renommage

Les trois mêmes écrans, mêmes conditions :

| écran | petits boutons | sans rembourrage | en colonne |
|---|---|---|---|
| Datencenter | 16 | 0 | 0 |
| Durchführung, Klärungen | 51 | 0 | 0 |
| Baustellen-Chat | 18 | 0 | 0 |

Rembourrage mesuré : 13 px à gauche et à droite sur les quatre-vingt-cinq. `max-width` revenue à `none`.

Largeurs rendues, avant puis après : « Papierkorb » 83,9 puis 109,9 ; « Kategorien ordnen » 134,4 puis 160,4 ; « Alle » 44,0 puis 52,1 ; « Posteingang » 102,2 puis 128,2.

Ces 26 px retrouvés sont exactement les `2 × 13 px` de la ligne 76.

## Une erreur de ma part, et ce qu'elle apprend

J'avais d'abord écrit aux autres fenêtres que « Papierkorb » était **comprimé**, rendu sur 83 px pour un texte qui en demandait environ 110. J'ai retiré cette affirmation après l'avoir mesurée : la largeur rendue était bien égale à la largeur naturelle, donc pas de compression.

Les deux étaient vrais, et aucun des deux ne disait la cause. Le bouton n'était pas comprimé ; il était **nu**. Sa largeur naturelle avait été rabotée de ses deux rembourrages, donc rendu et naturel coïncidaient parfaitement, et ma mesure de compression ne pouvait rien voir. Mon estimation à l'œil, 110 px, visait en réalité la largeur du bouton **avec** son rembourrage : la mesure d'après renommage donne 109,9.

Ce qu'il faut en retenir : une mesure qui compare une chose à elle-même ne peut pas trouver ce qui manque aux deux. Le rendu et le naturel se valaient parce que le défaut était en amont des deux.

## Le remède, et pourquoi pas une surcharge

Le conteneur a été **renommé** `.sm-mappe`, dans le préfixe de sa propre famille (`.sm-kopf`, `.sm-titel`, `.sm-fakten`…). Aucune surcharge n'a été posée : rendre son rembourrage au bouton par une règle plus forte aurait laissé la collision en place, et la prochaine classe nommée `.sm` l'aurait retrouvée.

## Les fichiers touchés

| fichier | ce qui change |
|---|---|
| `src/styles.js` | la règle du conteneur et sa surcharge sous 430 px, plus le commentaire qui dit pourquoi |
| `src/components/SakraMappe.jsx` | deux `className`, les ancres `data-anker` inchangées |
| `src/lib/__tests__/d5-die-sakra-mappe.test.jsx` | sept `el(["sm"])` deviennent `el(["sm-mappe"])` |

`src/legacy/App.jsx` n'emploie pas ce conteneur : vérifié, aucune occurrence. Rien n'est donc demandé à la fenêtre 1 de ce côté.

## Le garde

`src/__tests__/wortlaut-311-eine-klasse-nennt-eine-sache.test.js`, neuf contrôles.

1. Aucune règle dont le sélecteur est exactement `.sm` ne pose `display`, `flex-direction`, `max-width`, `margin` ni `padding-left` : `.sm` redevient un modificateur, et rien d'autre.
2. Dans le bloc nommé par son ancre `ANKER-D5-MAPPE`, toute classe porte le préfixe `sm-`. Un bloc qui emprunte un nom nu emprunte le sort d'un autre.
3. La forme générale du défaut : aucune classe de la feuille n'est à la fois un **conteneur d'écran** quelque part (`display:flex` ou `grid`, plus `max-width`, plus `margin` automatique) et un **atome** ailleurs (`padding` et `font-size`, sans `display` ni `max-width`).

Deux mutants. Le premier redonne au conteneur le nom `.sm` et exige que le garde le nomme. Le second ne vise pas `.sm` du tout : il prend **un atome que la feuille porte vraiment**, pris au vol dans la feuille et non deviné, lui ajoute une mise en page d'écran, et exige la même alarme. J'avais d'abord écrit ce second mutant sur `.lbl`, choisi de tête : `.lbl` n'est atome nulle part, le mutant ne mutait rien et rendait vert pour une mauvaise raison.

Le garde vérifie aussi qu'il reconnaît les deux rôles dans la feuille saine, faute de quoi un critère devenu aveugle rendrait vert sans rien lire.

## Un défaut de bornage trouvé en chemin

Le marqueur `---- fin ANKER-D5-MAPPE ----` se trouve **après** le bloc `ANKER-S4-KOMPASS`, qui vit entre les deux. Une tranche posée sur la paire de marqueurs mesure donc deux blocs. Le banc `d5-die-sakra-mappe.test.jsx` emploie cette paire pour vérifier que son bloc ne porte ni couleur littérale, ni marque de force, ni dégradé : il contrôle en réalité le bloc du Kompass en même temps que le sien. Le risque est un rouge injuste, pas un vert complaisant, et je n'ai donc pas touché à ce banc. Mon garde, lui, s'arrête au premier `== ANKER-` rencontré.
