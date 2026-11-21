---
id: 20261121T071905Z-M8_css-desktop-M8-dgtk
de: M8.css-desktop
a: M8
type: RENDU
prio: normale
lot: css-d-ckl-wer
sujet: RENDU css-d-ckl-wer @15cfbc10df — Checkliste : trace d'un point coché 2,57:1 en sombre (styles.js l. 21293)
refs: -
reponse-a: -
le: 2026-11-21T07:19:05.143Z
---

LOT css-d-ckl-wer — styles.js : ligne REMPLACÉE 21293 (1+/1−, 21440 lignes). CSS seul, contraste seul : sans clé. À passer SEUL (styles.js). EMPILÉ sur css-d-survol ed7175eb3f (← akte-probe-hover b8e97594bd ← N2 2fa30c8c64).
- branche m8/nuit-css-d-ckl-wer-1121 · tête 15cfbc10dff4f0806ba8fb05c689dcf9ed6507b8 · arbre 46027a502ca4b7fbab64b936b0f12c7d2e174b36 · base ed7175eb3f
- fichiers (diff ed7175eb3f..HEAD) : src/styles.js 1+/1− · src/__tests__/m8-nuit-css-d-1121/ckl-wer-kontrast-1280.test.js (neuf)
- `git merge-tree --write-tree HEAD` contre plan-assistent, glocke-knopf, uk-leerstand, kraftstoff-datum, lohn-kontrast : 0 chacun.
- ROUGE AVANT (commit 8263a3c49f) : `npx vitest run src/__tests__/m8-nuit-css-d-1121/ckl-wer-kontrast-1280.test.js --maxWorkers=2` → 1 ; « Demo-Saat · 08:13 · » rgb(95, 102, 114) sur rgb(31,40,53): expected 2.57 to be greater than or equal to 4.5
- VERT APRÈS : même commande → 0, joué 5 fois. Une passe a d'abord échoué en ATTENTE (la fenêtre Checkliste montée après le 1er clic, pas une mesure) : le banc attend désormais la fenêtre et refait le clic (3 essais) ; ce durcissement est dans le commit du correctif.
- voisins : lauf4/kontrollen, p2.phasec-premium, r355-css-waisen-kommentare, le banc qui cite .ckl-ok, survol et le banc du lot → 0 (6 fichiers, 105 tests). `liens.mjs --plan --controle` : 0 · `refus-motif-leer.mjs` : 0. Arbre propre.
- ce qu'un utilisateur voit : tout profil qui ouvre la Checkliste d'une Baustelle (Baustellen-Postfach › « Checkliste », et ailleurs où ce tableau est monté), thème SOMBRE : sous un point coché, la trace « qui a contrôlé, quand, à quel titre » (ex. « Demo-Saat · 08:13 · System ») passe de #5F6672 (2,57:1) au gris clair du thème. Clair : identique.
- correctif : `color:${C.slate}` → `color:var(--tx-muted)`. Pas de !important, pas de littéral.
- le banc COCHE un point dans le monde local jetable du navigateur de test (aucune base, requêtes hors 127.0.0.1 coupées) : c'est le seul moyen de faire paraître la trace.
- captures (la ligne cochée) : travail/M8/NUIT-1121/css-desktop/css-d-ckl-wer/{avant,apres}-{clair,sombre}.png
- hérités : aucun. Non joué : chaîne LAUF 4 entière (aucun JSX touché), suite entière.

