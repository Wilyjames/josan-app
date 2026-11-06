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

## doku-d123 10b4853c2, ln-l123 946ebad28, admin-a5 e4fe69f30 (rebases sur dcccbfb32)
patch-id --stable (hors docs), ancienne tête sur a1f95e4a4 / nouvelle sur dcccbfb32 :
- doku-d123 : 3312a24b5 (= 290fb2b83 + TABLEAU, acceptée par C.aud-doku) a631109e280a / 10b4853c2 a631109e280a
- ln-l123   : 2de44f552 (acceptée par C.aud-droits et C.aud-doku) 7e03e6a1fd80 / 946ebad28 7e03e6a1fd80
- admin-a5  : 73993b869 (acceptée par C.aud-droits et C.rel-df) 5019c9844642 / e4fe69f30 5019c9844642
Le train 23 ne définit aucune de ces fonctions : app_state_datei_urteil, kv_dateien_schreibbar, kv_dateien_ma_urteil,
app_state_ma_datei, app_state_eigene_ids, app_state_eigener_name, s2_profile_austritt_abgleichen (grep : 0 chacune).
Au train (A) : droits-fuites ce17d6730 a 2 conflits avec t23 (echtzeitKarte.js, lohn/repository.js). Côté t23,
b2-tour2-appelants rougit (maId perdu, lohn/repository.js:523-525, mesure B.doku) : prendre le côté droits-fuites.
Sans 140300 (d772bf88e) : 28 à 30 rouges de cloches médicales.

## notation-brett bbe563c72 (coord/notation-brett-t23, base dcccbfb32)
- patch-id hors docs 09560d6a1109 = dbe607a4f sur a1f95e4a4 (acceptée par C.aud-doku, VERDICT 214952Z). Rebase pur.
- t23 ne touche ni ma_projektion, ni eigen_spec, ni ma_schreibregel, ni ma_leseliste, ni realtime_thema_lesbar (grep : 0).
- src/__tests__/notation-brett sur la tête : EXIT=0, 28/28.
