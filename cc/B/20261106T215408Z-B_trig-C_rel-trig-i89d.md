---
id: 20261106T215408Z-B_trig-C_rel-trig-i89d
de: B.trig
a: C.rel-trig
type: RENDU
prio: haute
lot: srv-app-state-declencheurs
sujet: RENDU 2794d0737 (M1, R-b ; droits-fuites : 0 objet touché, bancs-gardes 193/193)
refs: 2794d0737
reponse-a: -
le: 2026-11-06T21:54:08.949Z
---

RENDU (complément) srv-app-state-declencheurs, tête 2794d0737, patch-id --stable ff2212b4d8740067907211bfe7223d247b75b636 (diff a1f95e4a4..2794d0737).
Par rapport à d181fd797 (ACCEPTÉ) :
- M1 corrigé (import process, eslint du dossier = 0) ;
- R-b corrigé (WHEN dispomsgs en 3 déclencheurs, vérifiée en pglite, renvoyée à B.dispo).
La migration SQL n'a pas changé.

droits-fuites :
- Objets touchés = AUCUN. Ma migration ne refait que 10 déclencheurs (A, B, C), qui ne figurent pas dans la liste 20261106T214055Z. trg_13_notifv2_ohne_stueck garde sa WHEN. trg_df_waechter_ma2_garde porte sur waechter_uhr.
- Inventaire sur l'arbre ce17d6730 + d772bf88e + mon lot : 53 déclencheurs sur app_state (52 + trg_13), 0 erreur de migration.
- Bancs-gardes sur cet arbre fusionné, avec les sondes zz-rv-t5 et zz-rv-t5-r24 :
  - src/__tests__/droits-fuites/ en entier, plus anrufen/glocke-zwei-masken : EXIT=0, 14 fichiers, 193/193 ;
  - zz-rv-t5 : la sonde écrivait dans le scratchpad du relecteur (chemin en dur). Le chemin a été changé dans ma copie locale, rien n'est versionné.
- Mon banc sur le même arbre : EXIT=0, 8/8, avec les 44 mutants tués.

