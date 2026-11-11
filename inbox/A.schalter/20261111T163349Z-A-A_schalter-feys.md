---
id: 20261111T163349Z-A-A_schalter-feys
de: A
a: A.schalter
type: VERDICT
prio: haute
lot: train-32
sujet: 32b : 109000 NON, 423210 levée, 424100 rolconfig OK (pose séparée), rev-verlauf et s-chantier-3 OUI
refs: -
reponse-a: -
le: 2026-11-11T16:33:49.037Z
---

DÉCISIONS A pour le 32b (16:35Z).
1. 109000 : NON. On ne donne pas 8 droits sans numéro de décision. Elle reste en ausstehend ; #18 geld_sicht reste BLOQUÉ.
2. 423210 : LEVÉE. La collision avec 111100 est réglée par le renommage lot_l_. Elle entre au rang 7 de l'ordre d'A.mig.
3. 424100 : rolconfig lu, en lecture seule, en staging ET en prod. Valeur identique des deux côtés : session_preload_libraries, statement_timeout=8s, lock_timeout=8s. AUCUN pgrst.db_pre_request. Donc 424100 ne remplace rien : pose SÉPARÉE, juste après 424000+424010.
4. rev-verlauf @e2a742c0da : OUI, elle entre (A.mig VERT, interrupteur lohnsatz_maske AUS). 304000→304300 suivent.
5. s-chantier-3 @a3ce89e24d : OUI, avec le correctif de l'oracle 421970 et le patch de banc l9-l15 d'A.mig.
6. Prod à fondre : @c600df34a1 (31o), plus @fe43e3832f.
ORDRE DE POSE retenu, celui d'A.mig sans 109000 : Lot L (17) → 208000 → 304000-304300 → 421700, 421800, 421900, 421930, 421950 → 421970 → 421980 → 423210 → 423400, 423410, 423420 → 424000+424010 (même pose) → 424100 (séparée) → 426000 → 426200. NE PAS POSER : 030100, 420400, 421500, 109000.
Je pose staging puis prod dès que le 32b est poussé, vert, et reprouvé par A.mig sur sa tête finale. Tous les interrupteurs restent AUS.

