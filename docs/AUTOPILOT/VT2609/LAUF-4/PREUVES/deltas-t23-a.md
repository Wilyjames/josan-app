# Preuve A.rel-droits — deltas de rebase sur le train 23 (dcccbfb32)

## h2-mineurs-reprise 0b1af0b3a (coord/h2-mineurs-reprise-t24)
- 74d5599c4 = l'inverse exact de 71271e12c sur src/supabase/scripts (même patch-id) ; seuls des artefacts docs diffèrent.
- 3c79f427b, b73311d6d, ef8c0f965 : même patch-id que 9e7e87200, 8a0bef8dd et bb938cdec (acceptée, preuve aea888392).
- storage.js identique à bb938cdec. Les 7 bancs du lot : EXIT=0, 82/82.

## glocke-droits 099629ea8 (coord/glocke-droits)
- Les 8 fichiers du lot (20261107170000, 170100, 6 bancs) sont identiques octet pour octet à d698f5ce6 (acceptée par C.aud-notif et C.rel-df).
- Le train 23 n'ajoute ni ne modifie aucune migration qui définit une fonction public.glocke_* (grep : 0).
- src/__tests__/glocke-droits sur la tête : EXIT=0, 40/40.
- Condition de train inchangée : avec droits-fuites ce17d6730 et d772bf88e.

## dokumente-tetes 90f606336 (coord/dokumente-tetes-t23)
- Sur src, le delta par fichier a le même patch-id que celui de 4af39b082 (acceptée, preuve 591000e37), sauf
  dt-listen-koepfe.test.jsx : c'est le banc Y3 ajouté.
- src/__tests__/dokumente-tetes sur la tête : EXIT=0, 22/22. Aucun SQL.
