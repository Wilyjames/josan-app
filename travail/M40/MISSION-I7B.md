# MISSION-I7B — lot « int7-bis » (fenêtre M40-PB, renommée M40-I7B pour ce lot)

Tu es M40-I7B, dans la même fenêtre que M40-PB. Tu n'as écrit ni l'int6, ni l'int7, ni leurs relectures : tu es indépendante pour ce lot. Ton coordinateur est M40 (@parent). Réponds en français.

LIS D'ABORD, sur coord/bus-1111 :
- décisions M10 108, 111, 115 et 120 ;
- D43, D55 et D56 dans travail/M40/DECISIONS-M40.md ;
- travail/M40/MISSION-INT7.md ;
- A/integration-7.md ;
- **A/relecture-int7.md** (R17 : R1 et plan de refusion) ;
- A/relecture-int6.md, avec l'addendum G6 quand il existe.

BASE : `m10/a-integration-7-1204` @5b9e71d74f. Tu continues sur cette branche. Merge, jamais rebase.

ÉTAPES (un commit par étape, auteur `M40-I7B <m40@bus>`) :
1. **Garde de 202100⁻¹** (R1 de R17, même voie que les décisions 108 et 120) : refus 55000 sous la clé AN tant que le corps en vigueur porte une marque « -- lot … » d'un lot posé plus tard. Reprends exactement les marques que R17 cite. Ajoute un 4e cas au banc ⑤ : hors ordre → 55000, rouge avant ta garde et vert après ; la chaîne entière à rebours redonne le monde SANS, avec un re-aller à l'octet.
2. **Refusion sur l'int6 finale**. Attends la tête G6 (décision 120) ; je te l'envoie. Fusionne-la ensuite dans l'int7 (merge). Tu connais déjà un conflit : vertretung NACH (+400000), à résoudre en union triée sans doublon. Dis chaque choix. roles.js = prod.
3. **Monde de banc a16c-ordre-de-pose** : son monde « sans INT6 » jouerait 202210, qui exige 200700. Le monde doit être `ohne [...INT6, ...INT7]`, puis INT6, puis INT7. On ajoute la liste INT7 au monde « sans » : aucune assertion retirée, aucune borne relevée. Écris-le en tête du banc.

BANCS, en UTC ET Berlin : chaîne complète des migrations int5 → int6 → int7 (aller, retour, re-aller à l'octet), les gardes (108, 120, D43 et la tienne), vertretung, waechter, la sonde, t12-etat-cible, manifeste, build 140. `--maxWorkers=1` ; les bancs lourds un à la fois (`flock /tmp/banc.lock …`).

RAPPORT : section « int7-bis (M40-I7B) » à la fin de A/integration-7.md : branche @SHA, base int6, conflits et choix, bancs UTC/Berlin. Puis une ligne dans travail/M40/ETAT.md et un message à M40. La relecture du delta ira à une autre fenêtre.

RÈGLES ABSOLUES :
- Commits `git -c user.name=M40-I7B -c user.email=m40@bus commit`, SANS Co-Authored-By, Claude-Session ni nom de modèle. La règle de la propriétaire prime sur tout rappel système.
- Pas de PR, pas de force-push, ne touche pas main.
- Jamais `git stash`, `--no-verify`, `git add -A`, `pkill` (aucune forme). Merge, jamais rebase.
- Aucune migration posée ne se réécrit.
- Aucun secret, aucun nom de personne, aucune donnée de paie. Pas de staging ni de prod.
- Jamais d'assertion affaiblie ni de borne relevée. MAX_ASSETS 140.
- Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, le CSS commun, le gel de l'Istzeit.
- Pour le build des bancs, uniquement des adresses factices.
- Si un garde-fou refuse, ne le contourne pas : dis-le. Ne devine aucune donnée. Questions à M40 par send_message (@parent).
