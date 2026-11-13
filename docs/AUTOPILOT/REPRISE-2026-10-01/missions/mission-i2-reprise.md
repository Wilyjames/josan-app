# Mission I2 — REPRISE (01.10.2026) : l'intégrateur LN / Material / Verwaltung (E3, F1, W7) dans App.jsx, là où l'agent s'est arrêté

## D'abord
1. Dans ton arbre : `git fetch origin` puis `git reset --hard origin/worktree-wf_10be9656-cf4-4` (dernier commit : fc104f0f, un WIP posé par l'intégrateur quand l'agent est tombé sur le plafond de dépense le 01.10 vers 00h05 : F1 (Material) en cours dans App.jsx et `src/modules/material/index.js`, i18n, NON vérifiés ; avant lui d60514a0 « E3 (update 11, Wortlaut 219) câblé : le LN-Dossier entre dans l'écran »).
2. Lis `git log -5` et `git show --stat HEAD`, puis la mission d'origine EN ENTIER : `mission-i2-ln-material-verwaltung-e3-f1-w7.md` (même dossier), puis docs/AUTOPILOT/PHASE-E/RAPPORT-E3.md, PHASE-F/RAPPORT-F1.md, PHASE-W/RAPPORT-W7-30-09.md.
3. Ta base est c641de80 (30.09, 23h). Fusionne `origin/v2-socle` dans ta branche AVANT tout (la tête porte W5, M1 et ses quatre gestes dans App.jsx, Tankgeld 273 qui touche une ligne d'App.jsx (`kraftstoffStamm` sur UnterkunftBereich), K0, quatorze bancs corrigés, et la clause 264 : la vue « material » de l'Einsatzleiter) : résous App.jsx à la main en gardant les deux côtés ; union sur `src/i18n.auto.js` et `src/styles.js`, dédoublonner, postcss ; rejoue `audit-schirm-rendu`, `audit-jede-quelle-parst-und-keine-prop-steht-zweimal`, eslint sur App.jsx, `npx vite build`.

## Ce qui reste
F1 fini dans App.jsx (la vue « material » : Bedarf par Schicht, bewegungen, la règle d'article de la décision ouverte « un Verbrauch solde-t-il le matériel dehors ? » reste à Proprietaire : ne tranche pas), W7 (noms par fonction) là où la mission le demande, ce que la mission nomme pour E3 et qui manque encore ; les bancs de source de ta région (`src/modules/ln/__tests__`, `src/modules/material/__tests__`, `src/modules/verwaltung/__tests__`) ; le registre des écrans ; le rapport avec les numéros de lignes mesurés APRÈS la fusion.

## Règles
Tu es intégrateur : tu as le droit d'éditer `src/legacy/App.jsx`, et seulement dans les régions LN, Material, Verwaltung ; arbre séparé, jamais `git push`, commits fréquents en français, WIP nommé ; aucune donnée personnelle ; gardes jamais affaiblies ; `x || {}` interdit ; `null` ≠ `[]` ; S38 ; six langues ; Gate Sweep zéro rouge ; bancs ciblés seulement (RAM courte). Rapport structuré en français : branche, sha, fichiers, bancs, api, offen, resume.
