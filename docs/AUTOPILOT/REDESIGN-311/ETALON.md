# L'étalon du redessin (clause 311)

le propriétaire, le 01.10.2026 : « tout ce qui a ete programmer depui lundi est tellement moche en design que ca soit sur l ordinateur ou sur e tel..tout ca doit etre redesigner d urgence... ».

Cette page dit ce qui fait qu'un écran de cette maison est beau, de façon **vérifiable**. Elle ne remplace pas `docs/DESIGN-PREMIUM.md`, qui reste la charte : elle en tire ce qui se décide en dessinant, et elle y ajoute ce que les écrans nés depuis lundi ont réellement raté, mesuré et non supposé.

Deux choses la fondent. La charte, et **un écran que le propriétaire a approuvé aujourd'hui au navigateur** (« c top ») : l'en-tête du Baustellenkasten refait par la fenêtre 6 (`k2-head`, `482237e1`). Quand une règle ci-dessous est illustrée par cet écran, c'est dit.

---

## 1. Ce qu'on voit en premier

1. **Un titre, une décision.** Un panneau porte un titre et **une** action principale. L'étalon : l'en-tête ne garde que le nom du chantier, puis une seule ligne « MASSNAHME, sa pastille d'état, son sélecteur ». Tout le reste est descendu dans l'écran de détail.
2. **Ce qui explique sort de la vue.** Les phrases d'aide grises sous chaque champ deviennent une infobulle (`title`, ou un ⓘ). L'étalon en a retiré quatre d'un coup, dont « Gilt für alle Tage… ». Une aide permanente est un bruit permanent.
3. **Un seul bouton principal par panneau.** Les autres sont `btn-ghost`. Deux boutons pleins côte à côte ne disent plus lequel est le geste.
4. **Un statut vit dans sa pastille**, jamais dans la couleur d'un bouton voisin. C'est la charte 4B.6, et c'est le faux vert du pictogramme (12.09).
5. **Un inconnu s'écrit.** « zu ergänzen », « nicht gemessen », « nicht bewertet », jamais un tiret muet et jamais zéro.

## 2. La densité et l'espacement

1. L'espacement vient des jetons : `--sp-2` dans un groupe, `--sp-3` dans une carte, `--sp-4` entre deux cartes. Aucun nombre écrit à la main.
2. **Des cartes, pas des empilements de bordures.** Un bloc se pose sur `--flaeche` avec un bord `--linie-weich` et un rayon de la charte. Trois bordures qui se touchent font une grille de prison.
3. **Les formulaires en grille, étiquette au-dessus.** L'étalon : deux colonnes, cases sur `--flaeche-hoch`, bord `--bd-soft`, focus `--ring`. Au téléphone, une colonne.
4. Une colonne de texte suivi ne dépasse pas `--lese` (76 caractères).

## 3. Le téléphone, qui n'est pas une réduction

Les cinq points suivants se mesurent, et chacun a sa commande.

1. **Une colonne**, en-tête collé, actions au pouce.
2. **Cibles de 44 px** (`--tap`). Mesure : `getBoundingClientRect().height` du contrôle, pas la hauteur du texte.
3. **Aucun défilement horizontal de la page** : `document.documentElement.scrollWidth <= innerWidth`.
4. **Rien ne déborde de son cadre** : pour chaque conteneur, `scrollWidth <= clientWidth + 1`.
5. **Aucun mot coupé en son milieu.** Mesure : sur le nœud texte, `document.createRange().selectNodeContents(n).getClientRects()`. Plus d'un rectangle pour un texte **sans espace ni trait d'union** est une coupure illicite. Compter les lignes ne suffit pas : une boîte à hauteur réservée en rend deux même quand le texte en occupe une.

## 4. Les dix fautes vues depuis lundi

Chacune a été mesurée sur un écran réel le 01.10. Elles ne sont pas des avis.

