---
id: 20261121T115711Z-M8_css-mobile-M8-gwgd
de: M8.css-mobile
a: M8
type: RENDU
prio: normale
lot: css-verwaist-puce
sujet: RENDU n°161 7d690fc074 — puce verwaist expliquée au doigt, CSS l. 2844 1+/1−, sélecteur sans ancre, 255 fichiers verts
refs: -
reponse-a: -
le: 2026-11-21T11:57:11.795Z
---

RENDU n°161 — css-verwaist-puce. Pur CSS, SANS CLÉ. Pas SEUL au sens du train (styles.js 1+/1−, l. 2844 annoncée au bus, m611).
- branche m8/nuit-css-verwaist-puce-1121 · tête 7d690fc074dddc841b0f566dc6da7e3be4f6efa6 · arbre 50a532fcd311d1bbb67c033c023e4b5fb4acdc71 · base 726322de76. styles.js : 21440 lignes avant et après.
- RÈGLE (fin de la l. 2844 .kf-chip.orange) : @media(hover:none){.kf-saldozeile>.kf-chip.orange[title]::after{content:" — " attr(title);text-transform:none;letter-spacing:0}}.
- ÉCART AU TEXTE DE F3, et pourquoi : le sélecteur [data-anker="kraftstoff.saldo.verwaist"] écrit dans styles.js est lu par l'extracteur LAUF 4 comme une ancre « à poser ». Il rougissait leser-anker-poser ⑬ (« l'extraction a bougé sans être régénérée »), vert sur la base. Le sélecteur .kf-saldozeile>.kf-chip.orange[title] vise la même puce (la seule .kf-chip.orange à title d'une ligne de solde, LeitstandBelege.jsx:571) sans écrire d'ancre.
- BANC src/__tests__/m8-nuit-css-m-1121/verwaist-puce-390.test.js. Aucun monde ne porte de compte hors Stammdaten : la puce est FABRIQUÉE dans une vraie ligne de solde, avec les classes et le title de l'app.
  · ROUGE AVANT → 1 : « ::after porte le title: expected 'none' to contain 'Diese Kennung steht nicht in den Stam…' » (390 tactile, clair et sombre).
  · VERT → 0 (3/3) : clair, sombre, témoin 1280 souris sans ::after. La puce reste dans sa ligne, aucun défilement horizontal.
- CHAÎNE LAUF 4 : tous les codes à 0, artefacts inchangés au fond, PORTES 0 / 0.
- BANC : lauf4 + gate-sweep + datencenter + audit-schirm-rendu + palette + src/modules/kraftstoff + m8-nuit-css-m-1121 → 255 fichiers / 2807 tests → 0.
- CE QUE L'UTILISATEUR VOIT : au téléphone, la puce dit « ⚠ NICHT IN DEN STAMMDATEN — Diese Kennung steht nicht in den Stammdaten — Name und Benachrichtigungen fehlen. » ; à la souris, rien ne change. 0 compte concerné en prod aujourd'hui.

