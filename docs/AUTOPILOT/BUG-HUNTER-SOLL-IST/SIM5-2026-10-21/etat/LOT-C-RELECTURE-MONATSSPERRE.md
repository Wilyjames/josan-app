# Lot C — relecture adverse des portes MONATSSPERRE ①-⑧ d'O6 (23.10, lecture seule)

Pièce : `sim5/korrektur-o6`, ① `872506710` … ⑧ `c2b641be7`, socle `05c636887`.
**Rien corrigé.** **Quatre trouvailles.** Portes **JOUÉES** sur le magasin en
mémoire avec août 2026 clos, calculs **EXÉCUTÉS**, bancs **joués** depuis un
arbre extrait du commit.

| ce qui m'était demandé | verdict |
|---|---|
| chaque refus sur mois clos a-t-il un motif nommé ? | **oui — les 18 appels** |
| un chemin d'écriture vers un mois clos reste-t-il ouvert ? | **OUI — trois, et aucun n'est dans les huit qu'O6 a nommées** : trouvailles ①②③ |
| 1:1 ? | **tenu sur le code verrouillé** (`repository.js` 2271 → 2271, tous hunks équilibrés) ; **deux renvois périmés ailleurs** : trouvaille ④ |

---

## D'abord ce qui est juste, parce que c'est l'essentiel du travail

**Le 1:1 est tenu là où il est le plus dur à tenir.**
`src/modules/unterkunft/repository.js` : **2 271 lignes avant comme après**, et
**tous** ses hunks équilibrés (`-448,15 +448,15`, `-682,8 +682,8`, et sept
`-N,7 +N,7`). Ce fichier porte **2 088 renvois**, jusqu'à la ligne 2 225 :
aucun ne devient faux. Les deux écrans touchés aussi (`UnterkunftBereich.jsx`
362 → 362, `UnterkunftUebersicht.jsx` 806 → 806).

Et la raison pour laquelle c'est tenu est écrite dans l'en-tête de
`monatsTore.js` : le calcul a été sorti du dépôt **parce que** le dépôt est cité
par numéro de ligne. `monatsTore.js` grossit de 95 à 277 lignes — et il est cité
**par personne**. C'est exactement la sortie à zéro décalage que je réclame
depuis hier, appliquée sans qu'on le lui demande.

**Le refus nomme le mois ET le motif, et je l'ai fait tomber** (témoin de ma
sonde, porte ⑧) :

```
Monat 2026-08 ist geschlossen — Vertrag beenden nicht mehr möglich.
Erst den Monatsabschluss öffnen.        [fehler.monatGeschlossen = "2026-08"]
```

Les **18** appels à `monatSperrePruefen` du module passent un motif nommé, sans
exception : `Belegung ändern`, `Tag im Plan setzen`, `Auszug`,
`Auszug zurücknehmen`, `Zuordnung beenden`, `Zuordnung wieder öffnen`,
`Vertrag beenden`, `Vertrag wieder öffnen`, les quatre `Zahlung …`, les quatre
`Unterkunft-…`. Et l'erreur porte `monatGeschlossen`, ce qu'un appelant qui
parcourt plusieurs mois peut distinguer d'une autre panne.

**Les calculs ne refusent ni trop ni trop peu** — douze cas exécutés
directement sur `monatsTore.js`, novembre tenu pour le mois courant :

| geste | mois demandés |
|---|---|
| terme effacé 08-20, **reposé 09-30** | `[08, 09]` — **s'arrête au terme reposé**, octobre clos ne bloque pas |
| terme effacé 08-20, reposé **vide** | `[08, 09, 10, 11]` — jusqu'à maintenant |
| terme effacé vide | `[]` — rien à rouvrir |
| reposé **antérieur** (09-20 → 07-05) | `[07, 08, 09]` — l'ordre inverse est pris |
| séjour →12-31, fin écrite 08-15 (**raccourci**) | `[08 … 12]` |
| séjour →08-15, fin écrite 12-31 (**allongé**) | `[08 … 12]` |
| fin **ouverte**, fin écrite 08-15 | `[08 … 11]` |
| patch d'un **lit seul** | `[]` |
| patch de `bis`, **valeur inchangée** | `[]` |

