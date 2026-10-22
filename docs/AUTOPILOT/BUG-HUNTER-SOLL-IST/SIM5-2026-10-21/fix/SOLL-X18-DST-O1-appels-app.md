# SOLL-X18-DST, volet `App.jsx` — les deux appels connaissent leur jour

**Ligne** O1 la coque · **branche** `sim5/korrektur-o1` · **22.10.2026 au matin**
**Verdict : CORRIGÉ.**

Routé vers O1 par O3 (`ROUTAGE.jsonl`, `sim5/korrektur-o3`), qui avait posé le
paramètre et branché ses trois appelants de modules.

## 1. La décision, et elle est de Wilfrid

21.10 au soir, reprise dans `CONSIGNES-SIM5.md` §0 bis : « Tranche en heures
écoulées : la nuit du 25.10 compte le temps réellement écoulé (la nuit fait 9 h
de présence réelle), pour le repos et la paie. »

Le Soll est donc : **une vacation qui enjambe un changement d'heure se compte en
temps réellement écoulé.** Ce n'est pas une lecture de cette ligne, c'est une
règle d'argent et de droit, et elle appartient à Wilfrid seul.

## 2. Ce qui manquait

O2 avait aligné les quatre lectures de `src/lib` ; O3 avait branché
`spanneMinuten`, `istAbweichung` et `istMeldung`
(`src/modules/durchfuehrung/differenz.js`) sur `minutenSeitBasis`, avec un
paramètre **`datum` facultatif** — sans lui, la lecture d'avant tient intacte.
Ses trois appelants de modules passaient déjà le jour.

Les **deux appels d'`App.jsx`** ne le passaient pas. Ils connaissent pourtant ce
jour : ils s'en servent à la ligne voisine pour le mois, pour le verrou de
clôture du mois, et pour `schichtDatum` du journal. La différence affichée sur
la cellule de `/plan` et celle écrite au journal se comptaient donc encore **au
tour d'horloge**, la seule lecture que la décision écarte.

## 3. Ce que ça coûtait, en clair

Nuit du 24 au 25.10.2026, Schicht prévue 22:00–06:00. Elle dure **9 heures
réelles**, pas 8. Un homme qui s'arrête à 23:30 a manqué **7 h 30**, pas 6 h 30 :

| | ce que l'écran disait | ce qu'il dit |
|---|---|---|
| nuit de 25 h (24.10.2026) | `-6:30` | `-7:30` |
| nuit de 23 h (27.03.2027) | `-6:30` | `-5:30` |
| nuit ordinaire | `-6:30` | `-6:30` |

Et c'est ce chiffre-là qui part au Lohn.

> **⚠ LE PIÈGE, ÉCRIT POUR QU'IL NE REPRENNE PERSONNE.** Quand le plan **et** le
> réel enjambent tous deux la même nuit, les soixante minutes s'ajoutent des deux
> côtés et la DIFFÉRENCE ne bouge pas : 22:00–06:00 contre 22:00–05:00 vaut
> `-1:00` avec ou sans le jour. Une mesure qui n'aurait regardé que ce cas-là
> aurait conclu « le jour ne sert à rien » et refermé le dossier. **L'écart naît
> quand UN SEUL des deux enjambe.** La clause ④ du banc tient exactement ce
> cas-là, et la clause ⑦ garde qu'une nuit ordinaire ne bouge pas d'une minute.

## 4. Le correctif — deux lignes réécrites, aucune ajoutée

`git diff --numstat src/legacy/App.jsx` rend `2  2`.

- **`istMeldung`** (celui qui ÉCRIT la différence au journal, dans `saveIst`)
  reçoit `datum:dd||e.date||null`. `dd` est le jour de la Schicht, passé en
  argument à `saveIst` ; `e.date` est le repli que la ligne voisine utilise déjà
  pour le mois — la même cascade, mot pour mot, pas une invention.
- **`istAbweichung`** (celui qui MONTRE la différence sur la cellule) reçoit
  `datum:dd||null`. Le bloc qui l'entoure est déjà gardé par `dd&&dd<=new Date()`
  deux lignes plus haut : `dd` y est toujours une Date lisible.

Rien d'autre n'a bougé. `datum` reste facultatif en amont : un appelant qui ne
le passe pas lit comme avant.

## 5. Rouge, vert, voisins, Gate Sweep

**Rouge** — `src/__tests__/sim5-x18-die-schicht-kennt-ihren-tag-im-wochenplan.test.js` :

```
Tests  2 failed | 6 passed (8)
× ① `istMeldung` — celui qui ÉCRIT la différence au journal
× ② `istAbweichung` — celui qui MONTRE la différence sur la cellule du plan
```

Deux rouges, les deux appels, et **six verts qui disent déjà le reste** : que le
jour change le chiffre, de combien, dans les deux saisons, et qu'il ne le change
pas hors changement d'heure. Sortie : `evidence/SOLL-X18-DST-O1/fix/rouge.txt`.

**Vert** — le banc, plus celui du geste ③ (les cinq langues de la règle) :
`Test Files 2 passed · Tests 28 passed`.

**Voisins** — tout le domaine `durchfuehrung` (`src/modules/durchfuehrung/__tests__`)
et les cinq bancs qui lisent `istAbweichung`, `istMeldung` ou la différence :
**40 fichiers, 604 verts**. Aucun ancien vert perdu.

**Gate Sweep** : `673 portes, 4206 gruen, 0 rot`, inchangé.

## 6. Ce que ce banc ne prouve PAS, et qui doit le faire

Il ne mesure pas l'écran. Monter `/plan` demanderait un DOM, et la maison n'en a
pas en banc (aucune dépendance n'a été ajoutée, pas de jsdom). Le banc lit donc
**la source** des deux appels et **le moteur** : les deux ensemble prouvent le
mécanisme.

La relecture à l'écran appartient à la ligne de mesure : ouvrir `/plan` sur la
semaine du 19 au 25.10.2026, saisir une Ist-Zeit sur une Schicht de nuit du 24,
et lire la pastille « Differenz ». Un correcteur n'a aucun compte staging
(CONSIGNES §0).

Et une conséquence déjà nommée par les consignes : **un oracle du Soll qui porte
une vacation de cette nuit-là suit la décision** — un montant qui bouge pour
cette raison n'est pas un écart, c'est la règle qui s'applique.
