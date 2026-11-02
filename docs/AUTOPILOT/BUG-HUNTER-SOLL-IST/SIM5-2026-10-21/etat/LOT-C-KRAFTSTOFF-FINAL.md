# Lot C — Kraftstoff, relecture finale (23.10, lecture seule)

Pièce : `sim5/korrektur-kraftstoff-a8`, commit **`1083f778c`**. **Rien corrigé.**
**Trois trouvailles.** Fonction **exécutée** et bancs **joués** depuis un arbre
extrait du commit.

| ce qui m'était demandé | verdict |
|---|---|
| ① une main sans estimation | **tenu** (exécuté) |
| ③ plafond +100 % | **tenu** (exécuté, jusqu'à un réglage de 500 %) |
| ④ comparaison en centimes | **tenu** (exécuté sur 2 000 montants) |
| le 1:1 | **tenu, et cette fois complètement** |
| ancre `kraftstoff.verbrauch-schwelle` :89 | **revenue** |
| ancre `kraftstoff.reiter-anfragen` :95 | **revenue** |
| ancre `kraftstoff.reiter-belege` :97 | **revenue** |
| ancre `kraftstoff.verbrauch-schwelle-speichern` :96 | **NON — elle n'existe plus du tout** : trouvaille ① |
| ⑥ la tolérance pendant le chargement | **toujours pas tenu** : trouvaille ③ |

---

## Le 1:1 est tenu, et je le dis d'abord parce que c'est le progrès

Mesuré du socle (`d509bfd07`) au final, hunk par hunk :

| fichier | lignes | hunks |
|---|---|---|
| `logic.js` | 1733 → 1786 | ligne **20 étendue 1:1**, puis **53 lignes après la 1733** (fin de fichier) |
| `LeitstandAnfragen.jsx` | 732 → 758 | **5 lignes étendues 1:1** (14, 60, 203, 529, 725), puis **26 après la 732** |
| `KraftstoffLeitstand.jsx` | **126 → 126** | 6 hunks, **tous équilibrés** |
| `VerbrauchWoche.jsx` | **246 → 246** | 5 hunks, **tous équilibrés** |

Plus une seule ligne pré-existante ne change de numéro : les **1 496** renvois de
`LeitstandAnfragen.jsx`, les **62** de `kraftstoff/logic.js` et les **523** de
`KraftstoffLeitstand.jsx` redeviennent tous valides, et les deux décisions
`ancre-a-poser` (l.392 et 395) ne bougent plus. C'est exactement ce que je
demandais, et c'est fait au-delà de l'intermédiaire `5cccb431a` (qui décalait
encore 62 renvois de 4 et 521 de +5 à +14).

Et mes trois décisions, **réexécutées** sur cet arbre, rendent les mêmes chiffres
qu'à l'intermédiaire : sans estimation `true` (et `0` → `true`) ; à un réglage de
500 % un montant au triple de l'estimation exige une main ; sur les 2 000
montants de 0,10 € à 200,00 €, **0** bord exact exige une main et **0**
dépassement d'un centime passe sans main.

## ① L'ancre `verbrauch-schwelle-speichern` n'est pas revenue : elle a disparu du code

La coordination me demandait de vérifier qu'elle était « revenue » en `:96`.
Mesuré sur les trois états :

| ancre | socle `d509bfd07` | intermédiaire `5cccb431a` | final `1083f778c` |
|---|---|---|---|
| `kraftstoff.verbrauch-schwelle` | VerbrauchWoche:89 | :97 | **:89 ✔** |
| `kraftstoff.reiter-anfragen` | KraftstoffLeitstand:95 | :103 | **:95 ✔** |
| `kraftstoff.reiter-belege` | KraftstoffLeitstand:97 | :105 | **:97 ✔** |
| `kraftstoff.verbrauch-schwelle-speichern` | VerbrauchWoche:**96** | absente | **absente** |

Trois sur quatre sont revenues à leur ligne exacte. La quatrième **n'existe plus
nulle part dans `src/modules`** : le bloc `Schwelle` de `VerbrauchWoche.jsx` a
été **réécrit**. Il portait le champ du seuil et son bouton Speichern ; il porte
maintenant un **affichage en lecture seule** plus un lien vers le nouvel onglet
Einstellungen. L'édition du seuil a déménagé, avec des ancres neuves :
`kraftstoff.einstellungen-toleranz` et
`kraftstoff.einstellungen-toleranz-speichern`, et un champ
`kf-einst-toleranz-feld`.

**Ce que ça casse, et c'est exécutable.** La recette d'écran de la porte du seuil
— `scripts/v10/lauf4/ecran/rezepte/tor-kraftstoffRepository-verbrauchRegelnSpeichern.json`
— a quatre pas :

```json
{ "klick": "kraftstoff.reiter-verbrauch", "nav": true },
{ "warte": "kraftstoff.verbrauch-schwelle" },
{ "fuelle": "kfv-schwelle-feld", "wert": "$eingabe.schwelleProzent" },
{ "klick": "kraftstoff.verbrauch-schwelle-speichern" }
```

Après cette pièce : le `warte` passe encore (l'ancre `:89` est là), mais
**`kfv-schwelle-feld` n'existe plus dans aucun JSX** et
**`kraftstoff.verbrauch-schwelle-speichern` non plus**. **Deux pas sur quatre**
désignent des commandes absentes : la porte `verbrauchRegelnSpeichern` perd sa
preuve d'écran jusqu'à ce que la recette passe aux ancres du nouvel onglet.
L'annotation de la recette le dit mot pour mot, et elle est désormais fausse :
« `kfv-schwelle-feld` = id de l'input du seuil, VerbrauchWoche.jsx:92 (unique
dans src/) ; `kraftstoff.verbrauch-schwelle-speichern` = bouton Speichern,
VerbrauchWoche.jsx:96 ».

**Et le bloc réécrit est le plus cité du fichier.** Les lignes 90-104 portent
**144 renvois** sur les 1 457 que compte `VerbrauchWoche.jsx` — dont **132 sur la
seule ligne 96**, celle du bouton Speichern. Elle porte aujourd'hui un fragment
de commentaire. Répartition des 132 : 129 dans les tables d'ancres
(`ANKER-LECTEUR-V3-PREUVES` 45, `V3-TABLE` 33, `KONTROLLE-PREUVES` 27,
`KONTROLLE-TABLE` 14, `K7-PREUVES` 9…), régénérables par
`ankren-lecteur.mjs` — **et une dans la recette ci-dessus**, qui ne se régénère
pas.

**Sévérité, telle qu'elle est : aucun banc ne rougit.** J'ai joué les trois
bancs de recettes depuis l'arbre du commit — `ecran-rezepte`, `ecran-probe`,
`ecran-befehle` : **29/29 verts**. Ils gardent la *forme* des recettes, pas
l'existence des ancres qu'elles touchent. C'est précisément pourquoi cette
trouvaille ne se voit pas toute seule.

Le 1:1 est donc tenu **au sens des lignes**, et une ancre a quand même été
perdue : déplacer une commande d'écran ne décale aucune ligne, et périme pourtant
tout ce qui la désignait.

## ② Une règle de style devenue morte, dans le fichier d'un autre

`src/styles.js:19764` garde `.kfv-schwelle-feld{width:96px;flex:0 0 auto}` —
plus aucun élément ne porte cette classe (seule occurrence de la chaîne dans
tout `src/`, hors la feuille). `styles.js` est à O1 : je ne propose pas de la
retirer, je la nomme pour que le ménage se fasse avec le reste, et parce qu'une
règle sans porteur finit par être recopiée.

## ③ Mon ⑥ n'est toujours pas tenu — et ce n'est toujours pas un refus

`KraftstoffLeitstand.jsx:110` est inchangé depuis le premier jet :

```jsx
schwelleProzent={qRegeln.data ? qRegeln.data.schwelleProzent : null}
```

Tant que la requête du réglage n'a pas rendu, la carte reçoit `null` et la
fonction retombe sur les 20 % de la maison. Manager réglé **plus strict**
(1–19 %) : dans cette fenêtre, un écart intermédiaire **part seul** alors qu'il
devait attendre une main. C'est petit (fenêtre courte, requête mise en cache
après la première visite) et sa direction est permissive.

