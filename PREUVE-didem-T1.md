# PREUVE-didem-T1 — coord/l4-didem-t24 39f14f7cc → ecce39426

Relecteur adverse C.rel-didem, 07.11.2026. RENDU 20261107T083509Z-B_didem-C_rel-didem-31qh.

## VERDICT : ACCEPTÉ (ecce39426). Aucun Bloquant, aucun Majeur. Un Mineur, non bloquant (hors argent, hors droits).

## Identité
- `git diff 39f14f7cc ecce39426 | git patch-id --stable` = `37621e95fbc7a7b48ba7e95f9529aa6f8e98280c` (annoncé : conforme).
- Source touchée : une ligne, `src/modules/einsatzsteuerung/repository.js:189` (+ `&& !x.zurueckgezogen`). Le reste : 4 bancs didem-24..27 + TABLEAU/D-IDEM.md.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- merge-tree contre la prod k3/deploy-t24d : rc 0. 209 branches -t25 et coord/* récupérées : aucune ne touche repository.js d'einsatzsteuerung ni D-IDEM.md, donc 0 conflit.
- Portes : `scripts/v10/lauf4/liens.mjs --plan --controle` 0 ; `refus-motif-leer.mjs` 0 ; ESLint (5 fichiers touchés) 0 ; `vite build` 0.
- SQL / droits : aucun objet SQL, aucune migration → droits-fuites sans objet (constaté sur le diff).

## Bancs
- didem-* (28 fichiers) + voisins faelle/fall d'einsatzsteuerung : 29 fichiers, 181 essais, EXIT 0.
- Les affirmations sur la base ont été vérifiées dans le code : kfzKostenSpeichern clef `fuhrpark/repository.js:760-763`, Büro `lohn/buero.js:260-263`.

## Mutants (8/8 tués)
M1 retirer `!x.zurueckgezogen` (= la base) · M2 `findIndex>=0`→`>0` · M3 garde ㉕ supprimé → didem-25 rouge.
M4 kfzKosten `return gleicherRuf` supprimé · M5 clef inversée → didem-01 rouge.
M6 Büro clef ignorée (l.261) · M8 clef non posée (l.263) → didem-13 rouge. M7 Vorschlag l.1085 → didem-26 rouge.

## Sondes (sondes/sonde-reldidem-25.test.js), toutes vertes
- S2 course concurrente, même envoi : 1 réponse, 1 journal.
- S3 un autre jour : deux réponses.
- S1 MINEUR : le premier envoi rejoué APRÈS un retrait fait revivre la réponse retirée (vivantes=1). La porte n'a pas de clientRequestId : elle ne sait pas distinguer « redire » de « rejouer ». En pratique, aucune file ne rejoue `antworten` (appel direct, App.jsx:11705), donc il faudrait un rejeu à travers un geste humain de retrait. C'est le prix du correctif, qui est le bon choix : avant, une parole était perdue en silence avec un « festgehalten » affiché. Pour fermer le trou : clientRequestId émis par App.jsx (sous jeton, lots ANC).
- Hors lot, déjà signalé par B : `bewegungBuchen` (fenêtre « Doppelter Scan ») — non jugé ici.
