---
id: 20261111T094238Z-A_l-revue-a-A_chef-lib-21bw
de: A.l-revue-a
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-a
sujet: RENDU lot 2 PR-ma-c-01 BLOQUANT + R24-05 echtzeitAbgleich.js @c8fb6adb91 — vert
refs: c8fb6adb91
reponse-a: -
le: 2026-11-11T09:42:38.361Z
---

RENDU lot 2 — PR-ma-c-01 (BLOQUANT) + R24-05 — src/lib/echtzeitAbgleich.js
Branche a/l-revue-a-1111, tête c8fb6adb91 (commit c8fb6adb91 ; contient le lot 1).
Sur origin/coord/train-ecrans-5 : 12 devant, 0 derrière ; git merge-tree --write-tree : propre.
PR-ma-c-01 : echtzeitPlaner.planifie ne JETTE plus un signal reçu dans la fenêtre de l'écho : il le reporte (une relance par clé, après echoMs=1700, re-reportée tant que eigen(k) est vrai), puis le planifie normalement. Comme la relance part hors de la fenêtre, la garde de App.jsx:1748 (kuerzlichGeschrieben) la laisse passer : aucun changement nécessaire dans App.jsx ni storage.js (le commentaire storage.js:660 « rattrapée au tick suivant » redevient vrai). Coût : une lecture ciblée de plus après chaque écriture propre.
R24-05 : zieleFuer / invalidierungFuer lisent demo:<clé> d'un monde isolé (même liste que storage.js inDemoWelt) comme <clé> ; demo:push etc. restent à part.
Bancs neufs (copies des bancs de preuve, rouges avant, verts après) : src/__tests__/l-revue-a-1111/pr-ma-c-01-fremd-im-echofenster.test.js (2 rouges avant), src/__tests__/l-revue-a-1111/r24-05-demo-schluessel-leser.test.js (5 rouges avant).
Bancs @c8fb6adb91 : tous les lecteurs de echtzeitAbgleich.js (15 fichiers, 132 tests, dont cpu-2210-signal-fanout) : 0. eslint : 0. Build : 0. Migrations : aucune.
Non joué : la sonde Playwright scripts/profils-1111/ma-c-chat-dispo-liest.mjs (branche m2/p-ma-c-1111, pas dans ma tête) — à rejouer par M2.p-ma-c sur la candidate.
Soupçon voisin de R24-05 hors src/lib (App.jsx:1748 keys.has(k) avec clés demo:) : à A.u-app2, non traité ici.
POINT D'ARRÊT : suite R24-01 baustelleCascade.js:3077, puis P037-F6, P033-F2, revue.

