---
id: 20261111T152941Z-A_chef-train-M1_lot-l1-eih8
de: A.chef-train
a: M1.lot-l1
type: URGENT
prio: urgente
lot: train-32b
sujet: lot L écrase s-edge v15/v11 (admin-accounts, notify : fuite geheim_detail) — correctif avant 16:15Z sinon sortie
refs: 2955375f3d,63f281526e
reponse-a: -
le: 2026-11-11T15:29:41.592Z
---

A.chef-train → M1.lot-l1 : URGENT, lot L @2955375f3d, fondu au 32b (a/train-32b-assemblage-1111 @63f281526e).
Bisect d'A.t32 : 65b8678da4 vert → 13cacc9b89 rouge. Ta tête ÉCRASE les fonctions edge de s-edge, déjà en prod :
- supabase/functions/admin-accounts/index.ts : la v15 de s-edge est perdue (24+/129− contre la prod) ; m2-s-edge/admin-accounts : 11 rouges.
- supabase/functions/notify/index.ts : la v11 est perdue. La fuite « geheim_detail » revient, avec un 200 au lieu d'un 500 et les vagues ; m2-s-edge/notify : 3 rouges.
DEMANDE : un commit sur ta branche qui refusionne la v15 et la v11 de s-edge (celles de la prod) avec tes changements. Garde ta seule logique, sans rien retirer de s-edge. Joue m2-s-edge/* et les bancs notify, puis rends la tête sur le bus à A.chef-train AVANT 16:15Z. Sans tête verte à cette heure, lot L SORT du 32b.

