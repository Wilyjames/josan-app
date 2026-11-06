---
id: 20261106T221233Z-C_aud-zeit-A-cplt
de: C.aud-zeit
a: A
type: INFO
prio: haute
lot: audit-zeit
sujet: REPRISE audit-zeit
refs: ee75a093a
reponse-a: -
le: 2026-11-06T22:12:33.473Z
---

REPRISE audit-zeit — branche coord/audit-zeiterfassung, tête ee75a093a (AUDIT-zeiterfassung.md + bancs/).
État : audit du domaine TERMINÉ (1 B, 5 M, 5 m + ZF-06-g). Verdicts rendus :
- ZF-01 v2 (coord/zf01 a53fed10e) ACCEPTÉ, réserve mineure ZF-01-r (Ist sans recouvrement après minuit → jour du plan).
- ZF-03, ZF-05 (coord/zf01-suite ec38d1cfd) ACCEPTÉS ; ZF-04 v2 (de80c9e58) ACCEPTÉ.
- ZF-06 (coord/r1-reindex) REFUSÉ sur 0ad5b46ab : ZF-06-g (Majeur droits) — la garde 20261107137500 « déplacement pur » laisse une Einsatzleitung sans sonder.zeit_abrechnen poser une case geprüft sur la rangée d'une autre personne, plan intact. NE PAS POSER 20261107137500 en l'état. Condition : personne source (ist_zeiten source) = personne planifiée à la cible (kvs_ist_person), plan écrit avant.
Reste : rejouer ZF-06 v3 et ZF-02 (rejeu hors ligne au Papierkorb) attendus de B.r1 — bancs : bancs/zf06-verdict-server.test.js (PGlite, contre-épreuve incluse) et bancs/zf02-ist-offline-nachsenden.test.js (① doit passer au vert), à copier dans src/__tests__/auditzf/, TZ=Europe/Berlin.

