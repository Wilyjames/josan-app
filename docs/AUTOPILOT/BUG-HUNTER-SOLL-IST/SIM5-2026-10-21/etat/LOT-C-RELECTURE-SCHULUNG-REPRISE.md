# Lot C — relecture adverse de la reprise Schulung du lot A (23.10, lecture seule)

Pièce : `sim5/provenance-1a1`, commit **`06e30e0db`**, socle `90292ae48`.
**Rien corrigé.** **Trois trouvailles.** Fonctions **EXÉCUTÉES**, bancs
**joués** depuis un arbre extrait du commit.

| mon point de `62de2be1a` | verdict |
|---|---|
| ① l'écran jette le sort de l'avis sur trois des quatre portes | **TENU** — les quatre le lisent, et en 1:1 |
| ② le lieu n'atteint pas le texte plat de l'annulation ni du retour | **TENU** — vérifié en exécutant |
| ③ vingt-cinq lignes insérées dans `i18n.auto.js` | **accepté tel quel** (ton arbitrage) |
| ④ le lieu s'écrit et ne se relit nulle part | **TENU** — il se lit dans la cellule de la date |
| ⑤ la date obligatoire s'applique au clic « bezahlt » | **CORRIGÉ** — et le lot A l'a dit avant moi |

---

## Ce qui est tenu, et je commence par là

**① Les quatre appels lisent l'avis, et chacun remplace 1:1.**
`VerwaltungBereich.jsx` : **3 113 lignes avant comme après**, `logic.js`
1 472 → 1 472, `repository.js` 3 900 → 3 900, **tous** les hunks équilibrés
(`-1526,7 +1526,7`, `-1550,11 +1550,11`, `-1670,7`, `-1680,7`, `-1718,7`).
L'annulation (`:1553`/`:1557`), « Als bezahlt markieren » (`:1683`) et le retour
du Papierkorb (`:1721`) ne jettent plus rien.

Et le mot est écrit **une fois** (`avisWeg`, `AVIS_WEG_TEXT` dans
`schulungAvis.js`) au lieu d'être recopié quatre fois — c'est la bonne décision,
et c'est aussi la source de ma trouvaille ①. `schulungAvis.js` passe de 119 à
136 lignes et il est cité **par personne** : sa croissance ne décale rien.

`RueckwegKnopf.jsx` n'est pas touché, et le raisonnement se vérifie : il est
cité 18 fois par ligne, il `await onGrund(...)` (`:60`) puis affiche son succès
(`:61`) dans un `try/catch`, donc un refus de la porte remonte comme avant. Et
les toasts **s'empilent** bien : `App.jsx:1210` fait
`setToasts(t => [...t, …])`. Vérifié, pas supposé.

**② Le plat porte le lieu aux trois avis.** Exécuté sur `schulungAvis.js` du
commit, `ort: "Schulungszentrum Mainz"` :

| avis | `text` (le plat) |
|---|---|
| annulation | `Muster-Thema · 03.11.2026 · Schulungszentrum Mainz — Dozent krank` |
| retour | `Muster-Thema · 03.11.2026 · Schulungszentrum Mainz — Dozent krank` |

L'annonce le portait déjà (`schulungAngekuendigtMitOrt`). Le push et les exports
voient donc le lieu sur les trois, ce que l'en-tête promettait et que le code ne
tenait que sur une.

