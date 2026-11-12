# RAPPORT — A.hotfix-bureau · HOTFIX-NAV (barre latérale du bureau, 11.11)

Ordre de le propriétaire (relayé par A, 13:23Z) : pour les profils autres qu'Administrator et Geschäftsführung, la barre latérale
est mal répartie (grand vide entre la liste et le pied) ; elle doit occuper sa hauteur, sans vide mort ni défilement
inutile, sans toucher au rendu Admin/GF.
Branche : a/hotfix-nav-1111 depuis origin/coord/train-ecrans-5 @eadc4e6a19.

## Correction (v3 : complément de le propriétaire 13:23Z + sonde M2 nav-hoehe) — un seul fichier d'app
`src/styles/refonte/side.js` (fin de REFONTE_SIDE_CSS). Portée `.side.no-print:not(:has(.mvs-grp))` : Admin et GF portent seuls
« Mitarbeiter-Ansicht » (`.mvs-grp`), aucune règle neuve ne les atteint. Bureau seulement (≥ 1021 px) ; tiroir ☰ inchangé.
App.jsx (22520) et styles.js (21440) non touchés.
- groupes du menu en `display:contents` : chaque entrée VISIBLE est une ligne souple de la liste (flex colonne) ;
- hauteur de ligne = place ÷ nombre d'entrées, bornée 44 px (minimum, complément de le propriétaire ; jamais plus petite que les
  40 px de la prod) à 64 px (plafond) ; au-delà du plafond l'espace se répartit entre les lignes ; « Nach Nutzung ordnen »
  reste la dernière ligne de la liste ; le pied ne bouge pas ;
- quand 44 px par entrée ne tiennent pas, la liste DÉFILE comme en prod (on ne comprime pas : décision prise après la sonde
  M2, la v1 compressait à 28-35 px) ; sous 820 px de haut logo, recherche, espacements et pied se resserrent ;
- police 13,5 → 14 / 14,5 (≥ 860 px de haut) / 15 px + icônes 20 (≥ 1000) / icônes 22 (≥ 1200) ; aucun libellé coupé ;
- au doigt (iPad paysage, pointer:coarse) : lignes, recherche, réglages du pied, Schriftart, Abmelden à 44 px.

## Mesures — HOTFIX-NAV/mesures/tableau-avant-apres.md (9 rôles × 7 tailles, chiffres par profil)
Outil HOTFIX-NAV/outils/nav.mjs (app bâtie, PGlite, comptes p-rolle-*, hors 127.0.0.1 coupé : 0 appel).
- Cas de la capture de le propriétaire (12 entrées, barre 1330 px) : vide 415 → 24 px, lignes 40 → 64 px, police 13,5 → 15.
- Vide sous la liste : 14-24 px partout où la liste tient (avant : jusqu'à 651 px à 2560×1440).
- Lignes : 44-64 px partout (avant : 40). Défilement restant (listes longues, 44 px ne tiennent pas) : Einsatzleitung 147 px
  à 1366×768 (prod 255), Teamleiter 235 (prod 339), Verwaltung 59 (171) ; à 1440×900 Einsatzleitung 127 (prod 123) et
  Teamleiter 215 (207) — quelques px de plus que la prod, prix des 44 px. Plus rien ne défile à ≥ 1330 px de haut.
- Au doigt : 0 cible < 44 px pour ces profils (avant 17-24).
- Sonde de M2 (scripts/profils-1111/nav-hoehe.rouge.mjs de m2/p-tl-f-1111, jouée telle quelle sur ce build, 15 profils ×
  1440×900 / 1280×720, référence prod 31d) : code 0, 30/30 verts (v1 : 14 rouges). JSON : HOTFIX-NAV/mesures/sonde-m2-nav-hoehe-v3.json.

## Admin / GF au pixel près
Captures PNG de la barre (master, chefin) avant/après : 13 identiques à l'octet dans le passage complet ; master 1920×1330 rejouée
isolément sur chaque build : md5 identiques (27be56c4…) — l'écart du passage long venait de l'état partagé du monde de banc.
Sonde M2 : Admin/GF identiques à la référence prod. Au doigt, Admin/GF gardent 32 cibles < 44 px : INCHANGÉ volontairement.

## Bancs (codes nus)
- `npx vitest run src/__tests__/hotfix-nav-1111` → 0 (6/6) ; feuille d'avant : 4/6 rouges.
- 272 fichiers de bancs qui lisent la feuille → 0 (3824/3824). eslint → 0.

## POINT D'ARRÊT
v3 fusionnée avec la prod 31g @90577fdbdc : sonde M2 code 0 (30/30), bancs verts, RENDU envoyé. Ouvert (décision d'A/le propriétaire) : Admin/GF au doigt ; listes longues qui défilent à ≤ 1080 px.
