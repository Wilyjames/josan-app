# RAPPORT m3/css-balayage-1111 (M3.chef-css)

## Fait
- Sonde CSS locale : `scripts/m3-css/sonde.mjs` + `messen.js` (vite + Chromium, réseau bloqué hors 127.0.0.1), `tableau.mjs` (classement), `foto.mjs` (photo d'un écran).
- Balayage v2 : 5 profils (Admin=master, GF=chefin, Dispo=Einsatzleitung, Büro=Verwaltung, Mitarbeiter ?dev=ma&mid=timon-neuber&welt=ma) × clair/sombre × 10 largeurs (320…1920) × tous les écrans du menu de chaque profil : 4020 mesures, 201 écrans×profil, 0 erreur, 0 requête hors 127.0.0.1.
- Résultat : `m3-css-balayage/DEFAUTS.md` (classé G1→G4) et `m3-css-balayage/defauts.json` (champ `wagon`).
  - 0 page qui glisse en x (hscroll), 0 texte sur texte, 0 CLS > 0,1.
  - G2 : 31 contrastes < 3 ou < 4,5 nets, 12 textes coupés, 2 cellules sticky transparentes, 5 var() jamais définies.
  - G3/G4 : 40 contrastes 3–4,5, 134 cibles < 44 (surtout menu latéral 40 px et boutons de tête 40×40).
- Faux positifs écartés (sonde corrigée) : thead « sr-only » des tableaux en cartes, sous-titres repliés à 1 px, couleurs `color(srgb …)`, toasts.

## Wagons
| wagon | écrans | G2 | G3/4 | fenêtre |
|---|---|---|---|---|
| W1-team | showroom (KommTeam, kommRahmen.css) | 7 | 9 | M3.css-team |
| W2-planung | plan, quartal, bilanz | 12 | 5 | M3.css-planung |
| W3-ma | Mitarbeiter | 3 | 20 | M3.css-ma |
| W4-divers | dt-leiste, postfach, wa, ueberwachung, ln, verlauf, durchfuehrung, finanzen, diagnose, var() | 19 | 20 | M3.css-divers |
| W5-cibles | menu latéral + tête (App.jsx/styles.js) | — | 112 | plus tard (jeton A) |
| exclu | kf-lt-* (hotfix A), material/kraftstoff (M1.zero-responsive) | 9 | 8 | constat au porteur |

## POINT D'ARRÊT (04:44Z, 12.11)
Train 33 en prod @8ccb1e3112. BLOQUÉ A.chef-train (…t3da) : W4 sort du 33a, 142 > MAX_ASSETS 140 (prod 134). Comptes : W5 136, W5b 136, W5+W5b 138 → W4, W5 et W5b sont RETIRÉS et refaits sans fichier de plus. Fenêtres actives : W7 (M3.css-cibles-app, session_01XpNVG488FMdgJyxH4TXzqy), W4b (M3.css-divers-2, session_01XpNVG2wbiQ18ogZ2ZDgwE4), W5c (M3.css-cibles-2, session_01XpNVG3W74yJuVe3TD1qDFH).
| wagon | branche @tête | état |
|---|---|---|
| W1-team | m3/css-team-1111 @8af49d0499 | express 33a (gelée) |
| W2-planung | m3/css-planung-1111 @9e75e80e2f | express 33a (gelée) |
| W3-ma | m3/css-ma-1111 @db0d002a68 (PAS le bout ff23b4da2d) | express 33a (gelée) |
| W4-divers | m3/css-divers-1111 @9e431060ac | express 33a (gelée) |
| W5-cibles | m3/css-cibles-1111 @b26f00f934 | rendu, verdict attendu |
| W5b-cibles-modules | m3/css-cibles-modules-1111 @9cf262fa10 | rendu, verdict attendu |
| W6-fuhrpark-kw | m3/css-fuhrpark-kw-1111 @deb3c00c12 | rendu, verdict attendu |
| W4b-divers-2 | m3/css-divers-2-1111 | ouverte 04:41Z (W4 sans chunk, pour le 34) |
| W5c-cibles-2 | m3/css-cibles-2-1111 | ouverte 04:43Z (W5+W5b regroupés, 0 fichier de plus) |
| W7-cibles-app | m3/css-cibles-app-1111 (depuis 8ccb1e3112) | ouverte 04:19Z : monat .mp ; stamm .inp/.btn-addp/.btn-dark 1180 tactile |
FAIT après le train 33 : (b) jeton styles.js demandé à A (…t34q) ; (c) FAUTE ma-gold envoyée à A.chef-uniques (…anhp) ; W7 lancée ; ma-gold POSÉ par A.chef-uniques (a/chef-uniques-magold-1111 @7bbb5a99e1, 4/4 vert). Attendu : réponse jeton, verdicts W5/W5b/W6, RENDU W7.
ANCIEN plan : (a) si le 33 passe avant l'express 33a : merge de sa tête dans les têtes gelées (par moi, fenêtres archivées) + têtes au bus ; (b) demander le jeton styles.js à A : FAUTE css-divers F1–F4 + maPremium.js:126 + refonte/kommunikation.js:176 ; (c) FAUTE ma-gold (ma-app.js:738 + générateur, patch dans m3/css-ma-1111@ff23b4da2d) à A.chef-uniques.
Restes (constats, fichiers pris ou à A) : postfach ✓ (BaustellenPostfach), st-nav (StatistikBereich), ln wchip (LnManagementView), lohnmonat .mp/.chk (LohnBereich), monat .mp et stamm 1180 tactile (App.jsx), .amp-info (AuditMappe, M2), hauteur visible 44 du menu au bureau (lot :has de M3), Kraftstoff/Material (M1.zero-responsive).
