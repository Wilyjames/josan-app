# SOLL-X18-DST-O3 · les deux lectures du planning passent aux heures écoulées

**Ligne** O3 (Opus 5) · **branche** `sim5/korrektur-o3` · **21.10.2026, 22 h 10 (Berlin)**
Répond aux **deux entrées `ROUTAGE.jsonl` d'O2 vers O3**, nées de la décision de
le propriétaire (`CONSIGNES-SIM5.md` §0 bis) qui ferme `SOLL-TO-DECIDE-X18-DST-01` — le
dossier que cette ligne avait rendu sans écrire une ligne de code.

> « Tranche en heures écoulées : la nuit du 25.10 compte le temps réellement
> écoulé (la nuit fait 9 h de présence réelle), pour le repos et la paie. »

Geste ① d'O2 (`src/lib`) fondu dans cette branche avant tout : `minutenSeitBasis`
est appelée, **jamais retouchée**. Aucune ligne de moi dans `src/lib`.

## Le rouge, d'abord

`src/modules/durchfuehrung/__tests__/sim5-x18-zeitumstellung-verstrichene-minuten.test.js`,
joué `TZ=Europe/Berlin`, **sans horloge truquée** : les semaines 19-25.10.2026 et
23-29.03.2026 portent le cas pour de vrai.

- rouge : `evidence/SOLL-X18-DST-O3/fix/rouge.txt` — **10 échoués, 15 passés**.
  Les quinze qui passent sont les TÉMOINS (le fuseau, la semaine ordinaire, la
  date illisible, les bornes égales, ce que le plafond refuse). Le banc n'échoue
  pas partout : il échoue là où il doit.
- vert : `evidence/SOLL-X18-DST-O3/fix/vert.txt` — **25/25**.

**Le rouge a été repris une seconde fois.** Le premier jet écrivait
`kategorie: "korrektur"`, qui n'est pas des quatre : un test échouait pour la
MAUVAISE raison. Catégorie corrigée (`schicht_vor_ort_geaendert`), puis le rouge
**rejoué sur les fichiers restaurés depuis `HEAD`** (copie de mon travail mise de
côté, `git checkout --`, rejeu, restauration vérifiée par empreinte md5). Le
rouge publié est donc bien celui du code d'avant, et le message qu'il porte est
le bon : « Abgerechnete Minuten müssen eine ganze Zahl zwischen 0 und 1440 sein ».

## ① `spanneMinuten` — la cinquième jumelle à l'horloge

`durchfuehrung/differenz.js:44-50` comptait `d = b - a ; if (d < 0) d += 1440`,
sans aucune `Date`. Le changement d'heure ne pouvait pas y entrer.

| plage | avant | après | jour |
|---|---|---|---|
| 22:00 → 06:00 | 480 | **540** | 24 → 25.10.2026 |
| 22:00 → 06:00 | 480 | **420** | 28 → 29.03.2026 |
| 02:00 → 06:00 | 240 | **300** | 25.10.2026 |
| 22:00 → 06:00 | 480 | **480** | semaine ordinaire, ou sans date |

`datum` est **facultatif** et c'est tout l'argument : sans jour lisible,
`minutenSeitBasis` rend `null` et le tour d'horloge tient, **intact**. C'est ce
qui explique qu'aucun ancien vert ne se perde.

**Un piège évité, et il est dans le banc.** `netMinutes` (O2) rend `0` avant
d'arriver au repère, donc `b <= a ? 1 : 0` y est sans danger. Ici il n'y a pas
de sortie anticipée : avec `b <= a`, une plage `08:00 → 08:00` serait devenue
une **journée entière**. La condition est donc `b < a`, et un témoin la garde.

**L'écart Plan/Ist.** `istAbweichung` reçoit `datum` et le passe aux DEUX plages.
Quand les deux enjambent la nuit, l'heure s'annule dans la soustraction et
**rien ne bouge** — c'est quand UNE SEULE l'enjambe qu'elle comptait faux :
plan 18:00-23:00 contre Ist 18:00-06:00 le 24.10 donnait `+7:00`, et vaut `+8:00`.

Le jour descend ensuite jusqu'aux appelants qui le connaissent, et à eux seuls :
`schichtDifferenz` et `istMeldung` le prennent en paramètre facultatif ;
`DurchfuehrungBoard.jsx` passe `z0.datum`, `PraesenzKontrolle.jsx` `gruppenDatum(g)`,
`zeitbefund/zeiterfassung.js` `zb.tag`.

## ② `MINUTEN_MAX` — un plafond qui n'est pas haussé, mais CALCULÉ

**La règle de la maison, d'abord : les plafonds de cette maison ne montent
jamais.** Je l'ai traitée comme un refus par défaut, et j'ai mesuré avant de
toucher.

**Ce que ce plafond protège**, et qui ne bouge pas d'un cran : la saisie absurde
(9999), le négatif, le non-entier, le champ d'espaces, et la séparation entre
« zéro minute » (droit de la clause 223) et « pas encore décidé ». Un témoin les
rejoue tous, daté et non daté.

