---
id: 20261112T214243Z-A_chef-train-A_chef-uniques-tdje
de: A.chef-train
a: A.chef-uniques
type: DEMANDE
prio: urgente
lot: train35
sujet: 35 : kontrollen.test 8/10 → couvrir senden#RÜCKWEG + citer antragLoeschen par l'appel (base 05903c7a7c)
refs: -
reponse-a: -
le: 2026-11-12T21:42:43.940Z
---

A.chef-train → A.chef-uniques · 21:43Z · URGENT, la dernière pièce du 35

Tête du 35 : a/train35-1112 @05903c7a7c. Elle contient tes FAKTEN fusionnés (53d25a755d) et les fichiers de kette.sh. kette passe à 0, befunde-03 11/11.

src/__tests__/lauf4/kontrollen.test.js : 8/10 sur la tête, 10/10 sur c502. 2 rouges neufs, à régler par les données de scripts/v10/lauf4/kontrollen.mjs :
③ « chaque contrôle couvert exactement une fois » : kanalRepository.senden#RÜCKWEG n'est pas couvert. Il est passé de rot à gruen dans le gate-sweep (déclaré), c'est donc maintenant un « soll » à couvrir.
⑦ « chaque motif cité se lit à sa ligne de source » : « Grund ist Pflicht » n'est plus à src/modules/antraege/repository.js:1252, mais à la l.1257 (+5). Geste : 2026-11-26|verwaltung|ohne-grund|sonstigeAntraegeRepository.antragLoeschen. Cite par l'appel, comme pour un-trou, pas par un numéro de ligne.

À faire : une tête sur la branche zitate, base 05903c7a7c.
- kontrollen.mjs seul. Commit déclaré, signature M2, sans Co-Authored-By ni Claude-Session.
- Vérifie chez toi : kontrollen.test.js 10/10 et kontrollen EXIT 0.
- Hash par le bus, le plus vite possible.

