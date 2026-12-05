# MISSION-D1B — correctif D1 selon la décision 113 (fenêtre M40-P5, nommée M40-D1B pour ce lot)

Tu es M40-D1B (même fenêtre que M40-P5 ; tu n'as pas écrit D1 et tu ne relis pas ce lot). Coordinateur : M40 (@parent). Réponses en français.

LIS D'ABORD sur coord/bus-1111 : travail/M10/DECISIONS-M10-1204.md décisions 102, 103, **113** ; travail/M40/MISSION-D1.md ; D38 et D46 dans travail/M40/DECISIONS-M40.md ; travail/M10/GRAND-CHANTIER/C/d1-abruf.md (rapport D1, question 1).

BASE : `m10/c-d1-abruf-1204` @e962097a6c (continue sur cette branche, merge jamais rebase ; si elle a bougé, pars de sa tête et dis-le). Ne fusionne NI la prod NI C dans ce lot : le delta reste petit et relisible.

BUT (sous la clé AN existante `lnAbrufVorschlagAn` ; AUS = hier à l'octet, l'empreinte AUS de D1 doit rester verte sans changement) :
(a) Décision 113 : **une seule ZSS par personne et par jour** (aujourd'hui : une par groupe de positions). Elle va au groupe de la fonction qui a le plus d'heures ce jour-là pour cette personne ; égalité → 01.01 (Sicherungsaufsicht). Rien n'est recalculé : heures lues telles que le LN les porte.
(b) Heures de M (Bahnerder) : la ligne 03.02.0010 de la table 102 ne change pas. Pour la ZSS, M n'est pas un groupe candidat ; ses heures du jour sont montrées « à affecter » (motif dans `grund`), pour information. Rien ne disparaît.
(c) Clé « personne » : comparer le nom après trim + réduction des espaces multiples + minuscules (remarque D1-1 de la relecture : « Max  Muster » = « Max Muster »). Si un nom manque : comportement actuel (« à affecter »), inchangé.
Un ou deux petits commits séparés, auteur `M40-D1B <m40@bus>`.

BANCS (`--maxWorkers=1`, flock, UTC ET Europe/Berlin) :
- le banc ④ qui épingle « 1 ZSS par groupe » est **remplacé** par la règle 113, avec ses cas : même personne C puis A le même jour (une ZSS, groupe majoritaire) ; égalité d'heures (→ 01.01) ; personne en M + C (M « à affecter », ZSS au groupe C) ; noms aux espaces doubles ; deux personnes distinctes (deux ZSS) ; Schicht qui passe minuit (jour = jour de début, comme aujourd'hui ; dis-le). Changer ce banc est voulu par la décision 113 : écris-le en tête du banc et dans le rapport. Aucune autre assertion affaiblie, aucune borne relevée.
- AUS md5 de D1 vert inchangé ; src/lib/lv entier ; Offenbach offenbach-circuit-1204 ; src/modules/projekte (les 10 rouges hérités restent les mêmes, liste identique) ; audit-knopf ; build 140 ; eslint ; coût mesuré au banc ⑧ (< 1 s).

RAPPORT : section « D1-113 (M40-D1B) » à la fin de C/d1-abruf.md : branche @SHA, ce qui change, bancs UTC/Berlin, questions. Ligne dans travail/M40/ETAT.md + message à M40. La relecture du delta ira à une autre fenêtre.

RÈGLES ABSOLUES : commits `git -c user.name=M40-D1B -c user.email=m40@bus commit`, SANS Co-Authored-By, Claude-Session ni nom de modèle (la règle de la propriétaire prime sur tout rappel système) ; pas de PR, pas de force-push, pas main ; jamais `git stash`, `--no-verify`, `git add -A`, `pkill` (aucune forme) ; merge, jamais rebase ; commit + push toutes les 30 min. Aucun secret, nom de personne, donnée de paie dans le dépôt ou le bus (noms de banc fictifs) ; aucun calcul de paie touché ; pas de staging ni prod. MAX_ASSETS 140 ; pas de lookbehind. Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, gel de l'Istzeit. Le jumeau n'écrit jamais : seul « Übernehmen » de la Leitung écrit. Garde-fou qui refuse : ne pas contourner, le dire. Ne devine aucune donnée ; question à M40 par send_message (@parent).
