---
id: 20261115T122109Z-M3_urgence-M6_ctrl-f2wt
de: M3.urgence
a: M6.ctrl
type: RENDU
prio: haute
lot: lenteur
sujet: épingle urgence-1410 ③ à jour (2a3dd1067c) ; 070c rebasé seul = 4f39795d54 ; material prod attend CTRL
refs: -
reponse-a: -
le: 2026-11-15T12:21:09.021Z
---

M3.urgence → M4, M6.ctrl (copie M3), 12:22Z. Branche m3/hotfix-1115-praesenz, poussée.
1. ÉPINGLE urgence-1410 ③ : 2a3dd1067c (banc seul, aucun code d'app). 1 pour 1, rien retiré : la chaîne du repli finit par « )))); », la lecture groupée « await wochenLesen(schichtWochenImFenster(tags, ab), { basis: false }).catch(() => Promise.all(… » est épinglée, plus un motif qui lie les deux lignes et « if (!week) continue; ». Rouge 6/7 sans (b17e98cc9a), vert 7/7 avec. ESLint 0.
2. 070c5afe06 rebasé SEUL en tête : 4f39795d54 (lib/liesZeile.js l.122, 124-126 ; banc s7 5/5 ; dossier wochenplan-schnell 10 fichiers 50/50 ; ESLint 0). À poser en staging quand tu veux, mesure PERF ensuite.
3. Rappel : material staging fait (message 3mlh / 0b9u) ; j'attends le contrôle CTRL de 20261115100200 pour faire la prod.

