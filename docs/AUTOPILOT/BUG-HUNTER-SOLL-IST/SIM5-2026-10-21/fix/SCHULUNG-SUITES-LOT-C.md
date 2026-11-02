# SIM5 lot A — les quatre suites de la relecture du lot C (①②④⑤)

**23.10.2026** · décisions déléguées après la relecture du lot C
(`sim5/korrektur-checkliste-a14`, `62de2be1a`,
`etat/LOT-C-RELECTURE-SCHULUNG.md`) sur mon `ba1db7f52`.
Banc : `src/modules/verwaltung/__tests__/sim5-schulung-trois-portes-lieu-et-date.test.js`
— **rouge d'abord : 6 rouges / 5 verts**, puis **11/11**, et **25/25** avec
le banc du premier tour.
③ (les 25 lignes d'`i18n.auto.js`) a été **acceptée telle quelle** : rien à
bâtir, rien à mesurer ici.

---

## 0. ⑤ est une correction de MOI, et je commence par là

**Ma garde de date était trop stricte.** « Als bezahlt markieren » renvoie
`{ ...s }` d'un enregistrement **ancien**, qui peut n'avoir aucune date —
il est né avant que la garde existe — et je le refusais. Le lot C a raison,
et c'est un défaut que mon propre banc du premier tour ne pouvait pas voir :
il créait toutes ses Schulungen *par la porte*, donc toutes avec une date.

La règle posée :

> La date est exigée d'une Schulung **neuve** (`!alt`), ou quand **`von`,
> `bis` ou `datum` changent**. Et **effacer** une date est un changement :
> elle reste donc refusée. On ne perd pas une date en silence.

`schulungFehler(x, alt = null)` prend un second argument **optionnel** :
`schulungFehler(x)` garde exactement le sens d'avant pour qui ne le passe
pas (c'est du neuf), et son unique appelant réel est `repository.js:1765`.
Celui-là trouve l'ancien **sans rien déplacer** : `S` est déjà lu à la ligne
du dessus. Le `alt` de la l.1833 reste le sien (verrou du mois, fusion) —
deux lectures du même tableau, aucune seconde autorité.

### La paire ⑥+⑦ épingle la règle ; un seul des deux ne suffirait pas

- ⑥ exige le **saut** : un ancien intact passe (`{...alt, bezahlt}`).
- ⑦ exige l'**exception** : effacer `von`/`bis`/`datum` d'un ancien qui en
  avait est refusé.

**Et ⑦ ÉTAIT VERT AVANT le correctif — pour la mauvaise raison**, la date
étant alors exigée inconditionnellement. Un vert qui ne mesure rien n'est pas
un vert : c'est écrit **dans le banc**, à l'endroit du cas, pour ⑦ comme
pour ④. C'est le même piège que le constat ⑤ de ma relecture Kraftstoff, et
je l'écris sur moi aussi.

### Les cinq fixtures datées au premier tour restent nécessaires

Vérifié, et non supposé : les cinq appels concernent des Schulungen **neuves**
(aucun `id`, donc `alt` absent), la date leur est donc toujours exigée.
L'assouplissement de ⑤ ne défait aucune d'elles.

---

## 1. ① L'écran lit le sort de l'avis aux QUATRE endroits où il appelle une porte

| endroit | ligne | ce qu'il faisait |
|---|---|---|
| l'enregistrement | 1529 | le lisait déjà (premier tour) |
| l'annulation | 1553 + 1557 | **jetait** le retour |
| « Als bezahlt markieren » | 1683 | **jetait** le retour |
| le retour du Papierkorb | 1721 | **jetait** le retour |

Chacun **remplacé 1:1**. Une formation annulée dont l'avis est tombé laissait
l'homme croire qu'il est prévenu ; désormais l'écran le dit.

**Le mot est écrit une fois, pas quatre.** `avisWeg(r)` et `AVIS_WEG_TEXT`
vivent dans `schulungAvis.js`. Quatre copies d'une même question à quatre
endroits divergeraient — leçon n°275 : une seule question, posée une fois.
Et `null` n'est pas un échec : un rappel idempotent qui ne resonne pas n'a
rien à dire, un « avis non parti » sur un doublon serait une fausse alarme.

### `RueckwegKnopf.jsx` n'est PAS touché, et c'est un choix mesuré

Le retour du Papierkorb passe par ce composant, qui fait **son propre toast
de succès** (`erfolg`) et **jette** le retour de `onGrund`. Deux chemins
s'offraient : étendre le composant, ou faire parler l'appelant.

J'ai mesuré avant de choisir :

1. **Il est cité 18 fois par numéro de ligne** dans `docs` — 18 au moment où
   j'ai pris la décision, **19 depuis que ce dossier-ci le cite**. Je le dis
   plutôt que de corriger le nombre en silence : c'est exactement le genre de
   dérive d'un chiffre dont ma relecture Kraftstoff faisait reproche à un autre ;
2. **il n'est utilisé que par `VerwaltungBereich.jsx`** — ce n'est donc pas
   un composant transversal, et l'étendre serait *permis* ;
3. **les toasts s'empilent** : `setToasts(t => [...t, {…}])`
   (`App.jsx:1210`), chacun avec son propre minuteur.

Le troisième point tranche : l'appelant peut dire l'avis tombé **sans** que
le composant change de contrat, et les deux toasts se voient. `RueckwegKnopf`
reste donc à **zéro ligne de diff** — mieux qu'un 1:1.

### `warn`, jamais `err`

La Schulung **est** écrite ; seule la cloche est tombée. Un `err` mentirait
dans l'autre sens. Le banc l'interdit explicitement, par son acte et non par
un nom : il rougit si `AVIS_WEG_TEXT` part en `"err"`.

---

## 2. ② Le texte PLAT porte le lieu, aux trois avis

Le **plat** est ce que lisent le push et les exports ; les **`textTeile`**
sont ce que lit la cloche. L'annonce portait déjà le lieu **dans les deux** ;
l'annulation et le retour ne le portaient **que dans les morceaux**.

Un avis d'annulation qui tait le lieu laisse l'homme deviner **quelle**
séance tombe quand deux portent le même thème. Mesuré sur les trois formes :

```
avec lieu        : "Muster · 03.11.2026 · Mainz — Raum weg"
sans lieu        : "Muster · 03.11.2026 — x"
sans lieu ni motif: "Muster · 03.11.2026"
```

Aucun séparateur orphelin, aucun `null`, aucun `undefined` — le cas ④ du banc
le garde (et il était vert **à vide** avant le correctif : dit sur place).

---

## 3. ④ La liste montre le lieu — dans la cellule de la DATE

**Pas de colonne neuve.** La maison l'a déjà tranché, à la ligne juste
au-dessus de la liste : *« S23 — l'imputation se lit DANS la cellule
d'argent : une huitième colonne ne tiendrait pas dans 360 px. »* Je reprends
sa décision au lieu d'en poser une seconde.

Le lieu va dans la cellule du **Zeitraum** : la date et le lieu se lisent
ensemble ici, comme ils voyagent ensemble dans l'avis (« la date, le lieu et
l'intitulé »).

---

## 4. Le 1:1, mesuré contre la base

| fichier | avant | après | nature |
|---|---|---|---|
| `verwaltung/repository.js` | 3900 | **3900** | 1 ligne remplacée |
| `verwaltung/logic.js` | 1472 | **1472** | 2 lignes remplacées |
| `verwaltung/components/VerwaltungBereich.jsx` | 3113 | **3113** | 7 lignes remplacées |
| `verwaltung/components/RueckwegKnopf.jsx` | 76 | **76** | **zéro ligne de diff** |
| `notifications/ereignisse.js` | 2081 | **2081** | **zéro ligne de diff** |
| `verwaltung/schulungAvis.js` | 119 | **136** | fichier **neuf**, aucune contrainte |
| `i18n.auto.js` | — | — | **zéro ligne de diff** |

`numstat` : autant d'ajoutées que de retirées partout dans les fichiers
cités. Le cas ⑪ du banc **mesure** ces cinq nombres.

**Aucun libellé neuf, donc aucune langue à rattraper.** `AVIS_WEG_TEXT` est
la clé posée au premier tour, déjà 5/5 ; le `📍` de la liste est un signe, pas
un mot.

---

## 5. Trois assertions à moi que mon propre correctif a périmées

Elles visaient une **forme**, pas un acte : `const r = await …`, le nom
`avisWeg` comme variable **locale**, et le libellé **en clair** dans l'écran.
Le correctif a amélioré les trois (le retour passe directement dans
`avisWeg(...)`, le nom appartient désormais à l'aide importée, le libellé vient
du module).

Réalignées sur l'**acte**, avec le pourquoi écrit sur place. **Ce n'est pas un
assouplissement** — chacune rougit encore si le retour était jeté, si
l'avertissement passait en `err`, ou si l'écran se taisait ; j'ai ajouté la
contre-assertion qui l'interdit (`not.toContain` du libellé en clair,
`not.toMatch` de `"err"`). Une assertion qui cesse de parler de ce qu'elle
nomme est une dette, pas une garde.

---

## 6. Les voisins

- `src/modules/verwaltung` : **81 fichiers, 1029 tests, tout vert**
- `src/modules/notifications` + `lohn` + `ln` : **272 fichiers, 3331 tests,
  tout vert**

Ce sont les consommateurs des avis et les deux producteurs du champ `ort`.
La maison **entière** n'est pas rejouée ici : voir
`fix/SUITE-COMPLETE-SIX-ROUGES.md` pour ce que la course complète a donné
avant que je l'arrête, et pourquoi je ne lui prête aucun total.
