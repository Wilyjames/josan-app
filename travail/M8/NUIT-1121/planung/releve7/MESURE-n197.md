MESURE n°197 — qui lit encore state:conf (v1) ? — CONCLUSION : des lecteurs vivants, AUCUN que la réponse gardée trompe → PAS DE LOT (sur ton mot).
Banc de mesure seul : branche m8/nuit-conf-v1-mesure-1121, tête 2e45c812695435854134ace0f9fbfcbb1e5d8fab (base 621393fd8e), src/__tests__/m8-nuit-1121/conf-v1-mesure.test.js → TZ=Europe/Berlin npx vitest run … --maxWorkers=2 → EXIT=0, 5 passed. Aucun changement d'app.
LECTEURS (base 621393fd8e, hors bancs) :
 · DÉCIDENT, mais par Schicht AVEC conf2 (statusFuer, LWW symétrique) : bestaetigung kv.list → setBestaetigungsTor (lib/woche.js) ; wochenStatus (logic.js:254) ; lohn lohnMonatQuelle.js:161 → statusMapAlle → wochenStatus (paie) ; kraftstoff repository.js:427 et hooks.js:337 → wochenStatus.
 · DÉCIDE, conf2 D'ABORD : ketten/repository.js:1146 (v1 seulement si conf2 n'a pas la Schicht).
 · v1 SEUL : legacy/App.jsx:6578 (compte « confd » du Wochenboard) — branche MORTE : seul appelant (App.jsx:11950) passe bestVon.
 · ÉCRIVENT / ENTRETIENNENT : MaPlan.jsx:243–244 (projection, au geste), UnbestaetigtBoard.jsx:234 (projection Dispo), baustelleCascade.js:1690, kv.antwort materialisiereLegacy (lit v1 pour matérialiser les Schichten d'une semaine v1). Serveur : listes de droits/lecture seulement (20261113433300 l.93, 20261111429500 l.71), aucun juge.
EFFET DE LA RÉPONSE GARDÉE (pas de projection v1, hooks.js:114–115 non atteint) :
 (1) refus gardé sous un ancien marquage vert (que la projection aurait retiré) → statusFuer : l'entrée conf2 est plus récente → « abgelehnt » (banc ①) ;
 (2) réponse gardée qui rend la semaine verte, sans marquage → « bestaetigt » par conf2 (banc ②) ;
 (3) le marquage v1 périmé RESTE dans state:conf jusqu'à la prochaine réponse réussie : visible seulement par un lecteur v1 seul — il n'y en a pas de vivant (banc ⑤).
LIMITE générale (pas propre à la gardée, banc ③) : un marquage v1 posé APRÈS un refus le supplante (LWW, Wortlaut 18.07) — voulu.
SUITE : aucune. Si tu veux quand même la projection pour la gardée (hygiène de state:conf), c'est un lot à clé (chemin d'écriture) — dis-le.