1. **La pastille fendue en deux moitiés d'ovale.** Un `span` en `display:inline` se fragmente, et `box-decoration-break` vaut `slice` : chaque moitié reçoit la moitié de la pilule. Mesuré : quatre pastilles sur quarante-quatre à 480 px. Remède : `display:inline-block`, ciblé, car posé sur la classe partagée il ajoute deux pixels de hauteur à dix-sept pastilles.
2. **Le texte qui s'écrit à la verticale.** Une colonne en `flex:1` avec `min-width:0` à côté d'un voisin qui garde sa largeur naturelle. Mesuré : 82 px de large pour 18 lignes à 320 px, et le texte recevait exactement « largeur de la rangée moins 192 px » sur 111 largeurs balayées. Remède : un plancher, `min-width:min(100%,18ch)`.
3. **Le mot coupé en son milieu.** `overflow-wrap:break-word` sur un libellé d'**un seul mot** plus large que sa boîte. Mesuré : « Entscheidu / ngen », deux rectangles de 85,8 et 7,3 px. La règle n'était pas fausse, elle était incomplète : son auteur l'avait mesurée sur cinq libellés à **plusieurs** mots.
4. **La table qui déborde de peu.** Un mot allemand long fixe la largeur minimale de deux colonnes à la fois. Mesuré : 23 px de trop, et la table voisine à quatre colonnes tenait dans la même place. Remède mesuré : le rembourrage, qui ne coupe aucun mot. `break-word` et `hyphens:auto` n'y changent **rien**, seul `anywhere` abaisse cette largeur, et il rouvre la faute n° 3.
5. **Le bouton sans son motif, et le libellé sans son nom entier.** Mesuré : `title` **vide** sur les entrées du menu, parce que les deux morceaux qui le composaient étaient vides et que `filter(Boolean)` rendait un tableau vide. Un contrôle désactivé sans phrase, ou un texte coupé sans `title`, sont deux interdits de la charte.
6. **Le double défilement imbriqué.** Un cadre à `max-height` et `overflow:auto` dans une page qui défile déjà : au doigt, on ne sait plus ce qu'on fait glisser. Mesuré : table de 873 px dans un cadre de 502 à 375 px.
7. **Le rembourrage qui s'ajoute à la hauteur.** En `inline`, un `padding` vertical ne pousse pas la ligne ; en `inline-block`, si. Mesuré : dix-sept pastilles gagnant deux pixels, et leurs parents jusqu'à neuf.
8. **La marge inventée qui avale le cas à corriger.** Un seuil posé « pour la sécurité » à 380 px couvrait 375 px, c'est-à-dire la largeur du défaut à réparer. Un seuil se **mesure** : celui-là valait 366.
9. **Le seuil absolu dans une mesure.** Chercher « une boîte de moins de 110 px » cache le défaut dès que la boîte en fait 137. Le critère juste est un **rapport** : moins de 60 % de sa rangée et plus de six lignes.
10. **Le libellé de menu raccourci par la machine.** Un nom de vue ne se coupe pas et ne reçoit pas d'ellipse (clause 270 ③). Quand la place manque, c'est le **nombre d'entrées** qui cède, jamais le mot : mesuré, la barre est passée de cinq à trois cases, et aucun cran de la charte n'aurait suffi (il aurait fallu 9,4 px pour un plus petit cran à 11).

### La onzième, et c'est la plus facile à commettre

**Mesurer à l'œil sur une capture mise à l'échelle.** Une capture d'un téléphone de 375 px revient souvent en 469 px de large : tout y paraît 25 % plus grand, et un rembourrage serré ressemble à un mot tronqué.

Deux fenêtres l'ont payé le 01.10, dans les deux sens :

1. Un « libellé comprimé à 83 px pour 110 demandés », vu sur une capture. Mesuré ensuite par deux méthodes indépendantes (copie hors flux en `width:max-content`, puis somme des boîtes internes), le bouton rendait **83,5 px pour 83,5 px naturels** : aucune compression, la règle le protégeait déjà par un `white-space:nowrap`. La correction a été retirée avant d'être écrite. **Pas de défaut mesuré, pas de règle** : une correction sans cause est la faute n° 8 à l'envers.
2. L'inverse le même jour : une capture donnait l'impression d'un texte coupé à droite sur l'Audit-Probe. Mesuré, `scrollWidth` égalait `clientWidth` et rien ne débordait. L'impression venait de l'échelle de l'image.

**La règle :** une capture sert à MONTRER, jamais à mesurer. Tout chiffre vient du DOM, et de préférence par deux chemins indépendants qui doivent tomber d'accord.

Et le corollaire, vérifié lui aussi : une sonde qui groupe des éléments par **ordonnée exacte** déclare « seul sur sa ligne » un élément qui ne l'est pas. Grouper par **chevauchement vertical**.

### La douzième : mesurer ce qui est replié

**Un `<details>` fermé rend quand même des `getClientRects()`**, et leur largeur est celle d'une mise en page jamais faite. Mesuré par la fenêtre 2 le 01.10 : un `<pre>` à **76 px de large et 29 lignes** dans un écran de 355, c'est-à-dire l'image exacte des « mots écrits à la verticale ». Elle a écrit une règle CSS contre ce chiffre, puis son A/B l'a démentie : une fois le dépliant OUVERT, **306 px et 6 lignes**, et la règle ne changeait rien.

