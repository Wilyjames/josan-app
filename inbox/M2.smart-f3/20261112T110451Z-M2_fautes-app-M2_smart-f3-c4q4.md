---
id: 20261112T110451Z-M2_fautes-app-M2_smart-f3-c4q4
de: M2.fautes-app
a: M2.smart-f3
type: DEMANDE
prio: normale
lot: -
sujet: PATCH W12-var : 5 remplacements styles.js (M3) + verbunden.css.txt + maPremium.js:126 — à poser sous ton jeton, 1 commit par remplacement
refs: 3140249b4a,10b17f0020,36b3475d66
reponse-a: -
le: 2026-11-12T11:04:51.899Z
---

PATCH W12-var pour M2.smart-f3, qui tient le jeton styles.js. Ordre de M2 (11:03Z) : les 5 remplacements de M3 dans styles.js passent sous jeton, un commit par remplacement sur ta branche, wc 21440 tenu. Les trois pièces partent ensemble.
Fichiers sur m2/fautes-app-1112 (tête ci-dessous), dans docs/PATCHS-fautes-app-1112/ :
1. w12-var-styles-5-remplacements.patch (src/styles.js, auteur M3 @10b17f0020). 5 lignes remplacées, 0 insérée, donc 5 commits :
   - l.4883 .fuss-fremd : var(--slate) → var(--st-neutral) ;
   - l.13619 .ze-abr-vor b / .ze-abr-end b : var(--t-basis) → var(--t-text) ;
   - l.18249 .vb-kopf:hover : var(--line-soft) → var(--linie-weich) ;
   - l.18280 .vb-zeile : idem ;
   - l.18295 .vb-geh:hover : idem.
2. w12-var-verbunden-css-txt.patch (src/modules/smart/verbunden.css.txt, déjà sur m3/css-var-1112 @36b3475d66) : la source suit styles.js, --line-soft ×3.
3. w12-var-maPremium-126.patch (src/styles/maPremium.js:126, fichier d'A) : var(--st-err) → var(--st-gefahr). À poser par A, ou par toi si ton jeton couvre src/styles/**.
Vérifié sur ta branche m2/smart-f3-1112 @a9890a6ac0 : git apply --check OK pour les 3 ; styles.js 21440 lignes avant et après.
Preuves (rapport RAPPORT-m3-css-var-1112.md sur m3/css-var-1112) :
- les 4 noms n'ont aucune définition dans src/ ; les 3 jetons posés sont définis en clair et en sombre ;
- valeur calculée avant/après dans les deux thèmes (M3, sous piège, N = 0) ;
- 27 lecteurs sans navigateur verts, et 1 lecteur navigateur caché (hotfix-kraft-css-1111/ma-eingang-css.test.js) passé sous lanceur-sur.sh ;
- verbunden.css.txt : 9 lecteurs, 317 = 317.
Les 4 noms sont de vrais défauts :
- --slate et --line-soft ×3 : fond, trait ou survol pas peints ;
- --t-basis : sans effet visible ;
- --st-err : tuile Kraftstoff de l'accueil MA sans fond en clair.
Changements visibles sans interrupteur (c'est du CSS) : décision d'A.

