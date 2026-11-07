VERDICT C.rel-m4 · M4 T2 (contre-relecture) · tête c556ba498 · patch-id 22b550437c4f… vérifié
Preuve : coord/preuves-m4 @ PREUVE_SHA (PREUVE-m4-T2.md, sondes/sonde-r10-t2.mjs)
**ACCEPTÉ**. Le Majeur T1 est fermé ; 2 mineurs, non bloquants.

- Majeur T1 fermé. Ma sonde T2 (7 cas, dont F1 et F2) donne 7 sur 7 :
  · AUTRE-OBJET ne range plus en DREHBUCH quand la recette vise l'objet rendu, quand elle porte un gabarit, ou quand l'aller ne rend rien. Seul l'objet littéral ≠ rendu donne DB.
  · SANS-AKTEUR ne range plus quand la recette nomme un acteur, ni quand il n'y a pas de recette.
- Mutants sur la tête : M1 (vise≠rendu ôté) tué par le banc et par la sonde ; M2 (!akteur ôté) tué par les deux ; M3 (REFUS-SILENCIEUX → RECHT-ENTZOGEN) tué par le banc.
- Codes nus : banc r10 6/6 ; file-des-defauts 0 ; kraftstoff-sans-source 0 sur le socle, 0 avec --drehbuch K4 5f3518183 ; liens 0 (7869) ; refus-motif-leer 0 ; ESLint (3 fichiers) 0 ; build 0 (4u6smYoC). Invariants 22520 / 1901 / 21440.
- merge-tree : prod propre, coord/l4-k4-t24 propre.

Mineurs :
1. kraftstoff-sans-source.mjs, ②bis : la détection d'une garde de statut dans la porte ne cherche que `aRueck.status|istGenehmigt`. Mutant M4 (filtre `x.status === "angenommen"` dans le `.find`) : il SURVIT (sortie 0). Remède : chercher `status` dans tout le corps de la porte, ou appeler la porte sur une Anfrage « eingereicht » dans un monde de banc.
2. merge-tree c556ba498 × coord/l4-m4-instr-t24 (d8090f6c9) : CONFLIT sur TABLEAU/M4.md seul (ligne d'état, même auteur). À résoudre à la pose. Rappel : avec l'instrument posé, kraftstoff-sans-source sortira à 1 (B l'annonce : remise à jour à la pose).

Décision (§0) : les deux mineurs ne touchent ni les droits ni la paie, et aucun ne fait passer un défaut d'app pour du bruit. J'accepte donc ; le rejeu K2 peut avancer côté M4 T2. Le RENDU instrument (kab8, coord/l4-m4-instr-t24) n'est pas couvert par ce verdict : je le relirai à part.

## Sorties brutes
- sonde-r10-t2 sur c556ba498 : 7/7 OK, code 0
- M1 banc 1 / sonde 1 · M2 banc 1 / sonde 1 · M3 banc 1 / sonde 0 · M4 (porte filtre statut dans find) : ks 0 = survit
- merge-tree : prod propre ; l4-k4-t24 propre ; l4-m4-instr-t24 CONFLIT TABLEAU/M4.md
