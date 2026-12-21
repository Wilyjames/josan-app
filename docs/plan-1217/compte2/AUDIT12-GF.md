# C2-AUDIT12-GF (lot I94, 19.12.2026) — la GF tout de suite pour Arbeitsunfall et santé, sous `concept:v2_audit_12_1219`

Demande : COORD 1, REPONSES 01:42 (URGENT). Branche `reprise/c2-audit12-gf-1219`, depuis la pose n `e19e77461b`
(contient n°71 `2dec4196a6`).

## Constat (QUELLEN, exécution de la fonction)

`audit12.js` `empfaengerFuer` filtrait `!LEITUNG_OBEN.includes(p)` pour tout dossier : clé AN, la Geschäftsführung (chefin)
sortait des destinataires immédiats de `terrain_alarm` (art `arbeitsunfall`) et de `nicht_verfuegbar` (« Schicht ohne
Besetzung », `gesundheit: true`). Pour `nicht_verfuegbar` elle revenait seulement par l'escalade à l'échéance ; pour
`terrain_alarm` elle ne revenait qu'à l'échéance elle aussi.

## Correction (sous la même clé)

`gfSofort(d)` : vrai si le dossier est `gesundheit`, ou si une de ses causes est, au catalogue (`ereignisse.js`), d'`art`
`arbeitsunfall` ou `gesundheit: true`. Alors `empfaengerFuer` garde, APRÈS la voie métier, les profils de direction de
`reagieren` (`chefin`, `master`). Le porteur reste en tête (`abschlussStand` inchangé : c'est lui qui ferme).

| Fait (clé AN) | avant (pose n) | après |
|---|---|---|
| terrain_alarm | einsatzleiter, fuhrpark, verwaltung, qm — GF à l'échéance | einsatzleiter, fuhrpark, verwaltung, qm, **chefin** — tout de suite, aucune escalade |
| nicht_verfuegbar | einsatzleiter — GF à l'échéance | einsatzleiter, **chefin** — tout de suite, aucune escalade |
| autres faits | direction à l'échéance | inchangé (banc : `verantwortlich_fehlt` garde chefin hors destinataires) |

Clé AUS : `signaleNachAudit12` = `signaleBilden`, à l'octet (banc, 3 instants × 5 cartes).
Aucun contenu de santé : `was` reste « Schicht ohne Besetzung », canal `vorrang`.

## Bancs (chacun seul, `--maxWorkers=1`, UTC ET Europe/Berlin)

- `src/modules/v2/propagation/__tests__/audit12-gf-1219.test.js` (nouveau) : 7/7. Il vérifie que chefin est dans les
  destinataires pour arbeitsunfall ET gesundheit, et pour tout fait du catalogue de ces deux sortes. Il vérifie aussi que
  les autres faits ne changent pas et que AUS = octet. Mutation dans le banc : le module est rejoué sans la garde, et la GF
  disparaît de `terrain_alarm` et de `nicht_verfuegbar`.
- `audit12-1219.test.js` : 16/16. Deux attentes suivent la décision : « Schicht ohne Besetzung », GF tout de suite ;
  terrain_alarm, chefin ∈ destinataires. Un cas ordinaire a été ajouté.
- Mutation sur la source (garde retirée à la main, puis remise) : audit12-gf **4 rouges**/7, audit12 **2 rouges**/16.

## alarm_vorrang (`concept:v2_alarm_vorrang_1219`, a463b2d3c3) : DOUBLON — à ne pas allumer

`empfaengerVorrang` (branche `reprise/c2-corrige-delta-n-1219`) ajoutait la direction de `reagieren` après `empfaengerFuer`,
seulement pour les faits `prioritaet: true` (terrain_alarm), et seulement sous audit12 AN.

Avec I94, `empfaengerFuer` rend déjà cette liste. L'ordre est le même pour terrain_alarm : alarm_vorrang AN n'ajoute rien,
car chefin est déjà dans la liste. I94 couvre en plus le cas santé (`nicht_verfuegbar`), qu'alarm_vorrang laissait à
l'échéance. Proposition :

1. **ne pas allumer** `concept:v2_alarm_vorrang_1219` (laisser AUS) ;
2. ne pas fusionner sa partie code. Si sa branche est fusionnée pour D-1/D-2/D-3, retirer la clé (`audit12.js` :
   `V2_ALARM_VORRANG_SCHALTER`, `alarmVorrangAn`, `vorrangAlarm`, `empfaengerVorrang`, son banc
   `alarm-vorrang-1219.test.js`, la fiche `concept-v2-alarm-vorrang-1219.md`, sa ligne dans `pilot/plan.js`), puis
   régénérer le manifeste et l'index des fiches.

À la fusion des deux branches, `audit12.js` sera en conflit sur `signaleNachAudit12` : garder la version I94
(`reagieren: empfaengerFuer(d)`).
