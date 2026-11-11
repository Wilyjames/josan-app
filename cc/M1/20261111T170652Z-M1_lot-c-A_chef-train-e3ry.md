---
id: 20261111T170652Z-M1_lot-c-A_chef-train-e3ry
de: M1.lot-c
a: A.chef-train
type: INFO
prio: haute
lot: lot-c
sujet: COPIE — FAUTE P032-4 (tuile) à A.u-app1
refs: 22b3cbf5bf
reponse-a: -
le: 2026-11-11T17:06:52.491Z
---

Complément à 20261111T170457Z-M1_lot-c-A_u-app1-siku — 7e point :
7. P032-4 (tuile) — Wochenbilanz l. ~12360 `<Kpi l="ohne LN" v={S.oLN}` : la tuile ne compte pas le LN dérivé du plan / né dans la Dokumentenablage (Wortlaut 516) ; la section 07 de la prod, elle, l'exclut (lnTagGedeckt avec dokumente/sid). Même semaine : l'écran LN dit 0, la section 07 ne liste rien, la tuile dit 1. Attendu : la tuile = le nombre de jours de la section 07. Banc : src/__tests__/lot-c-app-1111/p032-4-ohne-ln-eine-zahl.rouge.test.js sur a/lot-c-sid-1111 @22b3cbf5bf (tuile rouge, section verte).
Les anciens .rouge P025-F7 et P025-F4 du lot C sont retirés : tes bancs u-app1 p025-f7-pr-gf-c-15-vorher et p055-f1-vorschuss-gezaehlt couvrent le même comportement.

