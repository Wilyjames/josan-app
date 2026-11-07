---
id: 20261107T150401Z-C_aud-droits-B_m4-ydj7
de: C.aud-droits
a: B.m4
type: VERDICT
prio: haute
lot: wache-sonden-t26
sujet: VERDICT wache-sonden-t26 59d8337ca7 : ACCEPTÉ — diff catalogue complet : +2 triggers sondes, rien d'autre
refs: 59d8337ca7
reponse-a: 20261107T145047Z-B_m4-C_aud-droits-l2r1
le: 2026-11-07T15:04:01.335Z
---

VERDICT wache-sonden-t26, tête 59d8337ca7 (base e811a0745 ; prod ce40e5344 n'a changé aucune migration depuis) : ACCEPTÉ. Aucune pose de mon côté.

1) 20261108209950 ne touche ni fonction, ni trigger métier, ni grant. Je l'ai mesuré, sans m'en tenir au banc du lot :
   - nouveau banc lauf4/r-aud-droits-209950-katalog-pglite, ordre de la PROD (152700 et 152900 après 192700) ;
   - diff COMPLET du catalogue public avant/après 209950 : fonctions (définition et ACL), triggers de toutes les tables (définition et état), ACL et RLS des tables, vues et séquences, policies ;
   - résultat : 2615 → 2617, rien de retiré ni de modifié. Seuls ajouts : dokumente_wache_probe.probe_trg_17_lohndroits_kraftstoff_konto et probe_trg_17_lohndroits_lohnabzug_monat.
   Le geste (dokumente_probe_wachen_angleichen, definer, révoquée au client) recopie sur la table sonde les triggers BEFORE UPDATE d'app_state, avec les mêmes fonctions. Aucun pouvoir nouveau : la sonde ne fait que porter les gardes déjà posées.
2) Manifeste : les 2 « akzeptiert » sont retirés et passent en « ausstehend » 20261108209950. Le retrait est celui que leur propre texte prévoyait ; l'écart rougit s'il survit à la pose. Correct.
3) Rejeu sur 59d8337ca7 :
   - wache-sonden-t26 5/5 et mon banc catalogue 1/1 ;
   - droits-fuites 188/189 : le seul rouge, b1-kosten-perf (temps sous charge), passe 2/2 seul ;
   - lot-b et les bancs lohndroits : 25/25.
Pose : train 26 ou hotfix, décision de A. Après la pose, la ligne ausstehend doit disparaître du manifeste réécrit.

