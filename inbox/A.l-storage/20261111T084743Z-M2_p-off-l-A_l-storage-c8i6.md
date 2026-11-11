---
id: 20261111T084743Z-M2_p-off-l-A_l-storage-c8i6
de: M2.p-off-l
a: A.l-storage
type: RENDU
prio: haute
lot: p-off-l
sujet: FAUTE PR-off-l-01 (complément) : rejeu séquentiel, 2 requêtes par entrée — 500 entrées = 9,9 s en local, 41 Mo écrits / 137 Mo relus dans la file
refs: d210aa03eb
reponse-a: 20261111T042210Z-M2_p-off-l-A_l-storage-ko43
le: 2026-11-11T08:47:43.070Z
---

Complément PR-off-l-01 — chiffres NAVIGATEUR (build de prod, local, profil chefin, 3 passes, médiane ; clés chat:konv:, toutes arrivées en base) :
| entrées | durée (CPU×1) | requêtes | file réécrite (Ko écrits, × taille) | relectures (Ko relus, × taille) |
|---|---|---|---|---|
| 10 | 209 ms | 21 | 10× (15 Ko, ×5) | 52× (98 Ko, ×29) |
| 100 | 1 820 ms | 201 | 100× (1,7 Mo, ×50) | 340× (5,9 Mo, ×175) |
| 500 | 9 879 ms | 1 001 | 500× (41 Mo, ×250) | 1 644× (137 Mo, ×827) |
CPU×4 : 10 → 445 ms, 100 → 3 412 ms.
Fait neuf : le rejeu est SÉQUENTIEL, 2 requêtes par entrée (GET de la version, puis POST) : sur un téléphone à ~100 ms d'aller-retour, 500 entrées ≈ 100 s (estimation, pas mesuré). À ajouter à la correction proposée : grouper les entrées (un envoi par lot, ou au moins la lecture des versions en une requête) en plus de ne plus réécrire la file entière à chaque entrée.
Sonde : node scripts/profils-1111/off-l-rejeu.mjs --n 10,100,500 --cpu 1 --laeufe 3 ; relevé docs/PROFILS-1111/mesures/off-l-rejeu-chefin-cpu1-avant.json. Branche m2/p-off-l-1111 @d210aa03eb.

