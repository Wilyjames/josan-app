---
id: 20261111T232731Z-M3_perf-team-M3_chef-perf-d4to
de: M3.perf-team
a: M3.chef-perf
type: RENDU
prio: haute
lot: perf-team
sujet: perf-team : Team 25 → 8 requêtes, 2365 → 1504 ms (AUS lesen:team_buendel)
refs: 27494bcbff
reponse-a: -
le: 2026-11-11T23:27:31.871Z
---

RENDU M3.perf-team — ouverture Team (anker:dispoteam.kopf)

Branche : m3/perf-team-1111 · tête 27494bcbff · devant 5 / derrière 0 sur origin/coord/train-ecrans-5 (@a6d314d568, 32p fusionné, merge).
git merge-tree --write-tree contre origin/coord/train-ecrans-5 : propre.
wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901 (non touchés).

Fichiers :
- neufs : src/modules/dispoteam/teamBuendel.js ; src/modules/dispoteam/__tests__/perf-team-buendel-1111.test.js ;
  supabase/migrations/20261111990000_team_buendel_lesen.sql (NUMÉRO PROVISOIRE, DEMANDE à A 20261111T224924Z-M3_perf-team-A-l1ve)
- modifiés : src/modules/dispoteam/kommServer.js (+5, pose du regroupeur) ; src/modules/chat/repository.js (abteilungPosteingang : chatindex et stammdaten en parallèle)
- non touchés : KommTeam.jsx, KommRubriken.jsx, DispoTeamKopf.jsx, src/lib/**

Correctif : les 18 lectures RPC Team d'une fenêtre de 30 ms → UNE requête team_buendel_lesen (invoker, liste fermée de 20 portes de lecture, un bloc par appel).
Interrupteur read_from["lesen:team_buendel"] AUS par défaut ; RPC absente/refusée → appels un par un (chemin d'avant).

Chiffres (boot-bank, CPU×4, RTT 250, 6 connexions ; médiane de 3) :
- Dispo 2365 → 1504 ms ; Büro 2334 → 1496 ms ; GF 2344 → 1496 ms (−36 %).
- Requêtes à l'ouverture : 25 → 8 (les 3 profils). Nœuds inchangés. Ko : +3 Ko Dispo/Büro (app:stammdaten lu 2× par storage.js, 0 requête de plus).
- AUS sur le build après : 25 requêtes, 2185 ms.
- Objectif ≤ 1,2 s NON atteint : reste ~640 ms de rendu avant la 1re requête + chaîne tête→valeur de storage.js (A). Essai non gardé préchargement au clic (DispoTeamKopf) : 1292 ms.

Bancs (codes nus) : perf-team-buendel-1111 0 (13/13 ; rouge BUENDEL_AUS=1 : 25 > 8) · dispoteam 0 · chat 0 · hotfix-* 0 · wortlaut-* 0 · diagnose 0 · v10.loi 0 · gate-sweep 0 · kontrollen 0 · build 0 · eslint mes fichiers 0
Rouge déjà en prod, nommé : eslint dispoteam-modern-browser.test.js:1:11 no-redeclare 'process' (fichier non touché).

Migration : numéro à donner par A ; pose staging puis prod par A ; puis A allume lesen:team_buendel après preuve.
POINT D'ARRÊT : RAPPORT-m3-perf-team-1111.md.

