# PLAN-5B — rattrapage TROUS §B, 2e moitié (36 branches, de m1/ba-12-nach32-train35-1112 à la fin)

Références : PROD = origin/coord/train-ecrans-5 @86cba9abef ; 39 = origin/a/train39b-1113 @536a7f2678.
Lecture seule. Passe 1 (boucle shell, brute : /tmp/claude-0/-home-user-josan-app/650e19a6-a0cb-5dcc-b172-ea896d88bdda/scratchpad/plan/b5-scan.txt) :
- `git rev-parse origin/<b>` : les 36 existent.
- `git merge-base --is-ancestor origin/<b> PROD` / `… 39` : aucune n'est ancêtre, ni de la prod ni du 39.
- MB=`git merge-base origin/<b> PROD` ; `git diff --stat MB origin/<b> -- src supabase public` (hors dossiers `__tests__`) : 7 branches seulement portent du code d'app. Je les ai lues une par une.

## Bilan
| verdict | nombre |
|---|---|
| BRANCHE ABSENTE | 0 |
| DÉJÀ EN PROD | 1 |
| DÉJÀ AU 39 | 5 |
| COPIE d'un item déjà planifié | 1 |
| SANS CODE D'APP | 29 |
| À AJOUTER AU PROGRAMME | 0 |
| **total** | **36** |

