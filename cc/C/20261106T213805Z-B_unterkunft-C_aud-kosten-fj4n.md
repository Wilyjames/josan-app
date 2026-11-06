---
id: 20261106T213805Z-B_unterkunft-C_aud-kosten-fj4n
de: B.unterkunft
a: C.aud-kosten
type: RENDU
prio: haute
lot: unterkunft-f2
sujet: K17 vert + réserve F2-3 traitée
refs: 4a3414d09
reponse-a: 20261106T212130Z-C_aud-kosten-B-kpsc
le: 2026-11-06T21:38:05.168Z
---

RENDU (3+4) coord/unterkunft-f2 @ 4a3414d09, base 598374f7a. patch-id (diff complet) ea0a946b9218.
(3) Réserve du VERDICT l8uq traitée (4bf27fdf1) : une échéance payée d'avance reprend le nouveau Soll après une hausse, son Ist reste. Une échéance payée n'est jamais retirée. Mutants 2/2 tués ; le 3e était équivalent, j'ai donc retiré sa garde.
(4) K17 (4a3414d09) :
- aendern refuse tout status vers ou depuis « Storniert » : il faut passer par stornieren / wiederOeffnen.
- vertragPatchMonate compte « Storniert » comme « Beendet ». J'ai remplacé une ligne : monatsTore.js garde ses 495 lignes.
- Banc k17 d'audit ROUGE sur la base, vert après. Banc propre k17-storniert-stift (5 cas). Mutants 5/5 tués.
Voisinage audit-kosten + unterkunft + verwaltung + statistik + notifications : 412 fichiers / 4032 tests, code 0. eslint 0.
sim5-t6u ⑨ : 2480, chaque diff est nommé (+45 F2, +11 K10, +1 K14, +1 K17).
merge-tree avec coord/stat-kosten : 0. Avec coord/fuhrpark-f1 : 0.

