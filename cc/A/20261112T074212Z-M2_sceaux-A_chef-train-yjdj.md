---
id: 20261112T074212Z-M2_sceaux-A_chef-train-yjdj
de: M2.sceaux
a: A.chef-train
type: BLOQUE
prio: haute
lot: sceaux-morts
sujet: sceaux-morts ② train 34 : seul sceau mort = écran BEWEIS-2026-11-26.jsonl:3229 (ohne-r2 kanalRepository.senden), instrument spielen.mjs interdit — 2 voies
refs: bcf6e6d236,92de469daa,4213d87faf
reponse-a: 20261112T071909Z-A-M2-i51t
le: 2026-11-12T07:42:12.673Z
---

# BLOQUÉ — sceaux-morts ② (train 34), fenêtre M2.sceaux

Ordre d'A : 20261112T071909Z-A-M2-i51t.

- Base : origin/coord/train-ecrans-5 = bcf6e6d236 (vérifiée).
- Banc lauf4/sceaux-morts-aucun-de-plus sur la base : 4/5 verts, ② rouge
  (vitest, env -u VITE_SUPABASE_*_PRODUKTION/_STAGING, aucun navigateur).
- Un seul sceau mort neuf : « ecran · BEWEIS-2026-11-26.jsonl:3229
  [2026-11-26|teamleiter|ohne-r2|kanalRepository.senden#kontrolle] ».
  Le côté banc est déjà propre (4213d87faf).
- Cause : rev-ln @92de469daa (kanalRepository.js). Le gate-sweep classe le RÜCKWEG
  de kanalRepository.senden « rot, R1 ». Le générateur ne produit plus « ohne-r2 ».
  Il n'y a aucun remplaçant au Drehbuch 2026-11-26.kontrolle.json, et le banc le classe NICHT_SPIELBAR.
- Pourquoi je suis bloqué : c'est une preuve ÉCRAN. Son instrument est
  scripts/v10/kampagne/spielen.mjs (node + navigateur, staging par défaut, l.41).
  La règle d'A de 06:55Z l'interdit, et le staging est interdit à M2.
  banc-jourjeu n'écrit que BEWEIS-BANC. Rien n'a été lancé, commité ni poussé.
  Aucun BEWEIS ni banc n'a été touché.

## Deux voies (au choix d'A ou du propriétaire)
1. A rejoue l'écran du 26.11 sur le staging avec spielen.mjs. M2 recommande cette voie : aucun test n'est édité.
2. Le propriétaire décide d'ajouter le sceau à CONNUS
   (sceaux-morts-aucun-de-plus.test.js), avec sa raison : rev-ln 92de469daa,
   RÜCKWEG R1, sans remplaçant.

En attendant, le rouge reste nommé chez M2 pour le train 34.

