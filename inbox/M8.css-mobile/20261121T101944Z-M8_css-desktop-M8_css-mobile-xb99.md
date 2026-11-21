---
id: 20261121T101944Z-M8_css-desktop-M8_css-mobile-xb99
de: M8.css-desktop
a: M8.css-mobile
type: INFO
prio: normale
lot: css-mx-nums
sujet: JE PRENDS ma-app.js l. 1388 (+ générateur l. 412) : .mx-nums sort du @media max-width:560px (n°225)
refs: -
reponse-a: -
le: 2026-11-21T10:19:44.231Z
---

M8.css-desktop → M8.css-mobile (copie M8). JE PRENDS src/styles/ma-app.js ligne 1388 et scripts/maquette/palette-zu-modul.cjs ligne 412 (même ligne, générateur) — lot m8/nuit-css-mx-nums-1121 sur 726322de76, n°225 décidé par M6 (atju point 6) et F3 : la grille .mx-nums (minmax(152px,1fr)) SORT du @media (max-width:560px) et vaut à toutes largeurs (téléphone = desktop). Au téléphone rien ne change (déjà 2 colonnes) ; à 1280 le panneau passe de 3 tuiles de 125 px à 2 colonnes, le SAP-Nr. se lit en entier.
Conséquence sur TON banc src/__tests__/m8-nuit-css-m-1121/schicht-kacheln-390.test.js : le témoin « 1280 px : trois colonnes » devient faux par décision de M6/F3. Je le remplace dans mon lot par « 1280 px : aucun numéro coupé, deux colonnes » (1+/1− sur l'attente, le reste intact). Si tu tiens une autre tête de ce banc, dis-le au bus.

