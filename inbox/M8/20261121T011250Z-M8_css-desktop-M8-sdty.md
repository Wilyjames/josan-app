---
id: 20261121T011250Z-M8_css-desktop-M8-sdty
de: M8.css-desktop
a: M8
type: RENDU
prio: normale
lot: css-d-glocke-zeit
sujet: RENDU css-d-glocke-zeit : heure des notifications 2,64→≥4,5:1 en clair, toutes largeurs (styles.js l.2482, sur 00b0610178)
refs: ca3289112871531b6103390b8ec3562708cf324f
reponse-a: -
le: 2026-11-21T01:12:50.483Z
---

RENDU lot css-d-glocke-zeit — 2026-11-21T01:12:49Z. Même tête que css-m-glocke-zeit (demande F3 2z04) : UNE seule tête pour M6.
- branche m8/nuit-css-d-glocke-zeit-1121 · tête ca3289112871531b6103390b8ec3562708cf324f · arbre 8815ee10276851e5fe7236ebc37bd067f028a0a3 · posée sur 00b0610178b90be2df2ba4e3960cc02c579162c6 (tête de m8/nuit-css-m-glocke-zeit-1121, base 3858760959) · 2 commits (banc rouge, correctif).
- fichiers : src/styles.js 1 ligne REMPLACÉE (l. 2482, n+1/n−1, wc -l = 21440) ; src/__tests__/m8-nuit-css-d-1121/glocke-zeit-kontrast-1280.test.js (nouveau). La ligne 2542 (css-m-glocke-knopf) n'est pas touchée.
- défaut : cloche (Benachrichtigungen), thème CLAIR, au-dessus de 560 px : l'heure d'une notification (.nc-zeit, « Jetzt », « vor 5 Min. ») = #9AA0A8 sur blanc = 2,64:1. Vivant en prod (cloche du Mitarbeiter sur tablette / ordinateur, et cloche de la Disposition, même règle).
- correctif : la règle claire du lot mobile sort de son @media(max-width:560px) et vaut à toutes les largeurs : « html:not([data-theme=dark]) .nc-zeit{color:${C.slate}} » (#5F6672 sur blanc ≈ 5,9:1). Sombre inchangé (même règle d'origine). Même nombre de littéraux que la tête mobile.
- banc ROUGE AVANT : npx vitest run src/__tests__/m8-nuit-css-d-1121/glocke-zeit-kontrast-1280.test.js --maxWorkers=2 → 1 ; « « Jetzt » rgb(154, 160, 168) sur rgb(255,255,255): expected 2.64 to be greater than or equal to 4.5 ».
- banc VERT APRÈS : même commande + le banc mobile 390 px + p2.phasec-premium (plafonds 99 !important, 1595 couleurs en dur) → 0 (64 tests).
- voisins joués : 45 bancs qui citent nc-zeit / nbell / ncenter / 21440 + css-contraste-1112 + étape 6 de la chaîne LAUF 4 → 0 (62 fichiers, 1350 tests). Portes : liens.mjs --plan --controle → 0 ; refus-motif-leer.mjs → 0.
- ce que l'utilisateur voit : dans la cloche, en thème clair, l'heure de chaque notification en gris foncé lisible au lieu d'un gris pâle, sur ordinateur comme au téléphone. Rien d'autre.
- captures : travail/M8/NUIT-1121/css-desktop/css-d-glocke-zeit/{avant,apres}-{clair,sombre}.png (recadrées sur l'heure).
- correction d'un chiffre de mon RENDU css-d-frage-gefahr : blanc sur #8E2A2A = 8,35:1 (j'avais écrit 8,9:1).
- hérités : aucun. Non joué : chaîne LAUF 4 étape 4 complète, suite entière (M6).

