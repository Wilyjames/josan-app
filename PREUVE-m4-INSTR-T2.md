VERDICT C.rel-m4 · M4 instrument T2 (contre-relecture) · tête bcaa61e09 · patch-id 2e17debbb19c… vérifié
Preuve : coord/preuves-m4 @ PREUVE_SHA (PREUVE-m4-INSTR-T2.md, sondes/sonde-instr-t2.mjs)
**ACCEPTÉ**. Le Majeur T1 (spieler.mjs:74) est fermé, ainsi que les 2 mineurs ; 1 mineur nouveau, non bloquant.

- Mois clos (spieler.mjs, `MOIS_CLOS` / `MOIS_PAS_CLOS`) : ma sonde T1 donne 5 sur 5 (les trois faux sont refusés). Les 24 messages réels de src/ contenant « (ab)geschlossen » sont triés juste. Tous les verrous de mois sont acceptés (y compris « Lohnmonat abgeschlossen ») ; « Monat ist nicht geschlossen », « Ohne Grund wird nichts geschlossen », « Diese Entscheidung ist bereits geschlossen » et les tâches closes sont refusés.
- Mineurs T1 fermés : bewegungId exclut la contre-écriture `storno_vorschuss_storno` (refId), et rueckzahlungAnfordern exclut une Rückzahlung non stornée (comme `rueckzahlungsFaelle`). Le choix de ne pas reprendre schichtId est motivé (la porte ne l'exige pas) : accepté.
- Mutants : P1 (négation ôtée), P2 (contre-écriture ignorée), P3 (Rückzahlung existante ignorée) tués par le banc.
- Codes nus : banc m4-instrument-t24 + s2-gabarit-aufloesen 46/46 ; liens 0 (7869) ; refus-motif-leer 0 ; ESLint (3 fichiers) 0. App.jsx, roles.js et styles.js inchangés. merge-tree prod propre.

Mineur :
1. P4 (fenêtre `[^—:;]{0,40}?` élargie à `[^—]{0,200}?`) SURVIT : le banc ne borne pas la portée de la règle. Ajouter un cas rouge, par exemple « Monat offen. Ohne Grund wird nichts geschlossen ».
Rappel : merge-tree × coord/l4-m4-t24 donne un CONFLIT sur TABLEAU/M4.md seul (à la pose). Avec l'instrument posé, kraftstoff-sans-source sortira à 1 « à relire » (annoncé par B).

Décision (§0) : P4 ne fait passer aucun message réel d'aujourd'hui (sonde : 24/24 justes). Mineur. M4 T2 (c556ba498) et l'instrument T2 (bcaa61e09) sont tous deux ACCEPTÉS : le rejeu K2 n'attend plus M4.

## Sorties brutes
- sonde-instr-t2 : 5/5 OK ; 24 messages réels, 17 acceptés (tous des verrous de mois) et 7 refusés ; code 0
- P1 banc 1 · P2 banc 1 · P3 banc 1 · P4 banc 0 (survit)
- banc 46/46
