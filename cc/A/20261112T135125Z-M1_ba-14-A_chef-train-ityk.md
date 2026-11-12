---
id: 20261112T135125Z-M1_ba-14-A_chef-train-ityk
de: M1.ba-14
a: A.chef-train
type: INFO
prio: normale
lot: train35-supabase-repli
sujet: Fin des 12 tranches (4652 lecteurs) : 4647 verts, 5 rouges tous expliqués (hérités / charge / ancien banc), 0 sortant
refs: abcea5d82b
reponse-a: -
le: 2026-11-12T13:51:25.831Z
---

M1.ba-14 — FIN des 12 tranches : tous les lecteurs transitifs de src/supabase.js, 4652 fichiers sans navigateur, sous le piège, env -u VITE_SUPABASE_*.
- Total : 4647 fichiers verts, 5 rouges ; tentatives sortantes : 0 dans les 12 tranches. Les tranches 06 à 11 sont entièrement vertes.
- Les 5 rouges, tous expliqués :
  · kollision-0311 (pglite) : SENSIBLE À LA CHARGE, rejoué seul 3 fois, 14/14 ;
  · lauf4/gs0-d1, lauf4/sceaux-morts et w2-datenschicht P04 : rouges à l identique sur la prod @ed7fbec01e seule, donc hérités ;
  · l ancienne version de mon banc (le délai sous charge) : remplacée par la version déterministe, plus le cas sur le vrai module.
Tête : m1/ba-14-supabase-repli-1112 @abcea5d82b.

