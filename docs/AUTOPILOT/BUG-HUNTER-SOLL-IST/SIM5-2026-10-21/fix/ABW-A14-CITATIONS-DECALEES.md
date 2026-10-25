# ABW-A14-CITATIONS-DECALEES — ma porte a déplacé 50 citations d'autres fiches

**Lot** C (A14 · le visa d'un point de la Baustellen-Checkliste)
**Branche** `sim5/korrektur-checkliste-a14`
**Fichier touché** `scripts/v10/lauf4/kontrollen.mjs` (fiches FAKTEN d'autres lots)
**Cause** la mienne, et nommée comme telle.

## Le rouge

`src/__tests__/lauf4/kontrollen.test.js ⑦` — « chaque motif cité se lit à sa
ligne de source » :

```
2026-11-27|projektmanager|ohne-grund|projekteRepository.loeschen#kontrolle :
« Grund angeben — die Löschung wird protokolliert » absent de
src/modules/projekte/repository.js:331
```

## La cause

`src/modules/projekte/repository.js` est **cité par ligne 55 fois** par les
fiches FAKTEN. La règle de la campagne — *REMPLACER, JAMAIS INSÉRER dans un
fichier cité par ligne* — s'y applique donc, et je ne l'avais pas vue : j'y ai
fait deux **insertions**.

Mesuré au `diff` contre la base `fb28b58a7` (606 lignes → 699) :

| insertion | lignes | ce que c'est |
|---|---|---|
| après base 60 | +19 | les trois messages de refus constants de la porte |
| après base 147 | +74 | la porte `punktGeprueft` (cur 167–240) |

D'où la règle de report exacte :

- base ≤ 60 → inchangée
- base 61 … 147 → **+19**
- base ≥ 148 → **+93**

**Une porte ne peut pas s'ajouter sans insérer.** `aktenRepository` se ferme
bien avant la dernière ligne citée (base 557), donc aucune place en fin de
fichier ne laissait les citations intactes : l'insertion était inévitable, et
c'est la citation qui devait suivre. C'est la seule correction à la cause
disponible ici, et il faut le dire plutôt que de laisser croire que la règle
« jamais insérer » était tenable telle quelle dans ce cas.

## Deux pièges mesurés, pas supposés

1. **Le « plus proche texte » mentait.** Résoudre chaque ligne citée en
   cherchant son texte le plus proche donnait des décalages `[-69, -64, 19,
   20, 21, 48, 55, 56, 60, 93]` : les lignes vides et les lignes répétées
   (`const alle = await sGet(…)`, `});`) se ressemblent trop. Aucun de ces
   décalages n'existe. Seul le `diff` par hunks donne la vérité.
2. **`diff` lui-même alignait à faux.** Il annonçait `144a164,237`, soit une
   césure après base 144 — parce que ma porte **finit** par les trois mêmes
   lignes que la porte d'avant (`invalidateQueries`, `return neu;`, `},`). La
   vraie césure est après base **147** : `aktenRegisterSetzen` se referme
   aujourd'hui à `cur 166`, et ma porte commence à `cur 167`. Une correction
   faite sur le hunk brut aurait fait pointer la citation 145 sur l'invalidation
   de MA porte au lieu de la sienne — même texte, autre porte.

## La correction

Les 50 citations des fiches **étrangères** sont reportées par cette règle.
Vérification faite citation par citation : l'amont de 4 lignes **et** la ligne
citée elle-même sont le même texte qu'à la base — 50 sur 50.

Une seule perd de l'aval : `kontrollen.mjs:1440`, citation `145 → 164`
(`aktenRepository.konsolidieren`, champ `doppel`, résultat `ok`). Sa fenêtre
se terminait par le début du commentaire de `konsolidieren` et se termine
maintenant par celui de ma porte. La ligne citée et son amont sont intacts.

**Les citations de ma propre fiche (`kontrollen.mjs:1965` : 203, 206, 215, 221,
235) ne sont PAS touchées** : elles ont été relevées sur le fichier d'aujourd'hui.
Le script de report les exclut nommément — appliquer la règle là aurait cassé
une fiche juste, par coïncidence de texte (base 206 et cur 299 portent la même
ligne de commentaire de `anlegen`).

## Ce qui reste rouge, et qui doit trancher

Ce décalage n'explique qu'un des rouges. Les autres ont tous **une seule et
même cause**, qui n'est pas technique :

- `kontrollen.test.js ①` et `③` : les `*.kontrolle.json` posés sur le disque
  n'ont pas les 11 contrôles de ma porte ;
- `leser-anker-poser ⑬` : même chose ;
- `liens.test.js ⑦` : le registre posé doit couvrir **chaque porte
  d'écriture** de `gate-sweep.json` — ma porte y est maintenant, pas dans le
  registre ; `⑧` suit.

Ces quatre bancs exigent que les artefacts posés **égalent** la sortie du
générateur. La coordination m'a dit de **ne pas pousser les artefacts
régénérés**, et je les ai restaurés. **Les deux consignes ne peuvent pas être
vraies en même temps** dès que le code gagne une porte. Je ne tranche pas à sa
place : je ne masque pas le rouge, je le nomme, et je dis d'où il vient.

Deux sorties possibles, à son choix :

- soit les artefacts régénérés voyagent avec le lot (un `git add` des
  `*.kontrolle.json`, du registre `liens` et de `gate-sweep.json`) ;
- soit la régénération est faite au train, après fusion, par le lot qui en est
  le seul écrivain — `LANCEMENT-CLOUD-LAUF-4.md:97` nomme **K4** « seul
  écrivain de `kontrollen.mjs` et des `*.kontrolle.json` ».

Cette même ligne 97 est la deuxième question ouverte : j'ai écrit dans
`kontrollen.mjs` (ma fiche, demandée au lot C ; et maintenant ce report de 50
citations causé par mon code). C'est K4 qui en est déclaré l'écrivain. J'ai
corrigé parce que laisser un rouge en place est interdit et que la cause est la
mienne — mais la gouvernance est à confirmer, pas à présumer.
