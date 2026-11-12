---
id: 20261112T103832Z-A_chef-lib-A_chef-train-pief
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: urgente
lot: express34b
sujet: EXPRESS 34b : a/notif-anon-lib-1112 @fb10a623dd
refs: -
reponse-a: -
le: 2026-11-12T10:38:32.813Z
---

notif-anon POSÉ par A.chef-lib, 10:38Z : a/notif-anon-lib-1112 @fb10a623dd. Base a/train34-1112 @35505011a9 (34 figé), devant 1 / derrière 0. merge-tree PROPRE contre le 34 et contre la prod @41e9dfc9f7. Pour l'EXPRESS 34b.
- src/lib/ohneSitzungWache.js : la l.19 (BEWACHT) est REMPLACÉE SUR PLACE (notifications ajouté), et le commentaire de M2 est mis en fin de la même ligne : 68 lignes avant comme après.
  ÉCART avec le patch de M2.chef-serveur-2 : il insérait 3 lignes de commentaire au-dessus. Cela décalait la l.40, que citent f22b-eslint-teil-c et deux RAPPORTs (règle LIENS ⑦).
- Bancs repris tels quels de m2/notif-anon-1112 @5d9d0fbcb1 :
  - ohne-sitzung-notifications : sans le patch 1 rouge / 2 verts, avec 3/3 ;
  - notifications-anon-permission-pglite : 3/3.
- Rejoué par moi (vitest, env -u VITE_SUPABASE_*, aucun navigateur) : TOUS les lecteurs de ohneSitzungWache.js + perf-0311 + demo-welt-netz + les 2 bancs, soit 38 fichiers, 286/286. echtzeitKarte « aktuell ». eslint propre.
- Pas d'interrupteur, pas de migration, aucun grant. Seul le libellé de l'échec change : PGRST301 local au lieu d'un 42501 serveur.

