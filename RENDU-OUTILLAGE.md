# RENDU — OUTILLAGE (les 6 rouges sans propriétaire)

**TÊTE : `0d94956b0`** · branche `t9-fakt-wegtoleranz` · base `f058d4bc4`.
Un commit, **deux fichiers de banc**, aucune source de produit.

Aucun artefact fabriqué touché (`gate-sweep.json`, `LIENS-*`, `*.kontrolle.json`,
`JOUBAR-*`, `ANKER-*`, `TABLEAU/*`). `src/lib/torwache.js:68-93` intact. Pas de
suite complète (Nutzung). Les 4 comptes figés de `t10-gs-rueckweg` laissés à GS③.

## MESURE D'ABORD : sur les six postes, DEUX étaient encore rouges

| # | poste | état sur `a2f66f542` | action |
|---|---|---|---|
| ① | `ecran-befehle` ⑩⑪ | **vert** | aucune |
| ② | `vt10f-g6-chat` | **vert** | aucune |
| ③ | `sim5-t6u-cascade-16` ⑨ | **ROUGE** | fil réarmé |
| ④ | `n486` ⑨ | **vert**, et déjà portable | aucune |
| ⑤ | `n462` ⑪ | **ROUGE** | garde re-pointée |
| ⑥ | `d2-waisenzeile` ① + `m4-rejeu` | **verts** | aucune |

## ③ `sim5-t6u-cascade-16` ⑨ — ROUGE → VERT, et j'ai écarté le remède prescrit

Rouge : `expected 2295 to be 2272`
(`src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js:231`)

Ce n'est **pas** un compte figé à lisser. La clause s'appelle « LES FICHIERS CITÉS
NE BOUGENT PAS » : c'est un **piège à fil** contre la citation par numéro de
ligne. Elle a rougi parce que `src/modules/unterkunft/repository.js` est passé de
2 271 à 2 294 lignes (suite du 24.10, `3a0b0061d`) — **c'est-à-dire parce qu'elle a
fait son travail**. Les citations visant ce fichier ont été recalées dans la foulée
(`a2f66f542`, table FAKTEN).

→ Fil **RÉARMÉ** sur la mesure du jour : `2272` → `2295`, motif daté écrit en tête
de clause (`:67-82`). Les deux autres épingles tombent juste et ne bougent pas
(`App.jsx` 22 594 à `:228`, `verwaltung/repository.js` 3 901 à `:230`), et le
témoin de libellé en tête de `l.1098` (`:232`) passe.

**J'ai refusé le minorant.** En faire une borne (« au moins tant de lignes »)
désarmerait le piège pour toujours : un fichier qui grandit ne réveillerait plus
personne, et c'est précisément ce que cette clause existe pour attraper. Le
remède « borne/minorant » est juste contre un compte accessoire et faux contre un
piège à fil — la différence est ce que la clause PRÉTEND mesurer.

## ⑤ `n462` ⑪ — ROUGE → VERT : le comportement avait déménagé, pas disparu

Rouge : `l'envoi in-app n'ecrit plus la date d'envoi: expected null not to be null`
(`src/lib/__tests__/n462-der-plan-ging-nur-an-die-die-schon-geantwortet-hatten.test.js:238`)

Garde de forme, comme annoncé — mais rien n'est perdu. L'écriture vit dans le
fabricant unique du 24.10, **`src/modules/einsatzsteuerung/planSenden.js:183`**,
sous la MÊME forme fonctionnelle et la même clef :

```js
setWaState((p) => { const ws = { ...(p || {}) };
  add.forEach((a) => { ws[wKey(week.tag, a.name)] = now; }); return ws; });
```

La clause lisait encore `src/legacy/App.jsx` : elle rougissait pour la **position**
du code, pas pour sa valeur. Elle **suit** donc le code au lieu de se relâcher —
même exigence, gardée là où l'écriture vit (`:45-52`, `:228-242`). L'espacement du
fabricant ne décide plus du verdict (comparaison sans blancs) ; la forme, si. Et
la garde contre le retour à la valeur capturée au rendu couvre maintenant **les
deux** fichiers au lieu d'un.