## Tableau (une ligne par branche)
| # | branche @sha | verdict | preuve |
|---|---|---|---|
| 1 | m1/ba-12-nach32-train35-1112 @f5fe6a1d01 | SANS CODE D'APP | diff MB..b : 1 fichier, 1 ligne, sous src/__tests__ seulement |
| 2 | m1/ba-14-p099-garde-1112 @1aa972480c | SANS CODE D'APP | 5 fichiers : RAPPORT-m1-ba-14-p099-1112.md + src/__tests__ ; rien sous src hors tests, supabase, public |
| 3 | m1/ba-14-p099b-garde-1112 @395868530f | SANS CODE D'APP | 4 fichiers : RAPPORT-…-p099b + src/__tests__ |
| 4 | m1/ba-15-g20-1112 @9329e34740 | SANS CODE D'APP | 2 fichiers : docs/schalter + src/__tests__ |
| 5 | m1/ba-15-t48-train35-1112 @b32f4dc35f | DÉJÀ AU 39 | ses 2 fichiers d'app sont au 39 : `git grep '"bautagebuch:"' origin/a/train39b-1113 -- src/modules/diagnose/sammler.js` → l.69 ; `function roh(k)` → src/modules/bautagebuch/repository.js:41 ; `const ortK` → l.78. Absent de la prod. Déjà noté dépassé par PLAN-3 P01 / PLAN-4 PN-12 (T48 au 39). |
| 6 | m2/a2-droits-a8-1114 @332ede1036 | DÉJÀ AU 39 | `git merge-base origin/m2/a2-droits-a8-1114 origin/a/train39b-1113` = d420a94717 (dans le 39) ; au-dessus, 2 commits seulement : `git diff --stat d420a94717 origin/m2/a2-droits-a8-1114` → src/__tests__/allumage-37-rendu/ (2 fichiers de banc). Les 275 fichiers vus contre la prod sont le contenu du 39 (migrations 432770–432960 dans `git ls-tree origin/a/train39b-1113 supabase/migrations`). |
| 7 | m2/audit-flotte-1111 @d5cf330308 | SANS CODE D'APP | 16 fichiers : docs/AUDIT-1111 + src/__tests__ |
| 8 | m2/audit-komm-1111 @f7685f92f8 | SANS CODE D'APP | 5 fichiers, tous `src/modules/{dispoteam,notifications}/__tests__/*.rouge.test.js` (bancs rouges d'audit) |
| 9 | m2/audit-lohn-1111 @690f24e74d | SANS CODE D'APP | 29 fichiers, tous `src/modules/lohn/__tests__/audit-1111/*.rouge.test.js` |
| 10 | m2/audit-material-1111 @e3a196db6e | SANS CODE D'APP | 5 fichiers, tous `src/modules/material/__tests__/*.rouge.test.js` |
| 11 | m2/audit-plan-1111 @989609fa9b | SANS CODE D'APP | 13 fichiers : docs/AUDIT-1111 + src/__tests__ |
| 12 | m2/audit-transverse-1111 @5dfc9a1499 | SANS CODE D'APP | 15 fichiers : docs/AUDIT-1111 + src/__tests__ |
| 13 | m2/audit-unterkunft-projekte-1111 @5ae670b4f1 | SANS CODE D'APP | 18 fichiers : docs/AUDIT-1111 + src/__tests__ |
| 14 | m2/audit-verwaltung-1111 @e2ca7ac630 | SANS CODE D'APP | 20 fichiers : docs/AUDIT-1111 + src/__tests__ |
| 15 | m2/chef-preuves-1111 @e0ac9fd333 | SANS CODE D'APP | 29 fichiers : CONSIGNE/RAPPORT/RELEVE .md, docs/PREUVES-1111, docs/mesures, src/__tests__ |
| 16 | m2/chef-profils-2-1111 @595b8e2a80 | SANS CODE D'APP | 48 fichiers : outils-chef-profils/ (42), docs (3), scripts (2), RELEVE (1) |
| 17 | m2/css-wm-tage-leiste-1112 @61db1181ed | SANS CODE D'APP | 2 fichiers : RAPPORT + docs/patches/css-wm-tage-leiste-1112.patch. Le rapport dit « LOT RETIRÉ — NE PAS POSER le PATCH » : la règle sombre `.wm-tage-leiste` existe déjà dans styles.js. Rien à reprendre. |
| 18 | m2/fix-ein-tage-date-1111 @44d6c23ebc | SANS CODE D'APP | 2 fichiers sous src/__tests__ |
| 19 | m2/fix-harnais-p011-p081-1111 @9570ac819f | SANS CODE D'APP | 4 fichiers sous src/__tests__ |
| 20 | m2/fix-link-kopieren-garde-1111 @7636e6a0a4 | SANS CODE D'APP | 1 fichier sous src/__tests__ |
| 21 | m2/fix-p021-build-env-1111 @1b8a02e6f6 | SANS CODE D'APP | 2 fichiers sous src/__tests__ |
| 22 | m2/fix-p085-push-premisse-1111 @5420a76a6e | SANS CODE D'APP | 1 fichier sous src/__tests__ |
| 23 | m2/fuehrerschein-maske-1112 @132839665b | DÉJÀ EN PROD (par sa version suivante) | apporte 20261112431500 (masque du numéro de permis dans la part « dispo », jamais posée). La prod porte sa remplaçante : `git show origin/coord/train-ecrans-5:supabase/migrations/20261113432600_m2_fuhrpark_fuehrerschein_tl_el_v4.sql` l.5-7 « v4 … de 20261112431500 v3 … la même règle couvre les cinq profils qui ne lisent que la part « dispo » », l.36 « app_state_fuhrpark_dispo_sicht : la valeur avec fuehrerscheine[*].nummer ». Ne pas poser 431500 (doublon). |
| 24 | m2/koepfe-direkt-1112 @01aaed3445 | COPIE de PLAN-2-DROITS-SERVEUR.md §5 (abandonnés), ligne « koepfe-direkt (431370) : vérifier, puis reprendre seulement si s-noms37 ne couvre pas » | ni en prod ni au 39 (`git grep dokumente_ma_wurzeln_kopfzeilen` vide sur les deux). Point à ajouter à cette ligne de PLAN-2 : le corps de dokumente_ma_koepfe_lesen repris par 431370 vient de 20261103171000 ; la prod l'a changé depuis (432390, 432400). Poser 431370 tel quel écraserait ces deux migrations : si reprise, réécriture sur 432400 et nouveau numéro ≥ 433200. |
| 25 | m2/outil-nz0r-1112 @acfb64d932 | SANS CODE D'APP | 3 fichiers sous src/__tests__ |
| 26 | m2/p-dispo-f-1111 @3349747494 | SANS CODE D'APP | 10 fichiers : RAPPORT, docs/PROFILS-1111, scripts/profils-1111, src/__tests__ |
| 27 | m2/p-off-l-1111 @48a7c3a503 | SANS CODE D'APP | 20 fichiers : RAPPORT, docs/PROFILS-1111, scripts/profils-1111, src/__tests__ |
| 28 | m2/p-off-l-1112 @135cc50cde | SANS CODE D'APP | même contenu que p-off-l-1111 (20 fichiers, 7783 lignes, mêmes dossiers) |
| 29 | m2/q6-je-konto-1112 @6602f2f88d | DÉJÀ AU 39 | version plus ancienne (migration 20261112420700) de Q6, déjà au 39 sous 20261113432720_m2_rechte_je_konto.sql (`git ls-tree origin/a/train39b-1113 supabase/migrations`). Code : src/modules/rechte/RechteJeKonto.jsx présent au 39 (absent en prod) ; `jeKontoFreigabe` → BaustellenAdressenPanel.jsx:102,120 ; `setJeKontoSchalterLeser` → baustellenAdressen.js:83 au 39. = PLAN-2 A1. |
| 30 | m2/reste-partiel-1112 @9f8c840a07 | SANS CODE D'APP | 8 fichiers, tous `src/modules/*/__tests__/reste-b*.test.js` |
| 31 | m2/s-wagons37b-1113 @ca94bc5303 | DÉJÀ AU 39 | kommRahmen.css : les 2 règles `.km-kopfzahl:not(.urg)` → origin/a/train39b-1113:src/modules/dispoteam/komm/kommRahmen.css:273-274 ; `git diff origin/m2/s-wagons37b-1113 origin/a/train39b-1113 -- src/modules/kraftstoff/schaetzLauf.js src/modules/kraftstoff/schaetzQuellen.js` vide (absents en prod). Les reverts T40 v2 / verw-c / T18 de cette branche sont suivis par PLAN-4 KS-06 et PLAN-2 (T18 au 39). |
| 32 | m2/schalter-fiches-1112 @4731af432d | SANS CODE D'APP | 44 fichiers : docs/schalter + src/__tests__ |
| 33 | m2/verw-c-konflikt-1112 @4f4ac58698 | DÉJÀ AU 39 | baustellenQr.js identique au 39 (diff vide) ; `materialFassungPruefen/Weiter/An` → origin/a/train39b-1113:src/modules/material/repository.js:806,844,3645-3649 ; `fahrzeugFassungPruefen/Weiter` → fuhrpark/repository.js:270,2087-2092. Déjà jugé par PLAN-4 §abandonnés « m2/verw-c-konflikt : ne pas reprendre, verw-c au 39 ». |
| 34 | m2/wagon-p050-konto-1111 @c793b72154 | SANS CODE D'APP | 1 fichier sous src/__tests__ |
| 35 | m2/zero-p081-1-banc-1111 @f1995cec90 | SANS CODE D'APP | 2 fichiers sous src/__tests__ |
| 36 | m2/zero-preuve-gf-c-12-profils-1111 @c75b18c86d | SANS CODE D'APP | 2 fichiers : docs/schalter + src/__tests__ |

Commande de preuve pour toutes les lignes « SANS CODE D'APP » :
`MB=$(git merge-base origin/<b> origin/coord/train-ecrans-5); git diff --name-only $MB origin/<b> | cut -d/ -f1-2 | sort -u` : aucun chemin sous src/ hors `__tests__`, ni supabase/, ni public/.

## À AJOUTER AU PROGRAMME
Aucune. Les seuls points à reporter dans des plans existants :
- PLAN-2 §5, ligne koepfe-direkt : ajouter « 431370 est bâtie sur l'ancien corps (20261103171000) ; la prod a 432390/432400 ; réécrire avant toute pose ».
- Les bancs rouges d'audit (lignes 8, 9, 10, 30) ne contiennent aucun correctif. Les défauts qu'ils décrivent sont suivis par les ORDRES-LOT-*.
