# La garde de provenance, éprouvée sur les deux sols

Ce qu'une preuve d'écran doit porter, selon la grille à trois barres tranchée
par le vérificateur d'avant-fonte :

| barre | sol | ce qui prouve |
|---|---|---|
| ① | source, ou Vite de développement non minifié | le marqueur de noms **avec son compte** |
| ② | `dist` construit — barre haute | le nom du **morceau d'entrée** `index-<empreinte>.js`, relevé sur ce qui est SERVI |
| ③ | `dist` construit — barre basse | les littéraux, avec mention obligatoire « preuve de **lignée**, pas d'identité », plus le morceau fouillé |

**Mes cinq lectures de la porte 3 sont en case ①** : un Vite de développement
servant de la source non minifiée. Le marqueur y est valide, relevé avec ses
comptes (`2/3/3/2`, identiques à ma source) par HTTP depuis l'origine même de
la page de mesure. Je n'ai jamais daté un bundle.

Ce document rend compte d'un essai que j'ai fait **en plus**, pour préparer les
passes à venir : construire un `dist`, le servir, et éprouver sur les deux sols
la garde `scripts/v10/lauf4/harmonie/paquet-servi.mjs` dans sa version corrigée
(tête de M3, `2bfcb709b`). Rien n'a été modifié : la garde a été recopiée hors
de sa voie pour l'essai, puis la copie supprimée.

## Ce qui marche, et bien

**La barre ② fonctionne.** Build frais, entrée `index-DOLlF2Re.js`, servi sur
un port local :

- avec la bonne entrée : `identite_ok: true`, « ENTREE CONCORDANTE : le serveur
  sert bien index-DOLlF2Re.js »
- avec une entrée inventée : `identite_ok: false`, « ENTREE DISCORDANTE […] Ce
  n'est pas le paquet annoncé », sortie 1

**La barre ③ fonctionne sur un dist**, et la fouille est transitive : 187
morceaux lus, 11,2 Mo, « ALLÉE AU BOUT du graphe des imports », les quatre
marqueurs vus, `ok: true`, sortie 0. Le quatrième piège (un littéral qui vit
hors du morceau d'entrée) est bien couvert.

**Et les deux défauts que j'avais signalés sont levés**, je le dis aussi
franchement que je les avais dits :

- le plantage sur un Vite de développement ne se reproduit plus — le balayage
  transitif a remplacé le chemin qui levait `TypeError: Cannot read properties
  of null` ;
- l'autocontrôle ne rend plus de vert à vide : il refuse désormais, sortie 1,
  avec « marqueurs inutilisables » quand il n'a pas de référence.

## DEUX DÉFAUTS QUI RESTENT, ET QUI VISENT LE SOL DES TROIS PASSES

Mesurés, tous les deux, sur la version corrigée.

### ① Un faux zéro sur un Vite de développement — il n'accuse plus en plantant, il accuse en parlant

Le même outil, le même arbre, la même minute, sur mes deux ports :

| sol | morceaux lus | marqueurs vus | `zero_fiable` | verdict |
|---|---|---|---|---|
| mon `dist` (port 5200) | **187** · 11 233 Ko | 4 sur 4 | `true` | « TOUS les marqueurs : le paquet servi est bâti d'une source aussi récente que celle d'ici », sortie **0** |
| mon **Vite dev** (port 5199) | **0** · 0 Ko | 0 | **`true`** | « AUCUN marqueur dans ce que le serveur sert, fouille allée au bout : le paquet est bâti d'une source qui ne les a pas (l'arbre de référence, ou plus ancien). **UNE MESURE FAITE ICI NE PROUVE RIEN DE CET ARBRE.** », sortie **1** |

C'est **le même arbre frais dans les deux cas**. Un `index.html` de Vite dev ne
nomme aucun `assets/*.js` — il nomme `/@vite/client` et un module `/src/…` —
donc le balayage ne lit **rien**, et le zéro qui en sort est déclaré **fiable**
(`zero_fiable: true`), avec la fouille annoncée « allée au bout » d'un graphe
vide.

**Une fenêtre qui lance la garde avant `chromium.launch`, comme la consigne le
demande, lirait donc que son propre arbre est périmé.** C'est exactement le
faux zéro que la correction visait, mais déplacé : il est réparé pour un dist,
il reste entier pour un serveur de développement — qui est le sol des trois
passes.

