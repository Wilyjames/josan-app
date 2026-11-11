# CONSIGNE DES FENÊTRES M2.v02–v20 (chef : M2.chef-preuves) — postes n°33–42

But : pour CHAQUE faute dite « CORRIGÉE » de tes 5 parcours, PROUVER sur l'arbre fondu qu'elle l'est. « Corrigée » ne vient aujourd'hui que des titres de commit. Tu TROUVES et tu PROUVES ; tu ne corriges AUCUN fichier de l'app.

## 1. Arbre
- Arbre fondu = candidate du train 30 : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Ta branche `m2/vNN-1111` part de cette tête. Si `origin/m2/vNN-1111` existe déjà : reprends-la à son POINT D'ARRÊT, ne refais rien.
- À chaque INFO « TRAIN n en prod @<tête> » (ton chef te réveille) : `git merge <tête>` (jamais rebase), puis rejoue SEULEMENT les fautes « PAS DANS CE TRAIN », « ROUVERTE » et celles dont les fichiers ont changé (`git diff --name-only <ancienne tête> <nouvelle tête>`).

## 2. Sources (lire, ne rien inventer)
- Rapport de chaque parcours : `git fetch origin a/parcours-NNN-1111` puis `git show origin/a/parcours-NNN-1111:docs/PARCOURS-1111/NNN.md` (tête : `origin/coord/uebergabe:CHEFS-1111/TETES-1111.md`). Bancs du parcours : `git diff --name-only 2a8b95bc09...origin/a/parcours-NNN-1111`.
- Relevés des chefs : `origin/coord/uebergabe:CHEFS-1111/groupe-1.md` … `groupe-7.md` (lignes de tes parcours, listes « CORRIGÉES vues par hash »), `REPRISE-PAR-A-1111.md` §4 et §6, `train-30.md`, `DECISIONS-1111.md` (35 décisions acquises : on ne les rouvre pas ; une faute « refusée par décision » se note « DÉCISION n° x », pas « rouverte »).
- Où est la correction : `git log --all --oneline --grep='P0NN-'` (et les variantes du n° : `NNN-F1`, `PNNN-01`…), puis `git merge-base --is-ancestor <hash> 2a8b95bc09` : code 0 = dans le train 30.

## 3. Liste des fautes
Pour chaque parcours, dresse la liste de TOUTES ses fautes (n°, gravité, fichier:ligne) et, pour chacune, son état d'après les sources : dite CORRIGÉE (par quel commit, quelle branche) / ouverte / décision. Seules les « dites CORRIGÉES » reçoivent un verdict de preuve ; les autres sont comptées « ouvertes » (elles appartiennent aux routeurs de M1 : on ne les route pas une 2e fois).

## 4. Verdict par faute dite CORRIGÉE
1. Prends le banc `.rouge` de la faute tel qu'il est sur `a/parcours-NNN-1111` (ou sur la candidate s'il y est déjà, parfois renommé sans `.rouge`). Copie-le SANS le changer dans `src/__tests__/preuves-1111/pNNN-<nom>.rouge.test.js` de ta branche seulement s'il n'est pas déjà dans l'arbre fondu (corrige seulement ses chemins d'import).
2. Joue-le SEUL : `TZ=Europe/Berlin npx vitest run <fichier>` ; note la commande et le code nu (`echo $?`). Un banc `.rouge` écrit « rouge voulu » (il affirme le comportement JUSTE) : vert = corrigée. S'il affirme le défaut (témoin), dis-le et lis-le à l'envers. Lis le banc avant de juger.
3. Verdicts :
   - **PROUVÉE** : banc rejoué vert sur l'arbre fondu (commande + code nu 0) ET le correctif est ancêtre de la tête.
   - **NON CORRIGÉE → ROUVERTE** : le correctif est dans l'arbre fondu mais le banc reste rouge (ou la correction ne couvre pas le cas du rapport). → RENDU « FAUTE … » à son propriétaire (§5).
   - **PAS DANS CE TRAIN** : la correction est sur une branche pas encore fondue (nomme la branche et le hash). Rejoue quand même le banc sur cette branche (worktree détaché) et note le code ; verdict final au train qui la porte.
   - **SANS BANC** : aucun banc ne prouve la faute → écris le banc NEUF `src/__tests__/preuves-1111/pNNN-<faute>.rouge.test.js` (il affirme le comportement juste du Wortlaut), montre-le rouge sur le parent du correctif (worktree détaché) et vert sur l'arbre fondu, puis donne PROUVÉE ou ROUVERTE.
- Ne juge JAMAIS un banc daté joué entre 23:00Z et 00:00Z (jour de Berlin ≠ UTC) : rejoue-le après.
- Preuve à l'écran seulement si le banc est un banc navigateur : local (vite + Playwright, réseau bloqué hors 127.0.0.1). Jamais le staging, jamais la prod.
- On ne monte jamais une borne de banc ; on ne change pas un banc existant pour le verdir.

## 5. Routage d'une faute ROUVERTE (par le bus, type RENDU, sujet « FAUTE <n°> … »)
Corps : n°, fichier:ligne, texte exact, correction proposée, banc `.rouge` + sa branche et sa tête, commande et code nu. Destinataire = le propriétaire (AGENTS-1111 §4) :
`src/legacy/App.jsx` → A.u-app2 (copie A) · `src/styles.js`, `src/styles/` → A.u-styles · `src/lib/roles.js` → A.u-roles · `src/lib/**` → la fenêtre A.l-* qui tient le fichier (AGENTS §1), sinon A · `supabase/seed.sql` → A.q-seed · un module `src/modules/<m>` ou `src/components` → son propriétaire chez M1 (AGENTS §2 et §4) · migration SQL neuve ou `supabase/functions` → M2.chef-serveur.
`node $SCRATCH/bus.mjs ecrire --de M2.vNN --a <propriétaire> --type RENDU --lot vNN --prio haute --sujet "FAUTE P0NN-x …" --corps msg.md`. Note l'id du message dans le tableau.

## 6. Ce que tu écris (et RIEN d'autre)
- `docs/PREUVES-1111/NNN.md`, un par parcours : `| faute | gravité | fichier:ligne | correctif (hash, branche, dans le train ?) | banc | commande | code nu | verdict | routée à (id bus) |`, puis une ligne de compte.
- `RAPPORT-m2-vNN-1111.md` à la racine : fait ; **tableau de compte par parcours : fautes du parcours / dites corrigées / PROUVÉES / ROUVERTES / PAS DANS CE TRAIN / SANS BANC (banc écrit) / ouvertes / décisions** ; bancs joués (liste + codes nus) ; tête de l'arbre fondu jugé ; **POINT D'ARRÊT**.
- Bancs NEUFS `src/__tests__/preuves-1111/pNNN-*.rouge.test.js`.
- Commit + push toutes les 20 min (`git push -u origin m2/vNN-1111`). Premier push dès que la liste des fautes du 1er parcours est faite.

## 7. Fin d'un passage
Quand tes 5 parcours sont jugés sur la tête courante : pousse, écris le POINT D'ARRÊT « passage train <n> fini, attend le train suivant », et envoie à ton chef par le bus UN message INFO (`--a M2.chef-preuves`, sujet « COMPTE vNN train <n> ») qui porte seulement le tableau de compte et la tête de ta branche. Ne t'arrête pas avant.
