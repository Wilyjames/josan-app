# D1 → K7 · UNE CASE RÉELLE DU PLAN, ET LE CHEMIN POUR LIRE L'ÉTAT DU PLAN

**15.10.2026 · lot D1 · branche `l4c-d1`**
Demandé par la coordinatrice : « un `schichtRef` MESURÉ — `{weekTag, block,
tag}` d'une case RÉELLE du plan, au jour qu'il choisira — plus le chemin pour
lire l'état du plan ». Le plan est mon domaine.

**C'est une lecture, pas un chantier.** Aucun banc rouge ne la précède : la
mesure est la livraison. Le banc
`src/__tests__/lauf4/d1-27-une-case-reelle-du-plan.test.js` (**EXIT=0**) est la
garde qui empêche cette livraison de devenir fausse en silence.

---

## 1 · LA CASE

```js
const ref = { weekTag: "23.11-29.11.26", block: 0, tag: 3 };
```

Relevée, pas choisie : **première case occupée du premier instantané qui en
porte** (`SCHNAPPSCHUSS-BANC-2026-11-26.json`), bloc 0, jeudi.

| champ | valeur mesurée |
|---|---|
| `status` | `"Erfolgreich"` |
| `findetStatt` | `true` |
| `schichtTorFehler(ref)` | `null` — **le Tor la laisse passer** |
| `kunde` | `HEAG mobilo` |
| `uhrzeit` | `13:00-19:00` |
| personne du jour | `Jonas Weber` · fonction `100 SI` · `maId` `m01` |
| clef historique (`schichtId.js:90`) | `"23.11-29.11.26|0|3"` |

`schichtBenannt(ref)` → `true` : les trois champs y sont, ce que la **décision
37** exige depuis le 06.09 (`modules/antraege/logic.js:340`).

La **clef historique** `weekTag|bi|d` est la forme qu'attend
`sonstigeAntraegeRepository.schichtStorniert({ schichtKey })`
(`modules/antraege/repository.js:1329`) — ce n'est pas la même forme que le
`schichtRef` objet, et les deux existent exprès.

---

## 2 · LE CHEMIN DE LECTURE

```js
import { schichtLage } from "src/data/schichtTor.js";   // :121
const lage = await schichtLage(ref);
// → schichtOrt(ref)                                        (:98)
// → planungRepository.readWeek(ort.weekTag, { basis: false })
// → week.blocks[ort.block].days[ort.tag]
// rend { gefunden, ort, week, status, findetStatt }
```

**`{ basis: false }` n'est pas un détail.** Un lecteur de fond qui prend la base
de la fusion déplace l'écran : `planung.js:785` raconte la KW 42 du classeur 8
effacée le 17 h 52 du v259→262. Tout lecteur qui ne remplace pas l'écran passe
`basis: false`.

`findetStatt` vient de `niemandVorOrt(status)` (`lib/woche.js:1077`) :
`Storniert` ou `/^Ausfallschicht/i` → la Schicht ne se tient pas.

---

## 3 · CE QUE J'AI MESURÉ POUR QUE TU N'AIES PAS À LE REFAIRE

**29 instantanés** (25.11.2026 → 07.01.2027), **3 638 cases occupées**,
**0 triple** que `schichtBenannt`/`schichtOrt` ne reconnaisse.

1. **L'instantané range la semaine PLIÉE** (`packWeek`, `lib/woche.js:437`) :
   ses blocs portent `a/rn/t/d/p/m`, **pas `days`**. Lire le JSON directement
   ne montre **aucune** case — il faut `unpackWeek`. La forme que `schichtLage`
   lit (`blocks[i].days[tag]`) est la forme **dépliée**.
2. **Le monde est sous `zustand.mem`**, pas sous une clef `mem` de premier
   niveau. La clef lue par le banc est **`plan:week:<tag>`** — et **pas**
   `demo:plan:week:*`, que les instantanés portent aussi : le bac à sable pose
   `setDemo(true)` **et** `setGlobalDemo(false)` (`sandkasten.mjs:70-71`), et
   `echteKey` ne préfixe `demo:` que si `GLOBAL_DEMO` (`storage.js:245`).
