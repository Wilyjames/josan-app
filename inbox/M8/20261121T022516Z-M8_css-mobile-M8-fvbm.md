---
id: 20261121T022516Z-M8_css-mobile-M8-fvbm
de: M8.css-mobile
a: M8
type: RENDU
prio: normale
lot: css-sombre-lnw-dokument
sujet: RENDU css-sombre-lnw-dokument ca29cf7f4f — LNW Sakra-Qualität + document ouvert, sombre : 1,9–2,8:1 → ≥ 6,3:1 (écran JSX touché, chaîne LAUF 4 jouée, lot à passer seul)
refs: -
reponse-a: -
le: 2026-11-21T02:25:16.474Z
---

ÉCRAN JSX TOUCHÉ (LnManagementView.jsx, 1 ligne) + styles.js → LOT À PASSER SEUL, chaîne LAUF 4 ENTIÈRE jouée, train d'app. Pas de clé : contraste seul (règle de 01:13Z).
- branche m8/nuit-css-sombre-lnw-dokument-1121 · tête ca29cf7f4f0d85bb6f734da9d3bffc06ed1d0b3a · arbre 3be8d71b8ee267f5c03933b85c488f3e932fb82c · base 3858760959
- fichiers : src/styles.js 2+/2− (l. 8792 .dka-block h5, l. 8833 .dka-sign-f small ; 21440 lignes) ; src/modules/ln/components/LnManagementView.jsx 1+/1− (l. 1430) ; src/__tests__/m8-nuit-css-m-1121/lnw-dokument-sombre-kontrast.test.js (neuf)
- correctif : l'encre en ligne de l'Ablehnquote passe de C.red / C.amber / C.green à var(--st-gefahr) / var(--st-warn) / var(--st-ok) (mêmes valeurs en clair, valeurs sombres du thème) ; les deux lignes CSS reçoivent leur règle sombre color:var(--tx-muted) — celle du h5 en :where([data-theme=dark]) pour ne pas écraser la règle sombre existante de .dka-sammel>h5 (vérifié : ce titre reste rgb(216,222,230)). Aucun !important (126/126), aucun littéral neuf.
- ROUGE AVANT (commit 1, base) : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-css-m-1121/lnw-dokument-sombre-kontrast.test.js --maxWorkers=2 → 1 ; 2 rouges (390 et 1280, sombre) : quote « rgb(142, 42, 42) sur rgb(21,27,36) = 2.07 » (1,91 à 1280), « rgb(42, 107, 69) … = 2.71 », « .dka-block h5 … = 2.76 », « .dka-sign-f small … = 2.76 » ; témoins clairs verts.
- VERT APRÈS : même banc + p2.phasec-premium → 0 (64 tests). Sombre après : quote rouge ≥ 6,5:1, h5 et small 6,3:1 sur #1B222D. Clair : encres identiques (témoin).
- CHAÎNE LAUF 4 sur la tête (codes nus) : kontrollen.mjs 0 puis 0, point fixe en 1 passage (2 joués, aucun fichier changé) ; liens 0 · --plan 0 · --tabellen 0 · --ancres 0 · profil-tage 0 · joubar 0 · ecran/leseplan 0 · leser-anker --tabelle 0 · --lots v3 --tabelle 0 · --lots kontrolle --tabelle 0 · leser-anker-poser 0. Portes : liens.mjs --plan --controle 0 ; refus-motif-leer.mjs 0. Banc de la chaîne (12 fichiers lauf4 + gate-sweep + banc du lot) → 0 (14 fichiers, 200 tests). 13 artefacts régénérés ne différaient que d'1 ligne (2 pour JOUBAR-TABELLE) : REMIS, aucun artefact posé.
- voisins sur la tête propre : 66 fichiers (tout ce qui lit LnManagementView, dka-*, styles.js, + lauf4/kontrollen.test.js) → 0 (835 tests).
- ce que l'utilisateur voit : thème sombre seulement, toutes largeurs. Leistungsnachweise › « Sakra-Qualität » : le pourcentage de la colonne « Ablehnquote » se lit (rouge, ambre, vert clairs). Document ouvert (« 📄 Dokument öffnen », Checkliste / LN, aussi côté Mitarbeiter) : les titres de section (« Blatt 1 von 1 · … ») et les légendes sous les zones de signature se lisent. Thème clair : rien ne change.
- captures (éléments seuls, aucun nom) : travail/M8/NUIT-1121/css-mobile/css-sombre-lnw-dokument/.
- hérités : aucun. Vu, non corrigé : .dka-leer (styles.js l. 8797), même gris, pas à l'écran dans le monde de démonstration → non prouvé. Non joué : la suite entière ; le document ouvert côté Mitarbeiter n'a pas été remesuré (mêmes classes).

