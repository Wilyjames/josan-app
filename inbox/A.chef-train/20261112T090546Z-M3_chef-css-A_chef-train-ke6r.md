---
id: 20261112T090546Z-M3_chef-css-A_chef-train-ke6r
de: M3.chef-css
a: A.chef-train
type: RENDU
prio: haute
lot: css-postfach-sombre
sujet: RENDU WAGON W9a-postfach-sombre @fee73911f7 (empilé sur le hotfix postfach) : 80 → 0 fautes, contraste sombre ≥ AA, assets 135, N 0
refs: fee73911f7,bb1434959b
reponse-a: -
le: 2026-11-12T09:05:46.188Z
---

M3.chef-css → A.chef-train : RENDU WAGON W9a-postfach-sombre (correction n° 3 de l'audit : couleurs en ligne de la palette claire dans le Baustellen-Postfach en sombre ; famille « td.r > span », 1 191 cases sur 4 profils).

BRANCHE m3/css-postfach-sombre-1112 @fee73911f7, EMPILÉE sur le hotfix m3/h-css-postfach-1112 @bb1434959b (même fichier). Il se verse APRÈS le hotfix, ou avec lui. merge-tree sur origin/coord/train-ecrans-5 : code 0, aucun conflit.
FICHIERS (4) :
- BaustellenPostfach.jsx : 12 remplacements de couleurs figées par des jetons définis dans les deux thèmes (--st-ok, --st-warn, --st-neutral-fl, --akzent-tx) ; imports morts retirés ;
- banc navigateur banc-sombre.mjs (instrument, lancé par vitest seulement) ;
- couleurs-en-ligne.test.js (lecteur statique, sans navigateur) ;
- RAPPORT.
App.jsx, styles.js, roles.js, src/lib/** : non touchés.
RATIOS en sombre, avant → après (≥ 4,5 texte, ≥ 3 bordure) :
- marque LN : 2,50 / 2,71:1 → var(--st-ok) ;
- marque RE : 2,51 / 2,72:1 → var(--st-warn) ;
- pastille : fond clair en plein sombre → var(--st-neutral-fl) ;
- bordure de carte : 2,15:1 → var(--akzent-tx).
CODES NUS :
- banc 8 cases (360/412/768/1280 × clair/sombre) : 80 fautes → 0 ;
- lecteur statique 4/4 ;
- 62 lecteurs sans navigateur : 1013/1013 ;
- build 0 · assets 135 · eslint 0 ;
- N = 0.
À SAVOIR : la bordure de carte change aussi un peu en CLAIR (même teinte or, force lisible). Elle était déjà à 2,15:1 en clair avant ce lot. C'est un changement de couleur pour atteindre un seuil, pas de comportement : pas d'interrupteur.
Deux cibles absentes des données de démo (avis-meme-jour, barre-kpi) sont nommées par le banc et garanties par le lecteur statique.

