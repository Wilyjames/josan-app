# LAUF 4 · K2 — **CORRECTION** : `ketten` n'est pas du seul côté de l'app

Relevé daté de ma tête `l4c-k2` **e0335ffd7**, app lue au même commit.

Mon tableau du 15.10 (`K2-DE-QUEL-COTE-EST-LE-TROU.md`, ligne `ketten`) dit :

> | `ketten` | **non** | oui mais **composite** | **L'APP SEULE** | 12 |

et, plus bas : « Pour `ketten`, c'est plus profond : l'id est composite et la
chaîne s'ouvre depuis une cellule du plan. »

**Cette ligne est fausse sur sa colonne la plus importante.** Les 12 fautes de
`ketten` attendent **LES DEUX CAMPS**, et je l'ai trouvé en voulant poser les
gabarits — pas en relisant le tableau. **C'est la huitième correction du jour,
et la première qui porte sur une conclusion que j'avais déjà publiée.**

---

## CE QUE J'AVAIS RAISON DE DIRE, ET QUI SE PRÉCISE EN SA FAVEUR

L'écran des chaînes est l'un des MIEUX balisés que j'aie lus de tout le lot.
`ErsatzVorbereiten.jsx` pose une ancre par étape — `data-anker={"kette.schritt-" + s.code}`
(`:193`) — plus `kette.start` (`:303`), `kette.stand`, `kette.dossier`,
`kette.unumkehrbar`, `kette.ohne-tuer`, et la fenêtre elle-même porte
`kette.fenster` (`App.jsx:12112`). Les trois gestes d'une étape (« Ja geben »,
« Ausführen », « Zurückziehen », `:245-258`) se distinguent par leur libellé
dans une ligne déjà ancrée : **exactement la forme que je sers sans difficulté
ailleurs.** Le `schritte: ["bestaetigung_anfordern"]` du geste se lit même en
un pas, `${eingabe.schritte.0}` — le DSL indexe un tableau (`pfadLesen` découpe
sur `.` et `"0" in Object(tableau)` est vrai).

Donc oui : **tout le bas de l'écran est posable aujourd'hui.** Le blocage est
ailleurs, et il est en DEUX morceaux, pas un.

## ① CÔTÉ APP — UN SEUL BOUTON, ET IL NE DIT PAS SUR QUI IL PORTE

La chaîne s'ouvre par `App.jsx:10741` :

```jsx
<button type="button" className="wchip" data-anker="kette.oeffnen"
  title={tt("Ersatz vorbereiten")} onClick={() => setErsatzKette({bi, pi, d})}>
```

L'ancre existe. **Ce qui manque est ce qu'elle désigne** : `bi`, `pi` et `d`
sont dans la portée de la ligne, et aucun des trois n'entre dans le DOM. Une
semaine avec deux absents porte deux boutons `kette.oeffnen` rigoureusement
identiques, et le joueur prend le premier.

C'est **mot pour mot** le défaut que mon tableau décrit pour
`dokumentregisterZeiger` (« la valeur est là, elle n'est simplement pas dans le
DOM ») et c'est le même remède d'une ligne — avec, cette fois, un modèle à
copier qui vit dans le MÊME fichier : `kasten.person-loeschen` porte
`data-kasten={bi}` et `data-zeile={pi}` (`App.jsx:10728`), treize lignes plus
haut.

## ② CÔTÉ GESTE — LE `ketteId` EST ÉCRIT DANS UN VOCABULAIRE DE SEMAINE QUE LE PLAN NE PRODUIT PAS

Et c'est ce morceau-là que mon tableau a manqué.

`ketteId(code, kontext)` (`src/lib/ketten/repository.js:185-193`) compose :

```js
const schicht = txt(k.sid) || [txt(k.weekTag), txt(k.block), txt(k.tag), txt(k.pi)].join("_");
return `${txt(code)}:${schicht}:${txt(k.abwesender).toLowerCase()}`;
```

