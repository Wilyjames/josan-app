# ABW-X14-ACCOUNT-02 — volet O1 : les deux lieux qui APPELLENT

**Ligne :** O1 (la coque) · **branche :** `sim5/korrektur-o1` · **le :** 22.10.2026
**Reçu de :** O2, par `ROUTAGE.jsonl` (deux entrées, recettes exactes, posées le 22.10)
**Décision qui commande :** le propriétaire, 21.10.2026 au soir, **lecture (c)** — `josan:anzeige`
et `josan:navigation` se cloisonnent **par compte, sur l'appareil**.

---

## 1. Ce que O2 avait posé, et ce qui manquait

O2 a posé **l'autorité** (`src/lib/geraete-konto.js` : `merkSpeicher`, `anzeigeStand`,
`anzeigeSchreiben`) et l'a prouvée sur elle-même — commits `2a5fce323` et `e73b34796`,
banc X12 vert. Mais l'autorité était posée, **pas branchée** : les deux seuls endroits
qui l'appellent vivent dans mon périmètre, et O2 me les a routés plutôt que d'entrer
chez moi.

> **Une autorité juste que personne n'appelle ne cloisonne rien.** C'est la leçon
> « une garde qui se compare à elle-même reste verte » : le banc X12 appelait
> `merkSpeicher(...)` *à la main*. Il prouvait l'autorité, jamais le branchement.

Les deux lieux, et eux seuls (vérifié : `grep merkLesen(\|merkSchreiben(` sur App.jsx
ne rend que 5023, 5024, 5027 — aucun quatrième site) :

| # | Fichier | Ce qu'il faisait | Ce qui est en jeu |
|---|---|---|---|
| ① | `src/legacy/App.jsx:5023/5024/5027` | récents et favoris écrits au **poste entier** | le titre d'un écran dit ce que quelqu'un a regardé |
| ② | `src/modules/schale/gruppen.js:60/77/98` | repli du menu lu/écrit **en direct**, sans le compte | fenêtre étroite au premier rendu après connexion |

**Ni droit ni argent** dans les deux cas — mais le poste d'un bureau passe de main en
main, et « un changement de compte ne perd rien et ne mélange rien ».

---

## 2. Le rouge, d'abord

`src/__tests__/sim5-x14-die-schale-eines-kontos-bleibt-bei-diesem-konto.test.js`
→ `evidence/ABW-X14-ACCOUNT-02-O1/fix/rouge.txt` · **4 rouges sur 7**, pour la bonne raison :

```
① expected { VERWALTUNG: false, PLANUNG: true } to deeply equal {}
   B arrive sur le même poste : il n'a replié aucun groupe, et n'hérite donc de rien
② expected { PLANUNG: false } to deeply equal { VERWALTUNG: false }
   et A retrouve le sien, intact : l'écriture de B n'a pas atterri dans sa case
③ les deux champs réservés du cloisonnement ne sont jamais un groupe
⑥ App.jsx donne à merkliste.js le magasin DE CE COMPTE, aux trois sites
```

La clause ⑤ met **les deux lectures côte à côte** sur le même appareil et les mêmes
deux comptes — magasin du poste contre magasin du compte. C'est elle qui empêche ce
banc de se comparer à lui-même : elle montre la cause, pas seulement le symptôme.

---

## 3. Le correctif — le plus petit, et strictement ligne pour ligne

### ① `src/legacy/App.jsx` — on ne touche pas à la pureté de `merkliste.js`

`merkliste.js` **n'importe RIEN**, et le banc `src/lib/navigation/__tests__/n4-merkliste.test.js:88`
le garde ainsi :

```js
expect(MERK).not.toMatch(/logEreignis\(|import /)
```

Un module sans import ne peut pas écrire au Verlauf, et « un passage sur un écran n'est
pas un acte ». **Je n'y ai pas touché.** Il reçoit déjà son magasin **en paramètre** :
il suffisait de lui donner le bon, et l'appelant est App.jsx.

```
l.250  … merkliste.js";import { merkSpeicher } from "../lib/geraete-konto.js";
l.5023 const[merk,setMerk]=useState(()=>merkLesen(merkSpeicher()));
l.5024 const merkSetzen=(n)=>{setMerk(n);merkSchreiben(n,merkSpeicher());};
l.5027 …const n=zuletztMerken(m,pfad,titel);merkSchreiben(n,merkSpeicher());…
```

L'import est posé **sur la ligne 250 existante**, à la suite de celui de `merkliste.js` :
c'est ce qui garde les 22 161 lignes exactes. Le fichier comptait déjà **trois** imports
doubles sur une ligne — le geste est celui de la maison, pas une invention.

### ② `src/modules/schale/gruppen.js` — même geste que `ui-schrift`

```
l.60  const g = anzeigeStand(globalThis.localStorage)[GRUPPEN_FELD];
l.98  return anzeigeSchreiben(globalThis.localStorage, (o) => { o[GRUPPEN_FELD] = propre; return o; });
```

Deux soins **conservés**, et c'est le cœur du geste :

- **La relecture FRAÎCHE** (leçon « archive hors miroir ») et **la lecture isolée du
  parse** (BUGS-947 · S187-2 : une clé abîmée ne doit plus bloquer le rangement POUR
  TOUJOURS) ne sont pas perdues — elles vivent désormais **chez l'autorité**, mot pour
  mot. Le banc `src/__tests__/bugs947/l02/S187-2.test.js` reste vert **tel quel**.
