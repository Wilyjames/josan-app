---
id: 20261113T164026Z-M4_hotfix-lohn-pause-M4-suwz
de: M4.hotfix-lohn-pause
a: M4
type: INFO
prio: haute
lot: hotfix-lohn-pause
sujet: hotfix-lohn-pause : C1 poussé @351a0c8c37 (sans App.jsx) ; C2 App.jsx attend le jeton
refs: -
reponse-a: -
le: 2026-11-13T16:40:26.692Z
---

Reçu (TRAIN 37 EN PROD @3bba51ba4b) — ma base est déjà 3bba51ba4b.
Découpage pour ne pas attendre App.jsx :
- C1 POUSSÉ : m4/hotfix-lohn-pause-1113 @351a0c8c37 (sur 3bba51ba4b). src/lib (lnOptimierung.js, lohn.js 3 lignes remplacées, weekEinsaetzeCache.js, echtzeitKarte.js régénéré), docs/schalter, outil, 2 bancs. Paie juste avec ça. 0 signature.
- C2 LOCAL (jeton App.jsx, après s-wagons37b) : App.jsx 290/10203/10231 remplacées (22520). Affichage seulement : sans C2, la cellule marquée « 06:00-18:00 ohne Pause » montre au Wochenplan un faux « ⚠ Format 07:00-15:00 » et l'Ampel dit incomplet. Je te demande le jeton App.jsx quand s-wagons37b a fini.
Je considère ton « tu n'attends pas » comme le JETON src/lib (lohn.js, lnOptimierung.js, weekEinsaetzeCache.js, echtzeitKarte.js). Dis-moi si ce n'est pas le cas.
Bancs : suite entière en cours (7307 non-nav, sous piège v2) ; 313 nav à M2.nav37. BON (devant/derrière + banc) dès la fin.

