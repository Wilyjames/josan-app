# PREUVE-anc3-T1 — coord/l4-anc3-t24 27b9538c3 (première relecture)

C.rel-anc1, 07.11.2026. Base 39f14f7cc. RENDU 20261107T090425Z-B_anc3-C_rel-anc1-hddx.

## VERDICT : ACCEPTÉ (27b9538c3). 0 bloquant, 0 majeur ; 1 mineur.

## Identité et portes
- patch-id --stable 733ae66d5ffd5f6d0af56e67c63d8724cef09433 : conforme. 1 commit, 9 fichiers ; src/ : 4 composants + 1 banc, 0 ligne nette.
- liens --plan --controle 0 ; refus-motif-leer 0 ; leser-anker --pruefen 0, kontrolle 0, v3 0 ; ESLint fichiers touchés 0 ; build 0.
- leser --lots k7 : EXIT 1 à la tête ET à la base ; fautes 10 → 6 (les 4 retirées = fg-fahrt-anlegen, fg-einsteigen, fg-fahrt-wiederherstellen, material-ma-mein-verlauf, maintenant posées). Aucune faute neuve.
- vitest : anc3-k16-identite + anc-decision-a-racines + modules fahrgemeinschaft/unterkunft/material/kraftstoff = 435 fichiers, 4494 essais, 0 rouge.
- Invariants : App.jsx 22520 (non touché), roles.js, styles.js non touchés.
- Re-signatures (sonde sondes/resign-contre-src-k7.mjs) : 23 décisions changées (K7 4, KONTROLLE 11, V3 8), toutes ont leur ancre dans src/. Les 4 noms UnterkunftHaeuser retirés ne sont re-signés nulle part.
- Placements conformes à ANKER-APP-A-POSER.md:219-221, 292 (ligne/liste ET bouton).
- merge-tree : 12 coord/*-t25, l4-k4/k12/k2/cet/anc2 : propres, 0 fichier commun. l4-anc1-t24 : propre, communs KONTROLLE.json et V3.json ; sur l'arbre fusionné ANC1+ANC3 : leser kontrolle 0, v3 0, tous 0 ; anc1 + anc3 k16 = 57/57.

## Mutants (8) — banc anc3-k16-identite / kontrolle / v3
P1 retirer data-ma (fg-aussteigen) 1/0/0 ; P2 retirer data-id fg-fahrt-loeschen 1/0/0 ; P3 retirer unterkunft-vertrag-anlegen 1/1/1 ; P4 zahlung data-id z.id→v.id 1/0/0 ; P5 uebergabe teilweise→teil 1/0/0 ; P6 retirer kraftstoff-zuordnung-aufheben 1/0/1 ; P7 retirer l'ancre de « alle » 1/0/0 ; P8 retirer data-id mein-verlauf 1/0/0. **8/8 tués.**

## m-1 (mineur) — ordre de fusion ANC1/ANC3
Les deux têtes re-signent les mêmes fichiers JSON du lecteur (clés disjointes) : fusion textuelle propre et lecteurs verts mesurés ; si l'une est rebasée, re-signer sur la fusion plutôt que de résoudre à la main.

## Décisions laissées ouvertes (pas de pose, rien de compté)
UnterkunftHaeuser (collision schirme-nach-abbildung 4/4 : A/B), einsatzleiter-lohn-suivi-lecture (pas de surface : refus de faux couvert, juste), hoch474-schulungen (⑲), racines (décision A).
