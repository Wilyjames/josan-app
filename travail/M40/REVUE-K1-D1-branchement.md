# REVUE K1 — branchement de D1 (m10/d1-branchement-1206)

- **SHA relu : `f593f8841a`** (« M10 D1-branchement prêt », inbox/M3/20261206T054131Z ; message de M10 05:41Z). La base est la prod a436ae41f5 (D1), avec un merge de la prod **4673161e5a** (S80 / train28). Le verrou du journal indique un front prod 4673161e5a : il est contenu.
- Relectrice indépendante K1 : je n'ai écrit ni D1 ni son branchement. Rien n'a été corrigé ni poussé sur la branche relue.
- Commits : 658f1dae2b (composant et montages), dd11080b87 (bancs et garde ⑧), f593f8841a (merge de la prod, automatique, sans écart avec l'arbre de git).

## Verdict : **GO**

## Constats
**K1-BR-1 (OK) : périmètre.** Par rapport à la prod, 6 fichiers changent :
- AbrufVorschlaege.jsx (neuf) ;
- LvLosePanel.jsx : +1 import, `projekt` passé à LosBlock, +1 montage ;
- NachtragModellPanel.jsx : +1 import, +1 montage ;
- 2 bancs neufs ;
- la garde ⑧ du banc D1.
Il n'y a aucune migration, aucune edge, et aucun intouchable n'est touché (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, lohn.js). Les deux importeurs n'importent du module que `lnAbrufVorschlagAn`.

**K1-BR-2 (OK) : AUS = hier, à l'octet.**
- Les deux montages sont de la forme `… && lnAbrufVorschlagAn() && <AbrufVorschlaege …/>`. Clé AUS, rien n'est monté, et donc rien n'est lu : `useQuery(state:dokumente)` n'existe que dans le composant.
- Le seul autre changement est la prop `projekt` passée à LosBlock, qui ne touche pas le DOM.
- `lnAbrufVorschlagAn()` ne fait que lire `schalterAn(…) === true`, dans un try. Au chargement, le module ne déclare que des constantes gelées.
- Le banc D1 `ln-abruf-vorschlag-1204-aus` (md5 de l'écran d'hier) est vert sur la tête. Le banc neuf compare, clé AUS, le rendu avec documents au rendu sans documents : ils sont égaux à l'octet.

**K1-BR-3 (OK) : aucune écriture sans la Leitung.**
- Dans LvLosePanel, le montage est derrière `darf && projekt`. Dans NachtragModellPanel, il est **à l'intérieur du bloc `{darf && (() => …)}`** (vérifié dans le contexte, l.317-335), comme `LnErfassen`, le geste existant.
- « Übernehmen » ne passe que par la porte existante `onLos`, la même que « LN speichern ».
- Le banc neuf montre que, sans le droit de saisir (`darf = false`), rien n'est monté, même clé AN.

**K1-BR-4 (OK) : « Übernehmen » est idempotent.**
- `onLos(abrufHinzufuegen(abruf))` : appliqué deux fois au même Los, l'updater rend le Los tel quel (même LN-Nr.). Le banc d1-abruf-uebernehmen le prouve (`updater[0](los1)` est `los1`).
- Le bouton est désactivé pendant l'envoi (`laeuft`) et tant qu'aucune ligne n'a de position.
- Une ligne « zuzuordnen » ne part qu'avec une position choisie.
- Un LN retiré ou modifié après confirmation est signalé, et rien n'est envoyé.

**K1-BR-5 (OK) : aucun nom à l'écran.**
- L'écran montre le numéro de LN, les positions et leurs libellés du LV, les quantités, et des textes génériques (`GRUND_TEXT`, `QUELLE_TEXT`, `ABWEICHUNG_TEXT`), par exemple « Name fehlt: … ».
- `kandidat` et les clés de personne ne sont pas rendus.
- Le banc neuf vérifie l'absence des noms de la fixture.

**K1-BR-6 (OK, jugé comme demandé) : la garde ⑧ n'est PAS affaiblie.**
- Le but de la garde (« hors clé, aucun coût au rendu ») ne pouvait pas survivre tel quel à un branchement : par définition, il faut un importeur. La nouvelle forme reste fermée et exigeante :
  1. les importeurs du module forment une **liste fermée et exacte** de 3 fichiers (un importeur de plus fait tomber la garde) ;
  2. les utilisateurs du composant forment une liste fermée de 2 fichiers ;
  3. chacun ne monte le composant **qu'une seule fois, sur une ligne qui porte `lnAbrufVorschlagAn() && <AbrufVorschlaege`**.
- L'écran AUS reste prouvé à l'octet par le banc `-aus`, qui n'a pas changé. Aucune autre assertion du fichier ne change.
- Remarque (sans bloquer), pour renforcer encore : la garde pourrait aussi exiger que LvLosePanel et NachtragModellPanel n'importent **que** `lnAbrufVorschlagAn`. Aujourd'hui, un appel direct non gardé à `abrufVorschlaegeFuerProjekt` dans ces deux fichiers ne la ferait pas tomber. C'est le cas aujourd'hui de fait, mais rien ne le garde.

**K1-BR-7 (OK) : les 9 rouges sont ceux de la prod.**
- Sélection : 49 fichiers (bancs du delta, tout banc qui cite LvLosePanel, NachtragModellPanel, lnAbrufTabelle ou AbrufVorschlaege, bancs Offenbach et lnVersand, t12).
- Résultat sur la tête : 9 rouges (offenbach-tracker-1204-defauts D1, D2b, D6a, D6b ; offenbach-mail-1204-defauts-pglite ×3 ; -defauts-schirm ×2), plus 17 « expected fail ».
- **Sur la prod pure 4673161e5a, les 47 fichiers présents donnent exactement les mêmes 9 noms, en UTC et en Berlin.**
- Remarque : la spécification « DÉFAUT D1 — le LN libéré n'apparaît pas dans la saisie LN du Los » reste rouge, ce qui est normal avec la clé AUS par défaut. Elle décrit l'état que la clé corrige. Après l'allumage, il faudra la faire suivre la clé, par décision écrite, plutôt que de la laisser rouge.

## Bancs K1 sur f593f8841a (`--maxWorkers=1`, UTC PUIS Europe/Berlin ; variables factices, `BANK_TMP` dans le scratchpad)
- 49 fichiers : **496 verts, 17 expected fail, 9 rouges (= prod) en UTC ; les mêmes chiffres en Berlin**. Sur la prod : 484 verts + 17 + 9, dans les deux fuseaux.
- kontrollen --pruefen : rc 0 en UTC et en Berlin.
- db-manifest vergleich : **0 écart** (3249 acceptés).
- Build D70 : **140 assets** (MAX tenu), 0 sous-domaine de projet dans dist/ ; dist/ supprimé, jamais commité.
- Non fait par K1 : la porte visuelle (390 et 1280, clair et sombre, « premium »). Elle reste à faire avant l'allumage, comme le prévoit M10.

## Pose et clé
Front seul. La clé `projekte:ln_abruf_vorschlag_1204` reste AUS à la pose. Elle s'allume après la porte visuelle, par M3.

## Addendum K1 (06.12 06:20Z) : b1c6b3558d, remarque de K1-BR-6 appliquée
- Un seul commit, sur un seul banc (`ln-abruf-vorschlag-1204.test.js`, +3 lignes, aucune retirée). La garde ⑧ exige en plus que LvLosePanel et NachtragModellPanel n'importent de `lnAbrufTabelle.js` **que** `lnAbrufVorschlagAn`. L'assertion devient plus forte. Aucun fichier source ne change par rapport à f593f8841a.
- Rejoué par K1 sur **b1c6b3558d** : le banc est vert en UTC et en Berlin.
- **Le GO tient pour b1c6b3558d**, qui devient la tête à poser.
