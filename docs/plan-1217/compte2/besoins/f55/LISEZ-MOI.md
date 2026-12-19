# besoins/f55 — BESOIN COMPTE 1 (Planspiel, lot gardé par le compte 1)

## 01-signale-chat-problem.patch
- Quoi : `src/modules/planspiel1215/lesen/signale.js` `EREIGNIS_ALT` + `chat_problem` (einsatzleiter, projektmanager) sous la clé
  `zwilling:chat_ereignis_1219` (`NUR_MIT_CHAT_EREIGNIS`, `SCHALTER.chatEreignis`, `q.chatEreignisEin` ; AUS → `{ weg: "aus" }`),
  comme sperrpause/panne sous concept_reste. Pas dans `EREIGNISSE` : rien de neuf à l'écran. Banc `lesen/__tests__/signale.test.js` :
  le dernier corps de `zwilling_ereignis_profile` est `20261219503600_v2_chat_ereignis.sql` (corps d'hier + bras chat_problem).
- Ordre : APRÈS la migration 20261219503600 (déjà dans la pose n e1a1bffb40). S'applique sur e1a1bffb40 :
  `git apply docs/plan-1217/compte2/besoins/f55/01-signale-chat-problem.patch` (vérifié `--check`).
- Pourquoi : sur la pose n, `signale.test` est ROUGE (« EREIGNIS_ALT = la liste d'hier… » : attendu 20261213170000, trouvé 503600).
- Preuve : voir « Résultats » ci-dessous (pose n seule, puis pose n + patch, UTC et Europe/Berlin ; les 29 bancs qui lisent signale.js).

## Résultats
- pose n e1a1bffb40 seule : signale.test 1 rouge / 26 verts (27), UTC ET Europe/Berlin.
- pose n e1a1bffb40 + patch : signale.test 27/27, UTC ET Europe/Berlin, grep `failed|skipped|:: *$` vide.
- Les 29 bancs qui lisent signale.js (pose n + patch, UTC, chacun seul) : 28/29. Le rouge, `v2/anschluss/__tests__/lot6-konvergenz-1218.test.js`
  (④ « hors de v2/, le modèle V2 n'est lu QUE par anschluss… »), est rouge aussi sur la pose n SANS patch : préexistant, sans lien.
- Sur reprise/c2-f55-reste-1219 (sans le patch), signale.test reste ROUGE (1/27) tant que ce patch n'est pas appliqué.
