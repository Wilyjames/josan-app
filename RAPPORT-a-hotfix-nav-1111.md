# RAPPORT — A.hotfix-bureau · HOTFIX-NAV (barre latérale du bureau, 11.11)

Ordre de Wilfrid (relayé par A, 13:23Z) : pour les profils autres qu'Administrator et Geschäftsführung, la barre latérale
est mal répartie (grand vide entre la liste et le pied) ; elle doit occuper sa hauteur, sans vide mort ni défilement
inutile, sans toucher au rendu Admin/GF.
Branche : a/hotfix-nav-1111 depuis origin/coord/train-ecrans-5 @eadc4e6a19.

## Correction (un seul fichier d'app) — avec le complément de Wilfrid (2e capture, 13:23Z)
`src/styles/refonte/side.js` (fin de REFONTE_SIDE_CSS). Portée : `.side.no-print:not(:has(.mvs-grp))` — Admin et GF sont
les seuls à porter « Mitarbeiter-Ansicht » (`.mvs-grp`) : aucune règle neuve ne les atteint. Bureau seulement (≥ 1021 px) ;
le tiroir ☰ (≤ 1020 px) ne change pas. App.jsx (22520) et styles.js (21440) non touchés.
- les groupes du menu (une entrée visible + sous-vues cachées) passent en `display:contents` : chaque entrée VISIBLE est une
  ligne souple de la liste (flex colonne) ; hauteur de ligne = place disponible ÷ nombre d'entrées, bornée :
  plafond 64 px (pas de boutons géants) ; minimum 44 px dès 1200 px de haut, 32 px en dessous, 28 px sous 940 px (sinon
  14-16 entrées défileraient à 768/900/1080) ;
- au-delà du plafond, l'espace restant se RÉPARTIT entre les lignes ; « Nach Nutzung ordnen » reste la dernière ligne de la
  liste ; le pied ne bouge pas ;
- police 13,5 → 14 px, 14,5 px dès 860 px de haut, 15 px (icônes 20) dès 1000, icônes 22 px dès 1200 (16 px coupait
  « Verwaltung & System » : resté à 15) ; aucun libellé coupé (sonde) ;
- sous 820 px de haut, logo, recherche, espacements et pied se resserrent ;
- au doigt (pointer:coarse, iPad paysage) : lignes, recherche, réglages du pied, Schriftart, Abmelden à 44 px.

## Mesures — tableau complet : HOTFIX-NAV/mesures/tableau-avant-apres.md (9 rôles × 7 tailles)
Outil HOTFIX-NAV/outils/nav.mjs : app bâtie, PGlite, comptes p-rolle-*, réseau hors 127.0.0.1 coupé (0 appel).
Cas de la capture (12 entrées, barre de 1330 px, Verwaltung) : vide sous la liste 415 → 24 px, lignes 40 → 64 px, police 13,5 → 15.
Bureau, tous profils hors Admin/GF, à 1366×768, 1440×900, 1920×1080, 1920×1330, 2560×1440 : la liste ne défile plus
(avant : jusqu'à 339 px), vide sous la liste 14-24 px partout (avant : jusqu'à 651 px).
Au doigt (1024×768, 1180×820) : 0 cible < 44 px pour ces profils (avant 17-24). Limite physique : 14-16 lignes de 44 px ne
tiennent pas dans 768/820 px — Einsatzleitung, Teamleiter, Verwaltung, Lohn y défilent encore (moins qu'avant).

## Admin / GF au pixel près
Captures PNG de la barre, master et chefin, 7 tailles : 13/14 identiques à l'octet dans le passage complet ; la 14e (master
1920×1330) différait par l'état partagé du monde de banc au fil du passage (vide 65 vs 85 px, données) — rejouée isolément
deux fois sur chaque build : 4/4 identiques (md5 27be56c4…), captures « -isole » jointes. Aucune règle neuve ne cible .mvs-grp.
Au doigt, Admin/GF gardent 32 cibles < 44 px dans la barre : INCHANGÉ volontairement (ordre : rendu identique).

## Bancs (codes nus)
- `npx vitest run src/__tests__/hotfix-nav-1111` → 0 (5/5) ; sur la feuille d'avant : 3/5 rouges (« la liste défile de 292 px »,
  « ligne de 40 px », « expected 40 ≥ 44 » pour le cas 12 entrées / 1330 px).
- 272 fichiers de bancs qui lisent la feuille → 0 (3823/3823). eslint fichiers touchés → 0.

## POINT D'ARRÊT
Vert, poussé, RENDU envoyé. Ouvert (décision d'A/Wilfrid) : Admin/GF au doigt.
