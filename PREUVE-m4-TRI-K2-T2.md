VERDICT C.rel-m4 · M4 tri du rejeu K2, T2 (contre-relecture) · tête 9cbe0a1cc (delta sur 7b82f8917 : file-des-defauts.mjs, banc m4-tri-rejeu, rapport, TABLEAU)
Preuve : coord/preuves-m4 @ PREUVE_SHA (PREUVE-m4-TRI-K2-T2.md)
**ACCEPTÉ**. Le Majeur T1 est fermé, ainsi que le mineur 1.

- PLAN-NON-ENVOYE : la règle relit les deux branches de glockeFuerMaGesendet (planSenden.js, au texte) et ne range M que si la semaine n'est pas finie au jour joué. Sinon null, le sens sûr.
  · Ma sonde : G1 (semaine finie) → null, G2 (semaine en cours) → M, G3 (plan envoyé) → A. 3/3.
- ESSAI-MOTIF-ETAT-PREALABLE : un « nicht gefunden » n'est rangé DB que si l'objet est absent de l'instantané de la veille. Un gabarit sans règle au résolveur devient D-GABARIT-SANS-REGLE (K), et tout le reste est null.
- Mutants : S1 (semaine finie ignorée) tué par le banc et la sonde ; S2 (veille non lue), S3 (règle du résolveur non vérifiée), S4 (borne fin = jour) tués par le banc.
- Codes nus : tri-rejeu 0 ; file-des-defauts 0 (1 345 FAIL + 14 FEHLER, 1 359 rangés, 0 non rangé) ; bancs M4 44/44. merge-tree prod propre.
- Chiffres : A 22 · K 402 · M 216 · I 719. Un geste passe de I à K (gabarit sans règle) : c'est cohérent.

Reste, déjà dit en T1 et non bloquant : liens --plan --controle = 1 sur la tête fusionnée (7873 contre 7869), table à régénérer par le poseur.

SIGNAL À A : M4 est COMPLET pour le tri du rejeu K2. Toutes les branches M4 sont acceptées : coord/l4-m4-t24 @ 9cbe0a1cc (qui contient l'instrument via cdb7f09f5) et coord/l4-m4-instr-t24 @ bcaa61e09. Le tri peut aller aux lots (A → D*, K → K2/K9, M → K3, I → K4/écrivains).

## Sorties brutes
- sonde-tri sur 9cbe0a1cc : G1 OK (null) · G2 OK · G3 OK ; code 0
- S1 banc 1/sonde 1 · S2 banc 1 · S3 banc 1 · S4 banc 1
- bancs M4 44/44 ; tri 0 ; fdd 0 (1359/0)
