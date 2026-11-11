# RAPPORT m2/p-gf-f-1111 — M2.p-gf-f (Geschäftsführung / Admin, axe F = fonction + CSS) — chef M2.chef-profils-b

## Fait
- Branche depuis la candidate du train 30 @2a8b95bc09. Aucun fichier de l'app touché (seulement scripts/profils-1111/gf-f-*, docs/PROFILS-1111/).
- Harnais local (build de prod, monde de banc PGlite, Chromium, réseau coupé hors 127.0.0.1) : `scripts/profils-1111/gf-f-lib.mjs`.
- Balayage CSS de chaque écran du menu, 2 rôles × 3 tailles : chefin (Geschäftsführung) 66 écrans, master (Administrator) 67 écrans,
  à 390 / 820 / 1440 = 399 ouvertures. Relevé : `docs/PROFILS-1111/mesures/gf-f-balayage.json`.
- Détail par écran : `docs/PROFILS-1111/gf-f.md`.

## Fautes
| n° | gravité | fichier | destinataire | id du message | état |
|---|---|---|---|---|---|
| PR-gf-f-01 | MAJEUR (téléphone) | src/styles.js:4386-4389 (+541, 151, 155, 156, 1126 …) | A.u-styles | 20261111T040941Z-M2_p-gf-f-A_u-styles-urlk | **01 = PR-tl-f-01** (fiche de référence chez A.u-styles) ; attend VERDICT |
| PR-gf-f-02 | mineur | src/modules/statistik/components/LohnkostenAblage.jsx:67,80 | M1.c-stat | 20261111T040952Z-M2_p-gf-f-M1_c-stat-73td | routée ; attend VERDICT |
| PR-gf-f-03 | mineur | src/styles.js:3337, 2888, 5060 | A.u-styles | 20261111T040957Z-M2_p-gf-f-A_u-styles-524x | **03 = PR-tl-f-02** (fiche de référence chez A.u-styles) ; attend VERDICT |

Doubles au chef : 20261111T040950Z-…-f9nw (01), 20261111T040955Z-…-5h48 (02), 20261111T040959Z-…-raxe (03).
PR-verw-f-01 = PR-gf-f-01 (message 20261111T041247Z-M2_p-verw-f-A_u-styles-habs).

Trouvées 3 · routées 3 · corrigées 0 · prouvées 0 · restantes 3.

## Chiffres « avant » (candidate train 30 @2a8b95bc09)
| mesure | 390 | 820 | 1440 |
|---|---|---|---|
| écrans ouverts chefin / master | 66 / 67 | 66 / 67 | 66 / 67 |
| débordement horizontal de page | 0 | 0 | 0 |
| éléments hors écran | 0 | 0 | 0 |
| tableaux larges sans cadre qui défile | 0 | 0 | 0 |
| champs < 16 px (chefin) | 216 / 375 | — | — |

Console : `POST /functions/v1/admin-accounts 404` (stamm, konto) et `rpc/app_speicher_statistik 400` (diagnose, master) = limites du double
(pas de fonction Edge, RPC absente du monde de banc) — pas des fautes de l'app.

## Bancs (codes nus)
- `TZ=UTC node scripts/profils-1111/gf-f-01-champs-16px.rouge.mjs` → **1** (rouge voulu PR-gf-f-01).
- `TZ=UTC node scripts/profils-1111/gf-f-css.rouge.mjs` → **1** (rouges voulus PR-gf-f-02, PR-gf-f-03).
- `TZ=UTC node scripts/profils-1111/gf-f-balayage.mjs --rolle chefin --taille 390` → **0** (mesure, pas banc).

## Décisions prises seul (PROTOCOLE §5)
- Cibles < 44 px à 1440 : non comptées (souris) ; à 390 et 820 : comptées (Wortlaut clause 185, l.4037).
- Kommunikation › Team : hors poste (M2.hotfix-team-css).

## POINT D'ARRÊT
Balayage CSS fait aux 3 tailles ; 3 fautes routées ; rapport écrit. Suite : passage 1 de fonction sur les écrans du poste (voir gf-f.md).
