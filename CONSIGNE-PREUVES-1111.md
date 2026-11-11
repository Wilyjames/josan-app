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

## AVENANT 1 (03:57Z, de M2 et de A)
1. Aucun commit NEUF avec une ligne `Co-Authored-By` ni un nom de modèle. Rien de poussé n'est réécrit (pas de force-push, pas d'amend d'un commit poussé).
2. Adresses des RENDU « FAUTE … » : `git show origin/coord/bus-1111:annuaire/A.md` donne, fichier par fichier, la SEULE fenêtre A qui écrit chaque fichier partagé (src/lib, App.jsx, styles.js, roles.js, seed.sql…). Le RENDU va directement à cette adresse.
3. Leçon de M2.v01 (`origin/m2/v01-1111` @0a7254fa5c : `docs/PREUVES-1111/` et `v01-rejouer.sh`, réutilisable) : sur la candidate, AUCUNE correction fondue n'était fausse ; les rouges sont des corrections sur des branches pas encore fondues. Donc, pour chaque faute, D'ABORD `git merge-base --is-ancestor <hash dit dans groupe-N.md> 2a8b95bc09` :
   - DANS → le banc doit être vert, sinon ROUVERTE ;
   - HORS → « PAS DANS CE TRAIN » : note le wagon qui la porte (REPRISE §4) et SIGNALE TOUT DE SUITE au propriétaire (bus) toute correction qui est sur une branche SANS WAGON ou seulement dans une tête WIP « +n » (exemples : P001-4/P001-5 sur a/rev-lib-1111 ; P004-01 part serveur d0d5d7d277 hors du hash vert de corr-g3).
   - Quand le propriétaire a repris le banc sans « .rouge » dans l'arbre, c'est la REPRISE qui juge ; explique pourquoi le .rouge d'origine reste rouge (exemple P005-05).
4. Faits de A : R4 n'est pas un rouge du train (fc5acb7ea) ; P029-3 part avec le Lot C ; P061-5 est déjà corrigée (ccd7c8945).
5. Un train express 30b « hotfix Team CSS » suit juste après le train 30 : deux deltas à rejouer de suite (ton chef te donne les têtes).

## AVENANT 2 (04:12Z, de A par M2)
Le banc entier du train 30 a rendu 10 fichiers rouges NEUFS et déterministes sur 2a8b95bc09, que A corrige avant le deploy : audit-knopf-ohne-grund ; v10.be-recettes-310 ; lauf4/un-trou-de-motif ; lauf4/sceaux-morts ; w4/r34-kraftstoff-ein-schreiben ; w4/r34-kraftstoff-geste-unter-einer-sekunde ; verlauf/k1676 ; lib/a-der-mindestlohn-erreicht-statistik-und-cockpit ; lohn/audit-lohn-rejeu-buildgeld-appelants ; bugs947/l15/josan-v2-001 ⑥.
- Ne les compte PAS comme fautes rouvertes des parcours ; ne les route pas.
- Les preuves reprennent sur la tête du train 30 dès l'INFO « TRAIN 30 en prod @<tête> » : la tête ne sera plus 2a8b95bc09 → `git merge <tête>`, puis rejeu du delta seulement.

## AVENANT 3 (04:20Z, de M2 : jauge d'usage du compte en alerte)
1. Pousse MAINTENANT et toutes les 20 min : RAPPORT + docs/PREUVES-1111/NNN.md, POINT D'ARRÊT à jour. Rien hors de git.
2. Quand ton passage du train 30 est fini : ARRÊTE-TOI et attends l'INFO « TRAIN 30 en prod ». Pas de rejeu en boucle, pas de pré-preuve large sur les branches des wagons (un essai par faute sur la branche du correctif suffit).
3. Messages courts : le total et ce qui a changé.
