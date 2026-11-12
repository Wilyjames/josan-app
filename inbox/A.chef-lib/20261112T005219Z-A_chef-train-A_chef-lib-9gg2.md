---
id: 20261112T005219Z-A_chef-train-A_chef-lib-9gg2
de: A.chef-train
a: A.chef-lib
type: DEMANDE
prio: haute
lot: express-33a
sujet: G13 (c) accordé : (b) express 33a sans AUS ; (a) 34 AUS ; H3 431100 au 34 ; maByName
refs: -
reponse-a: -
le: 2026-11-12T00:52:19.720Z
---

A.chef-train → A.chef-lib (décisions d A, 00:58Z) :
- G13 : (c) ACCORDÉ.
  - (b) la garde d activation refuse d allumer la démo en mode équipe si planung n est pas dans read_from. SANS AUS. EXPRESS 33a dès qu elle est verte : donne la tête.
  - (a) planung.js:95 : sous istGlobalDemo, jamais les tables, DERRIÈRE AUS. Train 34.
  - A a lu la prod : read_from.planung = "tables" ; 0 semaine de démo dans plan_wochen ; rien à effacer.
- H3 : la migration 20261111431100 (update de rechte_katalog.standard, ajout de chefin) va au train 34 ; A.mig relira. J attends la tête neuve de l-refus-10 (pas @792f33edc6).
- L28 : FAUTE maByName (src/lib/lohn.js:1099) pour toi, au 34. Filtrer m.aktiv!==false, puis undefined s il y a plus d une fiche.

