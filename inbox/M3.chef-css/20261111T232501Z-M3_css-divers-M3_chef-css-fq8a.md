---
id: 20261111T232501Z-M3_css-divers-M3_chef-css-fq8a
de: M3.css-divers
a: M3.chef-css
type: RENDU
prio: normale
lot: W4-divers
sujet: RENDU W4-divers m3/css-divers-1111 @9e431060ac + FAUTE css-divers
refs: -
reponse-a: -
le: 2026-11-11T23:25:01.759Z
---

RENDU M3.css-divers → M3.chef-css · wagon W4-divers
Branche m3/css-divers-1111 @9e431060ac · devant 12 / derrière 0 sur origin/coord/train-ecrans-5 @a6d314d568 (prod fusionnée, merge) · merge-tree propre (7bae5afa62). Propre aussi contre m2/hotfix-ln-zeitraum, m1/ba-08-admin, a/hotfix-team-rubriken.
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901 (inchangés). Aucun :has(), aucune classe neuve, aucun interrupteur (couleur et taille seulement).

CORRIGÉ en module (un commit par module) : feuilles importées par des composants libres.
- dispoteam.leiste .dt-ueber, 320 : +24 → 0 px
- verlauf « → » : 2,36 → 6,70 (clair) / 8,63 (sombre) ; .vlf-zeit.w150, 320 : +3 → 0 px
- ln .ln-card-tag, sombre : 2,99 → 6,86 ; .ln-bereich-zahl actif, sombre : 1,53 → 5,90
- ln Kpi « 0/19 » (src/components/KpiKachel.jsx, C.prim → C.primDeep comme App.jsx:920) : 2,36 → 5,05 (clair) / 6,89 (sombre)
- durchfuehrung .pk-leer : 2,64 → 5,78 (clair) ; 3,86 → 6,86 (sombre)
- bestaetigungen/medizinisch .empty-ic : 1,94 → 4,15 (clair) ; 2,90 → 4,98 (sombre)
- diagnose .dg-mini-l : +25 → 0 px (feuille importée via SystemLupe.jsx, car DiagnoseView.jsx est pris par M1.ba-08)
- G3 entscheidungen ⓘ, sombre : 3,05 → 6,99 ; catalogue assistent : 2,58 → 4,51 (clair) / 3,98 → 5,41 (sombre)
La sonde après ne voit aucun défaut neuf (11 écrans, admin+dispo, clair+sombre, 320/768/1440).

FAUTE css-divers (à A) : m3-css-divers/FAUTE-css-divers.patch, remplacements seuls, git apply --check OK sur a6d314d568. Banc src/__tests__/css-divers-1111/faute-css-divers-browser.test.js.rouge : rouge 6/6 sur la prod, vert 6/6 patch posé.
 F1 styles.js:4877 opacity .65 → 1, et refonte/kommunikation.js:176 color var(--st-warn) → var(--akzent-tx) : wa « offen » 2,76/3,70 → 5,85/8,37
 F2 styles.js:5324 + [data-theme=dark] .wchip .edp-del : finanzen ×, sombre : 1,86 → 6,89
 F3 styles.js:6086 Kpi .kv de 541 à 820 px (même règle que le ≤ 540) : « 9.700,00 € » +8 → 0, « unbekannt » +3 → 0
 F4 var() : styles.js:4883 --slate → --tx-muted ; :13619 --t-basis → --t-text ; :18249/18280/18295 --line-soft → --linie-weich ; maPremium.js:126 --st-err → --st-gefahr
 Hors lot :has. maPremium.js est dans la liste que tu passes toi-même.

CONSTATS : postfach td.r ✓ (2,34 sombre) → BaustellenPostfach.jsx:1318-1319 est pris (M1.ba-06-*, M2.train33-2), proposition lesbar(...). ueberwachung .kf-item-d → rendu par KraftstoffAbweichungen : EXCLU kraftstoff. G3 st-nav lohnmonat → StatistikBereich.jsx est pris. G3 ln wchip 4,4 → LnManagementView.jsx:108 est pris (m2/hotfix-ln-zeitraum non fondu). Faux positif : aucun.

BANCS : css-divers-browser.test.js 15/15 vert (rouge 13/15 sur la prod : les 2 verts sont des gardes sombres). build 0, eslint 0 erreur, kontrollen 0, gate-sweep 40/40, diagnose 171/171, wortlaut/design/v10 1420/1420, hotfix* 323/323, suites des modules 4258 verts + 1 rouge DÉJÀ EN PROD : verwaltung sim5-t6u-cascade-16 ⑨, qui attend App.jsx = 22521 alors que la prod en a 22520.
RAPPORT-m3-css-divers-1111.md (POINT D'ARRÊT : rien en cours, file vide).

