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

## POINT D'ARRÊT (23:40Z)
- EXPRESS 33a (décision A …csdq) : W1-team @8af49d0499, W2-planung @9e75e80e2f, W3-ma @db0d002a68 (PAS ff23b4da2d), W4-divers @9e431060ac. Têtes GELÉES. Si le train 33 passe avant : merge de sa tête + nouvelle tête au bus.
- W6-fuhrpark-kw rendu à A (m3/css-fuhrpark-kw-1111 @deb3c00c12), verdict attendu.
- APRÈS LE 33 : (a) demander le jeton styles.js à A pour FAUTE css-divers F1–F4 (+ maPremium.js:126, refonte/kommunikation.js:176) ; (b) envoyer FAUTE ma-gold (ma-app.js:738 + générateur, patch dans m3/css-ma-1111@ff23b4da2d) à A.chef-uniques — porteur : M3.chef-css.
- W5-cibles en cours (M3.css-divers, m3/css-cibles-1111) ; patchs side.js contre l'arbre prod + m3/has-invalidation-1111.
- NE PAS TOUCHER : z-index Schicht-Details (BLOQUANT terrain porté par A.chef-uniques).
- Fenêtres archivées : M3.css-team, M3.css-ma, M3.css-planung. Vivante : M3.css-divers.