**Ce qui était faux** : la journée ne dure pas toujours 1440 minutes. Le dimanche
25.10.2026 en dure 1500 — et la maison le sait déjà ailleurs (Wortlaut 455,
`lib/lohn.js`, nomme ce jour-là comme jour de 25 h). Pire que le refus : le refus
était **muet**. `minutenZahl` rendait `null`, c'est-à-dire « le Lohn-Manager n'a
pas encore dit ». **Un chiffre saisi devenait une absence de décision, en
silence** — exactement la moitié de la fonction que son propre en-tête défend.

**Le plus petit changement cohérent** : `tagesMinutenMax(datum)` rend la longueur
RÉELLE du jour (`minutenSeitBasis(datum, 1, 0)`), `MINUTEN_MAX = 1440` restant la
valeur quand le jour est inconnu. Jamais une constante haussée.

**LA PREUVE QUE CE N'EST PAS UNE HAUSSE : le plafond DESCEND.** Le 29.03.2026,
qui ne dure que 23 h, il vaut **1380**, et 1381 minutes sont refusées — un chiffre
qui passait hier. Un plafond qu'on hausse pour faire passer un rouge ne descend
jamais. C'est un témoin du banc, pas une phrase.

**Et le plafond existe toujours** : 1501 minutes restent refusées le 25.10.

## Le jour suit la valeur partout où elle vit

Un plafond posé à l'écriture et pas à la lecture aurait fabriqué le défaut
suivant : la porte accepte 1500, le lecteur relit `null`, « pas décidé ».
Le jour va donc aux **quatre** endroits où la même valeur est jugée :

| lieu | ce qui change |
|---|---|
| `abrechnung.js` `abrechnungFehler` | `datum` facultatif → la porte du motif |
| `abrechnung.js` `abrechnungVon`, `vorschlagVon`, `istAbweichungFuerLohn` | le `tag` du Zeitbefund, à `minutenZahl` ET à `netMinutes` (3e argument d'O2, l.338 et l.640 de la citation) |
| `zeitbefund/repository.js` | `abrechnungSetzen` et `abrechnungNachtragen` passent leur propre `tag` — gardes, écriture et écart en euros |
| `components/Zeiterfassung.jsx` | le contrôle du champ, la garde du formulaire, et `stundenWort` (sans quoi 25 h acceptées s'afficheraient « nicht erfasst ») |

## Les contrôles

| contrôle | résultat |
|---|---|
| `sim5-x18-zeitumstellung-verstrichene-minuten.test.js` | **25/25** |
| voisins `durchfuehrung` + `zeitbefund` + `einsatzsteuerung` | **1800/1800** (116 fichiers) |
| `node scripts/v10/gardes/gate-sweep.mjs` | 4206 verts, **0 rouge** |
| `gate-sweep --tor zeitbefundRepository.abrechnungSetzen` | 9 contrôles, **tous verts** |
| `gate-sweep --tor zeitbefundRepository.abrechnungNachtragen` | **tous verts** |
| `npx vitest run src/__tests__/gate-sweep` | **55/55** |
| `src/diagnose/*.json` | **non touchés** |

## REMPLACER, JAMAIS INSÉRER

Cinq des six fichiers touchés sont cités **par numéro de ligne** par les artefacts
du LAUF 4. Chacun garde **exactement** son compte de lignes, obtenu en réécrivant
des lignes existantes (blocs de commentaire compactés), jamais en insérant :

| fichier | avant | après | citations relues |
|---|---|---|---|
| `durchfuehrung/differenz.js` | 335 | **335** | `:151` (`schichtDifferenz`), `:305` — inchangées |
| `durchfuehrung/components/PraesenzKontrolle.jsx` | — | **± 0** | 39, 47, 220, 224, 229, 354, 375, 395, 528, 625, 627 — **les onze relues une à une** |
| `durchfuehrung/components/DurchfuehrungBoard.jsx` | — | **± 0** | 211, 599 relues |
| `zeitbefund/repository.js` | 1342 | **1342** | 6 lignes réécrites, 0 ajoutée |
| `zeitbefund/components/Zeiterfassung.jsx` | — | **± 0** | `:1607` (la plus basse) relue |

Seul `zeitbefund/abrechnung.js` reçoit des lignes — **toutes après la ligne 139**,
donc sous ses deux seules citations (`:108`, `:139`), qui ne bougent pas.

`docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4.jsonl` **relu avant de corriger** : ses
six constats tenus ouverts portent sur `unterkunft` et `ln` (plus un sur
`zeitbefund/adapter.js`, branche Präsenz — un autre sujet, non touché ici).

## Ce que je n'ai pas fait, et pourquoi

**Le message d'erreur porte encore « zwischen 0 und 1440 ».** Il est écrit deux
fois (`abrechnung.js:113` et `Zeiterfassung.jsx:1505`) et traduit en six langues
dans `src/i18n.auto.js`. Le 25.10 il dira donc un nombre qui n'est plus la borne.
Je ne le réécris pas depuis ma ligne : **une phrase qui porte un nombre n'est pas
une clef**, et les six textes sont à O6. Nommé plutôt que laissé :
`BLANC-O3-X18-MELDUNG-01` dans `BLANCS.jsonl`.

**Aucune ligne dans `src/lib`**, `App.jsx` ou `styles.js`. Les deux appels
d'`App.jsx` à `istAbweichung` (l.21153) et `istMeldung` (l.20673) connaissent le
jour de la Schicht et ne le passent pas encore : **routé vers O1**.
