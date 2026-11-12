# Relecture adverse — O6, A15 (`2c4845ff2` + `82210c36f`)

**Lot** B (intégration) · **lecture seule, rien touché** · 23.10.2026
Bancs d'O6 rejoués : **23/23**. Ordre : « la tâche *chercher le logement*
arrive au Unterkunft-Manager, et *freigegeben* au MA ».

> **3 trouvailles**, dont une qui fait passer un banc existant de **vert à
> rouge**. Le panneau lui-même est bien bâti ; ce sont ses deux bouts — la
> langue et le destinataire — qui ne suivent pas.

## Trouvaille 1 — la livraison rend rouge un banc qui était vert

`src/__tests__/i18n.coverage.test.js` :

| révision | résultat |
|---|---|
| `2c4845ff2^` (la base) | **10/10 vert** |
| `82210c36f` (la livraison) | **5 échecs / 5 verts** |

Les **cinq** langues tombent, et l'assertion nomme la clé :

```
AssertionError: UNTERKUNFT SUCHEN: expected { … } to have property "UNTERKUNFT SUCHEN"
```

Trois chaînes neuves du panneau ne sont dans **aucun** dictionnaire —
ni `i18n.auto.js`, ni `i18n.js`, **ni l'un ni l'autre n'ayant été touché**
par les deux commits :

* `UNTERKUNFT SUCHEN` — le titre du panneau
* `Die Einsatzplanung hat eine Unterkunft freigegeben. Gesucht ist sie noch nicht — …` — son explication
* `suchen` — la pastille de **chaque** ligne

Soit **15 entrées manquantes** (3 × 5). Les deux autres clés (`Nächte`,
`offen`) existaient déjà. `i18n.auto.js` reste à 13264 clés par langue.

À l'écran, l'allemand étant la clé, un lecteur fr/en/tr/pl/ro voit le titre,
l'explication et toutes les pastilles **en allemand**. Le commit `82210c36f`
dit « mon panneau laissait un rouge, et mon filet ne pouvait pas le voir » :
celui-ci est resté.

## Trouvaille 2 — la moitié « MA » est calculée, puis jetée

`planFreigaben()` rend **trois** choses :

```js
return { aufgaben, hinweise, sollIds };
```

L'unique lecteur de production, `UnterkunftBereich.jsx:327`, prend
`.aufgaben` et **rien d'autre**. Mesuré :

* `freigabeHinweis` — l'avis au MA, « Unterkunft freigegeben » (l.143-164) —
  n'est appelé que depuis `planFreigaben` **et des bancs** ;
* `hinweise` n'apparaît nulle part dans le cockpit ;
* `UK_FREIGABE_TYP` n'est émis par **aucun** `Waechter` (compte : **0**),
  alors que c'est le motif de la maison — `MaterialWaechter`,
  `FuhrparkWaechter`, `KraftstoffWaechter`, `UnterkunftWaechter`,
  `AbwesenheitWaechter`, `KoordinationWaechter` émettent tous vers
  `notificationsRepository` avec leur `sollIds` ;
* `sollIds`, que `planFreigaben` construit **précisément pour cette
  émission**, n'est lu par personne.

**La règle est écrite, benchée, et n'atteint aucun écran.** La seconde
moitié de l'ordre de le propriétaire n'est pas rendue — ni panneau, ni cloche.

## Trouvaille 3 — le panneau ignore le lecteur que le module déclare

Le module désigne son destinataire, sans ambiguïté :

```js
export const UK_SUCHE_LESER = Object.freeze(["unterkunft"]);   // l.40
an: "dispo:" + UK_SUCHE_LESER[0],                              // l.132
```

Or ni `SucheAufgabenTafel`, ni le câblage de `UnterkunftBereich` ne portent
la moindre garde de profil (**0** occurrence de `UK_SUCHE_LESER`, `drole` ou
`profil` dans l'un comme dans l'autre). Et la vue `unterkunft` est tenue par
**huit** profils :

`master · chefin · teamleiter · einsatzleiter · unterkunft ·
fahrgemeinschaft · verwaltung · qm`

Une tâche adressée à **un** profil s'affiche donc à **huit**. Je ne dis pas
que c'est faux — un aperçu partagé peut se vouloir ainsi. Je dis que le
module déclare un lecteur, que l'écran ne le lit pas, et que rien dans la
livraison ne tranche cet écart. C'est à décider, pas à deviner.

## Ce qui est bon, et vérifié plutôt que cru

* **Le 1:1 est réellement tenu** — `UnterkunftUebersicht.jsx` 806 → 806,
  `UnterkunftBereich.jsx` 362 → 362. Et je ne me suis pas arrêté au total :
  les **29** citations par ligne du dépôt ont été comparées une à une,
  **toutes intactes**, y compris la plus haute (l.794).
* `planFreigabe.js` grandit de 14 lignes — **légitime** : il n'est **jamais**
  cité par numéro de ligne (mesuré, zéro occurrence).
* **La recomposition de `text` est exacte au caractère**, vérifiée par
  substitution : `${wer} · ${ort}${naechteWort}` redonne mot pour mot
  l'ancienne expression. La cloche lit donc la même phrase qu'hier.
* Le panneau est **pur**, nourri en props — et O6 a trouvé seul, puis
  documenté, sa première version qui lisait elle-même et faisait rougir
  dix-sept clauses (« No QueryClient set »). C'est le bon réflexe.
* Le découpage `wer` / `ort` / `naechte` supprime bien la répétition du nom
  et des nuits, et il est fait **une seule fois**, dans la logique.

## Les trois questions, répondues

| question | réponse |
|---|---|
| la tâche arrive-t-elle à l'écran du manager ? | **oui** — mais aussi à sept autres profils, sans garde *(trouvaille 3)* |
| « freigegeben » au MA ? | **non** — calculé puis jeté, aucun écran, aucune cloche *(trouvaille 2)* |
| 1:1 dans les fichiers cités ? | **oui** — vérifié ligne à ligne sur les 29 citations |
| cinq langues ? | **non** — 15 entrées manquantes, et le banc `i18n.coverage` passe de vert à **rouge sur les cinq langues** *(trouvaille 1)* |

**lot B : relecture A15 — 3 trouvailles.**
