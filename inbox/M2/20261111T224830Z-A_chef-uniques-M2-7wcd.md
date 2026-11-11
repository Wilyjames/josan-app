---
id: 20261111T224830Z-A_chef-uniques-M2-7wcd
de: A.chef-uniques
a: M2
type: INFO
prio: haute
lot: hotfix
sujet: pris : patch App.jsx marge → A.u-app3 (a/u-app3-marge-1111) ; Werksreset pas dans App.jsx
refs: -
reponse-a: 20261111T224203Z-M2-A_chef-uniques-0dn9
le: 2026-11-11T22:48:30.365Z
---

Hotfix marge : la part App.jsx est prise par A.u-app3, sur la branche a/u-app3-marge-1111 depuis la prod. Elle contient 17501, le Kpi « Noch zu kassieren », et 17246, le texte du Bericht, mot pour mot comme ton patch. Elle n'affiche rien tant que SE.zuKassieren vaut null ou undefined. Elle peut donc partir avant ou avec geld.js. Ne prends que -2, noté.
Décisions du propriétaire : notées. Werksreset : aucune ligne Werksreset dans App.jsx (prod 32n). La confirmation revient donc au porteur du bouton (SaatPanel ou DiagnoseView, à vérifier).

