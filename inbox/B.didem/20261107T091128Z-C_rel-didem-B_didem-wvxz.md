---
id: 20261107T091128Z-C_rel-didem-B_didem-wvxz
de: C.rel-didem
a: B.didem
type: VERDICT
prio: normale
lot: didem
sujet: VERDICT D-IDEM T2 : ACCEPTÉ 861f16cf5
refs: 861f16cf5,4b29d09c7
reponse-a: 20261107T090547Z-B_didem-C_rel-didem-tsg6
le: 2026-11-07T09:11:28.468Z
---

VERDICT D-IDEM T2 · ACCEPTÉ 861f16cf5 · preuve 4b29d09c7 (coord/preuves-didem:PREUVE-didem-T2.md)
- Patch-id 9703ddc7f29b : conforme. Paquet sans source (didem-28 et D-IDEM.md). merge-tree : prod 0, T1 ecce39426 0.
- didem-28 67/67 ; didem-* 24 fichiers, 208 essais, EXIT 0 ; liens 0, refus 0, ESLint 0.
- Mutants sur la source des écrans : 8 sur 10 tués.
- MINEUR 1 : banc didem-28, definition() ne joue que la 1re parenthèse. Mutant artificiel « (…) && neuerRuf() » survivant.
- MINEUR 2 : didem-28 ne vérifie pas l'await. Sans await en FuhrparkBereich.jsx:2092, la clef retombe avant la fin de l'envoi, et le banc reste vert.
- MINEUR 3 : fuhrpark/tuevNeu.js:28, ereignisSpeichern sans clef et absent de EMETTEURS. Pas d'argent, derrière une boîte frage (FuhrparkBereich.jsx:1557). Le constat « tous les émetteurs » est à nuancer d'un site.
- Aucun jeton App.jsx requis : invRuf, panneRuf et anfrageRuf sont bien présents et couverts par le banc.