Le plan ne fournit **pas** de `sid` — son `kontext` est
`{weekTag: week.tag, block, tag, pi, abwesender, baustelle, datum, funktion}`
(`App.jsx:12105-12108`), et `ErsatzKetteHost` le passe tel quel à `ketteId`
(`:71`). C'est donc la branche composite qui s'applique, avec **`week.tag`**.

Or les cinq portes de `ketten` portent toutes

```
ketteId: "abwesenheit:2026-W49_0_2_0:jonas weber"
```

tandis que `week.tag` s'écrit, partout ailleurs dans la campagne,
`"23.11-29.11.26"` / `"30.11-06.12.26"`. **Les deux vocabulaires cohabitent
dans la table des faits elle-même** : sur ses 69 `weekTag`, deux fiches seulement
emploient la forme ISO (`kettenRepository.vorbereiten` et
`verwaltungRepository.einsatzFreigabeAnfordern`) ; toutes les autres emploient
l'intervalle de dates.

**Ce n'est pas une erreur de semaine, c'est une erreur de NOM** : W49 est bien
la semaine du 30.11–06.12, et `_0_2_0` y désigne bien le mercredi 02.12, jour
où Jonas Weber est l'absent. Le geste vise le bon trou sous un autre nom.

**Conséquence, et elle est plus insidieuse qu'un bouton introuvable :** le
joueur n'échouerait PAS. L'écran ouvre le dossier, compose SON id, et appelle
la porte avec. Le geste se jouerait jusqu'au bout — et c'est l'ORACLE qui
trancherait faux, en comparant un id du plan à un id ISO. **Un faux rouge à la
vérification, après un geste réussi** : le pire endroit où découvrir un défaut
de vocabulaire.

**Remède côté geste, d'un mot :** écrire le `ketteId` avec le `weekTag` du plan
(`30.11-06.12.26_0_2_0`), ou mieux, le faire composer par la fonction exportée
`ketteId()` au lieu de l'écrire à la main — elle est publique, et c'est elle qui
fait foi.

---

## TROISIÈME FAIT, TROUVÉ EN CHEMIN ET QUI NE CHANGE PAS LE CLASSEMENT

`ErsatzKetteHost.jsx:112` appelle `schrittZurueckziehen` avec
`grund: tt("Zurückgezogen")` — **le motif est écrit en dur par l'écran.** Comme
pour `faelleRepository.entfernenWo` une heure plus tôt, un contrôle MISSING REASON sur
cette porte ne peut pas se jouer ici : un écran ne peut pas omettre un motif
qu'il écrit lui-même. C'est la deuxième occurrence du même fait en deux heures ;
je commence à croire que c'est un IDIOME de la maison plutôt qu'un oubli, et
je le note comme tel sans en faire un grief.

---

## CE QUE CETTE CORRECTION APPREND SUR MA MÉTHODE

Le tableau du 15.10 classait quatorze domaines en lisant, pour chacun, **la
ligne qui rend l'objet** — et il a eu raison treize fois. Pour `ketten`, la
ligne qui rend l'objet n'est pas celle qui décide : le dossier n'est pas une
ligne de liste, c'est un OBJET COMPOSÉ dont l'identité est calculée par une
fonction. **Mon test — « l'id est-il dans un attribut ou seulement dans la
`key` ? » — ne pose pas de question à une identité calculée.** Il m'a rendu une
réponse sur la moitié du problème et je l'ai prise pour le tout.

Ce qui l'a attrapé, encore une fois, n'est pas une relecture : c'est d'avoir
essayé de POSER le gabarit. Quatre des huit corrections du jour viennent de là.
La règle que j'en tire, et qui vaut pour le reste du lot : **un domaine classé
« l'app seule » n'est pas vérifié tant qu'on n'a pas écrit le gabarit qu'il
rendrait possible.** Les deux autres domaines que j'ai classés ainsi
(`dokumentregisterZeiger`, 11 fautes) n'ont pas subi cette épreuve. Je ne les
reclasse pas — je dis qu'ils ne sont pas vérifiés au même titre.
