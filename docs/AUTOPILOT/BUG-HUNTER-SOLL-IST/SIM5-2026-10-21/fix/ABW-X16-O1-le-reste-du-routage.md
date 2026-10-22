# Le reste du routage vers O1 — quatre verdicts et quatre transmissions

**Ligne** O1 la coque · **branche** `sim5/korrektur-o1` · **22.10.2026 au matin**

Ce document clôt les entrées `"vers":"O1"` du `ROUTAGE.jsonl` que les quatre
corrections de ce matin (X14, X16-thèmes, X16-titres, X16-16, X18) ne
couvraient pas. **Aucune ligne de code n'est écrite ici** : chaque entrée est
soit un verdict déjà tranché par la coordination, soit une cause qui vit dans
`src/styles.js` — passé à O8 ce matin (CONSIGNES §0 bis n°6).

## 1. Ce que la coordination a déjà tranché — je cite, je ne rejuge pas

`CONSIGNES-SIM5.md` §0 bis, décision n°8 du 22.10 au matin, qui confirme trois
verdicts d'O7 et en étend un quatrième :

> « le fil de discussion au téléphone est un maître-détail (le Soll dit
> atteignable, pas visible) ; le défileur horizontal des filtres de tâches est
> une forme voulue ; la coupure d'un titre saisi par un humain dans une liste
> est acceptée quand le texte entier est atteignable (attribut `title` et
> panneau de détail). Le sélecteur fermé `jw-wert` suit la même règle : il peut
> couper une DONNÉE si la liste ouverte la montre entière. »

Quatre entrées du routage tombent sous cette décision. **Je ne les corrige
pas**, et voici, pour chacune, le fait qui la fait tomber dessous — pour qu'une
relecture n'ait pas à refaire le chemin.

| Entrée | Ancre | Le fait, vérifié dans le source |
|---|---|---|
| `ABW-X16-LANG-16/17` | `div.msg-thread>…>div.chat-send-row` | maître-détail de téléphone ; `App.jsx` pose `setMobV(thread)` au clic sur une conversation, et le fil vaut alors `display:flex` à 375 px. La recette de la mesure relève les boutons visibles **sans jamais ouvrir de conversation**. |
| `ABW-X16-LANG-18/22` | `[planung.zutun-filter]>button.pa2-chip` et voisins | défileur horizontal voulu sous 430 px ; la feuille l'énonce dans son commentaire (les actions au pouce), et le défaut se voit dans LES SIX LANGUES, allemand compris — donc ce n'est pas une affaire de traduction. |
| `ABW-X16-LANG-21/25` | `span.mi-body>em` (`App.jsx:13829`, `slice(0,34)`) | le `slice` est bien dans mon fichier, et le texte entier est **atteignable sur place** : la même ligne porte `title={last?last.text:undefined}`, et la conversation ouverte montre le message en entier. Aperçu, pas libellé. |
| `ABW-X16-LANG-19/23` | `header.mainbar…>span.jw-wert` et `BaustellenPostfach` | sélecteur fermé ; la valeur coupée est une **donnée** (titre de Baustelle · date · client), que la liste ouverte montre entière. O4 et O6 l'avaient tous deux noté : aucune clef de dictionnaire n'y change rien. |

Et une cinquième, du même esprit, que je tranche ici parce qu'elle est dans mon
fichier et que personne ne l'avait regardée :

| `ABW-X16-LANG-21/25` | `[wochenplan.besetzung]>div.wm-crow>em.wm-fn` | `App.jsx:6744` écrit `<em className="wm-fn" title={t.fn||""}>` : **le nom entier de la fonction est déjà dans l'attribut `title`**, exactement la condition que la décision n°8 pose. Les voisins `b.bst-nm-rot` (le nom de la personne) et `div.wm-mat` (le matériel) sont des **données** que le panneau de détail de la Schicht montre en entier. |

## 2. Ce qui part à O8 — quatre transmissions, écrites dans `ROUTAGE.jsonl`

`src/styles.js` m'avait été attribué le 21.10 à 21 h 20, et trois lignes
(O4, O6, O7) m'ont routé des causes à ce titre. **Il est à O8 depuis ce matin.**
Je transmets sans y toucher — recouvrir une règle depuis un autre fichier serait
la contourner, pas la corriger.

1. **`.datum-anzeige`** (`styles.js:5058`), écrans unterkunft, **français seul**.
2. **Le raster du Wochenplan** (`.wm-kopfzeile`, `.wm-dh.wm-kopf`, `button.wm-slot`).
3. **`.kwcol`** (`styles.js:754`, `:5295`) et les `th` de la bilanz.
4. **`.linkbtn` / `.dc-zahl`** sous `.kf-lt-akt` (`styles.js:3043`), datencenter,
   **polonais seul**.

> **Et je pose une réserve AVEC les transmissions 2 et 3, parce qu'un
> dépassement de 955 px ne ressemble pas à un libellé trop long.**
>
> Le raster du Wochenplan et la matrice du trimestre vivent **dans un défileur
> horizontal assumé** : `<div className="matrix-scroll">` (`App.jsx:12753`) et le
> cadre défilant du Wochenplan. Un tableau de semaines **est** plus large que le
> téléphone — c'est pour cela qu'il défile, et le `white-space:nowrap` d'une
> colonne de semaine n'est pas un défaut mais la raison pour laquelle la colonne
> reste lisible.
>
> Un élément mesuré **contre la fenêtre** à l'intérieur d'un défileur rend la
> largeur du défileur, pas un défaut d'affichage. Avant de changer une règle, il
> vaut de vérifier à quoi la mesure comparait l'élément : à son conteneur
> défilant, ou à la fenêtre. **C'est la différence entre une règle à corriger et
> un instrument à recaler** — et corriger la règle serait, dans le second cas,
> casser un défileur qui marche.
>
> La transmission 1 est le cas inverse, et c'est pourquoi je la sépare : une
> date coupée dans **son propre champ** par deux insets fixes n'est atteignable
> nulle part — ni par un `title`, ni par un panneau de détail. Elle ne tombe pas
> sous la décision n°8.

## 3. Ce qui n'était pas à moi et qui est resté chez son monde

`ABW-X16-LANG-02/05/08/11/14`, entrée « JOSAN » (écran assistent) : O7 l'a
tranchée et fermée chez elle — un nom propre ne se traduit pas, et
`i18n.coverage` déclare « Josan » et « JOSAN » termes internationaux depuis le
12.09. Rien à reprendre.

## 4. Les quatre entrées du `ABW-X16-LANG-16` qui restent ouvertes

`[planung.reiter-zutun]`, `[planung.reiter-vorschlag]`,
`[planung.reiter-vergleich]`, `[planung.reiter-einstellungen]` — les onglets de
l'assistant de planification, sur l'écran plan. **Ils ne sont pas dans mon lot
de ce matin et je ne les ai pas instruits.** Ils ne sont pas non plus dans mes
quatre fichiers. C'est un blanc nommé, pas un verdict.
