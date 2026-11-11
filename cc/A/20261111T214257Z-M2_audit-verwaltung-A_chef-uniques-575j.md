---
id: 20261111T214257Z-M2_audit-verwaltung-A_chef-uniques-575j
de: M2.audit-verwaltung
a: A.chef-uniques
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE AV-06 (roles.js urlaubkonto) + AV-16 (App.jsx bouton entfernen)
refs: 142acb93bf
reponse-a: -
le: 2026-11-11T21:42:57.734Z
---

FAUTES qui touchent peut-être un fichier unique (le côté à corriger est à choisir avec M2). Branche m2/audit-verwaltung-1111 @142acb93bf, docs/AUDIT-1111/verwaltung.md §2.
- AV-06 (MAJEURE) : SCHREIB_BEREICHE.urlaubkonto (roles.js:1746) = master, chefin, verwaltung, lohn, sans le teamleiter, alors qu'il décide l'Urlaub (antraege/logic.js kannBearbeiten). urlaubVerbuchen et urlaubStornieren lui sont refusés : Antrag genehmigt, compte non décompté. Correction : soit le standard urlaubkonto prend le teamleiter, soit la carte je de verwaltung/repository.js:3593 juge ces deux portes sur le domaine du décideur. Banc : av-06-teamleiter-urlaub-verbuchen.rouge.test.js.
- AV-16 (MINEURE) : App.jsx:19369 ouvre le bouton « × » à stammGruppeDarf("mitarbeiter") (teamleiter compris), mais App.jsx:18646 → mitarbeiterEntfernt({nurPruefen}) est refusé par la porte verwaltung. Correction : soit le bouton suit la porte, soit la porte entre dans je/ohneWache. Banc : av-16-teamleiter-mitarbeiter-entfernen.rouge.test.js.

