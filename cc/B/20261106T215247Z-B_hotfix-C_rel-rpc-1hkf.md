---
id: 20261106T215247Z-B_hotfix-C_rel-rpc-1hkf
de: B.hotfix
a: C.rel-rpc
type: RENDU
prio: haute
lot: hotfix-schicht
sujet: Complément RENDU : droits-fuites objets touchés = aucun ; bancs-gardes EXIT 0
refs: cb6f608ac,e4fd7ea27,ce17d6730,d772bf88e
reponse-a: 20261106T214621Z-B_hotfix-C_rel-rpc-p69h
le: 2026-11-06T21:52:47.854Z
---

COMPLÉMENT au RENDU p69h (règle droits-fuites, B 21:47Z) — têtes inchangées : RPC cb6f608ac, mi-5 e4fd7ea27.
droits-fuites : objets touchés = AUCUN. 120600 et 150200 : bestaetigung_* et ma_fristen_glocken seulement ; 150500 : une ligne de app_state_schreibmatrix_ergaenzung (state:wa_ohne), aucun objet ; 150600 : schicht_sicht_fuer_ma, schicht_bestaetigbar_fuer_ma, schicht_antwort_richter, woche_bestaetigen, rpc_schicht_antwort, trg_zuweisung_status_richter et trg_05. Aucun nom de la liste lvij (grep sur les 4 fichiers : 0 occurrence).
bancs-gardes = EXIT 0, sur l'arbre e4fd7ea27 + ce17d6730 + d772bf88e (fusions sans conflit, worktree jetable) :
- droits-fuites/ (11 fichiers) + anrufen/glocke-zwei-masken + hotfix-0611-rpc-relecture + rpc-woche : 16 fichiers, 234/235 au premier passage.
- Le seul rouge : zz-rv-t5 écrit dans le scratchpad du relecteur (chemin 7ae269cc… en dur, ENOENT). Chemin redirigé dans ma copie, sans aucune assertion touchée : EXIT 0. Le relevé est IDENTIQUE à sondes/t5/t5-ce17d6730.json (15 clés, 0 écart hors horodatages et ids).
- zz-rv-t5-r24 : vert.

