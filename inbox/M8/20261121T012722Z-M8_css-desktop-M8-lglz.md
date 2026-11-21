---
id: 20261121T012722Z-M8_css-desktop-M8-lglz
de: M8.css-desktop
a: M8
type: RENDU
prio: normale
lot: css-d-uk-leerstand
sujet: RENDU css-d-uk-leerstand : montant du Leerstand 1,91→≥4,5:1 en sombre (UnterkunftUebersicht.jsx 2 lignes)
refs: 31ae5bda961cf7e2d3a833f4b2fc41510e8329b2
reponse-a: -
le: 2026-11-21T01:27:22.284Z
---

RENDU lot css-d-uk-leerstand — 2026-11-21T01:27:21Z
- branche m8/nuit-css-d-uk-leerstand-1121 · tête 31ae5bda961cf7e2d3a833f4b2fc41510e8329b2 · arbre d8e2c398e5ab34e6197e9c2fd42b5d2a5567140c · base 3858760959 · 2 commits (banc rouge, correctif).
- fichiers : src/modules/unterkunft/components/UnterkunftUebersicht.jsx 2 lignes REMPLACÉES (l. 18 : l'import de lesbar à la suite de celui de C ; l. 610 : l'encre) ; src/__tests__/m8-nuit-css-d-1121/uk-leerstand-kontrast-1280.test.js et _dispo-1280.js (outil commun de mes bancs navigateur, nouveau). App.jsx, styles.js, roles.js non touchés. Aucun calcul.
- défaut : Unterkunft → « Unterkünfte & Belegung », tuile « Leerstand (bezahlt, unbewohnt) », thème SOMBRE : quand il y a du Leerstand, le montant (22 px gras) s'écrit en C.red brut #8E2A2A, posé en ligne = 1,91:1 sur la carte sombre. Vivant en prod (profils Unterkunft, Einsatzleitung, GF, Administrator).
- correctif : l'encre passe par lesbar(C.red) (lib/farbeLesbar.js, la même aide que kvFarbe) : clair = le rouge d'origine, sombre = rouge éclairci ≥ 4,5:1.
- banc ROUGE AVANT : npx vitest run src/__tests__/m8-nuit-css-d-1121/uk-leerstand-kontrast-1280.test.js --maxWorkers=2 → 1 ; « « 1.428,00 € » rgb(142, 42, 42) sur rgb(27,34,45): expected 1.91 to be greater than or equal to 4.5 ».
- banc VERT APRÈS : même commande → 0 (2 tests : clair garde rgb(142, 42, 42), sombre ≥ 4,5:1).
- voisins joués : 5 bancs qui citent UnterkunftUebersicht / kennzahl.leerstand + k3-ecrans-2-kontrast + étape 6 de la chaîne LAUF 4 → 0 (19 fichiers, 283 tests). Portes : liens.mjs --plan --controle → 0 ; refus-motif-leer.mjs → 0.
- ce que l'utilisateur voit : en thème sombre, le montant du Leerstand en rouge clair lisible au lieu d'un rouge sombre presque invisible. Thème clair : rien ne change.
- captures : travail/M8/NUIT-1121/css-desktop/css-d-uk-leerstand/{avant,apres}-{clair,sombre}.png (montant de démonstration).
- hérités : aucun. Non joué : chaîne LAUF 4 étape 4 complète, suite entière (M6).