Ce piège est **pire que l'`innerText` vide** sous un parent replié : un vide se voit, un nombre plausible se croit.

Deux gestes, dans cet ordre :

1. **Ouvrir tout ce qui se replie avant de mesurer** (`details[open]`, panneaux, accordéons).
2. **Faire l'A/B dans la feuille avant de poser une règle** : retirer la règle et remesurer. Si rien ne bouge, la règle ne corrige rien, et elle serait une correction sans cause.

### La treizième : prendre un saut de ligne dur pour une colonne étroite

Une boîte de ligne étroite n'est pas forcément un texte comprimé : **ce peut être la boîte d'un saut de ligne dur**. La fenêtre 2 a eu **dix faux suspects** avant de corriger sa méthode, et deux vrais défauts derrière eux (une date coupée après son trait d'union, une unité orpheline).

Le critère juste : n'accuser une lettre seule sur sa ligne qu'en **attribuant chaque CARACTÈRE à sa boîte**, par un `Range` posé caractère par caractère, et non en lisant la largeur des rectangles.

C'est la même famille que les fautes n° 9 et n° 11 : la mesure est juste, le **critère** est faux, et c'est pire qu'une mesure absente parce qu'il a l'air de travailler.

### La quatorzième : un bouton dessiné pour être seul, employé à plusieurs

`.btn-prim` porte **`width:100%`** à la racine de la feuille. Elle a été dessinée pour le bouton **unique** d'un formulaire, où c'est juste. **Soixante et un fichiers** l'emploient, et partout où elle sert de bouton **parmi d'autres**, elle écrase ses voisins.

Mesuré quatre fois le 01.10, par deux fenêtres :

| écran | rendu | libellé |
|---|---|---|
| Kompass | 1 090 px | 81 px |
| Bericht-Leser | 648 px | 48 px |
| DokumentAnsicht | 926 px × 2 | ~200 px |

Sur le dernier, **deux** boutons pleine largeur coupaient en trois une rangée de onze, et la bornée a rendu **104 px de hauteur** à l'écran (269 → 165).

**La décision (01.10) : on ne touche PAS la racine, on borne écran par écran.** Le prix d'un changement de racine, pour que le propriétaire puisse le peser : quinze écrans s'en servent à bon droit, et il faudrait les relire un par un. Le geste local tient en une ligne :

```css
.ma-rangee > .btn-prim { width: auto; padding-left: var(--sp-4); padding-right: var(--sp-4); }
```

**Et deux défauts se découvrent quand on rend sa largeur au bouton**, invisibles tant que `width:100%` les écrasait : il se retrouve **centré** et **sans rembourrage horizontal**. Les reprendre dans le même geste. L'idiome de la maison existe déjà : `kfs-weiter`, `kf-beleg-send`.

### La quinzième : un cliché vert qui ne montre rien

La douzième faute dit qu'un `<details>` replié **se mesure** faux. Celle-ci est son jumeau du côté de l'**image** : viser l'ancre d'une section repliée **photographie son titre**, et le registre inscrit un ✓. La fenêtre 6 l'a fait à sa première passe sur les sections du Nachweis.

C'est un faux vert d'un genre particulier : il ne ment pas sur un nombre, il ment sur ce qu'on **croit avoir regardé**. Et comme la preuve d'un redessin est une image, il vide la preuve elle-même.

**Le geste**, avant tout cliché qui vise une section :

```js
await p.evaluate((a) => {
  const d = document.querySelector('details[data-anker="' + a + '"]');
  if (d) d.open = true;
}, anker);
await sleep(400);
```

Les trois vues du Nachweis du script le font désormais. **Et la règle vaut pour les deux faces** : on ouvre ce qui se replie avant de MESURER (faute 12) **et** avant de PHOTOGRAPHIER (celle-ci).

### La seizième : lire une tranche de fichier sans savoir où elle commence

Mesurée par la fenêtre 2 sur `styles.js`. Une tranche de fichier qui **commence au milieu d'un commentaire d'en-tête** fait passer tout le corps de ce commentaire pour du code : les mots y deviennent des sélecteurs, les deux-points des déclarations, et l'outil compte des règles qui n'existent pas.

La feuille de cette maison porte des commentaires de trente lignes au-dessus de chaque bloc : le cas n'est pas rare, il est la norme.

**Le critère juste :** l'état « dans un commentaire » ne se devine pas au début de la tranche, il **se calcule depuis le début du fichier**. Script versionné : `scripts/handbuch/inventaire-311-fenetre2.mjs`.

C'est la quatrième de la même famille, avec les n° 9, 11 et 13 : **la lecture est juste, le critère est faux**. Elles se reconnaissent à ceci qu'elles rendent un résultat plausible, jamais un vide, et qu'elles ont donc l'air de travailler.

### La dix-septième : recharger quand il ne fallait pas

La troisième preuve demande la page **rechargée à la largeur**. Elle ne le demande pas toujours, et recharger au mauvais moment coûte la navigation.

**La distinction :**

1. Un état porté par le **JavaScript** (un `matchMedia` lu au montage, par exemple le nombre d'entrées de la barre du bas) ne suit **pas** un redimensionnement : il faut recharger à la largeur cible.
2. Une **mise en page CSS** suit le redimensionnement toute seule : recharger est inutile, et **le rechargement perd la navigation**.

Mesuré le 01.10 : une sonde qui naviguait vers le Baustellen-Postfach **puis** rechargeait à 375 px mesurait l'écran d'accueil en croyant mesurer le Postfach, et rendait « zéro colonne ». Elle a rougi, ce qui est juste — une sonde qui n'a rien vu ne dit pas « pas de défaut » — mais la faute était dans la méthode, pas dans l'écran.

### La dix-huitième : mesurer dans les quatre minutes d'une bascule

Après une mise en ligne, **le service worker du build précédent renavigue toutes les fenêtres à son activation**. Une sonde lancée dans cette fenêtre de temps rend « écran INDÉCIS » et `Execution context was destroyed, most likely because of a navigation`.

Mesuré le 01.10 : un tour lancé quinze minutes après la bascule est resté indécis **315 secondes** ; quatre minutes d'attente, et le tour suivant passait en **1,1 seconde**. Ce n'était ni la machine, ni le profil, ni le réseau.

**La règle :** après une bascule, on attend, et on ne conclut rien d'un tour indécis. Le cadre le dit lui-même (« ce lauf ne prouve RIEN de la production, ni en bien ni en mal ») : c'est un refus de répondre, pas un verdict.

## 5. Les interdits, rappelés parce qu'ils sont enfreints

1. Aucune couleur en dur hors d'un jeton. Le plafond est à **1 765** et il est déjà dépassé d'un : rien de neuf n'entre.
2. Aucun `!important` neuf (**plafond 102** depuis le 01.10 ; un plafond ne remonte jamais derrière celui qui l'a fait descendre), aucun dégradé décoratif neuf (plafond 182), aucune ombre au-delà de `--sh-3`.
3. Aucun `outline:none` sans anneau de remplacement.
4. **Aucun `data-anker` déplacé ni renommé.** Ils portent les recettes de la clause 310, et quatre fenêtres écrivent des sondes dessus en ce moment. Redessiner, c'est changer la mise en page, pas les prises.

## 5 bis. Les classes sont des prises, elles aussi

L'interdit sur les `data-anker` ne suffit pas : **les recettes de la campagne visent encore des CLASSES**. Le tour en cours vient d'échouer sur `.uk-karte` et `.uk-empty` de l'écran Unterkünfte, pour cette seule raison.

Mesuré le 01.10 sur `scripts/v10/schirm/proben/` : **948 classes** sont visées par au moins une sonde, et les plus visées sont exactement celles qu'un redessin touche en premier.

| classe | sondes qui la visent |
|---|---|
| `.sec` | 147 |
| `.sec-t` | 143 |
| `.modal-bg` | 141 |
| `.kf-item` | 137 |
| `.inp` | 136 |
| `.btn-prim` | 128 |
| `.tbl` | 114 |
| `.wchip` | 82 |

**La règle**, avant de renommer ou de retirer une classe :

```bash
grep -rl "\.ma-classe" scripts/v10/schirm/proben/
```

Si une sonde la vise, **la classe reste**, ou la sonde est corrigée dans le MÊME commit. Jamais dans un commit suivant : entre les deux, la campagne est rouge pour une raison qui n'est pas un défaut de l'app.

Et la nuance qui évite une peur inutile : **changer ce qu'une classe FAIT ne casse rien**. Poser un plancher sur `.fakt .sec-t` laisse les 143 sondes la trouver. C'est le NOM qui est une prise, pas la règle.

## 6. La preuve qu'un écran est fini

Un écran n'est pas redessiné tant que les points suivants ne sont pas rendus, dans **`docs/AUTOPILOT/REDESIGN-311/<écran>/avant/`** et **`…/apres/`** (tranché le 01.10 avec les fenêtres 1 et 2 ; les cinq écrans déjà rangés à plat restent tels quels).

Les fichiers gardent le nom que le script leur donne, `<écran>_<largeur>_<thème>.png` : il photographie en clair ET en sombre, donc **huit images par écran** et non quatre. Le script est `scripts/handbuch/revue-premium-30-09.mjs`, et sa commande :

```bash
JOSAN_URL=http://localhost:5173 JOSAN_BREITEN="1440x900,375x812" node scripts/handbuch/revue-premium-30-09.mjs docs/AUTOPILOT/REDESIGN-311/<ecran>/avant <ecran>
```

Il pose le masque des noms lui-même et refuse un cliché où un motif interdit reste visible : une image manquante se lit dans le registre avant d'être prise pour une panne.

1. Deux captures **avant**, à 1440 px et à 375 px.
2. Deux captures **après**, aux mêmes largeurs.
3. La page **rechargée à la largeur**, jamais seulement redimensionnée : une requête de média ne suit pas toujours un redimensionnement, et on mesure alors l'état de la largeur précédente.
4. **Deux mesures concordantes** par largeur. Une mesure seule attrape un à-coup de la machine.
5. Le balayage du conteneur **au pixel** quand le défaut peut vivre dans un intervalle : trois largeurs passent entre deux plages et ne voient rien. Cinq cents itérations coûtent moins qu'un redimensionnement.
6. Le compte des ancres **inchangé** avant et après.
7. **Aucun nom de personne réelle sur le cliché.** Voir ci-dessous : c'est une condition, pas une politesse.

Rien ne se dit beau sans avoir été regardé.

---

## 7. Le masque, avant chaque cliché

**Les données de démonstration portent des noms de personnes RÉELLES.** `src/lib/demoData.js` en contient cinq, et le 01.10.2026 une capture de la campagne les a montrés dans le tableau « Team des Tages ». La capture a été remplacée, mais **l'ancienne reste dans l'histoire du dépôt** : c'est précisément pour cela que la règle se pose avant le cliché et non après.

La règle des captures du 10.09 vaut donc **aussi en démonstration** : aucun nom ni téléphone de personne réelle, et les colonnes « Gemeldet als », « Abgerechnet als », « Aufenthalt » masquées.

**Le geste**, à poser dans la page par `javascript_tool`, **après chaque navigation et avant chaque cliché** (l'app re-rend ses nœuds, un masque posé une fois ne tient pas) : le contenu de `scripts/handbuch/maskieren-im-fenster.js`. Il rend le nombre de remplacements faits, et aussi ce qu'il a **cherché** : `gesucht` (combien de noms, de prénoms et de colonnes la liste porte), `gefunden` (combien de noms distincts il a rencontrés) et `stumm` (combien sont restés muets). **Zéro remplacement sur un écran qui montre des personnes est un signal**, pas un succès, et `gesucht: 5, gefunden: 0, stumm: 5` est la phrase qui le dit : le masque a cherché cinq noms et n'en a vu aucun, ce qui veut dire soit que l'écran n'était pas rendu, soit que la liste ne vaut plus pour ces données.

Trois limites écrites dans le fichier, et qu'il faut connaître avant de s'y fier :

1. Il vaut pour la **démonstration** (`?dev=dispo`) seulement. Sur des données de production la liste est fausse : il faut une autre source, ou **ne pas capturer**.
2. Il vide les colonnes par `visibility:hidden` et non `display:none`, pour que **la mise en page ne bouge pas** entre l'avant et l'après. Une colonne retirée décalerait tout et la comparaison ne vaudrait plus rien.
3. Il ne touche pas les **initiales des pastilles d'avatar** (« FN », « DH »). À juger écran par écran.

Et la liste des noms vient de `src/lib/demoData.js` : elle se relit quand ce fichier change.

### Les trois sols, et ce que chacun exige

Le masque ne vaut pas partout, et savoir **sur quel sol on photographie** est la première question à se poser. Tranché le 01.10 :

| sol | ce qu'il porte | la règle |
|---|---|---|
| **Production** | des personnes réelles | **on ne capture JAMAIS** |
| **Démonstration** (`?dev=dispo`) | les cinq noms de `demoData.js`, **réels** | on masque, et le compteur doit être > 0 |
| **Staging de campagne** (VT2609) | M01 à M15, les chantiers B01 à B07, les clients : **tous fabriqués**, aucune personne n'existe | on capture **sans masque** |

Ce tableau a été écrit parce que le cas s'est présenté : sur le staging, le masque a rendu **zéro remplacement** devant une capture qui montrait deux noms. La septième preuve dit qu'un zéro est un signal, l'image a été écartée, et la question posée avant de ranger quoi que ce soit. **Un zéro reste un signal** : il veut dire « ou bien ce sol n'a pas de noms, ou bien le masque ne les connaît pas », et seule la réponse permet de ranger l'image.
