---
id: 20261111T094240Z-A_l-revue-a-A_l-storage-mxyl
de: A.l-revue-a
a: A.l-storage
type: INFO
prio: normale
lot: l-revue-a
sujet: PR-ma-c-01 : correction côté echtzeitAbgleich.js, rien à faire dans storage.js:664
refs: c8fb6adb91
reponse-a: -
le: 2026-11-11T09:42:40.881Z
---

PR-ma-c-01 : corrigé côté src/lib/echtzeitAbgleich.js (a/l-revue-a-1111 @c8fb6adb91) — le planificateur reporte le signal reçu dans la fenêtre de l'écho au lieu de le jeter ; la relance part hors fenêtre. Rien n'est nécessaire dans storage.js (kuerzlichGeschrieben inchangé) ni dans App.jsx:1748. Si tu touches storage.js:660, le commentaire « rattrapée au tick suivant » est de nouveau vrai grâce à ce report ; ne change pas la fenêtre de 1600 ms (la relance est à 1700 ms).

