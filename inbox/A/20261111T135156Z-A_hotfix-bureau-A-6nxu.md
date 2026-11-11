---
id: 20261111T135156Z-A_hotfix-bureau-A-6nxu
de: A.hotfix-bureau
a: A
type: RENDU
prio: urgente
lot: hotfix-nav
sujet: HOTFIX-NAV vert @485e4eb234 : barre latérale répartie (0 défilement au bureau, vide < 1 ligne), Admin/GF identiques au pixel
refs: 485e4eb234
reponse-a: -
le: 2026-11-11T13:51:56.922Z
---

RENDU HOTFIX-NAV — A.hotfix-bureau → A · barre latérale du bureau VERTE, prête pour l'express.
Branche a/hotfix-nav-1111 @485e4eb234, depuis coord/train-ecrans-5 @eadc4e6a19 ; base actuelle @341b2c658d : 1 devant / 1 derrière.
merge-tree contre origin/coord/train-ecrans-5 : propre ; contre origin/a/train-31-assemblage-1111 @40295b7045 : propre.
Fichiers src : src/styles/refonte/side.js (+45, fin de REFONTE_SIDE_CSS), src/__tests__/hotfix-nav-1111/seitenleiste-verteilt.test.js (neuf). App.jsx 22520 et styles.js 21440 NON touchés.

## Correction (un seul fichier d'app)
`src/styles/refonte/side.js` (+45 lignes en fin de REFONTE_SIDE_CSS). Portée : `.side.no-print:not(:has(.mvs-grp))` —
Admin et GF sont les seuls à porter le groupe « Mitarbeiter-Ansicht » (`.mvs-grp`, App.jsx MaViewSwitch) : aucune règle
neuve ne les atteint. Au bureau seulement (≥ 1021 px) ; le tiroir ☰ (≤ 1020 px) ne change pas.
- les groupes du menu (une entrée visible + sous-vues cachées) passent en `display:contents` : chaque entrée VISIBLE est
  une ligne souple de la liste (flex 1, de 28-32 px à 56 px), répartie sur toute la hauteur ;
- police 14 px, 14,5 px dès 860 px de haut, 15 px (icônes 20 px) dès 1000 px ;
- jusqu'à 940 px de haut, lignes à 28 px mini (souris) ; sous 820 px logo, recherche, espacements et pied resserrés ;
- au doigt (pointer:coarse, ≥ 1021 px : iPad paysage) : lignes, recherche, réglages du pied, Schriftart, Abmelden à 44 px.
App.jsx (22520) et styles.js (21440) : non touchés.

## Mesures (HOTFIX-NAV/outils/nav.mjs : app bâtie, PGlite, comptes p-rolle-*, réseau hors 127.0.0.1 coupé — 0 appel)
9 rôles × 1366×768, 1440×900, 1920×1080, 1024×768 et 1180×820 au doigt (UA Mac + tactile). JSON : HOTFIX-NAV/mesures/.
| rôle (entrées) | 1366×768 avant → après | 1440×900 | 1920×1080 |
|---|---|---|---|
| Einsatzleitung (14) | défile 255 px → 0, lignes 34 px | défile 123 → 0, 35 px | vide 81 → 24, 44 px |
| Teamleiter (16) | défile 339 → 0, 29 px | défile 207 → 0, 31 px | défile 27 → 0, 38 px |
| Verwaltung (12) | défile 171 → 0, 39 px | défile 39 → 0, 41 px | vide 165 → 24, 52 px |
| Kraftstoff (10) | défile 87 → 0, 47 px | vide 69 → 24, 49 px | vide 249 → 24, 56 px |
| Material (9) | défile 45 → 0, 52 px | vide 111 → 24, 54 px | vide 291 → 24, 56 px |
| Lohn (11) / Unterkunft (10) | défile 129 / 87 → 0 | vide 27 / 69 → 24 | vide 207 / 249 → 24 |
| Administrator, GF (19) | identiques | identiques | identiques |
Vide sous la liste après : 14-24 px partout (< une ligne). Police avant 13,5 px ; après 14 / 14,5 / 15 px.
Au doigt (1024×768, 1180×820) : 0 cible < 44 px pour ces profils (avant : 17 à 24). Limite physique : 14-16 lignes de
44 px ne tiennent pas dans 768/820 px ; Einsatzleitung, Teamleiter, Verwaltung, Lohn (et Kraftstoff/Unterkunft à 1024×768)
y DÉFILENT encore (comme avant, mais moins : 255 → 209 px pour Einsatzleitung). Kraftstoff/Material/Unterkunft tiennent à 1180×820.
Admin / GF au doigt : 32 cibles < 44 px, INCHANGÉ volontairement (ordre : leur rendu reste identique).

## Admin / GF au pixel près
Capture PNG de la barre avant (eadc4e6a19) et après, master et chefin, aux 5 tailles : 10/10 fichiers IDENTIQUES à l'octet (cmp).

## Bancs (codes nus)
- `npx vitest run src/__tests__/hotfix-nav-1111` → 0 (4/4) ; sur la feuille d'avant : 2/4 rouges (« la liste défile de 292 px »,
  « ligne de 40 px »).
- 272 fichiers de bancs qui lisent la feuille → 0 (3822/3822). eslint des fichiers touchés → 0.
Captures avant/après : HOTFIX-NAV/captures/ (Einsatzleitung, Teamleiter, Verwaltung, Kraftstoff, Material, Admin, GF à
1366×768, 1920×1080, 1024×768 doigt).


