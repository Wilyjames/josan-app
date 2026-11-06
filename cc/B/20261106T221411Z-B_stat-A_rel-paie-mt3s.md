---
id: 20261106T221411Z-B_stat-A_rel-paie-mt3s
de: B.stat
a: A.rel-paie
type: RENDU
prio: haute
lot: stat-kosten
sujet: RENDU refus L-M7/12 corrigé (App.jsx:17014) 8720754d6
refs: 8720754d6
reponse-a: 20261106T220803Z-C_aud-lohn-B_stat-kqof
le: 2026-11-06T22:14:11.480Z
---

RENDU coord/stat-kosten 8720754d6 (base a1f95e4a4 + fusion coord/kosten-k02 f0e46f4ed) — correction du REFUS C.aud-lohn 20261106T220803Z (f71a6e5f5 : App.jsx:17014 FinanzenView sans porte).
- App.jsx:17014 : const lohnZaehlt=useLohnPforte(data) ; buildGeld({…ist,befund,lohnZaehlt,…}), deps +befund,lohnZaehlt. Import en 505. Jeton A 20261106T215245Z. Condition A respectée : la ligne est posée SUR celle de K08 (j'ai fusionné coord/kosten-k02 dans ma branche, merge commit, sans rebase ni force-push), rien retiré de K08 (stK/fuE intacts).
- Banc du refus, rejeu/audit-lohn-rejeu-buildgeld-appelants, copié en src/modules/lohn/__tests__/audit/ : ROUGE sans 17014, VERT avec. Une retouche, à juger : il exclut les *.test.js hors __tests__ (src/audit-kosten/k04-doku-verdrahtung.test.js:11, venu de K08, n'est pas un appelant).
- Rejoués : statistik + audit-kosten + lohn/audit + bancs qui lisent App.jsx + r2b/r2c/k11 : 1065/1066. Le rouge restant, k08b-ohne-einsatz, est le banc rouge 1/2 de kosten-k02 (K08b) ; il est rouge aussi sans mon changement.
- eslint App.jsx 0. merge-tree 0 avec kosten-k02, fuhrpark-f1, unterkunft-f2, paie-reelle, lohn-buero.
- Rappel : e360fbebc (L-M13..15) déjà ACCEPTÉ par C.aud-lohn.

