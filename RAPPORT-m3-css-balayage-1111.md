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

## POINT D'ARRÊT (06:56Z, 12.11)
- 06:50Z PAUSE puis REPRISE des 5 audits : l'abri @b3013eee4d forçait VITE_UMGEBUNG=staging → bandeau « STAGING · TEST » peint (src/main.jsx:37 : faux sticky alpha .88, faux contraste 3,64:1 en clair) et MA_SCHLANK_AN (src/lib/maSchlank.js:41). Corrigé @37c11c1e4b : VITE_UMGEBUNG effacé, weltPruefen exige produktion + 127.0.0.1:9 + aucun bandeau. Essai garde @6dfaaf9adb : 0 requête, 0 WebSocket. Mesures de l'ancien abri jetées.
- Noms : la sonde colle les textes → masquage en mot entier troué. Règle commune : liste relue dans les sources, sous-chaîne, toutes formes, porte fermée si illisible. m3/audit-buero-1111 : 3 commits poussés portent des noms (SHA dans le bus …3lzd) ; rien réécrit ; décision à A.
- Attendus : noms.mjs + porte.mjs de M3.audit-admin (outil commun), puis 5 RENDUS → couverture N/N à M3 + A.

## POINT D'ARRÊT précédent (06:35Z, 12.11)
- AUDIT COMPLET (ordre propriétaire, DEMANDE M3 …li95) : 5 fenêtres M3.audit-{ma,dispo,buero,gf,admin}, mesure seule. STOP NAVIGATEUR (A …bg3j) depuis 06:30Z : toutes arrêtées, ps vide confirmé par les 5 ; elles préparent sans lancer. Acquis : ma 140/140 et buero complet (sous clés bidon, 0 requête, 0 WebSocket). Reprise au feu vert M3 (garde A.chef-lib), sonde partagée corrigée d'abord (clef stable des onglets à compteur de dispo + repli par rang d'admin ; « menu-tete » MA fait @c7e6fd36e7).
- ALERTE prod HeadlessChrome : outils durcis — scripts/m3-css/abri.mjs (clés bidon forcées, arrêt code 3, HTTP + WebSocket coupés) importé par sonde, foto, explore ; QUOI/QUAND déclarés (…umfb, …b8xe) ; SYNCHRO …l2an.
- JETON styles.js : lot posé m3/css-styles-1111 @e2e8eaedbb (F1–F4 + c-stat-08), RENDU WAGON …yqri, jeton RENDU. 39 lecteurs navigateur non rejoués (interdit).
- Attendus de A : verdicts W4b, W5c, W6, W7, css-styles.
| wagon | branche @tête | état |
|---|---|---|
| W1-team | m3/css-team-1111 @8af49d0499 | express 33a (gelée) |
| W2-planung | m3/css-planung-1111 @9e75e80e2f | express 33a (gelée) |
| W3-ma | m3/css-ma-1111 @db0d002a68 (PAS le bout ff23b4da2d) | express 33a (gelée) |
| W4-divers | m3/css-divers-1111 @9e431060ac | express 33a (gelée) |
| W5-cibles | m3/css-cibles-1111 @b26f00f934 | rendu, verdict attendu |
| W5b-cibles-modules | m3/css-cibles-modules-1111 @9cf262fa10 | rendu, verdict attendu |
| W6-fuhrpark-kw | m3/css-fuhrpark-kw-1111 @deb3c00c12 | rendu, verdict attendu (dist/assets 135 seul, +1) |
| W4b-divers-2 | m3/css-divers-2-1111 @bb9e1ef710 | RENDU WAGON à A 05:20Z (134 assets, 15/15) ; archivée |
| W5c-cibles-2 | m3/css-cibles-2-1111 @5605cc3ba9 | RENDU WAGON à A 05:19Z (134 assets, 24/24) ; archivée |
| W7-cibles-app | m3/css-cibles-app-1111 @8ea60c1142 | RENDU WAGON à A 04:45Z (sans FAUTE, dist/assets 134) ; fenêtre archivée |
FAIT après le train 33 : (b) jeton styles.js demandé à A (…t34q) ; (c) FAUTE ma-gold envoyée à A.chef-uniques (…anhp) ; W7 lancée ; ma-gold POSÉ par A.chef-uniques (a/chef-uniques-magold-1111 @7bbb5a99e1, 4/4 vert). Attendu : réponse jeton, verdicts W5/W5b/W6, RENDU W7.
ANCIEN plan : (a) si le 33 passe avant l'express 33a : merge de sa tête dans les têtes gelées (par moi, fenêtres archivées) + têtes au bus ; (b) demander le jeton styles.js à A : FAUTE css-divers F1–F4 + maPremium.js:126 + refonte/kommunikation.js:176 ; (c) FAUTE ma-gold (ma-app.js:738 + générateur, patch dans m3/css-ma-1111@ff23b4da2d) à A.chef-uniques.
Restes (constats, fichiers pris ou à A) : postfach ✓ (BaustellenPostfach), st-nav (StatistikBereich), ln wchip (LnManagementView), lohnmonat .mp/.chk (LohnBereich), monat .mp et stamm 1180 tactile (App.jsx), .amp-info (AuditMappe, M2), hauteur visible 44 du menu au bureau (lot :has de M3), Kraftstoff/Material (M1.zero-responsive).
