# Inventaire AVANT du redessin — région de la fenêtre 2 (clause 311)

le propriétaire, clause 311 : « tout ce qui a ete programmer depui lundi est tellement moche en design que ca soit sur l ordinateur ou sur e tel..tout ca doit etre redesigner d urgence... ».

Relevé le 01.10.2026 au soir, **sans navigateur** : la machine était à 485 Mo libres et le plancher convenu pour mesurer un écran est de 900. Ce document ne dit donc **rien** de l'allure des écrans. Il dit ce que l'étalon demande de savoir **avant** d'y toucher : où sont les prises, et où en sont les interdits. Les captures et les mesures de largeur viendront dans le même dossier, en `avant/` et `apres/`.

---

## 1. Les prises : ancres et classes

L'étalon est net sur deux points. Les `data-anker` ne bougent ni ne se renomment (ils portent les recettes de la clause 310), et **les classes sont des prises elles aussi** : 653 fichiers de sondes vivent dans `scripts/v10/schirm/proben`, et changer ce qu'une classe FAIT ne casse rien, mais changer son NOM casse tout ce qui la vise.

| écran | fichiers | ancres | classes relevées | classes visées par une sonde |
|---|---|---|---|---|
| Unterkunft-Entscheidung | `UnterkunftEntscheidung.jsx` | **63** | 59 | 20 |
| UnterkunftBereich et Übersicht | `UnterkunftBereich.jsx`, `UnterkunftUebersicht.jsx` | **1** | 43 | 29 |
| Tankgeld (contrôle avant Freigabe) | `LeitstandAnfragen.jsx` | **6** | 60 | 44 |

Les noms les plus visés, donc ceux qu'un redessin touche en premier et ne doit pas renommer :

* `.b` (530 sondes), `.ta` (211), `.kf-item` (113), `.btn` (110), `.inp` (106), `.sec` (106), `.btn-prim` (81), `.sec-t` (77), `.seg2` (53), `.ka` (49), `.kf-chip` (42), `.wchip` (39), `.kf-lt` (30).

## 2. Un constat qui précède le redessin : deux écrans ne sont pas adressables

`UnterkunftUebersicht` porte **zéro** `data-anker`. `UnterkunftHaeuser` aussi. `UnterkunftBereich` en porte **un seul** (`unterkunft.seg-entscheidung`, posé pour la décision 51).

Conséquence, et elle compte pour la preuve que l'étalon réclame : sur ces écrans, le point 6.6 (« le compte des ancres inchangé avant et après ») est **vide de sens**, et une recette ne peut viser que des classes. Le tour de campagne qui vient d'échouer sur `.uk-karte` et `.uk-empty` dit exactement ce que ça coûte.

**Donc le redessin commence par poser des ancres**, ce que l'étalon permet (il interdit de les DÉPLACER et de les RENOMMER, pas d'en ajouter). Sans elles, je redessinerais un écran dont personne ne peut nommer les parties.

## 3. Les interdits, dans mes propres blocs de style

| bloc | lignes | couleurs en dur | `!important` | dégradés | `outline:none` |
|---|---|---|---|---|---|
| `ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG` | 13000 à 13119 | 0 | 0 | 0 | 0 |
| `ANKER-269-TANKGELD-ODER-UNTERKUNFT` | 13121 à 13182 | 0 | 0 | 0 | 0 |

**Témoin positif, parce qu'un zéro sans témoin n'est pas un zéro** : le même détecteur trouve **103** `!important` dans le code de `styles.js` (et 37 de plus dans des commentaires, qu'il ne compte pas). C'est exactement le plafond que l'étalon annonce. Il voit donc les vrais, et il en voit zéro chez moi.

**Et mon instrument s'est trompé DEUX fois, dans le même sens, la seconde pendant que je corrigeais la première.** ① Le premier relevé annonçait un `!important` par bloc : les deux lignes trouvées sont des **commentaires** qui disent « aucun !important ». ② Le correctif retirait bien les commentaires, et le même « 1 » revenait : la tranche d'un bloc **commence au milieu** du commentaire d'en-tête (le titre `== ANKER-… ==` est lui-même dedans), donc tout ce corps repassait pour du code. L'état « dans un commentaire » à l'entrée d'une tranche ne se devine pas, il se calcule depuis le début du fichier.

J'avais vérifié « à la main » entre les deux et j'allais écrire zéro sur la foi de deux lignes regardées. Un compteur qui lit les commentaires comme du code fabrique le genre de constat qu'une autre fenêtre corrige ensuite pour rien : même famille que les huit `w150` tombés ce soir, et que mon `<details>` replié. Le script est versionné avec sa leçon dans `scripts/handbuch/inventaire-311-fenetre2.mjs`.

## 4. Ce qui reste à mesurer, et que ce document ne prétend pas savoir

* Les quatre captures par écran, en clair et en sombre, à 1440 px et à 375 px, par l'outil de la fenêtre 4 (`scripts/handbuch/revue-premium-30-09.mjs`, `JOSAN_BREITEN="1440x900,375x812"`), rangées en `avant/` puis `apres/`.
* Les cinq mesures du téléphone de l'étalon (une colonne, cibles de 44 px, aucun défilement horizontal, rien qui déborde de son cadre, aucun mot coupé en son milieu), deux mesures concordantes par largeur, page rechargée à la largeur.
* Et les deux gestes que ma journée a payés : **ouvrir tout ce qui se replie avant de mesurer** (un `<details>` replié rend une géométrie fausse, et plausible), et **l'A/B dans la feuille** avant de poser une règle (retirer la règle, remesurer, la remettre : si le nombre ne bouge pas, la correction n'est pas la correction).
