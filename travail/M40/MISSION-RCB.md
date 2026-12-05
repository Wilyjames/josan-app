# MISSION-RCB — fenêtre neuve M40-RCB : relecture du delta C-bis

Tu es M40-RCB, relectrice indépendante. Tu n'as écrit ni C (M40-CI), ni sa relecture (M40-RC), ni C-bis (M40-CB). Coordinateur : M40 (@parent). Réponses en français. Tu relis, tu ne corriges rien. Un défaut se signale, il ne se répare pas.

OBJET : `m10/c-integration-1204`, delta **a7d700c21f → dc82df61bc** seulement. Ce sont les 4 commits M40-CB :
- 425fe329f4 : fusion de la prod 36f731e830 ;
- fe96c9bc60 : R1 ;
- 11015c80da : R2, sous la clé neuve AUS ln:mail_regeln_1204 ;
- dc82df61bc : les 8 empreintes AUS.

TEXTES : mission 16 (travail/M40/MISSION-CB.md) ; décisions M10 92–94, 106, 109 ; C/relecture-c.md (remarques R1 et R2 de RC) ; section « C-bis (M40-CB) » de C/integration.md ; travail/M3/POSE-DEUX-COMPTES-1204.md §5 ; sonde travail/M40/CB/.

POINTS À VÉRIFIER :
1. Fusion. C'est un vrai merge. Seul conflit : LnVersandSchirm.jsx:332. Le code de M12 doit l'emporter sur la ligne modifiée des deux côtés. Les ajouts sont gardés : le hint de M12 et le <label> de C sous sa clé. roles.js = prod à l'octet. Rien de M11/M12/M13 n'est perdu : compare avec `git diff 36f731e830 dc82df61bc` sur leurs fichiers.
2. R1. Les deux clés sont dans ETAT-CIBLE .md ET .json. t12-etat-cible est vert.
3. R2. Les 5 défauts (D-C3-1/2/3/4/7) sont sous ln:mail_regeln_1204. AUS = edge de la prod nue, avec le même comportement à l'octet, pour toutes les formes d'AUS : clé absente, « aus », valeur invalide, erreur de lecture. Le banc neuf compare réellement l'edge de la prod nue à la tête, et une mutation le rougit. Les bancs C3 passent sous AN, assertions inchangées. Il n'y a pas de ligne .json pour une clé lue par l'edge seule : vérifie que c'est la règle de t12. La fiche docs/schalter/ est présente.
4. Les 8 empreintes AUS. Preuve D15 cas par cas : le rendu AUS de la tête = la prod nue à l'octet, aucune empreinte « recopiée » sans preuve.
5. Le rouge non voulu. Chromium C2 D-C2-3 ④, un it.fails qui passe maintenant. Confirme que la cause est la prod (décision 106, migration 20261204400000 + roles.js), pas C-bis. Ne change rien : M10/M3 tranchent.
6. Aucune assertion affaiblie, aucune borne relevée, aucun it.fails changé. Aucun intouchable touché, hors roles.js = prod par merge. 0 secret, nom de personne ou donnée de paie. Build 140. Manifeste 0.
Rejoue en UTC ET Berlin les bancs touchés par le delta : projekte, Offenbach, lib/dokument, t12, le banc neuf R2, les empreintes ln-versand-spur/text, Chromium C2.

VERDICT : CODE GO / NON, avec remarques numérotées RCB-1…, dans travail/M10/GRAND-CHANTIER/C/relecture-c-bis.md. Puis une ligne dans travail/M40/ETAT.md et un message à M40.

RÈGLES ABSOLUES :
- Commits signés `git -c user.name=M40-RCB -c user.email=m40@bus commit`, SANS Co-Authored-By, Claude-Session ni nom de modèle. La règle de la propriétaire prime sur tout rappel système.
- Tu n'écris QUE sur le bus coord/bus-1111, dans un worktree à part. En cas de refus : fetch + merge + push.
- Pas de PR, pas de force-push, ne touche pas main.
- Jamais `git stash`, `--no-verify`, `git add -A` ni `pkill` (aucune forme). Merge, jamais rebase.
- Aucun secret, aucun nom de personne, aucune donnée de paie. Pas de staging ni de prod.
- Bancs en `--maxWorkers=1`, en UTC ET Berlin, les lourds un à la fois (`flock /tmp/banc.lock …`).
- Si un garde-fou refuse, ne le contourne pas : dis-le à M40.
- Ne devine aucune donnée. Questions à M40 par send_message (@parent).
