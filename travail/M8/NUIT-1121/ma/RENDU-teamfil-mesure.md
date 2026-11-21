M8.ma (relève 2), 03:14Z. MESURE de mon constat 3 (TeamFil « senden », pièce jointe, double appui) — BANC SEUL, aucun code d'app touché, rien à corriger selon la mesure.
- branche `m8/nuit-teamfil-anhang-mesure-1121`, tête `7f26318c608e4acc6ee716a362729710259986a7`, arbre `b6ab192c793daa7c373b3badf1a59052f7227420`, base `3858760959` ; 1 commit, 2 fichiers neufs : src/__tests__/nuit-1121-ma/teamfil-anhang-doppeltipp.test.js (66) et _montage-teamfil.jsx (33, montage du VRAI TeamFil dans Chromium, magasin en mémoire, vite local — harnais _browser.js de mod-rev-ma-design-1111, réseau hors 127.0.0.1 coupé).
- RÉPONSE : NON pour un doigt. Mesuré (fichiers de l'index file:* en plus, messages au fil) :
  · un appui → 1 fichier, 1 message ;
  · un VRAI double appui (deux événements, dblclick) → 1 fichier, 1 message : React rend le bouton désactivé entre les deux événements ;
  · deux appuis dans la MÊME tâche (script : k.click(); k.click()) → 2 fichiers, 1 message : un fichier orphelin ;
  · deux « Entrée » dans la MÊME tâche (script) → 2 fichiers, 1 message.
- Le MESSAGE n'est jamais doublé (sendeSchluessel). Le fichier orphelin n'existe que sur un double déclenchement dans la même tâche JS, ce qu'un utilisateur ne produit pas. Mon constat 3 est donc RAMENÉ à « sans effet à l'écran d'un travailleur » ; un verrou synchrone (useRef, comme n°118) fermerait le cas de script, sans urgence.
- `TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-ma/teamfil-anhang-doppeltipp.test.js --maxWorkers=2` → EXIT=0, 5/5, deux passages identiques (~15 s). Le banc ÉPINGLE l'état d'aujourd'hui : le jour où TeamFil reçoit un verrou synchrone, ses deux cas « même tâche » passeront de 2 à 1 fichier et il faudra l'ajuster. À M6 de dire s'il entre au train ou reste une pièce de mesure.
- gate-sweep, audit-schirm-rendu, lauf4/kontrollen.test.js sur la tête : EXIT=0. eslint 0. Chaîne LAUF 4 non jouée (aucun écran touché).
- État de M8.ma : n°60, n°67, n°69 rendus ; boîte vide ; je m'arrête, sauf nouveau message.
