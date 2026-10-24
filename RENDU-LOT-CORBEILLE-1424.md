# RENDU — LOT CORBEILLE 1424

**Branche** `lot-corbeille-1424` · **base** `origin/pose-train11` **404554663**
(la fenêtre de pose) · ordre nominatif de Wilfrid du 24.10 : « oui pour le lot corbeille ».

> Ce rendu ne s'appelle pas `RENDU.md` : ce fichier existe déjà sur cette base et porte le
> rendu d'un AUTRE lot (greffe `kw44-releve` / `greffe-planstille`, 615 lignes, avec ses cinq
> questions ouvertes à la coordination). Je ne l'écrase pas.

---

## 0. UN POINT À TRANCHER PAR LA COORDINATION, D'ABORD : LA BASE

Mon brief dit « part dans le prochain train via POSE », et la règle du lot dit de partir de
`origin/v2-socle`. **Le fait n'existe pas sur `v2-socle`.** Mesuré :

| | `origin/v2-socle` **71d168f34** | `origin/pose-train11` **404554663** |
|---|---|---|
| `99af3856b` (commit de Wilfrid du 22.10) est un ancêtre ? | **NON** | OUI |
| `verweigertBeiseitelegen` dans le dépôt | **0 occurrence** | définie, `storage.js:2163` |
| `src/lib/storage.js:1424` | `if(!netzFehler)netzFehler=key;` (S89) | la ligne de Wilfrid |

`git branch -a --contains 99af3856b` ne rend que `pose-train11`. `v2-socle` est un ancêtre de
`pose-train11` (199 commits de retard, zéro divergence). **J'ai donc travaillé sur
`origin/pose-train11`**, seule base où la ligne 1424 existe.

### L'ESSAI SUR `v2-socle`, DEMANDÉ POUR TRANCHER — mesuré en arbre de travail séparé

**① Les 44 bancs rejoués sur `v2-socle` nu (71d168f34)** : le jeu n'y est que de **43
fichiers**, parce que **`src/__tests__/urgence-2210-nichts-wartet-auf-ok.test.js` — le banc
canonique de l'ordre du 22.10 — N'EXISTE PAS sur `v2-socle`.** (`git cat-file -e` : ABSENT.
Les deux autres bancs du lot y sont.) Résultat : **43 fichiers · 513 / 513 verts · 0 rouge.**
Les 17 essais qui manquent par rapport aux 530 de la fenêtre de pose sont exactement ceux de
ce banc absent. **Il n'y a donc rien à trancher sur ces chiffres : le comportement que mon
lot corrige n'est pas encore écrit sur `v2-socle`, ni en code ni en banc.**

