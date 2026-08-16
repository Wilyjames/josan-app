# TEST-ULTIME — RETEST QUEUE

Priorité : `P0` sécurité/argent/perte de données, `P1` charnière directe, `P2` consommateur latéral, `P3` smoke.

| priorité | unité | raison | commit déclencheur | nœuds impactés | état | fermé par |
|---|---|---|---|---|---|---|

États : `OPEN`, `RUNNING`, `CLOSED`, `RESERVE`.

Le BOOT traite la première ligne `OPEN` avant de reprendre la progression normale.