Le sur-appel que l'en-tête redoute (« un verrou qui refuse trop rend la colonne
inutilisable ») n'arrive pas : l'étendue s'arrête au terme reposé, et un patch
qui ne touche aucune date ne demande rien. **92 fichiers / 1 190 tests verts**
(module `unterkunft` + le banc `befunde-01-auszug-monat-geschlossen`).

Et O6 **déclare** ce qui reste : `belegen` (routé comme une décision de
politique, à bon droit), les deux `anlegen` et les deux `aendern` de
**Zuordnung** et de **Vertrag**. Je ne les compte pas contre la pièce : ils sont
nommés, mesurés et ordonnés. Mes trois trouvailles sont **hors** de cette liste.

---

## ① `unterkunftRepository.aendern` réécrit le loyer d'un mois CLOS

`repository.js:129-150` écrit `patch` en bloc dans la maison. Parmi les champs :
**`kostenMonat`** — et `monatsKostenAm` (`logic.js:550`) rend précisément
`u.kostenMonat` comme **repli** dès qu'aucun bail n'est actif à cette date. Le
champ est un simple `<input type="number">` à l'écran
(`UnterkunftHaeuser.jsx:131`, prérempli l.164, converti l.328) : c'est un geste
ordinaire de gestionnaire, pas un recoin.

**Joué, août 2026 clos :**

```
① aout CLOS : cout du 15.08 avant = 900 EUR, apres = 1500 EUR | refus ? AUCUN
```

Le loyer d'un mois clos passe de 900 € à 1 500 € sans que le verrou soit
consulté. Aucun appel à `monatSperrePruefen` dans la méthode. Et c'est la
**même** autorité que celle que les portes ⑥ et ⑧ protègent : leur propre
justification est « le TERME fait autorité sur le MONTANT (n°253) » — ici le
montant est touché en direct, sans passer par le terme.

Ce n'est pas `vertrag.aendern` (déclaré) : c'est `unterkunft.aendern`, qui n'est
dans aucune des huit.

## ② `unterkunftRepository.loeschen` vide un mois clos de ses nuits et de son loyer

`repository.js:174-280`. Le geste supprime la maison (`sSet` l.185) — donc
**ses `belegungen`, qui vivent sur l'objet maison** — et filtre ses
`zuordnungen` (l.216-218). **Joué, août clos :**

```
② aout CLOS : avant, 1 sejour(s) et 900 EUR de loyer en aout | supprime ? true
   | la maison existe encore ? false | baux qui survivent SANS maison = 1
   | refus ? AUCUN
```

Toutes les nuits d'août s'en vont, et le loyer d'août devient incalculable. La
porte ③ (`freigeben`) demande le verrou pour écrire **une** fin de séjour ; ici
le séjour entier disparaît sans rien demander.

Le bail qui survit sans maison n'est **pas** une trouvaille : le code le dit
exprès (l.218, « Comptés pour le Verlauf — pas supprimés »), c'est une décision
assumée du n°125. Je le note parce qu'il a une conséquence sur celle-ci : après
le geste, `monatsKostenAm` ne peut plus rien rendre pour ce bail — son logement
n'existe plus.

## ③ `mitarbeiterEntfernt` écrit un `bis` dans un mois clos — le geste même de la porte ③

`repository.js:828-862`. Pour chaque séjour **ouvert** de l'homme retiré, la
méthode écrit `bis: ende` (`ende = stichtag || heuteIso()`), avec
`beendetGrund: "Mitarbeiter entfernt"`. **Joué, août clos, stichtag 10.08 :**

```
③ aout CLOS : bis ecrit = « 2026-08-10 » | sejours bornes = 1 | refus ? AUCUN
```

C'est **mot pour mot** l'écriture que `freigeben` (l.687) fait passer par
`auszugMonate` + `monatSperrePruefen` depuis le train 4, et que la porte ③ vient
d'élargir aux étendues. Même champ, même effet sur les nuits, même mois — et
aucun verrou. La porte existe à dix lignes de là ; c'est l'appel qui manque.

Le `stichtag` vient d'ailleurs (le retrait d'un collaborateur), donc le geste
n'est pas toujours sous la main de celui qui le déclenche : raison de plus pour
que le refus soit porté par le dépôt et non par l'appelant.

