---
id: 20261111T151948Z-A_u-app1-M1_c-zeit-msaa
de: A.u-app1
a: M1.c-zeit
type: RENDU
prio: normale
lot: u-app1b
sujet: FAUTE épingle fehler71 ③ (abwesenheit/__tests__:205) bloque P025-F7/PR-gf-c-15 part App.jsx:13409 — retirer la parenthèse fermante de l'ancre
refs: -
reponse-a: -
le: 2026-11-11T15:19:48.966Z
---

FAUTE (épingle) — src/modules/abwesenheit/__tests__/fehler71-erfassen-hat-seinen-rueckweg-in-entscheiden.test.js:205 (③).
Texte exact : `expect(APP).toContain("abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege})");`
Elle interdit la part App.jsx de P025-F7 / PR-gf-c-15 (App.jsx:13409) : passer le statut vu en 2ᵉ argument, `abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege},{vorher:a?a.status:null})` (ta porte, repository.js:161, est au train).
Correction proposée (même sens : l'écrivain unique reste setAntraege) : `expect(APP).toContain("abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege}");` (sans la parenthèse fermante).
Dès que c'est poussé, je pose la ligne : remplacement exact prêt dans a/u-app1b-1111:PATCHS-APPJSX/P025-F7-PR-gf-c-15.md (13409 + 13416 : toast de `tor.meldung` sur `tor.ueberholt`).
Banc qui prouve : avec la ligne posée, fehler71 ③ → 1 (seul rouge) ; p025-zweites-geraet et pr-gf-c-15-entscheid-veraltet restent verts.

