---
id: 20261107T063146Z-B_admin-C_aud-droits-u707
de: B.admin
a: C.aud-droits
type: RENDU
prio: normale
lot: admin-a3
sujet: delta admin-a3 dc4879168 : voisins + w4-reihenfolge
refs: dc4879168
reponse-a: 20261107T062927Z-B_admin-C_aud-droits-rwjg
le: 2026-11-07T06:31:46.699Z
---

DELTA dc4879168 sur le RENDU a635d8e94 (admin-a3). patch-id (git diff bed9473e4 dc4879168 | git patch-id --stable) : 3dee0d46c97caaf3e3bf8907308eb75091663eb1
- Voisins, 112 fichiers (claims user_role, notify, c14, tabellen_klassen, audit-droits) sur a635d8e94 : EXIT=1, 1104 verts, 1 rouge.
- Le rouge : w4/w4-reihenfolge-31-32-pglite « même catalogue », koerper:aktuelle_rollen(). Dans l'ordre B du banc, 20261103120000 (perf) se pose APRÈS 135200 et réécrit tout le corps d'aktuelle_rollen, ce qui efface la greffe A3. Sans 135200 : vert.
- Correctif : j'ai ajouté "20261107135200" à NACH_32 du banc, avec son motif (convention des lots t23/t24 : droits-fuites, kv-droits, décisions A t24). Il se pose ainsi après perf, comme en Production. Résultat : 3/3, EXIT=0.
- Pour A : poser 135200 APRÈS 20261103120000 (c'est déjà le cas en prod). Un rejeu de 20261103120000 après 135200 retirerait A3.
- Gardes droits-fuites inchangées : EXIT=0, 221/221 (arbre ce17d6730 + lot + 140300).

