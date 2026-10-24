# RENDU — lots #10 (geldMeldung) et #15 (banc GRID ↔ catalogue)

Canal de secours : `send_message` vers la coordinatrice est refusé par le
serveur (`elevated_session_untrusted_device` — la session nommée exige la
preuve d'un appareil de confiance). Rien n'a été envoyé. D'où ce fichier.

## Têtes

| Lot | Branche | Tête |
|---|---|---|
| #10 geldMeldung | `t10-geld-meldung` | `8b8d4000` |
| #15 banc GRID ↔ catalogue | `t10-lnw-grid-banc` | `b286f43a` |

Les deux branches partent de `09aa18e9` (TRAIN 8). `t10-geld-meldung` porte en
plus le banc rouge `af2e14d0e`, vérifié rouge sur place (7 rouges, 1 vert)
avant correction.

## Chemins réels ≠ chemins de l'étape

L'étape citait deux chemins qui n'existent pas dans l'arbre. Mesuré :

* `excel.js` est `src/lib/excel.js` (pas `src/modules/lohn/excel.js`) — c'est
  aussi ce que le banc rouge importe (`../lib/excel.js`), donc la mesure et le
  banc concordent ;
* `nachweisPdf.js` est `src/modules/lohn/nachweisPdf.js` (pas
  `src/modules/ln/nachweisPdf.js`). La GRID y est bien lignes 75-80.

## #10 — ce qui a été fait

* `src/lib/excel.js` : `geldMeldung` posée **après la dernière ligne** du
  fichier (33+/0−). Suit le patron de `zeitraumMeldung`, avec deux écarts
  imposés par la donnée : le drapeau d'argent est une **liste** (netto,
  brutto, encaissé, ouvert peuvent manquer sur une même facture) donc on
  compte les **cellules** et non les lignes ; et la cellule est nommée avec sa
  **feuille**, sinon « E8 » n'est pas trouvable dans un classeur à douze mois.
  Rend `""` quand il n'y a rien à dire. Plafond à six cellules nommées, le
  compte restant juste.
* `src/legacy/App.jsx` : **2 lignes étendues sur place** (2+/2−), 22593 lignes
  avant comme après. L'avis est posé à côté de `zeitraumMeldung`, même endroit.
* `src/i18n.auto.js` : la clé dans les cinq blocs (fr, en, tr, pl, ro).
* Banc `sim5-geld-meldung` : 8 verts (les 7 rouges levés).

## #10 — LE REMPLACEMENT 1+/1− DANS UN BANC EXISTANT (ce que tu demandes)

Fichier : `src/__tests__/sim5-a18-rechnungsausgang-v3-import.test.js`, ligne
478. **Clause touchée, une seule :**

```js
// avant
.toContain('{leseWorkbook,parseRegister,zeitraumMeldung}=await import("../lib/excel.js")');
// après
.toMatch(/\{leseWorkbook,parseRegister,zeitraumMeldung[,}].*=await import\("\.\.\/lib\/excel\.js"\)/);
```

**Pourquoi il a fallu y toucher.** Les deux bancs épinglent la **même ligne**
de `App.jsx` (17257) et leurs deux épingles sont **incompatibles comme
sous-chaînes** :

* A18 exigeait la sous-chaîne `parseRegister,zeitraumMeldung}` — donc
  l'accolade **fermante** collée à `zeitraumMeldung` ;
* le banc #10 (écrit avant moi, commit `af2e14d0e`) exige
  `parseRegister,zeitraumMeldung,geldMeldung}`.

Aucune ligne ne peut satisfaire les deux. Il fallait donc qu'une des deux
cède — ce n'est pas un contournement de confort.

**Pourquoi détendre A18 plutôt que réécrire le banc #10.** L'épingle d'A18
sur-spécifiait : A18 garde que l'import est **étendu sur place** et non
inséré (son propre commentaire dit « l'import du lecteur, etendu sur place »,
et A18 avait elle-même étendu cette ligne de la même façon). Une liste de
destructuration est par construction extensible : l'accolade fermante n'est
pas le fait gardé, c'est un détail de la forme du jour. La version détendue
affirme toujours **les deux mêmes faits** : la liste commence bien par
`leseWorkbook,parseRegister,zeitraumMeldung` (donc rien n'a été réordonné ni
remplacé), et elle vient bien de `await import("../lib/excel.js")`. La classe
`[,}]` est le seul assouplissement : la liste peut se terminer là, ou
continuer.