**② Le lot cherry-piqué sur `v2-socle`** : `git cherry-pick 0c7841266` → **échec**, quatre
conflits — `src/lib/storage.js` (UU), `sim5-t5-refus-muet-beim-nachsenden` (UU),
`sim5-t6s-refus-ist-kein-konflikt` (UU), et `urgence-2210-nichts-wartet-auf-ok` en **DU**
(supprimé chez nous, modifié chez eux : le fichier n'y est pas). Et ce ne serait pas
réparable à la main : les cinq fonctions sur lesquelles ma ligne s'appuie ont **0 occurrence**
dans `src/lib/storage.js` sur `v2-socle` — `ausstandSelbstErledigen`,
`verweigertBeiseitelegen`, `dreiWegeZusammenfuehren`, `ausstandBasisMerken`,
`ausstandAutomatischSpur`. Ma l.1421 y appellerait du vide.

**③ Et le commit de Wilfrid lui-même ne s'y greffe pas non plus** : `git cherry-pick
99af3856b` sur `v2-socle` → **3 conflits** (`src/lib/storage.js`,
`src/components/OfflineLeiste.jsx`, `docs/.../LIENS-PLAN.json`). Le travail du 22.10 est
arrivé au dépôt par la lignée `pose-train11` et sa fusion, pas par un commit isolé reportable.

**→ Tranché : ce lot ne peut partir que par la fenêtre de pose.** Il se greffe sur
`origin/pose-train11` (sa base exacte, donc greffe triviale). Si le train 12 repart de
`v2-socle` **sans** `pose-train11`, il ne faut pas essayer d'y porter ce lot : il faudrait
d'abord y porter `99af3856b`, et ce n'est plus mon lot. **Rien à décider de mon côté — c'est
l'ordre des trains qui tranche.**

---

## 1. L'HISTOIRE DES DEUX LIGNES — deux correctifs justes, deux bases qui ne se voyaient pas

**`src/lib/storage.js:1424`** — `99af3856b`, **Wilfrid, 22.10 10:18**, « … le refus de droit va
a la corbeille … ». Au rejeu de la file (`ausstandSendenIntern`), un refus de droit part à la
corbeille : `ausstandSelbstErledigen(key,{...o[key],grund:"verweigert"},{schonAbgelehnt:true})`
→ `verweigertBeiseitelegen` (`storage.js:2163`) → entrée au `ausstand:papierkorb` avec
`verworfenGrund:"Vom Server abgelehnt (keine Berechtigung) — automatisch beiseitegelegt"`,
sortie de file, `basisVergessen`, spure **`ausstand_automatisch_beiseitegelegt`**
(`details:{ursache:"verweigert"}`). `schonAbgelehnt` = **pas de retentative** : le serveur
vient de dire NON, on ne le redemande pas dans la même seconde. La retentative unique que
documente `ausstandSelbstErledigen` appartient à l'AUTRE porte d'entrée (la l.1351).

**`src/lib/storage.js:1421`** — `f0624b714`, **SIM5 train 5, 23.10 12:54**,
`ABW-REFUS-MUET-NACHSENDEN-01`. **Sa raison d'être est légitime et devait survivre** : sur SA
base, un refus essuyé au rejeu tombait dans « toujours hors ligne : on garde, on réessaiera »,
gardait le motif `netz` (donc `wartetAufBestaetigung:false`, donc muet en ligne depuis l'ordre
du 16.10) et `automatischSenden` le renvoyait **toutes les dix secondes, refusé, sans un mot**.
Mesuré : `git merge-base --is-ancestor 99af3856b f0624b714` → **NON**. La fenêtre SIM5 ne
voyait pas le commit de Wilfrid ; à la l.1424 de sa base il n'y avait que la ligne de S89. Les
deux lignes se sont rencontrées à la fusion, trois lignes l'une au-dessus de l'autre. **La
première `continue`.**

**→ Depuis le 23.10 12:54, la ligne de Wilfrid est du code mort.**

---

## 2. BANC ROUGE D'ABORD, ET LA MESURE CHIFFRÉE

### 2a. Le témoin de mutation (la preuve que la ligne ne tourne pas)

`throw new Error(...)` planté dans `storage.js:1424`, tête `404554663` intacte :

| | avant le lot | après le lot |
|---|---|---|
| bancs storage/ausstand/korb (44 fichiers) | **532 verts / 0 rouge** | 6 **ROUGES** |
| dont `urgence-2210-nichts-wartet-auf-ok` | 17/17 verts | rouge (④bis) |
| dont `sim5-t5-refus-muet-beim-nachsenden` | 11/11 verts | 5 rouges |

**530 essais sur 530 restaient verts avec un `throw` dans la ligne.** Y compris le banc
canonique de Wilfrid : sa clause ④ entre par `sSet`, donc l'entrée est déjà garée sous un
`HALTEGRUND` et c'est le chemin de **`storage.js:1351`** qui la règle — le corps de la boucle
n'est jamais atteint.

### 2b. NON, la l.1351 ne rend PAS le même résultat observable. Quatre écarts mesurés.

Cas qui atteint le corps de la boucle : saisie du tunnel (motif `netz`) refusée au RETOUR du
réseau. Mesure tour par tour, sur `404554663` :

| tour | envois serveur | `zurueckgehalten` | `abbruchGrund` | en file | à la corbeille |
|---|---|---|---|---|---|
| 1 | 1 | **1** | **`"verweigert"`** | 1 (`verweigert`) | **0** |
| 2 | **1** | 0 | `null` | 0 | 1 |
| 3-4 | 0 | 0 | `null` | 0 | 1 |

Le geste écrit par Wilfrid rend, **au tour 1** : 1 envoi, `zurueckgehalten` **0**,
`abbruchGrund` **`null`**, file vide, **1** entrée corbeille.

Les quatre écarts : (i) corbeille au tour **2** au lieu du tour **1** ; (ii) **2** envois au
serveur au lieu de **1** — le second redemande à un serveur qui vient de refuser, ce que
`schonAbgelehnt` existe pour empêcher ; (iii) `zurueckgehalten` **1** au lieu de **0** ;
(iv) `abbruchGrund "verweigert"` au lieu de `null` — donc une ligne `ausstand_abbruch` au
Verlauf, **une coupure annoncée pour une saisie que la file règle elle-même**, exactement ce
que la ronde S41 interdit (« l'alarme criait sur un fait qui n'avait pas eu lieu »). Le
commentaire de `storage.js:1442` énumère d'ailleurs `sitzung_tot | kollision | netz | null` —
pas `verweigert`.

### 2c. La clause neuve, rouge d'abord

`src/__tests__/urgence-2210-nichts-wartet-auf-ok.test.js` — **④bis** « le refus qui tombe AU
REJEU (la file portait « netz ») : corbeille au MÊME tour, sans retenue ni coupure annoncée ».

Rouge sur `404554663` : **17 verts / 1 rouge (18)** —
`AssertionError: à la corbeille dès CE tour-ci: expected [] to include 'state:fahrzeugliste'`.

---

## 3. LA CORRECTION — 1:1, et la raison d'être du `continue` intacte

`git diff -U0 -- src/lib/storage.js` :

```
@@ -1421 +1421 @@   (la ligne de SIM5, remplacée ligne pour ligne)
@@ -1424 +1424 @@   (la ligne de Wilfrid, rendue à S89 : `if(!netzFehler)netzFehler=key;`)
@@ -2261,0 +2262,47 @@   (l'explication, en fin de fichier — aucune ligne déplacée)
```

**Le compte de lignes du fichier avant l'ajout final est inchangé.** Aucune citation
`path:line` du dépôt ne bouge (`HERITAGE-LAUF-4.json` cite `storage.js:1449` et `:1458`, tous
deux en amont de l'ajout).

La l.1421 porte désormais **le geste de Wilfrid d'abord**, et ne retombe sur **celui de SIM5
que si la mise de côté n'aboutit pas** — `korbSchreiben` rend `false` (disque plein), le pas
est figé et `mitFrist` rend « offen », ou ça jette. Alors, et alors seulement : motif
`verweigert`, comptée retenue, arrêt nommé, la ligne au journal. **La raison d'être du
`continue` est bornée au seul cas qui lui reste** — et elle est mesurée (clause neuve du
disque plein, ci-dessous). **Une seule entrée corbeille dans tous les cas** : le geste n'est
pas doublé (asserté `toHaveLength(1)` dans quatre clauses).

### Les bancs recalés, et pourquoi ce n'est pas un chiffre remonté

Trois clauses épinglaient **l'état intermédiaire du code mort** — la saisie retenue un tour
avant que la l.1351 ne la mette de côté au tour suivant. Elles contredisaient leur propre
en-tête : la re-visée du 24.10 de `sim5-t5` dit déjà « un refus de droit au rejeu ne RESTE
plus en file à attendre un geste — il est mis de côté, À LA CORBEILLE … l'ancien (« RETENUE +
bandeau ») était celui d'avant la règle », et son commentaire l.132-134 créditait nommément
« l.1424 met de côté » — une ligne qui ne tournait pas. Elles sont **réécrites sur la propriété**
(le sort : corbeille pour un refus, fusion-et-repart pour une collision), pas rafistolées :

- `sim5-t5-refus-muet-beim-nachsenden` : les 3 cas de refus (403+42501, 42501 nu, « Keine
  Berechtigung ») et la saisie relâchée mesurent la corbeille **au même tour**, retenue 0,
  `abbruchGrund null`, **1** envoi (delta), **1** entrée corbeille. **+ une clause neuve** :
  « la corbeille impossible (disque plein) : LE FILET de la l.1421 tient — motif, retenue,
  arrêt nommé » (`localStorage.setItem` qui jette sur `ausstand:papierkorb`).
- `sim5-t6s-refus-ist-kein-konflikt` ⑤ : son sujet (un refus RLS n'est pas une collision) est
  mesuré par le **sort** — corbeille, `gesendet:0` — au lieu de `abbruchGrund`.

---

## 4. REJEU — les chiffres

| banc | avant (404554663) | après |
|---|---|---|
| `src/__tests__/urgence-2210-nichts-wartet-auf-ok.test.js` | 17 verts + **1 rouge** (④bis) | **18 / 18 verts** |
| `src/lib/__tests__/sim5-t5-refus-muet-beim-nachsenden.test.js` | 11 / 11 | **12 / 12 verts** |
| `src/lib/__tests__/sim5-t6s-refus-ist-kein-konflikt.test.js` | 11 / 11 | **11 / 11 verts** |
| **les 44 bancs storage / ausstand / korb** | 530 (clause neuve absente) | **44 fichiers · 532 / 532 verts · 0 rouge** |

Témoin de mutation **après** : un `throw` dans le geste rétabli de la l.1421 fait tomber
**6 clauses** (④bis + 5 de `sim5-t5`) — la ligne est vivante, elle ne l'était pas.

`npx eslint` sur les quatre fichiers : **0**. `npx vite build` : **réussi** (le seul
avertissement, `INEFFECTIVE_DYNAMIC_IMPORT` sur `modules/chat/logic.js`, est antérieur).

**Aucune suite complète jouée.** Le jeu est : les 44 bancs qui touchent
`storage` / `ausstand` / `korb` (sélection mesurée :
`grep -rln "ausstandSenden\|verworfeneSchreibungen\|ausstehendeSchreibungen\|ausstandSelbstErledigen" src --include=*.test.js`).

---

## 5. CE QUE JE N'AI PAS TOUCHÉ

`src/legacy/App.jsx`, `styles.js` : intouchés. Aucun artefact fabriqué LAUF-4
(`LAUF-4/*.json`, `gate-sweep.json`) commis. Aucun SQL, aucun déploiement, aucune écriture sur
`v2-socle`. `RENDU.md` (le rendu d'un autre lot) intouché.

## 6. FICHIERS DE CE LOT

- `src/lib/storage.js` — l.1421 et l.1424 (1:1), + l'explication en fin de fichier
- `src/__tests__/urgence-2210-nichts-wartet-auf-ok.test.js` — clause **④bis**
- `src/lib/__tests__/sim5-t5-refus-muet-beim-nachsenden.test.js` — clauses recalées + clause du disque plein + `bloquiereKorb()` au harnais
- `src/lib/__tests__/sim5-t6s-refus-ist-kein-konflikt.test.js` — clause ⑤ recalée
- `RENDU-LOT-CORBEILLE-1424.md` — ce rendu