Correctif minimal proposé : quand aucun morceau n'a été lu parce qu'`index.html`
ne nomme aucun `assets/*.js`, le zéro n'est pas fiable, c'est un **sol qui
n'est pas celui du test**. `zero_fiable: false`, avec le motif : « aucun morceau
lu — c'est un serveur de développement, à dater par la SOURCE (barre ①) ».

### ② La barre haute ne peut pas passer seule

```js
const ok = calc.utilisable && vus.length > 0 && identite.ok !== false;
```

Dans le cloud il n'y a pas d'arbre de référence — c'est le cas exact d'une
fenêtre cloud, et la garde le dit elle-même très bien dans son motif. Donc
`calc.utilisable` est faux, donc **`ok` est faux et la sortie est 1, même quand
`identite_ok` vaut `true`.** Mesuré sur mon propre build, avec sa vraie
entrée :

```
"ok": false,
"entree_servie": "index-DOLlF2Re.js",
"identite": "ENTREE CONCORDANTE : le serveur sert bien index-DOLlF2Re.js.",
"identite_ok": true,
"marqueurs_utilisables": false,
```
sortie **1**.

La preuve d'**identité** — celle que la grille appelle la barre haute, la seule
qui prouve quelque chose dans le cloud — a passé, et la garde refuse quand
même, parce que la barre **basse** n'était pas applicable. Utilisée telle quelle
dans un script, elle bloque toute mesure cloud sur un paquet correctement
identifié.

Correctif minimal proposé, dans l'esprit du commentaire qui l'entoure
(« un “ok” exige les DEUX quand les deux sont demandés ») :

```js
const ok = identite.ok === true
  || (calc.utilisable && vus.length > 0 && identite.ok !== false);
```

Une entrée concordante suffit ; à défaut, on retombe sur les marqueurs.

> Ces deux correctifs ne sont pas posés : le fichier est dans la voie de M3,
> qui l'itère. Un fichier appartient à qui l'itère.

## Une note de méthode : « absente », « couverte », ou « pas encore née »

Le vérificateur demande qu'une ancre lue absente sous un voile soit dite
**couverte** et non absente. Je souscris, et j'ajoute une précision qui dit
pourquoi mes relevés ne peuvent pas confondre les deux :

**mes lectures comptent la présence dans le DOM**
(`document.querySelectorAll('[data-anker="…"]').length`), pas la visibilité.
Un voile ne peut donc **jamais** faire lire « absente » une ancre présente : il
n'empêche que les **clics**. C'est précisément ce qui s'est passé dans ma
première passe — elle est morte sur un clic bloqué, pas sur un compte nul.

Trois verdicts distincts, à ne pas mélanger :

- **absente** — l'ancre n'est pas dans le DOM et la source dit qu'elle devrait
  y être : c'est un défaut.
- **couverte** — elle est dans le DOM, mais un voile intercepte les clics. Mon
  compte la voit ; un pilote qui cliquerait ne l'atteindrait pas.
- **pas encore née** — elle est hors du DOM parce que sa condition de montage
  n'est pas remplie. C'est le cas des deux sous-ancres de la ligne 27
  (`.quellen` naît d'une source illisible, `.vorschlaege` d'une file non vide)
  et des zéros « avant le clic » des lignes 29 et 41. **Ce n'est pas un
  défaut, c'est la moitié utile de la preuve** : elle montre que l'ancre naît
  du geste au lieu de dormir dans la page.

## Et la consigne « jamais par le fond »

Le vérificateur pose qu'on referme un voile par son « × » et jamais par le
fond, « parce que sur certains modals le fond ferme et sur d'autres non, et un
geste qui marche parfois n'est pas un geste ». C'est juste comme **défaut
aveugle**, et je l'adopte : le « × » d'abord.

Mais le catalogue des voiles mesure une exception qu'il faut connaître, sinon
la consigne devient inapplicable : **les six ancres-panneaux n'ont ni croix ni
Échap.** Pour `plan.import-vorschau`, `plan.schicht-detail`, `kette.fenster`
et les trois `wochenplan.*-bogen`, le clic sur le fond est la **seule** porte
neutre, et ce fond **est l'ancre elle-même**.

La règle qui se tient, pour ces six : **ne pas chercher à les refermer du
tout.** Leur présence vaut constat — elles ne sont ni bouton, ni lien, ni
champ — et on quitte l'écran par le menu plutôt qu'en refermant le voile. Un
« × » qu'on n'a pas ne se remplace pas par un fond qu'on a interdit.
