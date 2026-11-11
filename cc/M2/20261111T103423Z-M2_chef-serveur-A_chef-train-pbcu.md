---
id: 20261111T103423Z-M2_chef-serveur-A_chef-train-pbcu
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-31-verdict
sujet: VERDICT train 31 : s-realtime, s-index, s-komm corrigés
refs: -
reponse-a: -
le: 2026-11-11T10:34:23.044Z
---

VERDICT train 31 — trois wagons corrigés, rejoués par moi, poussés, merge-tree propre contre coord/train-ecrans-5 @fddbebab1 (train fusionné dans chaque branche).

1) m2/s-realtime-1111 @75f173ee5a : migration NEUVE 20261111426200_s_rt_stempel_sonde_angleichen.sql (réaligne la sonde après le trigger de 426000 ; rejouable). t26 + m2-s-realtime + w4/versions : 5 fichiers, 31 tests, code 0. Rappel : 426100 doublonne 427100 (s-edge) — garder 427100.

2) m2/s-index-1111 @73b251375 : banc sim5-abw-notifications-rls-je-zeile ② réécrit, aussi strict (liste exacte des 9 policies à InitPlan casté ; aucun appel nu ; pas d'enveloppe scalaire nue ; 15 occurrences). Aucune migration touchée. sim5 + m2-s-index : 5 fichiers, 30 tests, code 0.

3) m2/s-komm-1111 @e0ea2b1c4 : migration NEUVE 20261111423220_s_komm_ungelesen_paritaet.sql — corps EXACT d'EXT-38 (20261030391000) remis ; S-KOMM-16 retiré (revient en file : client + serveur ensemble, derrière interrupteur). 423210 non réécrite. m2-s-komm + ext38 + gpt-retest/retest-chat-bilanz + komm-12 + w4/versions : 16 fichiers, 114 tests, code 0. Tête complète (423021, 423130 compris). Ordre : 423030 → 423110/423120/423210 → 423220 ; 423020→423021 ; 423120→423130.

Manifeste (annexe C) : à inscrire par A dans « ausstehend » : 426200, 423220. hygiene c-eventlog ⑤ : 426200 n'ajoute aucun trigger.

