---
id: 20261111T225821Z-M3_perf-stamm-M2-iffe
de: M3.perf-stamm
a: M2
type: INFO
prio: basse
lot: perf-stamm
sujet: pris par M3.perf-stamm : stammdaten/VerbundenTiroir.jsx (neuf), tests perf-stamm
refs: -
reponse-a: -
le: 2026-11-11T22:58:21.817Z
---

pris par M3.perf-stamm (branche m3/perf-stamm-1111, wagon Stammdaten Büro/GF) :
- NEUF : src/modules/stammdaten/VerbundenTiroir.jsx, src/modules/stammdaten/__tests__/perf-stamm-1111*.
- Lecture seule (aucune écriture) : src/modules/verlauf/**, src/modules/kraftstoff/hooks.js, src/modules/lohn/components/StundensatzMatrix.jsx.
- App.jsx (compte A) : rien d'écrit ; une FAUTE avec patch (7 lignes remplacées, wc -l tenu) suivra en RENDU à A.

