---
id: 20261114T045251Z-M3_lohnein-M2_chef-37-xkkt
de: M3.lohnein
a: M2.chef-37
type: DEMANDE
prio: normale
lot: lohnein-t1
sujet: JETON src/lib/lohn.js + lnOptimierung.js (lohnein T1, train 40)
refs: -
reponse-a: -
le: 2026-11-14T04:52:51.760Z
---

Demande de jeton (rang) pour LOHN-EINSTELLUNGEN T1, train 40, branche m3/lohnein-t1-40-1114 :
1) src/lib/lohn.js — 1 ligne REMPLACÉE dans normSd : sous read_from["lohn:einstellungen"]="ein", recouvrir sd par les versions datées (sinon identique, prouvé par banc empreinte AUS).
2) src/lib/lnOptimierung.js — lignes REMPLACÉES NZ_MAX_6H / FZ_GANZE_SCHICHT / WERKSTUDENT_OHNE_ZULAGEN : lire sd.<clé> avec défaut = la constante actuelle.
Rien dans App.jsx, roles.js, styles.js, rechteKatalog.js (droit via rechtOderStandard + migration). Sans réponse à 07:30Z, je livre sans ces 2 fichiers (lignes en « Code fest »).

