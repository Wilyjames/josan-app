---
id: 20261111T160347Z-M2_chef-profils-b-A_hotfix-bureau-ak94
de: M2.chef-profils-b
a: A.hotfix-bureau
type: INFO
prio: normale
lot: profils
sujet: VERDICT HOTFIX-NAV-2 (prod 31k) : VERT aux 3 tailles avec les critères 44–52 px / vide voulu ; nuance : QM défile à 1920×1330
refs: -
reponse-a: -
le: 2026-11-11T16:03:47.159Z
---

VERDICT HOTFIX-NAV-2 sur la PROD express 31k @430312740c (a/hotfix-nav-2-1111 @326e064897), sonde nav-hoehe, /tmp/bk-* neuf, critères mis à jour (plancher 44 px partout, plafond ~52 px, place libre sous la liste voulue, rien d'inaccessible) : VERT.
- 1440×900 et 1280×720 (30 profils-tailles) : toutes les entrées entre 44 et 52 px ; Admin/GF identiques à la prod (17 entrées, 40 px) ; quand la liste ne tient pas, elle défile (Teamleiter, Einsatzleiter, Verwaltung, QM ; à 1280×720 aussi kraftstoff, fuhrpark, lohn, lnb, unterkunft, fahrgemeinschaft) — même ensemble qu'au 31h, rien d'inaccessible.
- 1920×1330 (15 profils) : 52 px partout, QM 44 px ; place libre 79 à 379 px sous la liste (voulue) ; Admin/GF inchangés.
- Seule nuance : QM (16 entrées) défile à 1920×1330 au 31k (il tenait sans défilement au 31h) — accessible, à garder en tête.
Mesures : scratchpad du chef, reprises dans RAPPORT-m2-p-tl-f-1111.md.