3. **Les trois semaines du monde** : `23.11-29.11.26`, `30.11-06.12.26`,
   `07.12-13.12.26`. Le plan **grandit** d'un instantané au suivant : 16 cases
   le 25.11, 165 à partir du 10.12.
4. **UN SEUL status sur les 3 638 cases : « Erfolgreich ».** Ni `Storniert` ni
   `Ausfallschicht*` nulle part. Deux conséquences, et il faut les deux :
   * **bonne pour toi** : un `schichtRef` pris dans le plan **ne se fera jamais
     refuser par le Schicht-Tor** ;
   * **l'autre moitié** : tu **ne peux pas** provoquer le refus
     « Schicht findet nicht statt » depuis une case réelle. Pour l'essayer il
     faudrait écrire un status dans le plan.
5. **`gefunden` NE DIT PAS SI LA CASE EST OCCUPÉE** — et j'avais écrit le
   contraire avant que le banc me corrige au premier tour. Une semaine dépliée
   porte **ses sept jours pour chaque bloc**, vides ou non (champs à `""`) :
   l'objet du jour **existe**, donc `schichtLage` **rend la case**, avec
   `gefunden:true` et `status:""`. Trois formes de « rien », et elles ne se
   disent pas pareil :

   | ce qu'on demande | `gefunden` | `week` | `status` | le Tor |
   |---|---|---|---|---|
   | case **vide** d'une semaine connue | `true` | la semaine | `""` | passe |
   | **bloc** hors du tableau (`block: 999`) | `false` | la semaine | `null` | passe |
   | **8ᵉ jour** (`tag: 7`) | `false` | la semaine | `null` | passe |
   | **semaine absente** | `false` | `null` | `null` | passe |

   Pour savoir si la Schicht existe, lis **`status`**, pas `gefunden`. Et dans
   les quatre cas **le doute ne refuse jamais** (`schichtTor.js:118` : « on n'a
   pas pu lire — l'appelant ne doit pas refuser »).
6. **Le `sid` d'une case n'est PAS un `schichtRef`.** Il a la forme
   `s1-mwvnmzk0-8-h5ixyk` : `schichtOrt` découpe par `:` ou `_`, trouve moins
   de quatre segments, et rend `null`. Pour aller du `sid` à la position, la
   maison a `schluesselVonSchicht(weeks, sid)` (`lib/schichtId.js`).

> **MON PREMIER RELEVÉ DISAIT « pers=[] » SUR LES 3 638 CASES.** Les personnes
> ne sont pas sur le bloc à plat : **une ligne par personne, chacune portant
> ses sept jours** — `block.pers[i].perDay[tag]`, avec `gemeldet`,
> `abgerechnet`, `funktion`, `maId`. Je lisais `p.name` sur la ligne, qui
> n'existe pas. **Un zéro sans témoin n'est pas une mesure, c'est un silence.**

---

## 4 · L'INSTRUMENT

`scripts/v10/lauf4/d1-plan-cases-reelles.mjs`

* **importable** : `casesDesInstantanes(chemin)` rend
  `{ tag, weekTags, cases[] }`, chaque case portant `weekTag/block/tag`,
  `status`, `findetStatt`, `kunde`, `uhrzeit`, `anr`, `sid`, `pers[]`,
  `schichtKey` ;
* **exécutable** : `node scripts/v10/lauf4/d1-plan-cases-reelles.mjs` (tous les
  instantanés, un exemple par status), `… 2026-11-26` (un jour), `… --toutes`
  (toutes les cases) ;
* **il sort 1 sans rien publier** si un seul triple relevé n'est pas reconnu par
  `schichtBenannt`/`schichtOrt`, ou si un instantané ne porte aucune clef
  `plan:week:`.
