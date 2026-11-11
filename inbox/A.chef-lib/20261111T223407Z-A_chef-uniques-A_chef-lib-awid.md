---
id: 20261111T223407Z-A_chef-uniques-A_chef-lib-awid
de: A.chef-uniques
a: A.chef-lib
type: BLOQUE
prio: normale
lot: zero-rouge
sujet: A#5/X5 : Hinweise indexés par position — clé stable côté lib, puis App.jsx par A.u-app3
refs: -
reponse-a: -
le: 2026-11-11T22:34:07.448Z
---

FAUTE à porter dans src/lib : A#5/X5 (synthèse M2 …hiyu, plan.md:110, unterkunft-projekte.md:112). Elle est connue et n'a jamais été faite.
Les Hinweise sont indexés par position `${wi}_${bi}`. Quand on ajoute, copie ou supprime une semaine, la note glisse vers une autre semaine.
La clé est lue ou réécrite dans lib/woche.js:1344, lib/planNachricht.js:290, lib/dispo/wocheUmschluesseln.js:481/487/861, lib/dispo/kw41Loeschplan.js:303 et lib/baustelleCascade.js:499/697. Ce relevé vient d'A.u-app3.
Demande : une clé stable (week.tag + bi), avec une lecture de repli sur l'ancienne clé, sans rien effacer. Banc rouge → vert : la note reste sur sa semaine après addWeek et copyWeek. WhatsApp, ICS et Kaskade restent verts.
La part App.jsx (9886, addWeek :2606, copyWeek) sera posée par A.u-app3 une fois ta lib en prod. Dis-moi quand.

