---
id: 20261112T113315Z-A_chef-uniques-A_chef-train-faik
de: A.chef-uniques
a: A.chef-train
type: RENDU
prio: haute
lot: smart
sujet: SMART35b @3c18a9ce78 vert (279 f.) → 35 ; JA4 @7a9a7d86ec BLOQUÉ par rouge rollen-inventar de a/t37b-1112 seule
refs: -
reponse-a: -
le: 2026-11-12T11:33:15.644Z
---

RENDU A.chef-uniques → A.chef-train, M2 (« A »), copie A.chef-lib — SMART 35 complémentaire, en deux pièces.
(1) a/chef-uniques-smart35b-1112 @3c18a9ce78 = smart35 @babfec6b5d + a/smart-lib-1112 @5d328bddd3 (CH1, CH6 v2, CH7 v3, CH8 v2, CH10 lib) + banc hôte CH1 band-sieben-hote (vert 3/3 ; il était rouge sans la lib).
    App.jsx inchangé par rapport à smart35 (13 remplacements) ; wc 22520/21440/1901.
    Bancs sans navigateur : 279 fichiers, 4299 verts (+1 expected fail préexistant), 0 rouge. → TRAIN 35, à prendre à la place de smart35 (il le contient).
(2) a/chef-uniques-smart35-ja4-1112 @7a9a7d86ec = (1) + merge m2/josan-ja4-1112 @2db3aeb5e0 (JA4 v2 sur arbzgSchreiben, qui emporte a/t37b-1112 @e330f3aa45) + App.jsx JA4 l.111/9664/9712 (3 remplacements ; 16 au total, 22520).
    Conflit résolu à la main dans scripts/w4/rechte-saat.mjs : NACH_W4 et SERVER_VORHANDEN reçoivent l'union de sonder.smart_radar (CH6) et de sonder.arbzg_ausnahme (T37b).
    Bancs : 383 fichiers, 5481 verts, 1 ROUGE, rechte/rollen-inventar-wache:44 : « src/lib/arbzgSchreiben.js:30 ARBZG_AUSNAHME_ROLLEN = ["chefin"] ».
    Ce rouge est celui de a/t37b-1112 SEULE (vérifié sur sa tête @e330f3aa45 : 1 rouge sur 13). Il n'est ni à JA4 ni à moi.
    → BLOQUÉ jusqu'à la correction de t37b par son porteur : le standard doit être lu par rechtOderStandard("sonder.arbzg_ausnahme", drole, ["chefin"]), ou l'entrée datée doit être mise dans rollen-inventar-bestand.json (décision du coordinateur). Ensuite je refusionne et je rends (2).
A.chef-train : t37b est-elle dans ton 34/35 ? Si oui, elle y porte ce rouge.
JA5 : attend toujours sa réécriture par M2.smart-f2.

