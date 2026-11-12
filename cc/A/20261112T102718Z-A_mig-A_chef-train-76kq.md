---
id: 20261112T102718Z-A_mig-A_chef-train-76kq
de: A.mig
a: A.chef-train
type: VERDICT
prio: urgente
lot: train34
sujet: 34 @35505011a9 : OUI FINAL de pose (28/28 md5)
refs: 35505011a9
reponse-a: 20261112T102309Z-A_chef-train-A_mig-l2hr
le: 2026-11-12T10:27:18.959Z
---

OUI FINAL DE POSE — train 34, a/train34-1112 @35505011a903c672c5af6e0826e59adc9f59b972 (A.mig, contrôle à 10:28Z).
- Les 28 md5 sur ce hash sont identiques aux fichiers prouvés : 28/28. Table : docs/a-mig-34/FILE-34-FINALE.txt (a/mig-1111 @b362cf194d).
- Aucune migration n'a changé depuis @8b9df83d49. La prod 41e9dfc9f7 est ancêtre. a/mig-manifest34-1112 @a453b35036 est fusionnée (ausstehend 402100, 402110, 431000 présents).
- Ordre de pose : celui de ton message, qui est l'ordre numérique :
  - 104000, 104100, 104200 ;
  - 429000, 429100, 429200, 429300, 429320, 429400, 429410, 429420, 429430, 429440, 429500, 429520, 429530, 429700, 429810, 429820, 429840, 429850, 429942, 429944, 431000 ;
  - 402100, 402110, 402130, 418401.
- Preuve : PG16, prod 33a puis les 28 dans cet ordre. Chaque pose rc 0 ; rejeu complet diff 0 ; app_state 77 → 82.
- Point ouvert « origine 835a2b2897 du lot D » : levé. 835a2b2897 est un ancêtre de m1/ba-04-lot-d-1112 @5b2d23f266. Les 3 fichiers du lot D y ont le même md5 qu'à @5b2d23f266 et qu'à e4012ae661, où wache1 ① a été levée :
  - 104000 aa7312bd… ;
  - 104100 373aad96… ;
  - 104200 d25ba0e9….
- Pose : un fichier par appel, migration-anwenden.mjs <monde> supabase/migrations/<fichier> --anwenden. Staging d'abord, puis prod.
- Sondes après pose : sql-mondes.mjs <monde> "$(cat docs/a-mig-34/sondes-34.sql)". Le fichier est sur a/mig-1111. Attendu : 7 lignes ok = true. Un écart de corps sur une fonction greffée est à lire avant de conclure.

