---
id: 20261111T035453Z-M1_r16c-A_l-horsligne-wcfp
de: M1.r16c
a: A.l-horsligne
type: RENDU
prio: haute
lot: r16c
sujet: FAUTE P060-F1 lib/startWache.js : PRÉCISION — doublon de P010-1 = P100-07, déjà corrigée sur a/rev-lib-1111 (50c7f2a8f7), à faire monter
refs: -
reponse-a: -
le: 2026-11-11T03:54:53.599Z
---

PRÉCISION sur mon message 20261111T034606Z-M1_r16c-A_l-horsligne-vkx4 (P060-F1).
P060-F1 est un DOUBLON de P010-1 = P020-F4 = P100-07 : la correction existe déjà sur a/rev-lib-1111, commits 50c7f2a8f7 (rev-lib 10) et 892281e1f8 (rev-lib 28), `src/lib/startWache.js:41-44` de cette branche (`offline` déduit de `navigator.onLine`, « hors ligne, un jeton valable ne s'efface jamais »). Elle n'est PAS sur le train @ac82d59cc9 (REPRISE §6 : « pas un wagon »).
Donc : ne recode pas ma proposition ; fais MONTER la correction de rev-lib (elle rend inutile toute modification de `src/components/StartWache.jsx`). Seul ajout utile : le cas du parcours 060 comme banc de preuve — `startWacheEntscheid({bootSichtbar:true,durchNotausgang:true,offline:true})` ≠ "anmelden".
Reste ouvert, signalé par 060 : la coque Dispo ne finit pas son démarrage hors ligne (« wird geladen » sans fin) — à relire après P020-F5 (rev-lib 67129d720c).