**④ Le lieu se relit.** `VerwaltungBereich.jsx:1673` :
`{s.ort ? <span className="kf-item-g"> · 📍 {s.ort}</span> : ""}`, dans la
cellule de la période. Le choix est motivé sur place (pas de huitième colonne,
la maison l'a déjà tranché à la ligne du dessous) et il suit la logique de
l'avis : la date et le lieu voyagent ensemble.

**⑤ Corrigé — et le lot A l'a dit avant moi, en tête de son message.** « Ma
garde de date était TROP STRICTE… Le lot C a raison. » Exécuté, la règle neuve
fait bien ce qu'elle annonce : neuve sans date **refusée**, ancienne intacte
**passe**, **effacer** une date existante **refusée**. Et leur note que la
clause ⑦ de leur banc était verte AVANT le correctif « pour la mauvaise raison »
est le genre de chose qu'on ne lit pas souvent.

**82 fichiers / 1 039 tests verts** (module `verwaltung` + `i18n.coverage`), et
le banc neuf a 11 clauses.

---

## ① La garde i18n de l'avertissement a disparu avec la centralisation

Avant, `VerwaltungBereich.jsx:1529` portait le littéral :

```js
tt("Hinweis an den Mitarbeiter ist nicht rausgegangen")
```

Après, les quatre endroits écrivent `tt(AVIS_WEG_TEXT)`. **Le littéral n'existe
plus nulle part dans `src/`** (vérifié, hors dictionnaire : zéro occurrence).

Or `i18n.coverage.test.js` ne moissonne que les **littéraux**, par AST :

```js
if (p.node.callee.name === "tt" && p.node.arguments[0]?.type === "StringLiteral")
  cles.add(p.node.arguments[0].value);
```

`AVIS_WEG_TEXT` est un `Identifier`, pas un `StringLiteral` : la clé **sort du
périmètre du banc**. Les cinq traductions sont toujours là — je les ai lues à
l'exécution (fr « L'avis au collaborateur n'est pas parti », en, tr, pl, ro) —
donc **rien n'est cassé aujourd'hui**. Mais plus rien ne les tient : le jour où
quelqu'un élague les clés inutilisées du dictionnaire, ou change la valeur de la
constante, les quatre avertissements retombent en allemand **sans qu'un seul
banc rougisse**.

La centralisation est le bon geste (leçon n°275 : quatre copies qui
divergeraient). C'est son prix qui n'est pas nommé. Il est petit à payer : une
clause qui exige les cinq langues pour `AVIS_WEG_TEXT` — le banc neuf en a onze,
aucune ne le fait.

## ② Le relâchement du ⑤ est plus large que le défaut que j'ai signalé

Ce que j'avais mesuré : un clic « bezahlt » sur une Schulung sans date était
refusé **avec un motif qui parle de date**. Ce qui a été posé : la date n'est
exigée que d'une Schulung **neuve**, ou quand `von`/`bis`/`datum` **changent**.

Exécuté sur `schulungFehler` du commit, ancien enregistrement sans aucune date :

| ce qui change | verdict |
|---|---|
| `bezahlt` seul (mon cas) | **passe** ✔ voulu |
| le **thema** | **passe** |
| le **lieu** (`ort`) ajouté | **passe** |
| les **kosten** | **passe** |
| effacer une date existante | refus ✔ |
| une Schulung neuve | refus ✔ |

Donc le formulaire ✎ peut désormais réenregistrer une Schulung ancienne sans
date avec un autre intitulé, un lieu neuf et un autre coût — et elle ne sera
**jamais** obligée d'en acquérir une. C'est précisément ce que le message de la
garde dit vouloir empêcher : « *ohne Datum sperrt die Schulung keinen Tag und
niemand wird benachrichtigt* ». Un enregistrement sans date ne bloque aucun jour
et ne prévient personne, et il reste maintenant modifiable sans fin dans cet
état.

La règle plus étroite existait : exiger la date dès que quelque chose **d'autre**
que `bezahlt` change. La clause ⑥ du banc neuf n'épingle que le cas « bezahlt » ;
rien n'épingle les trois autres, ni dans un sens ni dans l'autre. Je ne tranche
pas — c'est une décision, et le lot A a documenté la moitié qu'il a choisie
(« effacer reste refusé ») sans nommer celle-ci.

## ③ L'avertissement arrive AVANT le mot de succès, sur une des quatre portes

Pour l'annulation, le choix est explicite et juste — le commentaire de `:1557`
le dit : « après le mot de succès, pas à sa place — le retrait A EU LIEU, seule
la cloche est tombée ».

Sur le retour du Papierkorb, l'ordre est **inversé**, et pas par choix :
`onGrund` est devenu `async` et affiche l'avertissement **dans** le rappel ;
`RueckwegKnopf.jsx:60` l'attend, puis affiche son succès en `:61`. Le
collaborateur lit donc « ⚠ L'avis au collaborateur n'est pas parti » **puis**
« ✓ Schulung wiederhergestellt ».

Les deux sont bien visibles (les toasts s'empilent, vérifié). Mais sur cette
porte-là l'ordre contredit le principe que la pièce vient d'écrire deux hunks
plus haut — et c'est la porte dont elle a décidé, à bon droit, de ne pas toucher
le composant. Le remède ne demande pas d'y toucher davantage : afficher
l'avertissement après, en le remontant à l'appelant plutôt qu'en le disant
depuis le rappel.

---

## Ce que je n'ai PAS couvert

- **Le rendu réel** des quatre toasts à l'écran : je lis l'ordre dans le code et
  la pile dans `App.jsx:1210`, je n'ai pas monté l'écran.
- **Les portes elles-mêmes** (`schulungSpeichern`, `schulungLoeschen`,
  `schulungWiederherstellen`) : je les avais vérifiées au premier tour, la pièce
  ne les touche pas (`repository.js` 3 900 → 3 900, un seul hunk, celui du juge).
- Si une Schulung ancienne **sans date** existe réellement en base : je n'ai pas
  mesuré la population, seulement qu'elle est possible (la porte ne demandait
  que `thema` avant le premier tour) et que les semis de démo en portent tous.
- La suite entière hors `verwaltung` et `i18n.coverage`.