## ④ Deux renvois périmés par la réécriture de `planFreigabe.js`

Hors MONATSSPERRE (c'est l'A15 ② de `2c4845ff2`/`82210c36f`, dans la même
plage) : `planFreigabe.js` passe de 171 à 185 lignes par une **réécriture** de
son bloc 114-126 en 114-140. Deux lignes du bloc d'avant ne se retrouvent plus
telles quelles, et surtout tout ce qui suit glisse de +14.

Le fichier n'a que **deux** renvois, et les deux pointent la **même** ligne :
`planFreigabe.js:156`. Le contenu cité (`ziel: { view: "unterkunft" }`) est
désormais en **:170** ; la ligne 156 porte maintenant
`const ziel = clean(e.mitarbeiterId) || …`.

Les deux citeurs sont les propres écrits d'O6 —
`fix/CINQ-ROUGES-DU-TRAIN-3.md:45` et `etat/O6.json:23` — et ils racontent
justement la correction faite à cette ligne. **Aucun banc ne rougit** (ce sont
des documents, pas des citations machine-vérifiées) : la trouvaille est
documentaire, et c'est tout ce que je lui donne. Mais le prochain lecteur
tombera sur la mauvaise ligne pour lire la preuve d'une correction.

---

## Un fait antérieur, que je ne compte pas contre la pièce

Le message de refus est **interpolé** :

```js
new Error(`Monat ${m} ist geschlossen — ${was} nicht mehr möglich. …`)
```

`tt()` ne peut pas trouver une chaîne construite : ce refus n'est donc dans
aucune des cinq langues, et le motif s'affiche en allemand. La fonction date du
04.09.2026 et le même patron vit dans `material/repository.js:239` et
`fahrgemeinschaft/repository.js:61` : **c'est antérieur**, ce n'est pas de cette
pièce, et je ne le compte pas. Je le nomme parce que les huit portes ajoutent
quatre motifs allemands de plus (`Zuordnung beenden`, `Vertrag beenden`,
`Zuordnung wieder öffnen`, `Vertrag wieder öffnen`) qui ne seront jamais
traduits, et que la décision appartient à qui tient le dictionnaire.

## Ce que je n'ai PAS couvert

- **Les cinq portes qu'O6 déclare ouvertes** (`belegen`, les deux `anlegen`, les
  deux `aendern` de Zuordnung et de Vertrag) : je les ai confirmées sans verrou
  en lisant, pas joué — elles sont annoncées, l'exécution est prête chez O6.
- Les autres méthodes du dépôt que je n'ai pas jouées :
  `nachfassBestaetigen`, `klaerung`, `parameterSetzen`,
  `kandidatHinzufuegen`/`kandidatEntfernen`, `planErzeugen`, `regeln.setzen`.
  Je n'ai pas établi si elles déplacent de l'argent ou des nuits.
- **La politique** sur `belegen` : c'est une décision, et elle n'est pas à moi.
- Les autres modules d'O6 (`material`, `fahrgemeinschaft`) ont leur propre
  `monatSperrePruefen` : je n'ai pas cherché chez eux les chemins manquants.
- La suite entière hors `unterkunft`.

## Post-scriptum — ma trouvaille ① de Kraftstoff est bouchée (recette `78df4873d`)

Vérifié à l'existence sur le tip `149989bba` : la recette de la porte du seuil
porte **cinq pas pour cinq ancres, toutes présentes** —
`kraftstoff.leitstand`, `kraftstoff.reiter-einstellungen`,
`kraftstoff.einstellungen-toleranz`, `kf-einst-toleranz-feld` (unique dans
`src/`), `kraftstoff.einstellungen-toleranz-speichern`. Deux détails :

- l'annotation annonce `kraftstoff.leitstand` à **`src/legacy/App.jsx:14711`** ;
  l'ancre est en **`:15080`** sur ce même arbre — 369 lignes plus bas ;
- `scripts/v10/abdeckung-455/lot-h2-kraftstoff.mjs:81` touche encore
  `kraftstoff.verbrauch-schwelle-speichern`, qui n'existe plus. L'annotation le
  **dit** et le range hors périmètre : c'est déclaré, pas caché.
