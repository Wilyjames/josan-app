# RAPPORT · M1.ba-16 · 12.11.2026 (reprise de M1.ba-05, arrêtée)

| # | travail | branche @ tête | état |
|---|---|---|---|
| 1 | wagon c : lignes citées | m1/ba-05-suite-1111 @739297db0a | kdiff 0 ; balayage par le piège en cours ; carte echtzeit en FAUTE à A.chef-lib (…dkcd) |
| 2 | T02 | m1/t02-1112 @ed35ae06d5 | terrain @3e5afc6c96 + prod fusionnés ; kdiff 0 ; carte l.82 dans la même FAUTE ; r34 seul : à faire |
| 3 | FAUTE audit-knopf | — | envoyée à A.chef-uniques (…tzxg), copie à A (…xwju) |
| 4 | H-MAT-VERLUST @67303e27e6 | — | pas touché (rendu, relu OUI par A.mig) |

## Bancs
- Base : prod coord/train-ecrans-5 @41e9dfc9f7 fusionnée par merge dans les deux branches.
- Navigateur : aucun. Les listes sont filtrées par browser-trans.mjs et par grep (playwright|chromium|puppeteer|executablePath|CHROME_PATH). Balayage large par le lanceur-piège de M2.
- Les 4 bancs cités par A.chef-uniques, avant réparation : kontrollen ①, liens ⑦ et w2 P04 rouges ; leser-anker vert.

## Remarques
- Les `env -u` de la consigne : sur cette machine, les variables s'appellent VITE_SUPABASE_{URL,KEY}_{STAGING,PRODUKTION}. Je les retire toutes, ainsi que les nues.
- La carte echtzeit est dans src/lib, au compte A : je ne l'ai pas écrite. Le générateur a produit 1 ligne par wagon, envoyée à A.chef-lib.

## POINT D'ARRÊT
Balayage de la suite en cours ; ensuite r34 seul sur T02, puis le balayage T02 par le piège, puis les RENDU.
