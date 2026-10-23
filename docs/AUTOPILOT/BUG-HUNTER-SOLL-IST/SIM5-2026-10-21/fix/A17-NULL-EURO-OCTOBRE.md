# A17 au banc — pourquoi le Nachweis d'octobre vaut 0,00 €

## VERDICT : DONNÉE ABSENTE — et plus précisément, LE MOIS MESURÉ N'EST PAS CELUI DE LA FIXTURE

Le calcul n'est pas faux. Mesuré au banc, hors ligne, sans régénérer un seul
oracle : avec les trois entrées que le code exige, l'euro tombe **au centime**
sur l'oracle. Le 0,00 € d'octobre est le résultat **exact** d'un mois qui ne
porte aucune écriture financière.

## Le point de paie, et les trois entrées qu'il exige

`src/modules/lohn/nachweis.js` l.484-490 :

```js
for (const z of zeilen) {
  if (z.art !== "einsatz") continue;
  const h = (z.netMin || 0) / 60;
  const hk = herkunftVon(z.als, z.datum);
  einsatzLohnExakt += h * hk.satz;
```

Puis l.511 `grundlohn.summe = geldLinie(einsatzLohn − zusatzLinien + katLohn.betrag)`
et l.643 `gesamt = geldLinie(stdUndZulagen + (mindest||0) + vmaAusgezahlt)`.

**Aucune porte de confirmation dans cette boucle** : une ligne visible qui porte
des minutes nettes et un taux PAIE. Un zéro ne peut donc venir que de l'absence
de l'une des trois entrées — une ligne `art === "einsatz"` dans le mois, des
`netMin > 0`, un taux.

## Ce que la fixture dit du mois — et c'est décisif

`paket/03-FIXTURE-5-MA.json` :

| | |
|---|---|
| `calendar.financial_month` | **`"2026-11"`**, gelé (« résoudre une fois, geler, ne pas modifier l'horloge ») |
| les 5 `financial_shifts` | **02, 03 et 04 novembre** |
| formation M03 / Büro M05 / extension C | 05.11 / 06.11 / 05.11 |
| les seules lignes d'**octobre** | les 5 missions `DAY-*` du **21.10**, chacune `"not_in_financial_ledger": true` |
| checkpoint `DAY0` | « ne fait pas partie du total FIN » |
| checkpoint `BASE` | « 5 missions FIN, formation M03 et Büro M05 » — donc novembre |

Les 144–184 € sont `SHIFT-GROSS-M01..M05` au checkpoint `BASE`. Comparer cet
oracle à un écran d'**octobre** compare deux mois. Ce n'est pas une donnée
perdue par un remaniement : c'est un mois sans écriture financière, **par
construction de la fixture**.

Cela recoupe exactement l'observation de Lohn — « chacun des 5 sujets porte
exactement 1 ligne journalière visible sur son Nachweis d'octobre » : la fixture
n'en prévoit qu'une par sujet en octobre, et elle est hors du total FIN.

## Le banc : `src/modules/lohn/__tests__/sim5-a17-nachweis-null-euro-im-oktober.test.js`

**7/7 vert.** Oracle lu tel quel, aucune assertion affaiblie, aucun code de
production touché.

| cas | données | `gesamt` | avertissement n°138 |
|---|---|---|---|
| ① | novembre, complet | **17 600 ct** = `SHIFT-GROSS-M01` = `expected_gross_cents` | — |
| ② | **octobre**, mêmes données | **0** (et 0 h) | **non** |
| ③ | heures présentes, **taux absent** | **0** | **oui** |
| ④ | ligne visible, **0 h**, taux présent | **0** | **non** |

① exclut CALCUL FAUX : le code rend les 176,00 € attendus, au centime.

## Le discriminant que Lohn peut lire en un coup d'œil, sans nouvelle connexion

Les trois derniers cas rendent tous 0,00 €, mais **un seul** lève
l'avertissement que le défaut n°138 a fait poser dans le panneau Lohnkosten, dont
la condition est `n.lohnkosten.grundlohn.stunden > 0 && !n.lohnkosten.gesamt` :

- **0,00 € AVEC** « Kein Stundensatz hinterlegt — die Stunden stehen, der Lohn
  rechnet erst, wenn der Grundlohn (Stundenlöhne) gesetzt ist. » → il manque un
  **taux**, et c'est un vrai candidat d'écart.
- **0,00 € SANS** cette phrase → le mois ne porte **aucune heure facturable**, et
  le zéro est le résultat exact.

La fixture met toutes les heures en **novembre**, et c'est elle qui porte le
verdict du mois. Deux observations restent à faire côté pièces, et elles sont
gratuites : la ligne journalière d'octobre porte-t-elle des `Std.` ? et la phrase
du n°138 est-elle à l'écran ? Si les `Std.` sont à 0, le dossier est clos sans
ABW.

> **CORRECTION DU 23.10 (après lecture du rendu de Lohn, `9982955d7`).** Dans une
> version antérieure de ce document j'ai écrit que Lohn avait rapporté les cinq
> sujets « sans mentionner cette phrase », et j'en ai conclu « c'est le second
> cas ». **L'inférence était trop forte et je la retire.** Lohn écrit que la
> recherche du texte du hint est « actuellement absente du script » : personne ne
> l'a cherchée. Une absence de mention n'est pas une absence de phrase. Le
> verdict du mois tient (il repose sur la fixture, pas sur ce raisonnement), mais
> le discriminant du n°138 reste **non lu**. Suite détaillée, sujet par sujet,
> dans `fix/CAUSE-DU-ZERO-SUR-PIECES.md`.

## Deux nuances de la même famille, dites pour qu'on ne les redécouvre pas

1. Le total **mensuel** d'un Nachweis est `MONTH-GROSS`, pas `SHIFT-GROSS`. Pour
   M03 il vaut **244,00 €** (168,00 + 76,00 d'UP) et pour M05 **264,00 €**
   (184,00 + 80,00 de Büro). Les 144–184 € sont donc la bonne grandeur pour M01,
   M02 et M04 **seulement** — pour M03 et M05, l'attente utilisée était trop
   basse. Cela ne change pas le verdict (les deux grandeurs sont non nulles),
   mais il faut la bonne ligne avant de poser un écart.
2. Une erreur de **mon** instrument, corrigée avant d'accuser la maison :
   j'attendais le taux composé (2200) dans `grundlohn.satz`. Ce champ imprime le
   Grundlohn **seul** (2000) ; le Zusatz du code voyage sur sa propre ligne de
   fonction (`nachweis.js` l.508-512, R02). Le composé se retrouve dans l'euro,
   et il y est, au centime.

## Ce qu'il ne faut PAS faire

Refaire `SOLL-RECALCUL.json` contre « l'état réel actuel » — l'hypothèse (c) de
Lohn. L'oracle n'est pas périmé : il décrit novembre, et novembre n'est pas
encore joué. Le régénérer contre un octobre vide **détruirait** l'oracle de la
mesure à venir.
