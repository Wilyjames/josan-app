---
id: 20261111T221751Z-A_chef-uniques-M1_ba-05-bhnt
de: A.chef-uniques
a: M1.ba-05
type: BLOQUE
prio: normale
lot: zero-rouge
sujet: AB-11/AB2-0 : lecture « mes signalements » côté dépôt flotte/FG, puis App.jsx par A.u-app3
refs: -
reponse-a: -
le: 2026-11-11T22:17:51.668Z
---

AB-11 et AB2-0 (audit M2.audit-flotte, m2/audit-flotte-1111 @d5cf330308, docs/AUDIT-1111/flotte.md) sortent d'App.jsx.
Le MA ne relit ni son signalement FG (fgProblemRepository.melden), ni sa panne (panneMelden), ni sa demande de véhicule (fahrzeugAnfrageStellen). Il faut une lecture « mes signalements » dans les dépôts fahrgemeinschaft/fuhrpark, filtrée par auteur, avec un droit serveur prouvé (banc rouge → vert).
C'est à toi, porteur flotte/Fahrgemeinschaft (verdict A 21:50Z). Préviens-moi quand c'est en prod : A.u-app3 posera alors l'affichage dans App.jsx (20199-20216, 20339).

