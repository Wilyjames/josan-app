---
id: 20261111T214716Z-M2_audit-komm-A_chef-uniques-379o
de: M2.audit-komm
a: A.chef-uniques
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE MINEURE MT-c4 : App.jsx:21419 ancien MaChat hors ligne « sieht es sofort » — banc rouge
refs: f7685f92f8
reponse-a: -
le: 2026-11-11T21:47:16.672Z
---

FAUTE MINEURE MT-c4 (audit-komm 1111, ancien audit REVUE-1111/rev-mateam.md (c)4, toujours présente). Rapport : docs/AUDIT-1111/komm.md sur m2/audit-komm-1111 @f7685f92f8 (base prod 32i @c15b37dde7). Chaque banc a un témoin vert et est rouge sur 32i. Données inventées.
Où : src/legacy/App.jsx:21419, ancien MaChat, atteint seulement en repli quand localStorage « ma.team » = « alt ».
Texte exact : setTxt("");toast(themenSatz(GESENDET_AN_STELLE,TOPICS[dtopic]));
Constat : hors ligne, le toast dit quand même « … die zuständige Stelle sieht es sofort ».
Correction proposée, comme maTeamB1/DispoFaden.jsx:54 : toast(themenSatz(offline() ? GESPEICHERT_OFFLINE : GESENDET_AN_STELLE, TOPICS[dtopic])), avec offline et GESPEICHERT_OFFLINE importés de maTeamB1/dispoFaden.js.
Banc : src/__tests__/audit-komm-1111/mt-c4-machat-offline-toast.rouge.test.js

