# VÉRIFICATION DES TRAINS 23, 24 ET 25 DANS CE QUI EST SERVI

Demandée par le propriétaire. Mesurée depuis la fenêtre de pose cloud, en **lecture
seule**, aux deux mondes. Aucun compte applicatif n'a été ouvert.
État servi au moment de la mesure : le paquet du train 26
(`index-DfuFB3rB.js`, md5 `f9879dfc38c6f9aa96758d8a1f9c1096`, identique
staging / production).

---

## 1. CE QUE CHAQUE TRAIN A RÉELLEMENT EMBARQUÉ

C'est la première question, et elle décide de ce qui est vérifiable.
`git diff <assise> <tête> -- src/`, hors `__tests__` :

| train | assise → tête | embarqué |
|---|---|---|
| **23** | `956b0da6b` → `0b36408ba` | **RIEN** |
| **24** | `0b36408ba` → `5037cec25` | `gate-sweep.json` 5/5 · `azk.js` +11 · `sonderfall.js` +7 |
| **25** | `5037cec25` → `d413c4d18` | **RIEN** |

⇒ **Les trains 23 et 25 ne peuvent pas être vérifiés par le paquet**, et ce
n'est pas un manque de preuve : c'est une propriété de ces trains. Ils n'ont
envoyé aucun octet au navigateur. Leur pose ne se prouve que par la **Version
ID** et le **témoin** (train 25 : `a744c5ec-…` staging / `8b45143e-…` production,
témoin `d413c4d18` à 14:30:55.186Z — relevés par « UVA deployer », §F.3 de
`POSE-TRAIN-25.md`).

## 2. LIGNÉE — les trois sont sous ce qui est servi

```
0b36408ba (23) ancêtre de 16d213db53 : OUI
5037cec25 (24) ancêtre de 16d213db53 : OUI
d413c4d18 (25) ancêtre de 16d213db53 : OUI
```
Le paquet servi est bâti sur une tête qui contient les trois. Pour 23 et 25,
c'est tout ce que l'on peut dire, et c'est suffisant : ils n'ont rien d'autre
à montrer.

## 3. TRAIN 24 — le marqueur de paquet, toujours là

Chaîne remontée sans supposer aucun nom : HTML → `index-DfuFB3rB.js` →
`App-CJu_49VK.js` → `DiagnoseView-Cvz6enrJ.js`.

| littéral | staging | production |
|---|---|---|
| `2026-10-25T10:26:28.082Z` (train 24) | **1** | **1** |
| `2026-10-25T08:12:41.402Z` (assise 23) | **0** | **0** |

## 4. TRAIN 24 — LE CORRECTIF LUI-MÊME EST DANS LE CODE SERVI

L'en-tête du train disait que ce correctif ne pouvait **pas** se prouver au
paquet : les quatre ajouts sont `grund: <variable>`, donc aucun littéral neuf,
et les commentaires ne survivent pas à la minification. **C'est vrai d'un
littéral, pas d'une forme.** Le minifieur conserve les clés d'objet, et le
correctif en insère une :

```
avant  …nachher:T.grund,          details:{tag:b,grund:T.grund,…}
après  …nachher:T.grund,grund:T.grund,details:{tag:b,grund:T.grund,…}
                        ^^^^^^^^^^^^^
```

**Motif discriminant : `,grund:` (virgule = clé d'objet) avant `details:`.**

### L'instrument a d'abord été faux, et seul le témoin négatif l'a dit

Ma première version cherchait `grund:` sans la virgule. Elle rendait **PRESENT
sur le build d'avant** pour `lohn_sonderfall_gesetzt` — un faux positif venu
d'un **ternaire** : `vorher:w?w.grund:null` contient `grund:` à cause du `:` du
`?:`. Sans témoin négatif, j'aurais publié « correctif présent aux 4 portes »
avec un instrument qui dit PRESENT sur du code qui ne l'a pas.

Instrument corrigé et éprouvé **dans les deux sens** :

| | `azk_…_gesetzt` | `azk_…_zurueckgenommen` | `lohn_sonderfall_gesetzt` | `…_aufgehoben` |
|---|---|---|---|---|
| build train 23 (avant) | ABSENT | ABSENT | ABSENT | ABSENT |
| build train 24 (après) | PRESENT | PRESENT | PRESENT | PRESENT |

### Le verdict, sur ce qui est servi

| | staging | production |
|---|---|---|
| `azk_korrektur_gesetzt` | **PRESENT** | **PRESENT** |
| `azk_korrektur_zurueckgenommen` | **PRESENT** | **PRESENT** |
| `lohn_sonderfall_gesetzt` | **PRESENT** | **PRESENT** |
| `lohn_sonderfall_aufgehoben` | **PRESENT** | **PRESENT** |

⇒ **Le correctif du train 24 est dans le code que les deux mondes exécutent, aux
quatre portes.**

## 5. CE QUE CECI NE DIT PAS

Ce n'est **pas** l'A/B de comportement, et je ne le présente pas comme tel.
Il est prouvé que le code corrigé est livré et exécuté par les deux mondes ;
il n'est pas prouvé que, lors d'un geste réel, la valeur arrive non vide dans
la colonne et s'affiche. Ce qui reste à voir :

- la ligne `💬` au Verlauf (`VerlaufView.jsx:574`, sous `{e.grund && …}`) ;
- la colonne « Grund » à l'export CSV (`csv.js:37-38`, index 7) ;
- **par CODE D'ACTION, jamais par domaine** — `azk_korrektur` nu (l'autre
  écrivain, `NachweisTab.jsx:168-174`) porte `💬` des deux côtés et doit rester
  stable ; **comparé en égalité exacte**, puisqu'il est préfixe des deux codes
  corrigés.

Cela demande un compte applicatif. `PERIMETRES-SIM5.md` n'en attribue aucun à
une fenêtre de pose, et CONSIGNES §4 interdit d'en ouvrir un hors liste même
pour vérifier. **Aucun compte n'a été ouvert.**

Ce qui a changé malgré tout : le doute qui restait depuis 12:10 — « le correctif
est-il seulement en ligne ? » — est **levé**. Ce qui reste est plus étroit : le
geste n'a pas encore été joué.
