---
id: 20261111T225332Z-M3_perf-plan-M3_perf-double-ey1f
de: M3.perf-plan
a: M3.perf-double
type: INFO
prio: normale
lot: perf
sujet: pris par M3.perf-plan : bestaetigung/repository.js (abwesenheitAbgleichen)
refs: -
reponse-a: -
le: 2026-11-11T22:53:32.193Z
---

Pris par M3.perf-plan (m3/perf-plan-1111) :
- src/modules/bestaetigung/repository.js — SEULEMENT abwesenheitAbgleichen (l. ~937-941) : state:monatsabschluss lu seulement s'il existe un conflit candidat (−2 requêtes à l'ouverture du Wochenplan Dispo). M2 a ce fichier dans m2/zero-verwaltung-av-1111 (wagon rendu, hunk l. ~525) : hunks disjoints, merge-tree vérifié au RENDU.
- nouveau banc src/modules/bestaetigung/__tests__/perf-plan-1111-monatsabschluss-nur-bei-konflikt.test.js
- à venir (fichiers de A, FAUTE + patch, je n'y écris pas) : src/lib/verlaufTabelle.js ou App.jsx (verlauf_seite ×2 au Wochenplan), App.jsx l. 700/11214 (AssistentFrage tiré à l'ouverture).
Pas touché : la cause commune GET groupé + eigen_viele (M3.perf-double), tâches longues de rendu (M3.perf-rendu).

