# Lot A — la course par segments, arrêtée au GEL : trois segments sur quatre

**23.10.2026** · dernier écrit du lot avant arrêt. Course lancée sur
`d9419b549` (arbre contenant `06e30e0db`, ce qui part en T4), par les
**quatre segments** que le relevé `evidence/NETZSPERRE/suite-avec-serrure.txt`
m'a appris à utiliser. **Arrêtée par moi au GEL**, le quatrième segment
jamais joué.

## Ce que les trois segments terminés ont RENDU

| segment | fichiers | tests |
|---|---|---|
| `src/__tests__` | 6 échecs / 1132 / 1 passé outre (**1139**) | **7 échecs / 14 580 / 10 passés outre (14 597)** |
| `src/lib/__tests__` | **271 / 271** | **3 913 / 3 913** |
| `src/data/__tests__` | **11 / 11** | **105 / 105** |
| `src/modules` | **jamais joué** — arrêt au GEL | — |

C'est le total que j'avais promis, **pour trois segments sur quatre**. Je ne
le présente pas comme le total de la maison, qui reste inconnu.

## Les 7 échecs de `src/__tests__`, et ce que j'en ai tranché ou NON

**Cinq sont déjà tranchés** dans `fix/SUITE-COMPLETE-SIX-ROUGES.md`, par
contrefactuel sur `c042973c0` :

- `lauf4/liens.test.js` ⑧ — **de moi**, et c'est l'artefact de la chaîne qui
  est en retard : non réécrit par moi (il est « fonction de l'arbre entier et
  non du lot »), mais **prouvé absorbable** — le recalcul en mémoire montre
  qu'un geste existant ouvre les cinq liens. Et la coordination m'a appris
  qu'il était **déjà rouge à `c018d8e19`**, avant mon lot.
- `lauf4/leser-anker-poser.test.js` ⑬, `lauf4/m4-rejeu-des-presumes.test.js`,
  `wortlaut-507-…`, `agenten-11-09-rezepte-…` — **pas de moi**, rouges sur la
  base aussi.

**DEUX NE SONT PAS TRANCHÉS, et je refuse de faire comme s'ils l'étaient :**

```
lauf4/kontrollen.test.js ① les fichiers de jour sont exactement ce que le générateur rend
lauf4/kontrollen.test.js ③ chacun des contrôles est couvert exactement une fois, aucun n'est inventé
```

Ils n'étaient **jamais apparus** : la course précédente, arrêtée plus tôt,
n'était pas allée jusqu'à ce fichier. Je **n'ai pas** joué leur contrefactuel
sur la base — le GEL est arrivé d'abord, et je ne lance plus rien.

**Ce que je peux dire sans mesure de plus, et rien au-delà :**

1. Les deux intitulés sont de la **même famille** que ⑧ et ⑬ — un artefact
   sur disque comparé à son générateur, ce que la course de la chaîne
   réaccorde.
2. **Un indice sérieux qu'ils me concernent** : la course a modifié
   `src/diagnose/gate-sweep.json` dans l'arbre de travail, et mes ①②④⑤ ont
   changé le corps de **trois portes** de `verwaltung/repository.js`
   (`schulungSpeichern`, `schulungLoeschen`, `schulungWiederherstellen`) —
   or ce banc mesure précisément les contrôles du Gate Sweep. Un relevé de
   portes qui bouge est exactement ce qui périme ce genre d'artefact.
3. **Ce n'est PAS une conclusion.** « Même famille » et « indice » ne sont
   pas une cause : la règle que je me suis donnée dans cette campagne est
   qu'une corrélation n'en est une qu'une fois le contrefactuel joué, et il
   ne l'est pas. **Pour le poseur du train 4 :** la course ordinaire de la
   chaîne réécrit ces artefacts ; si l'un des deux reste rouge **après** la
   course, alors et seulement alors c'est autre chose, et il faudra le
   chercher.

## Les artefacts de cette course interrompue n'ont PAS été gardés

`git checkout --` sur les sept qu'elle avait commencé à réécrire
(`gate-sweep.json`, `flex-zeilen.json`, `seiten-abdeckung.json`,
`ORAKEL-2026-11-30.json`, `WORTLAUT-ABDECKUNG.md`, `WELT-DUMP.json`,
`k3-datencenter-messung.json`). Un artefact à moitié posé serait
indistinguable d'une vraie dérive pour qui le relirait, et l'arbre part en T4
propre.

## Ce qui reste ouvert et n'est pas fait, par décision de la coordination

Les **trois trouvailles du lot C** sur ma reprise (`26e8f5669`) :
`AVIS_WEG_TEXT` qui n'est plus moissonné par `i18n.coverage` parce que c'est
un `Identifier` et non un littéral ; la date à exiger dès que **quoi que ce
soit d'autre que `bezahlt`** change ; et l'avertissement du retour du
Papierkorb à faire remonter **après** le mot de succès. Elles sont reçues,
comprises, **et non bâties** : le GEL dit qu'elles attendront.

La première est la plus intéressante des trois et mérite d'être notée pour
qui la reprendra : en remplaçant le littéral par la constante `AVIS_WEG_TEXT`
j'ai bien supprimé quatre copies d'une même phrase — **mais j'ai aussi rendu
cette phrase invisible au moissonneur d'i18n**, qui lit des littéraux. Le
gain et le coût étaient dans le même geste, et je n'avais vu que le gain.