**Ce qui n'a PAS été touché dans A18** — ses gardes structurelles tiennent
toutes :

* `expect(APP.split("\n").length).toBe(22594)` — le nombre de lignes ;
* la regex de la ligne 17263, intacte : elle exige toujours que la ligne
  **finisse** par `);const zm=zeitraumMeldung(rows);if(zm)toast(zm,"warn");}`.
  C'est pour cela que `gm` est posé **avant** `zm` et non après ;
* `expect(l.filter(x => x.includes("zeitraumMeldung")).length).toBe(2)` —
  « deux lignes touchées dans la coque, pas une de plus ».

Aucun autre banc n'a été retouché, nulle part, et aucune assertion n'a été
supprimée ni passée en `skip`.

## #10 — l'autre écart : i18n.auto.js en +5/−0

Cinq lignes **ajoutées**, aucune remplacée, donc `wc -l` bouge de +5. Ce n'est
pas un choix de confort : le banc de garde `i18n.doublons` relit
`src/i18n.auto.js` **ligne par ligne** (`RE_KEY`, indentation de quatre
espaces, une paire clé/valeur par ligne). La forme compacte — la clé neuve
collée en fin de la ligne existante, `wc -l` invariant — a été **essayée
d'abord** : elle fait compter à `i18n.doublons` « écrites ≠ chargées » et le
rougit. La règle « remplacement 1:1 » et ce banc ne peuvent pas tenir
ensemble dans ce fichier ; le banc tranche. Une clé par ligne.

## #15 — VERT, et c'est le résultat (pas un banc complaisant)

GRID (`src/modules/lohn/nachweisPdf.js`:75-80) et `FUNKTIONS_KATALOG`
(`src/lib/funktionen.js`) disent **exactement les mêmes treize codes**, à la
cellule près :

```
100 150 175 200 225 250 275 300 325 350 375 400 425
```

**LES WARN QUE TU DEMANDES : il n'y en a AUCUN.** La liste « codes du
catalogue absents de la GRID » est **vide** — les treize codes du catalogue
sont tous dans le gabarit. Le canal d'avertissement n'est donc pas une
excuse pour un écart que j'aurais toléré : il n'y a pas d'écart. Il existe
pour l'avenir, parce qu'une fonction **de la maison** (`setEigeneFunktionen`,
14.09) est par construction absente du gabarit écrit — `damierGitter` la pose
à l'exécution dans une case libre. Un tel code ne doit donc jamais rougir ce
banc ; il sort en avertissement dans le message d'assertion.

Le banc ne casse que dans **un** sens : si la GRID cite un code **inconnu**
du catalogue — le jour où un code officiel est renommé ou retiré et où le PDF
que Wilfrid signe imprimerait une colonne morte.

**Contre-épreuve (hors commit, arbre rendu propre ensuite).** Pour prouver
que le vert n'est pas un vert à vide, un « 175 » du gabarit a été remplacé
par « 999 » : deux assertions rougissent en **nommant 999**, et l'écart
inverse (175, devenu absent du gabarit) sort bien en **AVERTISSEMENT** et non
en rouge. Le fichier de production a été restauré immédiatement ; `git status`
propre, rien de cette contre-épreuve n'est commité.

Lecture de la GRID : elle n'est pas exportée et ne l'a pas été pour le banc.
Elle est lue par sa seule porte publique, `damierGitter([])`, qui rend le
gabarit à la cellule près (« (offen) » vidée, aucune fonction maison ajoutée).

Banc `sim5-lnw-grid-katalog` : 4 verts. **Aucun fichier de production touché**
par ce lot.

## Contrôles

* **#10, bancs voisins des trois fichiers touchés** : `i18n.doublons`,
  `i18n.coverage`, `i18n.logik`, `i18n-tardif`, `sim5-a18`, `excel-import`
  (×2), `v10-register`, `audit.kraftstoff.geld`, `urlaubkonto-register`,
  plus le mien → **152 verts, 0 rouge**.
* **Suite complète** : lancée sur demande expresse de l'utilisateur (elle
  n'était pas dans mon étape), branche par branche. Résultat à suivre dans ce
  fichier.
* Aucun artefact fabriqué commité ; pas de `font-weight:900` littéral ni de
  couleur en dur (vérifié sur le diff) ; `v2-socle` et la production jamais
  touchées.
