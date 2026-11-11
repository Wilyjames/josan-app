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

## POINT D'ARRÊT (23:30Z)
- W1-team rendu à A (m3/css-team-1111 @8af49d0499) ; fenêtre archivée.
- W2-planung (@9e75e80e2f) et W3-ma (@db0d002a68) ACCEPTÉS par A : express 33a, têtes gelées.
- W4-divers rendu + FAUTE styles.js/kommunikation.js à A (m3/css-divers-1111 @9e431060ac) ; maPremium.js:126 passé à M3.
- W6-fuhrpark-kw en cours (M3.css-planung, m3/css-fuhrpark-kw-1111).
- W5-cibles en cours (M3.css-divers, m3/css-cibles-1111), base DEFAUTS-v3-clair.md (112 cibles réelles).
- FAUTE ma bouton or (m3/css-ma-faute-1111) en préparation (M3.css-ma) pour le jeton :has de M3.
- Sonde : zone ::before/::after comptée (84493cf78f).
