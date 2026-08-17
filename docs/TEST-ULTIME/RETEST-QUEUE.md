# TEST-ULTIME — RETEST QUEUE

Priorité : `P0` sécurité/argent/perte de données, `P1` charnière directe, `P2` consommateur latéral, `P3` smoke.

| priorité | unité | raison | commit déclencheur | nœuds impactés | état | fermé par |
|---|---|---|---|---|---|---|
| P1 | **n°234** · transitions INTERNES à la famille Ausfall/Storno : ni motif ni notification | constaté en production le 17.08 pendant le TEST 49. Les deux changements de statut entrent bien au Verlauf (ancien/nouveau/personne/date/heure) ; mais `geplant → Ausfallschicht bezahlt` ouvre le dialogue « Grund für diesen Status? » et `Ausfallschicht bezahlt → Ausfallschicht unbezahlt` **n'ouvre rien** — or c'est la transition qui RETIRE sa paie au Mitarbeiter. Cause lue au code : `wirdStorniert = !istStornoStatus(alt) && istStornoStatus(neu)` est une **arête d'ENTRÉE** ; toute transition à l'intérieur de la famille échappe au motif ET à `meldeStorno`, donc à la notification. Wortlaut 16.07 : « lorsqun schicht est storniert, ou ausfallschicht, ou ausfallschicht nicht bezaht ou ausfallschicht bezallt .il doit pouvoir recevoir la notification ». Famille présumée **(iii) déclencheur manquant**. NON CLOS au TEST 49 : le prouver exige de jouer la CLOCHE du Mitarbeiter, autre chaîne de preuve que « dans la paie du mois » | — (constat, pas régression) | `setDay` (App.jsx), `istStornoStatus`, `STORNO_STATUS`, `meldeStorno`, `stornoNotifikationen`, `schichtStatusSpur` | `OPEN` | |
| P2 | TEST 16 · cas « document invalide » | réserve écrite le 16.08 : injouable car `state:qualis` est vide ET aucun type de document ne porte `voraussetzungFuerFunktionen`. La technique du **semis P-\*** (fabriquer la donnée manquante, jouer, puis l'effacer) lève cette réserve — elle n'existait pas quand la réserve a été posée | — (réserve, pas régression) | `qualifikationFuer`, `expiredCerts`, garde « nicht planbar » | `RESERVE` | |
| P3 | TEST 24 · matériel des jours annulés | réserve écrite : « Kein Material erfasst » ne sépare pas les deux causes (exclu parce qu'annulé / vide pour une autre raison). À rejouer avec du matériel posé sur un jour **NON** annulé | — (réserve, pas régression) | `keinMaterialAusgang`, `niemandVorOrt`, Wochenbilanz section matériel | `RESERVE` | |

États : `OPEN`, `RUNNING`, `CLOSED`, `RESERVE`.

Le BOOT traite la première ligne `OPEN` avant de reprendre la progression normale.
