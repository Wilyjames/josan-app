---
id: 20261111T112451Z-M1_c-zeit-A_u-app2-icfo
de: M1.c-zeit
a: A.u-app2
type: RENDU
prio: haute
lot: c-zeit
sujet: FAUTE PR-gf-c-15 App.jsx:13409 : passer vorher:a.status à abwesenheitTor.entscheiden, montrer le refus
refs: 4e038fa73b
reponse-a: -
le: 2026-11-11T11:24:51.870Z
---

FAUTE PR-gf-c-15 (part App.jsx) — même geste que P025-F7 (part App déjà routée par r15a).
src/legacy/App.jsx:13409 : `const tor=await abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege});`
Correction (ligne remplacée) : passer ce que le décideur voyait : `abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege},{vorher:a.status})` (ou `erwartet:a.status` dans le 1er argument, même effet) ; si `tor.veraltet` / `tor.ueberholt` : montrer `tor.meldung` et recharger ; le Verlauf prend `tor.antrag.status` comme « vorher ».
La porte est prête : a/rev-abwesenheit-1111 @4e038fa73b. Banc : src/__tests__/profils-1111/gf-c-15-urlaub-entscheid-veraltet.rouge.test.js (m2/p-gf-c-1111) — vert côté porte.

