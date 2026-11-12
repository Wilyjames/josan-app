# RAPPORT · M1.ba-16 · 12.11.2026 (reprise de M1.ba-05, arrêtée)

| # | travail | branche @ tête | état |
|---|---|---|---|
| 1 | wagon c : lignes citées | m1/ba-05-suite-1111 | RENDU à A.chef-uniques ; kontrollen, leser-anker(-poser), liens, w2 VERTS ; carte régénérée (OUI A.chef-lib …j8rk) |
| 2 | T02 | m1/t02-1112 @03f8b15442 | RENDU à A avec BLOCAGE (…w55m) : liens ⑧, porte neuve schadenMelden, chaîne Gate Sweep ; c-eventlog ⑤ attendu ; r34 seul vert (charge) |
| 3 | FAUTE audit-knopf | — | DOUBLON selon A.chef-uniques (…4uwo) : déjà corrigée par a/u-app1-zero-rouge @002af712a6 (train 34) |
| 4 | H-MAT-VERLUST @67303e27e6 | — | pas touché (rendu, relu OUI par A.mig) |

## Bancs
- Base : prod coord/train-ecrans-5 @41e9dfc9f7 fusionnée par merge dans les deux branches.
- Navigateur : aucun. Les listes sont filtrées par browser-trans.mjs et par grep (playwright|chromium|puppeteer|executablePath|CHROME_PATH). Balayage large par le lanceur-piège de M2.
- Les 4 bancs cités par A.chef-uniques, avant réparation : kontrollen ①, liens ⑦ et w2 P04 rouges ; leser-anker vert.

## Remarques
- Les `env -u` de la consigne : sur cette machine, les variables s'appellent VITE_SUPABASE_{URL,KEY}_{STAGING,PRODUKTION}. Je les retire toutes, ainsi que les nues.
- La carte echtzeit est dans src/lib, au compte A : je ne l'ai pas écrite. Le générateur a produit 1 ligne par wagon, envoyée à A.chef-lib.

## Balayages (lanceur-piège, tentatives sortantes : 0)
- suite : 740 fichiers, 8496 verts, 4 rouges. Ce sont gs0-d1 ② et sceaux-morts ② (préexistants sur la prod), plus leser-anker-poser ⑬ et w2 (réparés depuis). Rejeu : 90/91, puis 19 fichiers / 151 verts.
- T02 : 425 fichiers, 4759 verts, 8 rouges, rangés dans le RENDU. Rejeu : 97/99, restent c-eventlog ⑤ (attendu) et liens ⑧ (BLOQUÉ).

## POINT D'ARRÊT
- Wagon c : VERT, rendu (…efkf, …ai23).
- T02 : en attente de la décision d'A sur la porte neuve (voie a ou b).
- audit-knopf : doublon, clos.
- H-MAT : pas touché.
