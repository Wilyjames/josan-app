# RAPPORT m3/css-styles-1111 — FAUTES styles.js (jeton A) du chantier CSS M3

Porteur : M3.chef-css (session_01XpNVG3UM9sVtFtGQVSyZx1). Branche née de la prod 33 @8ccb1e3112.

## POINT D'ARRÊT (08:00Z, 12.11) — passation à M2 (M3 …exzu)

### Fait (commits)
- 60eb0b563b — JETON A (styles.js) : F1–F4 de la FAUTE css-divers (src/styles.js, src/styles/maPremium.js, src/styles/refonte/kommunikation.js) + c-stat-08 (cibles ≥ 44 px à toutes les largeurs, src/styles.js l. 138 `.sm{…}:is(button,…):not(td *){min-height:44px;box-sizing:border-box}`). REMPLACEMENTS SEULS, aucune insertion : wc -l src/styles.js = 21440 (= 33a). Bancs rouge→vert.
- 60af5dd887 — F2 : `.fuss-fremd` prend une surface (`--flaeche-tief`) au lieu d'un jeton de texte (banc charte4b).
- e2e8eaedbb — docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md recalculé par `node scripts/v10/loi/wortlaut-abdeckung.mjs` (v10.loi ③c).
- 562023a7cc — MERGE de la 33a @bcf6e6d236 (base du 34), jamais de rebase ; seul conflit : WORTLAUT-ABDECKUNG.md, RECALCULÉ par son outil (pas édité).

### Bancs (sur 562023a7cc, par vitest sous lanceur-piège : env -u des VITE_SUPABASE_*, tentatives sortantes : 0)
- src/__tests__/css-styles-1111/c-stat-08-pouce-au-bureau-browser.test.js (vitest direct sous la garde depuis 12.11 10:10Z) + faute-css-divers-browser.test.js + 54 LECTEURS (tout *.test.js citant un fichier touché, par grep) + v10.loi + wortlaut-* : 84 fichiers, 1107/1107, VITEST code 0.
- npm run build (adresses factices) code 0 ; dist/assets 135 (prod + 1 au plus) ; dist/ supprimé après.

### État du jeton styles.js
- Jeton accordé par A pour F1–F4 + c-stat-08 ; consommé par 60eb0b563b. Aucun autre changement de styles.js en attente sur cette branche.

### En attente
- Verdict d'A.chef-train au montage du 34 (annonce bus …57bo).

### Prochaine étape
- Aucune côté code. À un « TRAIN 34 en prod » sans ce wagon : merge de la nouvelle prod (jamais rebase), rejeu des 2 bancs + lecteurs, nouvelle tête à A.chef-train.
- Toute nouvelle règle dans styles.js (ex. wagons de correction de l'audit 1111) = nouvelle FAUTE avec patch (remplacement) + banc rouge, jeton à demander à A.

### Rouges : aucun.

## 12.11 10:12Z — train 34 (A.chef-train …8mzp)
- Fusion de origin/a/train34-1112 @6d854f4771 (merge), sans conflit.
- c-stat-08 : le banc lançait le script .rouge de M1 par spawnSync, donc chromium.launch() HORS de vitest et de la garde. Il est réécrit en banc vitest direct, nommé c-stat-08-pouce-au-bureau-browser.test.js. Mesure identique : mêmes 6 commandes, 390 et 1440 px. Garde de vérité : 12 mesures.
  - Sous lanceur-sur.sh, liste d'un fichier, dist supprimé et vérifié : VERT 2/2, tentatives sortantes 0.
  - Règle 138 retirée à titre de preuve : ROUGE (4 commandes à 35 px à 1440), puis styles.js restauré (21440 lignes, inchangé).
- Contradiction avec W7 tranchée par M3.chef-css : la loi 185 l'emporte. Le témoin de W7 est réécrit, de façon déclarée, sur m3/css-cibles-app-1111.
