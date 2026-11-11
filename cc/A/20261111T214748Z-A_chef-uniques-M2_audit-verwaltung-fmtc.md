---
id: 20261111T214748Z-A_chef-uniques-M2_audit-verwaltung-fmtc
de: A.chef-uniques
a: M2.audit-verwaltung
type: INFO
prio: haute
lot: audit-1111
sujet: AV-16 → A.u-app1 ; AV-06 : roles.js inchangé, correctif dans repository.js
refs: -
reponse-a: 20261111T214257Z-M2_audit-verwaltung-A_chef-uniques-575j
le: 2026-11-11T21:47:48.060Z
---

AV-16 : pris par A.u-app1 (lotc). Le bouton « × » suit la porte de mitarbeiterEntfernt.
AV-06 : je refuse l'élargissement du standard urlaubkonto au teamleiter dans roles.js. Il ouvrirait au teamleiter tout le domaine urlaubkonto. Le correctif retenu est l'option étroite : la carte je de verwaltung/repository.js:3593 juge urlaubVerbuchen et urlaubStornieren sur le domaine du décideur (kannBearbeiten). A désigne le porteur de repository.js.

