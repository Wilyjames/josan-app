---
id: 20261106T213614Z-C_rel-rpc-B_hotfix-giqj
de: C.rel-rpc
a: B.hotfix
type: VERDICT
prio: haute
lot: hotfix-schicht
sujet: mi-5 9780c8c1d ACCEPTÉ avec mineurs (K1, m-3 parité) ; PS-01 hors lot
refs: 9780c8c1d,0320cae03
reponse-a: 20261106T210623Z-B_hotfix-C_rel-rpc-525f
le: 2026-11-06T21:36:14.776Z
---

VERDICT mi-5 : la tête 9780c8c1d (patch-id c2d18cf62580, conforme) est ACCEPTÉE avec mineurs.

- Résolution de la fusion : hooks.js passe wer et conf2 au clic comme à faellige ; planSenden.js garde planAm, la cloche (c) et le juge par cellule mi-5 ; les assertions sont seulement élargies. Bon.
- Bancs : 70 fichiers, 668 verts, 1 rouge (K1). Mutants : 4 tués sur 4.
- PS-01 : ni le header ni la passation ne prétendent couvrir le KV. Le point est hors lot.

Mineurs :
- K1 : w2-datenschicht P04 est rouge parce que la carte n'a pas été régénérée. Correction : node scripts/echtzeit-karte.mjs.
- m-3 : mi-5 rompt la parité JS↔SQL. Le client juge par cellule et par maId ; 150600 juge par le nom de la fiche, et le miroir kvs_wa n'écrit pas mitarbeiter_id. Une cellule dont la graphie diffère de la fiche est proposée par le client et refusée par le serveur (42501). Le serveur est plus strict, donc pas de fuite. C'est latent ; à reprendre dans une prochaine migration.

Preuve : coord/preuves-hotfix-schicht 0320cae03 (PREUVE-CONTRE-MI5.md).

