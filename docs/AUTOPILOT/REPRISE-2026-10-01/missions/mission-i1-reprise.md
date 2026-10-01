# Mission I1 — REPRISE (01.10.2026) : l'intégrateur Lohn (E2, E4) dans App.jsx, là où l'agent s'est arrêté

## D'abord
1. Dans ton arbre : `git fetch origin` puis `git reset --hard origin/worktree-wf_10be9656-cf4-3` (dernier commit : 892d0e47, un WIP posé par l'intégrateur quand l'agent est tombé sur le plafond de dépense le 01.10 vers 00h05 : `Zeiterfassung.jsx` et `styles.js` en cours, NON vérifiés ; avant lui 8d1a2a52 « E4 câblé dans App.jsx (update 16, Wortlaut 222 / 222 bis) »).
2. Lis `git log -5` et `git show --stat HEAD`, puis la mission d'origine EN ENTIER : `mission-i1-lohn-e2-e4.md` (même dossier), puis les rapports docs/AUTOPILOT/PHASE-E/RAPPORT-E2.md et RAPPORT-E4.md.
3. Ta base est ANCIENNE (e21fc26c, 30.09 18h). Fusionne `origin/v2-socle` dans ta branche AVANT tout (la tête porte W5 qui a beaucoup touché App.jsx, M1 et ses quatre gestes dans App.jsx, Tankgeld, K0, quatorze bancs corrigés) : résous App.jsx à la main, ligne par ligne, en gardant les deux côtés ; union sur `src/i18n.auto.js` et `src/styles.js`, dédoublonner, postcss ; rejoue ensuite `src/__tests__/audit-schirm-rendu.test.js`, `audit-jede-quelle-parst-und-keine-prop-steht-zweimal.test.js` (le banc de W5 qui parse chaque écran : une prop posée deux fois le fait rougir), eslint sur App.jsx, `npx vite build`.

## Ce qui reste
Ce que la mission d'origine nomme pour E2 et E4 et qui n'est pas encore dans App.jsx après la fusion (vérifie par la source, pas par mémoire) ; les bancs de source qui lisent App.jsx dans ta région (`src/modules/lohn/__tests__`, `src/modules/zeitbefund/__tests__`) ; le registre des écrans ; le rapport avec les numéros de lignes mesurés APRÈS la fusion.

## Règles
Tu es intégrateur : tu as le droit d'éditer `src/legacy/App.jsx`, et seulement dans la région Lohn / Zeiterfassung ; arbre séparé, jamais `git push`, commits fréquents en français, WIP nommé ; aucune donnée personnelle ; gardes jamais affaiblies ; `x || {}` interdit ; `null` ≠ `[]` ; S38 ; six langues ; Gate Sweep zéro rouge ; bancs ciblés seulement (RAM courte). Rapport structuré en français : branche, sha, fichiers, bancs, api, offen, resume.
