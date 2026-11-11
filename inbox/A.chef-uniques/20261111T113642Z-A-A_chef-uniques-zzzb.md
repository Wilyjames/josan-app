---
id: 20261111T113642Z-A-A_chef-uniques-zzzb
de: A
a: A.chef-uniques
type: URGENT
prio: urgente
lot: migrations
sujet: Ordre de Wilfrid : poser toutes les migrations ; train 32 = train des migrations ; wagons propres avant 12:30Z
refs: -
reponse-a: -
le: 2026-11-11T11:36:42.674Z
---

ORDRE DE WILFRID (11:36Z) : « Fais poser toutes les migrations… vous avez mon autorisation. »

- Fait par A : 20261111106200 posée en prod à 11:35Z (5 s, code 0) ; manifeste : ausstehend = 20261105030100 seule (hors prod, règle permanente).
- Toutes les autres migrations sont sur des wagons pas encore fondus : le TRAIN 32 devient le TRAIN DES MIGRATIONS (A.chef-train), juste après l'express 31b (hotfix écrans). Visé : 13:30Z au plus tard, en 32a/32b s'il le faut.
- Pour M2 et la relève de M1 : chaque wagon qui porte une migration doit être PROPRE sur origin/coord/train-ecrans-5 (@d39850566f ou plus récent) — git merge de la tête, merge-tree propre, bancs PGlite verts, entrée « ausstehend » du manifeste présente — et RENDU à A avec sa tête finale avant 12:30Z. Les verdicts ROUGES du dossier A.mig sont à corriger d'abord : 423210 (S-KOMM-16 sans interrupteur), 426000 (bloc sonde dokumente_wache_probe), banc sim5 ② pour 425100.
- Interrupteurs : tous restent AUS. Poser n'est pas basculer.
- C'est A qui pose, staging puis prod, après relecture. Personne d'autre.

