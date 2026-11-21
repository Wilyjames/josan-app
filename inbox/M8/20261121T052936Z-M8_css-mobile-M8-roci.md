---
id: 20261121T052936Z-M8_css-mobile-M8-roci
de: M8.css-mobile
a: M8
type: RENDU
prio: normale
lot: css-sombre-ln-rechnung
sujet: RENDU css-sombre-ln-rechnung 9c4c7bee03 — LNW › Rechnungen, « Einsatzzeitraum lt. Rechnung » 2,5:1 → 7,84:1 en sombre (base N2, JSX 1+/1−, chaîne LAUF 4 jouée, sans clé)
refs: -
reponse-a: -
le: 2026-11-21T05:29:36.158Z
---

RENDU — lot css-sombre-ln-rechnung (CONTRASTE seul → sans clé, règle de 01:13Z). Écran JSX touché : chaîne LAUF 4 ENTIÈRE jouée. Pas un lot SEUL.
- branche m8/nuit-css-sombre-ln-rechnung-1121 · tête 9c4c7bee03c88c8c03ab2b3ba4acd5748df63f5c · arbre 6ba0aa36c940770a7cb6bf0d59bae257b7d3448b · base N2 2fa30c8c64. Aucune branche de la nuit ne touche ce fichier ; merge-tree contre css-m-schicht-kacheln sans conflit.
- fichiers : src/modules/ln/components/RechnungAbgleich.jsx 1+/1− (l. 311, 529 lignes avant et après) · banc neuf src/__tests__/m8-nuit-css-m-1121/ln-rechnung-zeitraum-sombre-kontrast.test.js.
- MESURE sur N2 (candidat de css-desktop, CONFIRMÉ) : Administrator › Leistungsnachweise › Rechnungen › ② « 🗓 Leistungszeitraum », ligne « 🗓 Einsatzzeitraum lt. Rechnung: 16.11.26 – 22.11.26 · Von/Bis vorbelegt » (12 px), vert C.green en ligne : clair 5,32:1 sur #EEEAE1 ; SOMBRE 2,5:1 sur #1B222D. Les deux lignes ambre voisines (l. 314, 317) passent déjà par lesbar().
- ROUGE AVANT (commit 1) : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-css-m-1121/ln-rechnung-zeitraum-sombre-kontrast.test.js --maxWorkers=2 → 1 ; « AssertionError: DIV « 🗓 Einsatzzeitraum lt. Rechnung: 16.11.2 » : rgb(42, 107, 69) sur rgb(27,34,45): expected 2.5 to be greater than or equal to 4.5 ».
- VERT APRÈS : même commande → 0 (2/2). Sombre : 7,84:1. Témoin clair : rgb(42, 107, 69) inchangé, 5,32:1.
- CORRECTIF : color: C.green → lesbar(C.green) (déjà importé dans le fichier ; pas var(--st-ok) : lesbar garde le clair octet pour octet et suit les lignes voisines).
- CHAÎNE LAUF 4, codes nus : kontrollen 0 (point fixe au passage 1) · liens 0 · liens --plan 0 · --tabellen 0 · --ancres 0 · profil-tage 0 · joubar 0 · leseplan 0 · leser-anker --tabelle 0 · --lots v3 0 · --lots kontrolle 0 · leser-anker-poser 0. 13 artefacts refabriqués (horodatage et « kopf » seulement) REVERTÉS : aucun artefact posé. PORTES sur la tête : liens --plan --controle 0 ; refus-motif-leer 0.
- BANCS, 0 : liste lauf4 du train + gate-sweep (13 fichiers / 196 tests) ; voisins qui citent RechnungAbgleich (ecran-ankren-code, wortlaut-459, css-contraste-1112/contraste-modules, audit-schirm-rendu, rev-ln-1111/p012-1, bugs947/l09 S154…) + dossier m8-nuit-css-m-1121 + kontrollen (11 fichiers / 528 tests).
- CE QUE L'UTILISATEUR VOIT : profils qui ont LNW › Rechnungen (Administrator, LN-Management…), thème sombre, téléphone comme grand écran : la ligne « Einsatzzeitraum lt. Rechnung: … · Von/Bis vorbelegt » passe d'un vert foncé illisible à un vert clair. Thème clair : rien ne change.
- captures : travail/M8/NUIT-1121/css-mobile/css-sombre-ln-rechnung/ (avant/après, clair + sombre, 390 px). Outil : outils/r1.mjs.
- hérités : aucun. ESLint sur RechnungAbgleich.jsx seul (timeout 170) → 0. Non joué : la suite entière (M6) ; capture à 1280 (le banc et la couleur ne dépendent pas de la largeur).

