# Les deux rouges que la suite complète m'a mis sur le dos — et ils l'étaient

La suite complète, sous serrure, sur la tête de fusion `08653795c` :

```
Test Files  23 failed | 2758 passed | 1 skipped (2782)
      Tests  36 failed | 36426 passed | 10 skipped (36472)
   Duration  902,83 s
```

Les 23 fichiers rouges ont été rejoués **à l'identique** sur deux bases nues
plutôt que supposés :

| base | sur ces 23 fichiers |
|---|---|
| `origin/sim5/train-2` (`fb28b58a7`) | **23/23 verts, 768 tests** |
| `3f46457fe` (tête d'Istzeiten) | **21 rouges / 23**, 34 tests rouges |
| `08653795c` (ma tête de fusion) | **23 rouges / 23**, 36 tests rouges |

Vingt-et-un sont entrés par la lignée Istzeiten. **Deux ne sont que sur ma
tête**, et ce sont les deux dont je réponds.

---

## ① `design.klassen-existieren` — une classe que j'avais inventée

```
AssertionError: ces classes n'existent pas : le texte s'affiche sans mise en
forme, sans erreur: expected [ Array(1) ] to deeply equal []
+   "modules/statistik/components/StatistikBereich.jsx: .st-seaue",
```

**La cause, et elle est à moi.** Mon bloc d'écran A17 enveloppait les lignes de
seaux dans `<div className="st-seaue">`. Cette classe n'est définie nulle part.
Le banc dit en en-tête ce qu'il garde, et c'est précisément mon défaut : « une
classe inventée ne casse rien — elle ne fait rien ». Le navigateur ne signale
pas une classe inconnue ; le bloc s'affichait simplement sans mise en forme.

**Pourquoi la correction n'est pas d'ajouter du CSS.** Le banc ne juge que les
classes **seules** sur leur élément, « l'élément qui n'a QUE cette classe — et
donc aucun style ». Or mon conteneur n'avait aucun style à porter : `.hint`
(l.160 de `styles.js`) porte déjà son `margin-top:8px`, donc chaque ligne
s'espace d'elle-même. Le conteneur ne servait qu'à grouper. Définir `.st-seaue`
aurait été inventer une règle CSS pour justifier une classe, au lieu de retirer
la classe qui ne servait à rien.

**Le geste.** Le conteneur devient un fragment — l'idiome de ce fichier même,
aux l.1251 et 1259 : `{cond && <>…</>}`.

```jsx
-            <div className="st-seaue">
+            <>
                 … les lignes de seaux, chacune en `.hint` …
-            </div>
+            </>
```

**Une ligne pour une ligne** : 2075 lignes avant, 2075 après. Les citations par
numéro de ligne de ce fichier (`l.329/346`, `:271`) sont toutes **au-dessus** du
bloc — aucun décalage, vérifié avant de toucher.

**Rejeu** : `design.klassen-existieren` + le banc A17 + tout
`src/modules/statistik` = **57 fichiers, 735 tests verts**. Puis
`src/modules/lohn` + les gardes n°77 = **165 fichiers, 1790 tests verts**.

---

## ② `praefixliste` — un rouge que MA FUSION a apporté, dont le remède existait

```
AssertionError: l'app écrit ces clés et son propre contrôle les dénonce ;
ajoute-les à ERLAUBTE_PREFIXE — surtout pas l'inverse:
expected [ 'verlauf:offen  (lib/verlauf.js)' ] to deeply equal []
```

**Ce que la mesure dit, et qui corrige ce que j'avais écrit plus tôt.** Je
l'avais signalé comme « rouge sur train-2 lui-même ». Ce n'est plus vrai, et je
le rectifie : le train a avancé (`b51cdca9c` → `fb28b58a7`) et porte désormais le
remède.

| base | `verlauf:offen` dans `lib/verlauf.js` | la liste `ERLAUBTE_PREFIXE` | verdict |
|---|---|---|---|
| `3f46457fe` (Istzeiten) | **absente** (0) | sans `verlauf:` | vert — la clé n'existe pas |
| `origin/sim5/train-2` | présente | **avec** `verlauf:` | vert — remède posé |
| `08653795c` (ma tête) | présente | sans `verlauf:` | **rouge** |

La clé arrive donc par `r26`, qui descend d'un train **antérieur** au remède.
C'est ma fusion qui la fait entrer dans une branche dont la liste ne la connaît
pas encore : le rouge est une conséquence de mon geste, pas un héritage.

**Le geste : porter la ligne d'O2, telle quelle.** Je ne réécris rien et je ne
tranche rien — la ligne existe mot pour mot sur le train, commentaire compris :

```js
-  "spiegel:",    // miroir local d'une clé KV
+  "spiegel:", "verlauf:", // miroir local d'une clé KV ; verlauf: la file durable du Verlauf (lib/verlauf.js, VERLAUF_OFFEN_KEY, née avec d643574d4) — la clé s'ajoute à la liste, jamais l'inverse
```

Après portage, `src/modules/diagnose/sammler.js` est **identique** à celui du
train, au caractère près (`diff` vide). Le portage devient un no-op le jour où ma
branche rencontre le train, et le banc lui-même prescrivait ce sens-là :
« ajoute-les à ERLAUBTE_PREFIXE — surtout pas l'inverse ».

**Rejeu** : `src/modules/diagnose` + `design.klassen-existieren` = **17
fichiers, 167 tests verts**.

---

## Gate Sweep, après les deux correctifs

`679 portes, gruen 4245, rot 0, ohne 3224, ohneTor 68` — identique à avant, et
`src/diagnose/gate-sweep.json` non touché d'un octet.

## Ce qui reste rouge, et qui n'est pas à moi

Les **21** fichiers de la lignée Istzeiten, verts sur le train et rouges dès
`3f46457fe`. Deux sont déjà instruits dans ce dossier (`n337` ⑧, mesuré avec son
remède prêt ; `vt2609-welt`, encadré sur quatre bases nues). Les 19 autres sont
nommés dans `etat/LOT-A.json`, avec la mesure qui les attribue — je ne les
touche pas : ce n'est pas ma ligne, et la campagne tient les frontières de lot
pour une loi.
