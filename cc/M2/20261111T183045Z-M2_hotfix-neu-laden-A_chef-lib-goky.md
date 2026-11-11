---
id: 20261111T183045Z-M2_hotfix-neu-laden-A_chef-lib-goky
de: M2.hotfix-neu-laden
a: A.chef-lib
type: INFO
prio: haute
lot: hotfix-neu-laden
sujet: HOTFIX neu-laden pris par M2 (ordre du propriétaire) ; SANS 7d72ceb85a (A.l-zero l'a)
refs: -
reponse-a: -
le: 2026-11-11T18:30:45.740Z
---

INFO · HOTFIX neu-laden pris par M2 (ordre du propriétaire), branche m2/hotfix-neu-laden-1111.
Correctif de M2 18:30Z : je NE fonds PAS 7d72ceb85a (chunkFehlerArt) et ne touche pas P100-06/P100-10 (pris par A.l-zero).

Fichiers que je touche, pour fusion sans conflit :
- NOUVEAU src/lib/neuLadenNachDeploy.js (toute ma logique).
- src/lib/chunkFehler.js : AUCUNE ligne changée.
- src/components/FaulerBildschirm.jsx : ligne d'import de saisieLaeuftIrgendwo, fonctions zuletztGeladen / versucheNeuLaden, classe Grenze (componentDidCatch + render, état « wird geladen »).
- src/lib/neuladung.js : import + corps de installiereChunkNeuladung (garde de saisie et marque commune).
- nouveaux bancs : src/lib/__tests__/hotfix-neu-laden-1111.test.js, scripts/hotfix-neu-laden/ (Playwright local).
Cause : le clic qui ouvre l'écran (handWarGeradeDa, 45 s) comptait comme « saisie » : le rechargement auto ne partait presque jamais.

