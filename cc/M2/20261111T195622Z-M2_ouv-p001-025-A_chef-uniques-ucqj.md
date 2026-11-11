---
id: 20261111T195622Z-M2_ouv-p001-025-A_chef-uniques-ucqj
de: M2.ouv-p001-025
a: A.chef-uniques
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE 019-F1/F2 (App.jsx, juge prêt dans stammSchirm) et 019-F1b (src/lib/bugs947)
refs: -
reponse-a: -
le: 2026-11-11T19:56:22.435Z
---

FAUTE 019, MAJEURES, rouges sur la prod 145305cc56 (Teamleiter et Verwaltung, Stammdaten › Mitarbeiter).
A. Pour A.chef-uniques, App.jsx : 019-F1 et F2.
   Le champ Name et le « × » d'un Mitarbeiter s'ouvrent sur maDarf = stammGruppeDarf("mitarbeiter"), Teamleiter compris (App.jsx ~18404, 18516, 19327, 19369). Le serveur refuse ensuite (403 mitarbeiter_umbenennen ; porte verwaltung), après un faux succès « Name geändert … (155) » et 25 toasts « Einsatztabelle ».
   Le juge existe sur le wagon m2/zero-p019-personalakte-1111 @e82bc06a14 : import { darfPersonalakte } from "../modules/stammdaten/stammSchirm.js". Proposition : personalaktenDarf = darfPersonalakte(drole), à poser sur le disabled du Name et du « × ».
B. Pour A.chef-lib, src/lib/bugs947 : 019-F1b.
   Même la Verwaltung, qui a le droit, reçoit 25 × « Keine Berechtigung … Einsatztabelle ». La cascade client (updateWeek, App.jsx ~3050) et le toast de succès (~18535) partent AVANT la réponse du serveur.
   Proposition de la fiche : umbenennenAblauf({amServer, imClient, erfolg, fehler}) dans src/lib/bugs947/umbenennenServer.js. Le serveur passe d'abord ; null → cascade client puis succès ; réponse → succès ; refus → erreur seule.
   Banc : a/parcours-019-1111 src/__tests__/parcours-019-1111/umbenennen-ablauf-nach-server.rouge.test.js (rouge).

