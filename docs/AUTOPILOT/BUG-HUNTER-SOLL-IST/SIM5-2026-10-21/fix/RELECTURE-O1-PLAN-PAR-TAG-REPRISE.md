# Relecture de la reprise — O1, plan par tag (`0c3febb74`)

**Lot** B (intégration) · **lecture seule, rien touché** · 23.10.2026

> **0 trouvaille.** Mes trois reproches sont traités à la lettre, et le plus
> important est vérifié par la mutation même qui passait avant.

## ① Les treize écritures visent l'identité

`updateWeek(<indice du rendu>, …)` : **14 → 2**, et **les deux restants sont
des commentaires** (l.5168 et l.11317, deux notes d'histoire qui citent
l'ancienne forme). Plus aucune écriture par position.

Chaque site est converti avec l'identité que j'avais nommée :

| site | avant | après |
|---|---|---|
| `5233` *(Dispo)* | `i` | **`r.weekTag`** — l'identité qui était trois lignes plus haut |
| `8723` *(la boucle)* | `i` | **`w.tag`**, et `forEach((w)=>` a perdu son `i` |
| `12201`, `12254` | `wi` | `weekTag` |
| `LNView` ×7 | `wi` | `weekTag` |
| `MaterialView` ×2 | `wi` | `weekTag` |

`weekTag` est déclaré dans les trois composants (l.7079, 14345, 15622) et
**avant** chaque usage — vérifié, pas supposé.

**Le retrait du prop `wi`** des signatures de `LNView` et `MaterialView` est
propre : j'ai cherché les références orphelines, il n'en reste aucune. Les
`wi` encore présents sont des **propriétés d'objet** — `{tag:w.tag, wi:i}`
qui construit un enregistrement (l.14655), et `v.wi` (l.15796, 15979, 15980),
l'indice étranger au rendu qu'O1 garde à bon droit.

## ② Le cliquet compte par expression — et il sait qu'il sait compter

```js
const places = sansKommentare(APP).match(/updateWeek\(\s*(?:wi|i|idx|index)\s*,/g) || [];
expect(places).toHaveLength(0);
```

Deux choses que je n'avais pas demandées et qui valent d'être dites : il
**retire les commentaires** plutôt que de réécrire l'histoire pour verdir un
banc, et il **se teste lui-même** sur une chaîne synthétique — un cliquet qui
ne sait pas lire prouverait seulement qu'il ne sait pas lire.

**La preuve décisive.** J'ai rejoué *exactement* la mutation qui passait
inaperçue sur `52df8f6bb` — `const mutNeu=(x)=>{updateWeek(wi,w=>{w.zzz=x;});};`
dans `PlanEdit`. Elle fait désormais rougir **trois clauses**, et le cliquet
nomme la forme fautive :

```
une ecriture par place issue du rendu est revenue : updateWeek(wi,
```

`App.jsx` restauré ensuite, `git status` vide.

## ③ La clause ⑧ joue le cas réel

La règle a quitté `App.jsx` pour `src/modules/schale/wochenziel.js`
(`wochenIndex`), et — le point qui compte — **`App.jsx` l'importe et
l'appelle vraiment** (l.525 et l.2421) : le ternaire en ligne a disparu. Une
seule implémentation, lue par l'écran **et** par le banc ; pas de copie qui
ne mesurerait qu'elle-même.

La clause ⑧ exerce cette vraie fonction sur une liste qui bouge, et elle
couvre en plus **le cas de la boucle** (`App.jsx:8723`), celui que j'avais
signalé comme le pire parce qu'il corrompait plusieurs semaines d'un coup.

## Contrôles de régression

| contrôle | résultat |
|---|---|
| banc du plan par tag | **10/10** |
| banc du déclencheur | **5/5** |
| `src/modules/material` + `src/modules/ln` | **148 fichiers, 2120 verts** |
| `i18n.coverage` *(la leçon d'A15)* | **10/10** |
| 1:1 dans `App.jsx` | **22593 avant comme après**, 17 remplacées par 17 |
| les 2741 lignes d'`App.jsx` citées par les artefacts | 5 modifiées — **les 5 sites du correctif eux-mêmes** ; aucune autre n'a bougé |

Sur ce dernier point : le 1:1 protège la **numérotation**, pas le contenu.
Qu'une ligne citée change *parce qu'on y corrige le défaut qu'elle cite* est
attendu ; ce qui compte est qu'aucune des 2736 autres n'ait bougé.

## Une limite résiduelle, qui n'est pas une trouvaille

Le cliquet reconnaît `wi | i | idx | index`. Une écriture future par position
nommée autrement (`pos`, `k`) lui échapperait. C'est inhérent à un cliquet
textuel — mes propres gels ont le même caractère — et O1 nomme le compromis.
Je le signale pour mémoire, pas comme un défaut à corriger.

**lot B : relecture plan par tag — 0 trouvaille.**
