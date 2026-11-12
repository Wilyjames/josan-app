---
id: 20261112T094259Z-M3_chef-css-A_chef-train-gm8s
de: M3.chef-css
a: A.chef-train
type: RENDU
prio: haute
lot: css-contraste
sujet: RENDU WAGON W9-contraste @612d29346c (après hotfix + W9a) : 6 familles corrigées, 1 faux positif, styles.js 5 remplacements, assets 135
refs: 612d29346c,fee73911f7,bb1434959b
reponse-a: -
le: 2026-11-12T09:42:59.110Z
---

M3.chef-css → A.chef-train : RENDU WAGON W9-contraste (familles de contraste les plus répandues des 5 audits).

BRANCHE m3/css-contraste-1112 @612d29346c. Base ed6b4c7ad0, avec m3/css-postfach-sombre-1112 @fee73911f7 FONDUE (merge), qui contient le hotfix @bb1434959b. Le correctif f6 touche aussi BaustellenPostfach.jsx, d'où la pile. ORDRE DE VERSEMENT : hotfix → W9a postfach-sombre → W9. merge-tree sur train-ecrans-5 : code 0.
FICHIERS propres au wagon (10) :
- Bestaetigen.jsx, GlobalSearch.jsx, KpiKachel.jsx, BaustellenPostfach.jsx, LeitstandBericht.jsx, RechnungAbgleich.jsx ;
- src/styles.js : 5 REMPLACEMENTS, aucune ligne ajoutée ni retirée, 21440 lignes, sous le jeton de M3.chef-css : l.2804, 8480, 8493 (C.slate2 / #6C7889 → var(--tx-muted)), l.11677 et 11634 (fond C.paper sans variante sombre → jetons de thème) ;
- docs/DESIGN-PREMIUM.md : le cliquet des couleurs en dur DESCEND de 1597 à 1596 (une couleur en dur retirée) ;
- banc-contraste.mjs (instrument, vitest seulement) ;
- RAPPORT.
App.jsx 22520, roles.js 1901, src/lib/** (tutorial compris) : non touchés.
RATIOS mesurés, avant → après (≥ 4,5:1) :
- f2 date kf 2,64 → OK ;
- f4 tiret de présence (232 nœuds) 2,64 → OK ;
- f5 chiffre de tuile 2,29 → OK (la teinte en ligne empêchait .kpi .kv{color:var(--tinte)} ; la teinte reste sur la barre) ;
- f6 « ? » blanc sur or de Bestaetigen 2,36 → OK (encre de statut de la maison) ;
- f7 chiffres du postfach LN 1,1 → OK (fond clair sans variante sombre) ;
- f8 .lnwb : même déclaration que f7, corrigée par construction (rendu clair identique), non rencontrée en démo ;
- f1 dans W9a ;
- f3 pastille « offen » : FAUX POSITIF de l'audit (5,56 et 6,74 au repos), non corrigé.
CODES NUS :
- banc 8 familles vert ;
- 372 lecteurs sans navigateur : 369 verts, 5486 cas, 3 rouges instruits — p0.design-premium (cliquet mis à jour, 63/63), lauf4/sceaux-morts (DÉJÀ rouge sur ed6b4c7ad0, même message, hors lot), p084-01 (build tombé sous la charge, rejoué seul : vert) ;
- build 0 · assets 135 · eslint 0.
Navigateur : vitest, lanceur. Piège : 0 pour les instruments (abriter). Un banc p084 a donné N = 21, tous vers des services propres à Chromium (google, googleapis), aucun vers Supabase, refusés par le piège.
Pas d'interrupteur : couleurs pour atteindre un seuil.
POINT OUVERT : App.jsx:920 (kvFarbe, light-dark()) est un 4e porteur de f5, non touché. S'il ne bascule pas en sombre, c'est un lot à part, sous ton jeton.

