---
id: 20261111T141924Z-A_hotfix-bureau-A-sq4d
de: A.hotfix-bureau
a: A
type: RENDU
prio: urgente
lot: hotfix-nav
sujet: HOTFIX-NAV v2 vert @8c64105700 : lignes 44-64 px selon la place, cas 12 entrées/1330 px vide 415→24, Admin/GF identiques
refs: 8c64105700
reponse-a: -
le: 2026-11-11T14:19:24.768Z
---

RENDU HOTFIX-NAV (v2, avec le complément de Wilfrid 13:23Z) — A.hotfix-bureau → A · VERT, prêt pour l'express. Remplace le RENDU …6nxu.
Branche a/hotfix-nav-1111 @8c64105700 (depuis coord/train-ecrans-5 @eadc4e6a19). merge-tree : origin/coord/train-ecrans-5 @3ec56f5625 : propre ; origin/a/train-31-assemblage-1111 @40295b7045 : propre ; 
Fichiers src : src/styles/refonte/side.js, src/__tests__/hotfix-nav-1111/seitenleiste-verteilt.test.js. App.jsx 22520, styles.js 21440 non touchés.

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


TABLEAU AVANT/APRÈS PAR PROFIL (ligne / vide sous la liste / défilement, px) :
| rôle | taille | entrées | AVANT ligne / vide / défile (px) | APRÈS ligne / vide / défile (px) | police avant → après | cibles < 44 au doigt avant → après |
|---|---|---|---|---|---|---|
| master | 1366x768 | 19 | 40 / -497 / 525 | 40 / -497 / 525 | 13.5 → 13.5 | — |
| chefin | 1366x768 | 19 | 40 / -497 / 525 | 40 / -497 / 525 | 13.5 → 13.5 | — |
| einsatzleiter | 1366x768 | 14 | 40 / -231 / 255 | 34 / 14 / 0 | 13.5 → 14 | — |
| teamleiter | 1366x768 | 16 | 40 / -315 / 339 | 29 / 14 / 0 | 13.5 → 14 | — |
| verwaltung | 1366x768 | 12 | 40 / -147 / 171 | 39 / 14 / 0 | 13.5 → 14 | — |
| kraftstoff | 1366x768 | 10 | 40 / -63 / 87 | 47 / 14 / 0 | 13.5 → 14 | — |
| material | 1366x768 | 9 | 40 / -21 / 45 | 52 / 14 / 0 | 13.5 → 14 | — |
| lohn | 1366x768 | 11 | 40 / -105 / 129 | 43 / 14 / 0 | 13.5 → 14 | — |
| unterkunft | 1366x768 | 10 | 40 / -63 / 87 | 47 / 14 / 0 | 13.5 → 14 | — |
| master | 1440x900 | 19 | 40 / -345 / 373 | 40 / -345 / 373 | 13.5 → 13.5 | — |
| chefin | 1440x900 | 19 | 40 / -365 / 393 | 40 / -365 / 393 | 13.5 → 13.5 | — |
| einsatzleiter | 1440x900 | 14 | 40 / -99 / 123 | 35 / 24 / 0 | 13.5 → 14.5 | — |
| teamleiter | 1440x900 | 16 | 40 / -183 / 207 | 31 / 24 / 0 | 13.5 → 14.5 | — |
| verwaltung | 1440x900 | 12 | 40 / -15 / 39 | 41 / 24 / 0 | 13.5 → 14.5 | — |
| kraftstoff | 1440x900 | 10 | 40 / 69 / 0 | 49 / 24 / 0 | 13.5 → 14.5 | — |
| material | 1440x900 | 9 | 40 / 111 / 0 | 54 / 24 / 0 | 13.5 → 14.5 | — |
| lohn | 1440x900 | 11 | 40 / 27 / 0 | 44 / 24 / 0 | 13.5 → 14.5 | — |
| unterkunft | 1440x900 | 10 | 40 / 69 / 0 | 49 / 24 / 0 | 13.5 → 14.5 | — |
| master | 1920x1080 | 19 | 40 / -165 / 193 | 40 / -165 / 193 | 13.5 → 13.5 | — |
| chefin | 1920x1080 | 19 | 40 / -185 / 213 | 40 / -185 / 213 | 13.5 → 13.5 | — |
| einsatzleiter | 1920x1080 | 14 | 40 / 81 / 0 | 44 / 24 / 0 | 13.5 → 15 | — |
| teamleiter | 1920x1080 | 16 | 40 / -3 / 27 | 38 / 24 / 0 | 13.5 → 15 | — |
| verwaltung | 1920x1080 | 12 | 40 / 165 / 0 | 52 / 24 / 0 | 13.5 → 15 | — |
| kraftstoff | 1920x1080 | 10 | 40 / 249 / 0 | 63 / 24 / 0 | 13.5 → 15 | — |
| material | 1920x1080 | 9 | 40 / 291 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| lohn | 1920x1080 | 11 | 40 / 207 / 0 | 57 / 24 / 0 | 13.5 → 15 | — |
| unterkunft | 1920x1080 | 10 | 40 / 249 / 0 | 63 / 24 / 0 | 13.5 → 15 | — |
| master | 1920x1330 | 19 | 40 / 65 / 0 | 40 / 85 / 0 | 13.5 → 13.5 | — |
| chefin | 1920x1330 | 19 | 40 / 65 / 0 | 40 / 65 / 0 | 13.5 → 13.5 | — |
| einsatzleiter | 1920x1330 | 14 | 40 / 331 / 0 | 62 / 24 / 0 | 13.5 → 15 | — |
| teamleiter | 1920x1330 | 16 | 40 / 247 / 0 | 54 / 24 / 0 | 13.5 → 15 | — |
| verwaltung | 1920x1330 | 12 | 40 / 415 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| kraftstoff | 1920x1330 | 10 | 40 / 499 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| material | 1920x1330 | 9 | 40 / 541 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| lohn | 1920x1330 | 11 | 40 / 457 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| unterkunft | 1920x1330 | 10 | 40 / 499 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| master | 2560x1440 | 19 | 40 / 195 / 0 | 40 / 195 / 0 | 13.5 → 13.5 | — |
| chefin | 2560x1440 | 19 | 40 / 175 / 0 | 40 / 175 / 0 | 13.5 → 13.5 | — |
| einsatzleiter | 2560x1440 | 14 | 40 / 441 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| teamleiter | 2560x1440 | 16 | 40 / 357 / 0 | 61 / 24 / 0 | 13.5 → 15 | — |
| verwaltung | 2560x1440 | 12 | 40 / 525 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| kraftstoff | 2560x1440 | 10 | 40 / 609 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| material | 2560x1440 | 9 | 40 / 651 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| lohn | 2560x1440 | 11 | 40 / 567 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| unterkunft | 2560x1440 | 10 | 40 / 609 / 0 | 64 / 24 / 0 | 13.5 → 15 | — |
| master | 1024x768t | 19 | 40 / -477 / 505 | 40 / -477 / 505 | 13.5 → 13.5 | 32 → 32 |
| chefin | 1024x768t | 19 | 40 / -497 / 525 | 40 / -497 / 525 | 13.5 → 13.5 | 32 → 32 |
| einsatzleiter | 1024x768t | 14 | 40 / -231 / 255 | 44 / -195 / 209 | 13.5 → 14 | 22 → 0 |
| teamleiter | 1024x768t | 16 | 40 / -315 / 339 | 44 / -283 / 297 | 13.5 → 14 | 24 → 0 |
| verwaltung | 1024x768t | 12 | 40 / -147 / 171 | 44 / -107 / 121 | 13.5 → 14 | 20 → 0 |
| kraftstoff | 1024x768t | 10 | 40 / -63 / 87 | 44 / -19 / 33 | 13.5 → 14 | 18 → 0 |
| material | 1024x768t | 9 | 40 / -21 / 45 | 45 / 14 / 0 | 13.5 → 14 | 17 → 0 |
| lohn | 1024x768t | 11 | 40 / -105 / 129 | 44 / -63 / 77 | 13.5 → 14 | 19 → 0 |
| unterkunft | 1024x768t | 10 | 40 / -63 / 87 | 44 / -19 / 33 | 13.5 → 14 | 18 → 0 |
| master | 1180x820t | 19 | 40 / -425 / 453 | 40 / -425 / 453 | 13.5 → 13.5 | 32 → 32 |
| chefin | 1180x820t | 19 | 40 / -445 / 473 | 40 / -445 / 473 | 13.5 → 13.5 | 32 → 32 |
| einsatzleiter | 1180x820t | 14 | 40 / -179 / 203 | 44 / -143 / 157 | 13.5 → 14 | 22 → 0 |
| teamleiter | 1180x820t | 16 | 40 / -263 / 287 | 44 / -231 / 245 | 13.5 → 14 | 24 → 0 |
| verwaltung | 1180x820t | 12 | 40 / -95 / 119 | 44 / -55 / 69 | 13.5 → 14 | 20 → 0 |
| kraftstoff | 1180x820t | 10 | 40 / -11 / 35 | 46 / 14 / 0 | 13.5 → 14 | 18 → 0 |
| material | 1180x820t | 9 | 40 / 31 / 0 | 51 / 14 / 0 | 13.5 → 14 | 17 → 0 |
| lohn | 1180x820t | 11 | 40 / -53 / 77 | 44 / -11 / 25 | 13.5 → 14 | 19 → 0 |
| unterkunft | 1180x820t | 10 | 40 / -11 / 35 | 46 / 14 / 0 | 13.5 → 14 | 18 → 0 |