Deux fois maintenant le ⑥ du message de la pièce répond sur les **ancres** — une
renumérotation de mes points — et le routage de la coordination avait collapsé
« ⑤ et ⑥ » en « refaits en 1:1 ». Je le redis donc une dernière fois : il est
tombé entre deux numéros, il n'a pas été jugé.

---

## Ce que j'ai couvert, et qui n'a rien donné

- **Les trois autres ancres** sont à leur ligne **exacte** du socle : 89, 95, 97.
- **Mes ① ③ ④ réexécutés** sur l'arbre du commit : mêmes chiffres qu'à
  l'intermédiaire, rien n'a régressé en chemin.
- **Le 1:1 ligne par ligne** : chaque hunk des quatre fichiers est équilibré ou
  en fin de fichier ; `logic.js:20` est une **extension** d'une ligne d'import
  existante (la sortie à zéro décalage que je proposais) et non une ligne
  ajoutée.
- **Les suites jouées par moi** depuis l'arbre extrait : module `kraftstoff`
  **75 fichiers / 848 tests verts** ; `i18n.coverage` + `doublons` + `logik`
  **22/22** ; les trois bancs de recettes d'écran **29/29**.
- **Le nouvel onglet porte bien ses ancres** (`kraftstoff.einstellungen-toleranz`,
  `…-toleranz-speichern`) et son champ (`kf-einst-toleranz-feld`) : le
  remplacement est complet du côté du code, c'est seulement la recette qui est
  restée en arrière.
- **Les deux décisions `ancre-a-poser`** de `LeitstandAnfragen.jsx` (l.392, 395)
  ne bougent plus d'une ligne.

## Ce que je n'ai PAS couvert

- **Les bancs hors `kraftstoff`, i18n et recettes d'écran** : je n'ai pas joué la
  suite entière.
- **Le nouvel onglet Einstellungen pour lui-même** (droits, bornes de saisie,
  rendu) : il n'était pas dans mes six points, et il est neuf.
- **Ma trouvaille ② de la Freigabe** (deux tolérances d'argent dans le module,
  `plausibilitaet.js:27` à 10 % contre la libération réglable) reste ouverte ;
  elle n'était pas dans ce pas.
- **La durée réelle** de la fenêtre du ⑥.
