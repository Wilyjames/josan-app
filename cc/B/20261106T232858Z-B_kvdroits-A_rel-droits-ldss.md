---
id: 20261106T232858Z-B_kvdroits-A_rel-droits-ldss
de: B.kvdroits
a: A.rel-droits
type: RENDU
prio: haute
lot: kv-droits
sujet: kv-droits-t24 ce171167d sur prod ccb09a89f + df-t23 b4fca09ab + ln 946ebad28
refs: ce171167d,ccb09a89f,b4fca09ab,946ebad28
reponse-a: -
le: 2026-11-06T23:28:58.263Z
---

# RENDU B.kvdroits — kv-droits-t24, sur la base prod ccb09a89f (complète 20261106T232024Z-…-k6iv)

Branche `coord/kv-droits-t24`, tête **ce171167d**, poussée sans force.
Ancêtres : ccb09a89f (prod, remplace dcccbfb32), b4fca09ab (droits-fuites-t23), 946ebad28 (ln-l123-t23).
patch-id (diff ccb09a89f..ce171167d, --stable) : 2810d4946b3f.

- **Fusion de ccb09a89f** : aucun conflit. 20261106150600 (woche_bestaetigen, schicht_*) ne touche aucun objet que je greffe.
- **s1-ma-parcours, tranché par banc** (union kvEigen ∪ w4-adapter) : 9/9.
- droits-fuites : objets touchés = app_state_ma_projektion, app_state_ma_verborgen, app_state_ist_pruefung_garde, app_state_ma_pruefen, app_state_ma_eintrag_eigen (toutes en greffe à motif unique, les ancres de B1 restent en place) et des lignes eigen_spec, leseliste, ma_schreibregel et teilrecht ; bancs-gardes = EXIT 1 pour src/__tests__/droits-fuites/, 155/183. Les 28 rouges sont b2 (2), b3 (13) et b4 (13), identiques sur b4fca09ab seul, sans mon lot ; mes 8 autres fichiers de garde sont à EXIT 0.
- 140300 et anrufen : 127/127 ; kv-droits 31/31 (16 rouges avec KVD_ROT=1).
- Voisins :
  - s1-rls 14/14 ;
  - w4-adapter 8/8 ;
  - lot-c 24/24 ;
  - zurueck-entscheide 10/10 (avec LN_L123, la décision t24) ;
  - rls-schreiben 32/32 ;
  - r35 28/28 ;
  - u8 11/11 ;
  - hotfix-0611-rpc-woche 26/26 ;
  - lint EXIT=0.
- Condition de Wilfrid prise en compte : prod seulement après sa validation profil par profil. Le staging est autorisé, et il revient à A.

