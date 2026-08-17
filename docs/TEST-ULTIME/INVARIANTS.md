# TEST-ULTIME — INVARIANTS TRANSVERSAUX

| id | invariant | formule / question | unités qui le prouvent | dernière preuve | état |
|---|---|---|---|---|---|
| MONEY | Conservation de l'argent | Aucun euro perdu, créé ou compté deux fois | **TEST 44** — trois mesures en production : un Zusatz sans Grundlohn n'écrit PAS d'argent (0,00 € + badge « OHNE SATZ » nommé) ; chaque état paie exactement heures × taux (7,5 × 20 = 150,00 · 7,5 × 18 = 135,00 · 7,5 × 22 = 165,00) ; la Somme du mois suit chaque bascule à l'euro (88 → 238 → 223 → 253 → 88) | 2026-08-17 · `index-ByWO_mDG.js` | `PARTIAL` |
| MATERIAL | Conservation du matériel | stock0 + entrées - sorties + retours = stock1 |  |  | OPEN |
| TIME | Conservation du temps | chaque heure réelle a une destination unique et n'est pas doublée |  |  | OPEN |
| IDENTITY | Identité | le même objet/personne reste le même entre modules |  |  | OPEN |
| STATUS | Cohérence d'état | aucun état contradictoire sans transition tracée |  |  | OPEN |
| SINGLE_SOURCE | Source unique | un fait calculé a un moteur autoritaire, les consommateurs le lisent | TEST 15 (clause finale) — `entfernungKm` : autorité `lib/geo.js#distanceKm` + carnet `baustellenAdr` ; deux consommateurs lus à l'écran (carte, formulaire Ändern) ; le `dist()` de l'optimisation est un AUTRE fait (Unterkunft↔Unterkunft), pas un doublon · **TEST 27 (n°222)** — « combien de Schichten ce clic va-t-il confirmer ? » avait DEUX moteurs : `offeneVon` pour l'affichage, `offeneVon+selbstAntwortErlaubt` pour l'acte. Ils donnent le même nombre sur toute semaine à venir, et divergent sur une semaine passée. Autorité unique posée : `logic.js#faelligeVon`, lue par l'acte (`hooks.js`) ET par les deux afficheurs (`.cbar`, `GanzeWocheLeiste`) · **TEST 44** — « tarif horaire d'un code pour un MA » : une autorité (`lib/lohn.js#rateFor`+`zusatzFuer`), lue par les DEUX écrans Lohn-Monat (module 165,00 € = legacy 165,00 €, mesurés le même instant) ; deux ÉDITEURS (Stundenlöhne legacy, Konditionen module) écrivent le MÊME store `sd.loehne`/`sd.funktionsZusaetze` — deux portes, un coffre | 2026-08-17 · `index-ByWO_mDG.js` | `PARTIAL` |

Un invariant peut être `PARTIAL` pendant la campagne. `DONE` exige une preuve finale ou une RESERVE explicite pour chaque invariant.
