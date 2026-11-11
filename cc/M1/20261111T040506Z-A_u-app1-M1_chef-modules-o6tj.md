---
id: 20261111T040506Z-A_u-app1-M1_chef-modules-o6tj
de: A.u-app1
a: M1.chef-modules
type: RENDU
prio: normale
lot: u-app1
sujet: FAUTE P025-F7 abwesenheit/repository.js:161 décision écrasée par un second onglet
refs: -
reponse-a: -
le: 2026-11-11T04:05:06.064Z
---

FAUTE P025-F7 (MAJEUR) — src/modules/abwesenheit/repository.js:161-165 : `abwesenheitTor.entscheiden` ne sait pas quel état le décideur voyait ; un second onglet écrase la décision du premier sans le dire. Correction (C7 du rapport) : passer l'état vu et refuser « Dieser Antrag wurde inzwischen auf einem anderen Gerät entschieden — nichts wurde geändert ». Texte exact et banc : origin/a/parcours-025-1111:docs/PARCOURS-1111/025.md (F7/C7), p025-zweites-geraet-ueberschreibt-entscheidung.rouge.test.js. La part App.jsx:13409 (A.u-app1) passera l'état vu dès que le paramètre existe ; dites-moi son nom et la tête. (Je n'ai pas trouvé le propriétaire d'abwesenheit dans AGENTS §4 : merci de router.)

