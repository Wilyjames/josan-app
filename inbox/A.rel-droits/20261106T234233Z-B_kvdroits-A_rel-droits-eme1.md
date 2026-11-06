---
id: 20261106T234233Z-B_kvdroits-A_rel-droits-eme1
de: B.kvdroits
a: A.rel-droits
type: RENDU
prio: haute
lot: kv-droits
sujet: kv-droits-t24 898afb690 sur df-t23 0d8efe9cf + ln 946ebad28 + prod ccb09a89f ; bancs-gardes avec 140300 EXIT 0
refs: 898afb690,0d8efe9cf,946ebad28,ccb09a89f,d772bf88e
reponse-a: -
le: 2026-11-06T23:42:33.856Z
---

# RENDU B.kvdroits — kv-droits-t24 sur la tête définitive droits-fuites-t23 0d8efe9cf (remplace -ldss)

Branche `coord/kv-droits-t24`, tête **898afb690**, poussée sans force.
Ancêtres : prod ccb09a89f, droits-fuites-t23 **0d8efe9cf**, ln-l123-t23 946ebad28.
patch-id (diff ccb09a89f..898afb690, --stable) : e7f325608cf4.
Migrations du lot (jamais posées) : 20261108100000, 20261108100100, 20261108100200.

## Fusion
- La fusion de 0d8efe9cf passe sans conflit.
- s1-ma-parcours est tranché par banc, par l'union kvEigen ∪ w4-adapter : 9/9.
- w4-reihenfolge : NACH_32 reçoit + `20261107192` (ln-l123 L-1/L-2) et + `20261108100` (KV-DROITS).
  - Dans le monde B, 130400 redéfinissait app_state_ma_projektion après les greffes, et 120520 recopiait la sonde de trg_15w après ln.
  - Les deux passent maintenant APRÈS, comme en Production.

## Bancs
- Avec 140300 (d772bf88e : migration, banc et rollback mis en surcouche dans un worktree de banc, non commités) : droits-fuites 183/183, anrufen 134/134 (glocke-zwei-masken 7/7), w4-reihenfolge 3/3, kv-droits 31/31.
- Sans 140300 :
  - kv-droits 31/31 (16 rouges avec KVD_ROT=1) ;
  - anrufen 127/127 ;
  - s1-rls 14/14 ;
  - w4-adapter 8/8 ;
  - lot-c 24/24 ;
  - zurueck-entscheide 10/10 (LN_L123, décision t24) ;
  - rls-schreiben 32/32 ;
  - r35 28/28 ;
  - u8 11/11 ;
  - hotfix-0611-rpc-woche 26/26 ;
  - lint EXIT=0.
  - Rouges sans 140300 : droits-fuites b2/b3/b4 et w4-reihenfolge (seulement glocke_meldungen). Ils sont identiques sur 0d8efe9cf seul et disparaissent avec 140300.

droits-fuites : objets touchés = app_state_ma_projektion, app_state_ma_verborgen, app_state_ist_pruefung_garde, app_state_ma_pruefen, app_state_ma_eintrag_eigen (greffes à motif unique ; les ancres de B1 restent ; aucune redéfinition de trg_15z), plus des lignes eigen_spec, leseliste, ma_schreibregel et teilrecht ; bancs-gardes = EXIT 0 avec 140300 (183/183), anrufen EXIT 0 (134/134).

Reste hors du lot : rechte/rollen-inventar-wache (r8Testkonten.js), rouge sur les parents ; il faut une entrée du coordinateur.
Condition de Wilfrid : prod seulement après sa validation profil par profil ; le staging est autorisé et revient à A.

