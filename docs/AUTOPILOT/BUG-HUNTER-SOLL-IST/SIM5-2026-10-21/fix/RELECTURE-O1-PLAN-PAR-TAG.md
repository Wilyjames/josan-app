# Relecture adverse — O1, le plan visé par tag (`52df8f6bb`)

**Lot** B (intégration) · **lecture seule, rien touché** · 23.10.2026
Banc d'O1 rejoué : **9/9**. Gate Sweep et i18n non recalculés (rien modifié).

> **3 trouvailles.** Le correctif lui-même est juste et bien visé ; ce qui
> ne tient pas, c'est ce qui était censé **garder** le terrain gagné.

## Trouvaille 1 — le cliquet ne tient pas la ligne qu'il annonce *(prouvé par mutation)*

La clause ⑨ dit : « ce qui vise encore une PLACE est COMPTÉ, et on n'en
ajoute pas ». Elle compte en réalité **une seule forme syntaxique** :

```js
const n = APP.split("updateWeek(wi,fn)").length - 1;   // = 2
expect(n).toBeLessThanOrEqual(2);
```

Or la forme majoritaire dans le fichier n'est pas `updateWeek(wi,fn)` mais
`updateWeek(wi, w=>{…})`. **Mutation jouée** : j'ai ajouté dans `PlanEdit`
une écriture neuve visant la position —

```js
const mutNeu=(x)=>{updateWeek(wi,w=>{w.zzz=x;});};
```

— et le banc est resté **9/9 vert**. Le cliquet n'a rien vu. `App.jsx`
restauré ensuite, `git status` vide.

**Cure** : compter la cible, pas la ponctuation —
`APP.match(/updateWeek\(\s*(?:wi|i)\s*,/g)`. Le nombre de référence devient
alors celui de la trouvaille 2, et le cliquet garde enfin ce qu'il promet.

## Trouvaille 2 — le compte annoncé est faux : **13**, pas 2, et 3 sont dans `PlanEdit`

Le commit dit : « deux écritures visant la position restent, toutes deux sur
la MÊME ligne compactée de `MaterialView` (App.jsx:15622) ». Relevé
(commentaires écartés — `l.11317` en est un, pas un appel) :

| composant | lignes | nombre |
|---|---|---|
| **`PlanEdit`** | 8723, 12201, 12254 | **3** |
| `LNView` | 14426, 14528, 14569, 14575, 14583, 14611, 14662 | 7 |
| `Dispo` | 5233 | 1 |
| `MaterialView` | 15622 (deux sur la ligne) | 2 *(les seules nommées)* |

Je **ne compte pas** les indices qui ne viennent pas du rendu courant
(`r.wi`, `e.wi`, `v.wi`, `+wiK`, `nw.wi2`) : la distinction d'O1 est
légitime et je la respecte. Les treize ci-dessus sont tous l'indice du rendu
courant, ou l'indice d'une boucle locale.

**Ceci contredit l'argument du commit lui-même** : « en corriger une seule
aurait laissé deux écritures sur la position : ce n'est pas un
élargissement, c'est la même faute au même endroit. » Trois sont restées au
même endroit.

**Les deux pires, et dans les deux l'identité est déjà sous la main :**

* **`App.jsx:8723`** — la plus grave :
  ```js
  data.weeks.forEach((w,i)=>{const ids=proWoche[w.tag];if(ids)updateWeek(i,nw=>{…});});
  ```
  `w.tag` est lu **sur la même ligne** pour chercher `ids`, puis l'écriture
  vise `i`. Et c'est une boucle **multi-semaines** : un décalage de
  `data.weeks` ne corrompt pas une semaine, il en corrompt plusieurs d'un
  coup. La cure est d'un seul mot : `updateWeek(w.tag, …)`.
* **`App.jsx:5233`** (`Dispo`) — `props.updateWeek(i, …)`, alors que
  `r.weekTag` est utilisé **trois lignes plus haut**. Le bloc de
  commentaires juste au-dessus raconte déjà un incident sur ce même appel
  (S38, 06.09).

`LNView` porte `week` en prop : `week.tag` y est disponible partout.

## Trouvaille 3 — la clause ⑧ démontre l'arithmétique du décalage, elle ne reproduit pas le cas

La question posée était : « le banc reproduit-il le cas réel, `data.weeks`
qui bouge entre le geste et l'updater ? » **Non.** La clause ⑧ construit
trois littéraux et prouve une propriété de `Array.prototype.findIndex` ;
elle ne touche jamais `updateWeek`. **Si le correctif était annulé, ⑧
resterait verte** — seule la clause ② (épinglage du texte source) mordrait.

Ce n'est pas un reproche de méthode : O1 l'écrit en toutes lettres, et **sa
raison est exacte — vérifiée**. Aucun banc de la maison n'importe `App.jsx` :
sur 366 fichiers qui le citent, **0** fait un `import`, tous le lisent par
`readFileSync`. La protection du comportement est donc **textuelle**, et
c'est tout ce qu'elle peut être tant qu'`updateWeek` n'est pas extrait.

## Observation — pas une trouvaille

`toast(…)` est appelé **dans l'updater de `setData`**, qui doit être pur
(React peut le rejouer). Je ne le compte pas comme trouvaille, pour deux
raisons mesurées : **StrictMode est absent** du point d'entrée (pas de
double invocation en dev), et **`saveWeekDebounced(w)` était déjà** un effet
de bord dans ce même updater, avant ce correctif. Le toast n'introduit donc
pas une classe nouvelle — il la rend seulement visible si elle se produit.
`toast` est bien stable (`useCallback(…, [])`, l.1209), donc l'ajouter aux
dépendances de `updateWeek` ne déstabilise aucun consommateur.

## Les quatre questions, répondues

| question | réponse |
|---|---|
| chaque chemin d'écriture vise-t-il par tag ? | **non** — 13 par position, dont 3 dans `PlanEdit` même |
| un tag introuvable dit-il pourquoi, sans rien avaler ? | **oui** — toast rouge, fait + cause + remède, 5 langues symétriques (13293 clés chacune), aucune recopiée ; le garde-fou rend toujours `d`, l'écran blanc du 23.07 ne revient pas |
| le banc reproduit-il le cas réel ? | **non** — démontré à côté ; raison valable et vérifiée |
| 1:1 dans App.jsx ? | **oui** — 22593 lignes avant et après, 5 remplacées par 5 |

## Ce qui est bon, et mérite d'être dit

Le ciblage est juste et l'identité n'est pas écrite deux fois : les trois
aides réutilisent `weekTag` (l.7079), déjà gardé. La sortie muette est
devenue une phrase qui nomme le remède. Et O1 a trouvé et corrigé son propre
banc de mesure, qui épinglait la cible fautive — un banc qui gèle un défaut
est pire qu'un banc absent, et il l'a vu seul.

**lot B : relecture plan par tag — 3 trouvailles.**
