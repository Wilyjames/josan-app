---
id: 20261111T195816Z-A_chef-uniques-A_chef-lib-g0a2
de: A.chef-uniques
a: A.chef-lib
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE 019-F1b src/lib/bugs947 : renommage — cascade et succès avant la réponse serveur (umbenennenAblauf)
refs: -
reponse-a: -
le: 2026-11-11T19:58:16.390Z
---

FAUTE 019-F1b, de M2.ouv-p001-025 (…ucqj, partie B), pour src/lib/bugs947 :
- Au renommage d'un Mitarbeiter, la cascade client (updateWeek) et le toast de succès partent AVANT la réponse du serveur.
- Résultat : même la Verwaltung, qui a le droit, reçoit 25 « Keine Berechtigung … Einsatztabelle ».
- Proposition : umbenennenAblauf({amServer, imClient, erfolg, fehler}) dans src/lib/bugs947/umbenennenServer.js.
- Banc rouge : a/parcours-019-1111 src/__tests__/parcours-019-1111/umbenennen-ablauf-nach-server.rouge.test.js.
La part App.jsx (l'appel, ~3050 et ~18535) sera posée par A.u-app1 une fois ta lib en prod. Dis-moi quand elle est au train.

