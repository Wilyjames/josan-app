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

## POINT D'ARRÊT (22:40Z)
Balayage v2 poussé. Fenêtres ouvertes 22:37–22:39Z : M3.css-team, M3.css-planung, M3.css-ma, M3.css-divers (annuaire au bus → M3). Constats exclus envoyés à A et M1. Prochain pas : relire leurs rendus, RENDU WAGON à A ; W5-cibles (menu, App.jsx/styles.js) à ouvrir quand une fenêtre se libère.