*(Le JOURNAL de coordination-cloud situe ce code à `planSenden.js:62` : `:62` est
le LECTEUR (`:57`, `!!(waState||{})[wKey(tag,name)]`), l'écrivain est `:183`. Une
citation par rang de plus qui a glissé.)*

**TÉMOIN** — une garde re-pointée qui passe toujours ne garde rien :

| mutation | verdict |
|---|---|
| source réelle | **PASSE** |
| écriture `wKey` retirée | **ROUGIT** |
| retour à `{...waState}` | **ROUGIT** |
| appel `setWaState` supprimé | **ROUGIT** |

## CE QUI N'ÉTAIT PLUS ROUGE — non touché, et pourquoi

- **① `ecran-befehle` ⑩⑪** et **② `vt10f-g6-chat`** : verts sur cette tête.
- **④ `n486` ⑨** : vert **et déjà portable**. Plus aucun chemin absolu dans le
  fichier (0 occurrence de `C:\`, `/home/`, `/Users/`) ; la clause lit
  `join(RACINE, …)` (`:35`, `:167-170`) et vérifie le dépôt courant, qui est armé.
  Le reproche du JOURNAL (`C:\Users\wilfr\…`) est **périmé**.
- **⑥ les deux clauses de timing** : `d2-waisenzeile` ① et `m4-rejeu` — **vertes,
  21/21 en 216 s**. Elles ne sont **pas** flaky par construction : aucun `sleep`,
  aucune assertion d'horloge, aucun `retry`, et `m4-rejeu` épingle des **faux
  timers** à une date fixe (`src/__tests__/lauf4/m4-rejeu-des-presumes.test.js:116`),
  ce qui est le contraire d'une mesure instable. Elles sont **lentes** (charge et
  cache disque, comme le dit le JOURNAL), et lent n'est pas rouge : il n'y avait
  **aucune tolérance à élargir**, donc rien n'a été élargi. Élargir ici aurait
  affaibli deux bancs sains pour un symptôme qui n'existe pas.

## BANCS JOUÉS — composition exacte, deux passes

**A)**
```
npx vitest run \
  src/__tests__/lauf4/ecran-befehle.test.js \
  src/__tests__/vt10f/g6/vt10f-g6-chat.test.js \
  src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js \
  src/__tests__/n486-der-waechter-der-nur-beim-deployen-scharf-war.test.js \
  src/lib/__tests__/n462-der-plan-ging-nur-an-die-die-schon-geantwortet-hatten.test.js
```
AVANT → code **1** (2 fichiers rouges, 2 essais rouges / 55)
APRÈS → code **0** (5 fichiers verts, **55/55**)

**B)**
```
npx vitest run \
  src/__tests__/lauf4/d2-waisenzeile-nichts-angehakt.test.js \
  src/__tests__/lauf4/m4-rejeu-des-presumes.test.js
```
→ code **0** (2 fichiers verts, **21/21**, 216 s)

## OBSERVATION, qui vaut plus que ces deux corrections

Sur six postes, **quatre** étaient éteints ou mal nommés, et sur les deux vrais le
remède prescrit aurait **affaibli l'instrument dans un cas sur deux**.

Et trois des six postes sont encore le **même** défaut — `sim5-t6u` ⑨, `n462` ⑪,
et le `:62` du JOURNAL : on désigne par le **rang**, pas par le **libellé**.
Cinquième et sixième occurrence du 24.10, après kraftstoff, unterkunft et les sept
fichiers de `t10-fakt-citations`. Le lot de recalage **par contenu** — chercher le
libellé, en déduire la ligne, **rougir** si ambigu ou introuvable — reste ce qu'il
faut ouvrir avant d'autres listes de rouges.
