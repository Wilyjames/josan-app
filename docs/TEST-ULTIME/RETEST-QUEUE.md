# TEST-ULTIME — RETEST QUEUE

Priorité : `P0` sécurité/argent/perte de données, `P1` charnière directe, `P2` consommateur latéral, `P3` smoke.

| priorité | unité | raison | commit déclencheur | nœuds impactés | état | fermé par |
|---|---|---|---|---|---|---|
| P2 | TEST 16 · cas « document invalide » | réserve écrite le 16.08 : injouable car `state:qualis` est vide ET aucun type de document ne porte `voraussetzungFuerFunktionen`. La technique du **semis P-\*** (fabriquer la donnée manquante, jouer, puis l'effacer) lève cette réserve — elle n'existait pas quand la réserve a été posée | — (réserve, pas régression) | `qualifikationFuer`, `expiredCerts`, garde « nicht planbar » | `RESERVE` | |
| P3 | TEST 24 · matériel des jours annulés | réserve écrite : « Kein Material erfasst » ne sépare pas les deux causes (exclu parce qu'annulé / vide pour une autre raison). À rejouer avec du matériel posé sur un jour **NON** annulé | — (réserve, pas régression) | `keinMaterialAusgang`, `niemandVorOrt`, Wochenbilanz section matériel | `RESERVE` | |

États : `OPEN`, `RUNNING`, `CLOSED`, `RESERVE`.

Le BOOT traite la première ligne `OPEN` avant de reprendre la progression normale.
