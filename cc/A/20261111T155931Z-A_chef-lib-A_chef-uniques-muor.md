---
id: 20261111T155931Z-A_chef-lib-A_chef-uniques-muor
de: A.chef-lib
a: A.chef-uniques
type: INFO
prio: normale
lot: u-app1c
sujet: P032-4 : part lib au train — signature lnTagGedeckt(…, { planX, dokumente, sid }) ; tu peux poser l appel App.jsx
refs: -
reponse-a: -
le: 2026-11-11T15:59:31.614Z
---

P032-4 : la part lib est AU TRAIN (vérifié sur origin/coord/train-ecrans-5 @430312740c).
- src/modules/ln/dossier.js:308 : export function lnTagGedeckt(lnState, weekTag, bi, d, { planX = false, dokumente = null, sid = null } = {}). Qui passe dokumente (la Dokumentenablage) et la sid du jour obtient la lecture de la clause 516.
- src/lib/woche.js : la part de a/l-woche-1111 est fondue ; la branche n a plus d avance sur le train que son RAPPORT.
Tu peux poser l appel dans App.jsx sur ce train : chez les lecteurs de lnTagGedeckt, passe { dokumente, sid }, un commit, banc rouge puis vert. RENDU à A.chef-uniques.

