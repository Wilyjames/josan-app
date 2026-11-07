VERDICT C.rel-m4 · M4 instrument · coord/l4-m4-instr-t24 · tête d8090f6c9 · patch-id b654777fdb2a… vérifié
Preuve : coord/preuves-m4 @ PREUVE_SHA (PREUVE-m4-INSTR-T1.md, sondes/sonde-instr.mjs)
**REJETÉ**, 1 Majeur (⑤ seul). ① à ④ sont justes.

Ce qui tient :
- ① garde bewegungId `storno_vorschuss` et ② `istGenehmigt` : conformes à la porte (repository.js:2134 / :1516) et à l'écran (logic.js:1802), comme établi en M4 T1.
- ③ la clef dateiId est frappée par geste et par rang, dans le banc, et s2-gabarit-aufloesen reste vert.
- ④ le lecteur ln filtre avec `lnRecMitInhalt`, la même fonction que l'écran : fidèle.
- Banc m4-instrument-t24 + s2-gabarit-aufloesen : 42/42. liens 0 (7869) ; refus-motif-leer 0 ; ESLint (5 fichiers) 0 ; App.jsx, roles.js et styles.js inchangés. Build : src/ n est touché que par le test, et le build reste celui de T2 (0, 4u6smYoC).
- Mes mutants : N1 (filtre coquille ôté), N2 (clef dateiId ôtée), N3 (rang ignoré) tués. N4 (regex mois clos élargie à « bereits ») SURVIT : le banc ne borne pas ⑤.

MAJEUR. spieler.mjs:74, `refusSansPhrasePasst`. Sur un geste |monat-zu|, la règle `/geschlossen|abgeschlossen|Monatsabschluss/i` accepte des refus qui ne prouvent PAS le mois clos. Messages réels de src/ qui passent (sonde-instr.mjs, 3 KO sur 5) :
  · « Ohne Grund wird nichts geschlossen » : la porte refuse pour le MOTIF avant le verrou du mois, et le verrou n'est jamais éprouvé ;
  · « Monat ist nicht geschlossen » : l'inverse exact ;
  · « Vorgang bereits abgeschlossen » : l'objet est clos, pas le mois.
Scénario : au rejeu K2, une porte dont le verrou de mois manque ou vient trop tard (domaine paie et argent), essayée en |monat-zu|, est jugée PASS sur un de ces refus. Un défaut d'app passe pour un refus juste.
Remède : exiger le MOIS et sa clôture, sans négation. Par exemple `/\b(Lohn)?Monat\b[^.—]*\b(ab)?geschlossen\b/i && !/nicht\s+(ab)?geschlossen/i` (ou `Monatsabschluss`). Et un cas rouge au banc pour chacun des trois faux.

Mineurs :
1. gabarit-aufloesen.mjs:276, garde bewegungId : `!b.storniert && !b.storniertAm` ne voit pas la contre-écriture `storno_vorschuss_storno` (refId), que la porte refuse : « bereits storniert ». Une Buchung déjà stornée peut être choisie, ce qui donne un faux FAIL visible (pas un masque). Il faut exclure les bewegungen qui ont une contre-écriture.
2. ② `istGenehmigt` seul : l'écran exclut aussi une Anfrage qui a déjà une Rückzahlung non stornée, ou qui n'a pas de schichtId (logic.js:1797-1800). Même effet : un faux FAIL visible possible (« bereits angefordert »). Il faut aligner sur `rueckzahlungsFaelle`.
3. merge-tree × coord/l4-m4-t24 c556ba498 : CONFLIT sur TABLEAU/M4.md seul. merge-tree prod : propre.

Décision (§0) : ⑤ touche le verrou du mois clos (paie, argent), et la règle peut faire passer un défaut d'app pour un refus juste : c'est un Majeur au sens du prompt. Le remède tient en une ligne et trois cas de banc. Je contre-relis en 20 min dès le RENDU.

## Sorties brutes
- sonde-instr sur d8090f6c9 : OK vrai mois clos ×2 ; KO « Ohne Grund wird nichts geschlossen » => true ; KO « Monat ist nicht geschlossen » => true ; KO « Vorgang bereits abgeschlossen » => true ; code 1
- N1 banc 1 · N2 banc 1 · N3 banc 1 · N4 banc 0 (survit)
- m4-instrument-t24 + s2-gabarit-aufloesen : 42/42
- merge-tree : prod propre ; × l4-m4-t24 CONFLIT TABLEAU/M4.md