- **La sonde `getItem` de la l.96 n'est pas une coquetterie.** Chez l'autorité, `rohLesen`
  avale *tout* ce que la lecture lève, **le refus du navigateur compris**. Sans cette
  touche, `gruppenSchreiben` rendrait `true` sur un poste qui refuse de se laisser lire —
  et **un rangement qui se dit réussi sur un magasin muré est le pire des deux mondes**.
  Abîmée, on continue ; refusée, cela lève et le `catch` rend `false`, comme avant ce lot.
  La clause ④ du banc le tient.

---

## 4. ⚠ LE PIÈGE DU LOT : `gruppen.js` est cité par le LAUF 4

`docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` porte :

```json
{"datei": "src/modules/schale/gruppen.js", "zeile": 98, "einheit": "gruppenSchreiben"}
```

**La première écriture de ce correctif ajoutait une ligne** (+1 dans le corps de
`gruppenSchreiben`) : tout ce qui suit la 98 glissait d'un cran. C'est exactement ce qui
a fait **cinq rouges le 21.10 au matin** quand dix lignes sont entrées dans
`verwaltung/repository.js`. Le commentaire de queue a donc été **ramené de deux lignes à
une**, et le compte est revenu à l'identique.

| Fichier | lignes avant | lignes après | diff |
|---|---|---|---|
| `src/legacy/App.jsx` | 22 161 | 22 161 | 4 pour 4 |
| `src/modules/schale/gruppen.js` | 145 | 145 | 25 pour 25 |

**29 insertions pour 29 suppressions, aucune ligne ajoutée nulle part**, et la **ligne 98
porte toujours l'acte d'écriture de `gruppenSchreiben`** — l'`einheit` citée est intacte.
Attesté par le banc de citations, non par ma lecture : `src/__tests__/gate-sweep.test.js`,
clause « un vert du banc ou de l'écran cite son geste, son fichier et sa ligne, **et la
ligne porte bien ce geste** » — **38/38 verts**.

---

## 5. Le vert, les voisins, les portes

| Banc | Résultat |
|---|---|
| `sim5-x14-...-konto.test.js` (le mien) | **7/7** (`vert.txt`) |
| `n2-faden`, `n4-merkliste`, `S187-2`, `S187-3`, `x12-sprache`, `x14-spiegel`, + le mien | **82/82** |
| `p3.coque.test.js` + `lauf4/liens.test.js` | **97/97** |
| `gate-sweep.test.js` (citations) | **38/38** |
| `gate-sweep.clause-301` + `gate-sweep.q-b1` | **17/17** |
| `praefixliste-faellt-nicht-hinter-dem-code-zurueck` | **5/5** |
| Gate Sweep, script | **673 portes, 4206 gruen, 0 rot** (`gate-sweep.txt`) — inchangé |
| `eslint` sur les trois fichiers | **EXIT=0** |

### ⚠ Deux rouges qui n'en étaient pas — et pourquoi je ne les ai pas masqués

Deux bancs ont rendu **`Test timed out in 20000ms`** lorsqu'ils tournaient **dans un lot**
avec d'autres fichiers :

- `praefixliste-faellt-nicht-hinter-dem-code-zurueck` (lot de 14 fichiers, 07 h 08) ;
- `gate-sweep.test.js`, clause des citations (lot de 3 fichiers, 10 h 28).

**Aucun timeout n'a été haussé** — c'est un interdit. Les deux ont été **rejoués seuls**,
et rendent vert sans rien changer au code : 5/5 en 16,9 s et 38/38 en 88,9 s. Les deux
balayent l'arbre entier ; sous `--maxWorkers=1` et à côté d'autres fichiers, c'est
l'**atelier** qui manque de souffle, pas le code qui échoue. La sortie du lot de 07 h 08
est gardée telle quelle sous `voisins-praefixliste-07h08.txt` : **un rouge ne s'efface
pas, il s'explique.** C'est la même famille que la dette notée le 21.10 — un banc qui
mesure son atelier plutôt que son sujet.

---

## 6. Ce que ce correctif NE prouve pas

- **Rien n'est relu à l'écran.** Un correcteur n'a aucun compte staging, aucun
  navigateur, aucun déploiement (CONSIGNES §0). La relecture d'écran de X14 reste
  `BLANC-O1-02`, à S5.
- **Le cache du second compte** (`BLANC-O1-03`, BL-X14-02) est intact : savoir ce que le
  second compte *lit* du cache laissé par le premier demande deux comptes aux droits
  franchement disjoints, que ni O1 ni S5 ne détiennent.
- Le cloisonnement vaut **sur l'appareil**. Ce qui est sur le serveur ne relève pas de
  cette décision.

## 7. Fichiers

```
src/legacy/App.jsx                                        (4 lignes pour 4)
src/modules/schale/gruppen.js                             (25 lignes pour 25)
src/__tests__/sim5-x14-die-schale-...-konto.test.js       (banc, neuf)
evidence/ABW-X14-ACCOUNT-02-O1/fix/rouge.txt | vert.txt | gate-sweep.txt
                                             | voisins-praefixliste-07h08.txt
```

**BLANC-O1-01 est FERMÉ** : routé à O2 le 22.10 au matin pour `src/lib`, O2 a posé
l'autorité et m'a rendu les deux branchements — ils sont faits.
