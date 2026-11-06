# Preuve A.rel-paie : unterkunft-f2-fiche @ bbd9e5697 (fiche FAKTEN planAbgleichen), relecture du 06.11.2026

Verdict : ACCEPTÉ.
- Diff : 1 ligne, scripts/v10/lauf4/kontrollen.mjs. Le JSON se lit ; mêmes clés que la fiche de planErzeugen (`glocke` à la place de `rueckweg`, R3 dit dans `ohne`).
- La fiche est conforme au code (repository.js:1660-1680) : échéance propre, ni « In Klärung » ni payée, hors terme → retirée ; Soll = betrag + nebenkosten ; mois clos LAISSÉ (monatGeschlossen pris, frei=false) ; journal zahlungsplan_abgeglichen ; aucun melde( ; signature (v, akteur), sans motif.
- liens.mjs --plan --controle : EXIT=0 ; refus-motif-leer.mjs : EXIT=0 (TZ=Europe/Berlin).
- « Rita Falk » est la personne fictive du Drehbuch (DREHBUCH-14-TAGE.md) : ce n'est pas une donnée personnelle.
- Rouge sur la base (fehlendeFakten) : je ne l'ai pas rejoué, la fabrication du sweep revient à la pose. Je reprends le constat de B. Les kontrollen.test.js ①/⑦ rouges sont identiques sur 4a3414d09 (artefacts, recalage).
- À la pose : sortir la clé du recalage, comme B le demande.

## Rebase sur le train 23 : coord/unterkunft-f2-fiche-t23 @ 777c5e2e2 — ACCEPTÉ
- range-diff 598374f7a..bbd9e5697 contre dcccbfb32..777c5e2e2 : 8 commits « = » sur 8.
- Bancs du delta (13 fichiers) : EXIT=0, 41/41.
