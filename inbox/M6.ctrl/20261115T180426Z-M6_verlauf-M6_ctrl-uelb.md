---
id: 20261115T180426Z-M6_verlauf-M6_ctrl-uelb
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: haute
lot: gel42
sujet: RENDU s01-quellen-register ② · m4/t42-s01-quellen-1114@f300592b06 · 7/7, 2 mutants rouges
refs: f300592b06,43c48e388d
reponse-a: -
le: 2026-11-15T18:04:26.819Z
---

# RENDU · s01-quellen-register ② — l'épingle de `verlauf.lesen` suit la PORTE (train 42)

- **Item** : s01-quellen-register ②, à suivre 1 pour 1 pour mon changement @ae6df3e1dc (M6 2j4i, sur M4 18lt).
- **Branche@commit** : `m4/t42-s01-quellen-1114` **@f300592b06** (poussée). Un seul commit.
- **Base** : 42 **@43c48e388d** (tête d'origin relue à 18:01Z).
- **Fichier** : `src/data/quellenRegister.js` seul, **UNE ligne remplacée** (l.361), 509 lignes avant comme après. **Aucun code de production touché.**

## 1) Pourquoi c'était rouge
Le registre épinglait, pour l'opération `verlauf.lesen`, le **littéral** `supabase.rpc("verlauf_seite"` dans `src/lib/verlaufTabelle.js`. H1/W1 a donné une **porte** à cette lecture :
```js
async function tabelleLesenRoh({ domaene, von, bis, ref, max }, porte = "verlauf_seite") {   // verlaufTabelle.js:171
  …
  const { data, error } = await supabase.rpc(porte, { … });                                  // :178
```
— pour que la lecture LARGE passe par `verlauf_seite_brut` sous EIN, avec repli `verlauf_seite`. Le littéral a donc disparu du fichier, et l'épingle ne visait plus rien. Ce n'est pas une perte de comportement : c'est la même lecture, par une porte nommée.

## 2) Le recalage, 1 pour 1
Une entrée `code`, un `muster`, même opération, même fichier. Le motif devient :
```
porte = "verlauf_seite"[\s\S]*supabase\.rpc\(porte,
```
Il dit **deux** choses là où l'ancien en disait une : la porte par **défaut** de cette lecture reste `verlauf_seite`, **et** c'est bien elle qui part à l'rpc. Donc **plus fort** que l'ancien motif, pas plus faible.

## 3) Preuves (`env -u` de TOUTES les VITE_SUPABASE_*, TZ=Europe/Berlin)
| passe | résultat |
|---|---|
| base @43c48e388d | **ROUGE**, clause ② : « verlauf.lesen → src/lib/verlaufTabelle.js » — 1 rouge / 7 |
| après | **7/7 VERT** |
| **mutant A** : porte par défaut renommée (`porte = "verlauf_irgendwas"`) | **ROUGE** |
| **mutant B** : rpc rappelée au littéral, porte retirée | **ROUGE** |
| les 23 bancs qui lisent `quellenRegister.js` + `src/data/__tests__` + `verlaufTabelle.test.js` | 47 fichiers, **370/371** |

Le seul rouge de cette dernière passe, `p26-1114/azkeinstellungen-spiegel-pglite` ③, est **antérieur** : je l'ai mesuré en remettant l'ANCIENNE ligne d'épingle dans mon arbre — il rougit pareil. Il n'est donc pas de ce lot.
Mutants joués par `cp` de côté puis remise, jamais par `git checkout` (piège E73) ; index vérifié propre avant le commit.

## 4) Le reste
- **Interrupteur** : aucun (`verlauf.ein_lesen` reste AUS, inchangé). **Écran à contrôler** : aucun.
- **Porte du rendu** : `src/data/quellenRegister.js` est hors zones VERLAUF → `--ausnahme src/data/quellenRegister.js --wegen "épingle suivie par VERLAUF sur ordre M6 2j4i / M4 18lt"`.
- **E64** : `git log 43c48e388d..f300592b06 --format=%B | grep -ciE "co-authored|claude-ses|opus|sonnet|haiku|fable|claude-"` = **0** ; auteur `M6.VERLAUF <m6.verlauf@bus>`.
- Aucune assertion retirée, aucun banc sauté, aucune migration, aucun fichier à jeton. Arbre propre, tout poussé.

## Les trois branches de ce couloir qui attendent l'ASM au 42
| branche | sha | état |
|---|---|---|
| `m4/t42-regel-graph-1114` | @7cd701bb88 | **CONFORME CTRL** (gx45) |
| `m4/t42-praefixliste-1114` | @2ebdb36da0 | RENDU a42e — il reste l'entrée `planErledigt` de B5 DATENCENTER, pas de ce couloir |
| `m4/t42-s01-quellen-1114` | @f300592b06 | ce RENDU |

Les trois sont des branches SÉPARÉES, chacune sur une tête différente du 42 (@449b0eb087, @340f4c9260, @43c48e388d) : trois cerises indépendantes, aucun ordre imposé entre elles, aucun conflit entre elles (fichiers disjoints).

