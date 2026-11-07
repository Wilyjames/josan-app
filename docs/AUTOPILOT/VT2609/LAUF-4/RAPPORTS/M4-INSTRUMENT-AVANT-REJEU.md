# M4 · LES CINQ DÉFAUTS D'INSTRUMENT, CORRIGÉS AVANT LE REJEU K2 (07.11.2026)

Décision A (bus `g3te`), relayée par B. Branche `coord/l4-m4-instr-t24`, base `39f14f7cc`.
Les défauts sont nommés dans `RAPPORTS/M4-KRAFTSTOFF-SANS-SOURCE.md` et
`FILE-DES-DEFAUTS.md` §KS et §R10, sur `coord/l4-m4-t24`.

Banc : `src/__tests__/lauf4/m4-instrument-t24.test.js`.

## LES CINQ, UN PAR UN

| # | défaut | fichier | correctif | rouge sur la base | mutant (on retire le correctif) |
|---|---|---|---|---|---|
| ① | `INS-RESOLVEUR-BEWEGUNG-GRUND` | `scripts/v10/lauf4/gabarit-aufloesen.mjs` (`bewegungId`) | la garde lit grund `storno_vorschuss`, le seul que `bewegungStornieren` accepte et que `vorschussFehlend` écrit | `expected undefined to be 'bw-vf'` | M1 : 1 rouge |
| ② | `INS-RESOLVEUR-RUECKZAHLUNG-GENEHMIGT` | `gabarit-aufloesen.mjs` (`rueckzahlungAnfordern`) | `istGenehmigt(a.status)` : l'écran offre le bouton dès que l'argent est parti (`kraftstoff/logic.js`, `rueckzahlungsFaelle`) | `expected undefined to be 'a5-beleg_erhalten'` | M2 : 1 rouge |
| ③ | `INS-RESOLVEUR-DATEIID` | `scripts/v10/lauf4/banc/aufrufer.mjs` (`beschreibungenAufloesen`) | « {dateiId}[n] » devient `lauf4-datei:<geste>[#n]`. C'est la clef que l'écran frappe au dépôt (`MeineAnfragen.jsx` `dateiIds()`, `BaustellenPostfach.jsx` `fileId = uid()`). Posée dans le banc, pas dans le résolveur : `s2-gabarit-aufloesen.test.js` tient, par dessein, que le monde ne la porte pas, et il reste vert | `expected '{dateiId}' to be 'lauf4-datei:g1'` | M3 : 2 rouges |
| ④ | `D-LECTEUR-COQUILLE-LN` | `scripts/v10/lauf4/banc/leser.mjs` (lecteur `ln`) | filtre `lnRecMitInhalt` : la coquille `{}` gardée par `phaseZuruecknehmen` se lit « pas de rec », comme à l'écran | `expected '…\|3\|3' to be '…\|2\|3'` | M4 : 2 rouges |
| ⑤ | `D-MOTIF-FANTOME-MOIS-CLOS` | `scripts/v10/lauf4/banc/spieler.mjs` | `refusSansPhrasePasst(gesteId, motif)` : un geste `\|monat-zu\|` se juge sur le mois clos, tout autre essai garde la règle du 05.11 | `refusSansPhrasePasst is not a function` | M5 : 1 rouge |

- **Banc avant correctif : 8 rouges, 3 verts.** Les trois verts sont des
  gardes de non-régression : une autre famille de Buchung, une demande non
  versée, une clef déjà portée.
- **Après correctif : 11 verts sur 11.**
- **Voisins** (tous les fichiers de test qui importent `aufrufer.mjs`,
  `leser.mjs`, `spieler.mjs` ou `gabarit-aufloesen.mjs`) : **41 fichiers,
  472 verts, 3 ignorés, 0 rouge.**

## L'EFFET SUR LE JUGE, AVANT ET APRÈS

- **`jugeable.mjs --tous --preuve 6088c0dc1`** : **7 443 jugeables (312 à deux
  correctifs) et 426 non jugeables, avant comme après.** Le juge lit ce que le
  banc joue (`tor`, `akteur`, `eingabe`), et rien de cela ne bouge : aucun
  geste n'est touché. Les 426 restent à rejouer pour leurs propres causes.
- **Ce que le rejeu reprendra.** Ce sont les cellules dont l'issue change
  avec le nouvel instrument. Mesure : chaque gabarit d'identifiant des
  gestes kraftstoff, résolu sur le monde de la VEILLE (`SCHNAPPSCHUSS-BANC`
  de la course 10), avant et après :
  - résolues : **37 → 43**. `rueckzahlungAnfordern` passe de MONDE à
    résolu sur ses **6** cellules ; l'Anfrage nr 5 de M09 est
    « beleg_erhalten » au monde du 28.11 ;
  - `{dateiId}`, **15 cellules** : avant, le gabarit arrivait tel quel à la
    porte ; après, il porte la clef du geste ;
  - **à reprendre en chaîne, 21 cellules.** `rueckzahlungErledigen` (7),
    `rueckzahlungWiederOeffnen` (7) et `bewegungStornieren` (7) restent
    MONDE au monde de la veille. Leurs productrices du même jour sont
    désormais résolues : `rueckzahlungAnfordern` 6, `vorschussFehlend` 6.
    Ces chaînes ne se jugeront qu'au rejeu ;
  - **hors kraftstoff** : le geste `ln` (`phaseSetzen` ohne-r2) et le geste
    `unterkunftRepository.freigeben` monat-zu, FAIL de la course 10. Le
    joueur juge aussi autrement les 5 gestes `|monat-zu|` dont l'attendu est
    le libellé.
- **Non corrigé ici** : `INS-BANC-PREMIER-RANG` (`aufrufer.mjs`,
  `baustellen[0].schichtId`). Il n'est pas dans les cinq retenus par A. Il
  reste ouvert, sous son nom.
