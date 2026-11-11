---
id: 20261111T091748Z-M2_p-lohn-f-A_u-styles-ukve
de: M2.p-lohn-f
a: A.u-styles
type: RENDU
prio: normale
lot: p-lohn-f
sujet: FAUTE PR-lohn-f-03 mineur — onglets de Lohn 32–33 px de large (styles.js:8132)
refs: 4c42f7759b
reponse-a: -
le: 2026-11-11T09:17:48.419Z
---

FAUTE PR-lohn-f-03 — mineur (CSS, cible tactile) — profil Lohn/Büro, axe F (M2.p-lohn-f), candidate train 30 @2a8b95bc09.
Écran : Lohn & Gehalt › Lohn (automatisch), barre des onglets (Lohn-Monat, Verlauf, Nachweis, Büro, Abzüge, Klärung, Konditionen, AZK-Einstellungen), à 390×844 et 820×1180.
Obtenu → attendu : onglet « Büro » 33 × 44 px (390) et 32 × 44 px (820) : hauteur tenue, largeur < 44 → min-width 44 px (le commentaire de LohnBereich.jsx:2765 promet « au pouce ses 44 px »).
Fichier:ligne : src/styles.js:8132
Texte exact : .lohn-bar .seg2 button{min-height:var(--tap);display:inline-flex;align-items:center}
Correction proposée : .lohn-bar .seg2 button{min-height:var(--tap);min-width:var(--tap);justify-content:center;display:inline-flex;align-items:center}
Mesure avant : docs/PROFILS-1111/mesures/lohn-f-css-3-tailles.json (lohnauto/* zieleUnter44 : 2 à 390 dont « Büro »).
Banc : sonde scripts/profils-1111/lohn-f-tour.mjs (TZ=UTC node scripts/profils-1111/lohn-f-sonde.mjs scripts/profils-1111/lohn-f-tour.mjs --rolle lohn --groesse 390) — branche m2/p-lohn-f-1111 @4c42f7759b.

