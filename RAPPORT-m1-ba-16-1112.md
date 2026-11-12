# RAPPORT · M1.ba-16 · 12.11.2026 (reprise de M1.ba-05, arrêtée)

| # | travail | branche @ tête | état |
|---|---|---|---|
| 1 | wagon c : lignes citées | m1/ba-05-suite-1111 | RENDU à A.chef-uniques ; kontrollen, leser-anker(-poser), liens, w2 VERTS ; carte régénérée (OUI A.chef-lib …j8rk) |
| 2 | T02 | m1/t02-1112 @03f8b15442 | RENDU à A avec BLOCAGE (…w55m) : liens ⑧, porte neuve schadenMelden, chaîne Gate Sweep ; c-eventlog ⑤ attendu ; r34 seul vert (charge) |
| 3 | FAUTE audit-knopf | — | DOUBLON selon A.chef-uniques (…4uwo) : déjà corrigée par a/u-app1-zero-rouge @002af712a6 (train 34) |
| 4 | H-MAT-VERLUST @67303e27e6 | — | pas touché (rendu, relu OUI par A.mig) |
| 5 | H-MAT volet MA (le MA déclare une perte) | m1/ba-16-mat-verlust-ma-1112 @1cd86f15c2 | RENDU WAGON 35 à M2 (…b5rh) ; prod @ed7fbec01e + GO 34 @ceeee07c92 fusionnés ; 418530 OUI A.mig (…l5c2) ; rouges restants hérités du paquet GO 34 seul |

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

## Navigateur
- 11:08Z : INFRACTION n°1. a7-und-verlust-browser a été lancé via un dossier, sans le piège ; déclarée (…1vnm).
- 11:12Z : rejoué par le piège, 4/4, tentatives sortantes : 0 (…y1os).
- Depuis : banc.sh seul, qui exige que filtre-transitif --propres rende la liste entière, refuse les dossiers et passe toujours par le piège.

## POINT D'ARRÊT (13:27Z)
- Wagon c m1/ba-05-suite-1111 : VERT, rendu.
- Volet MA @1cd86f15c2 : RENDU WAGON 35 à M2.
  - Rouges hérités du paquet GO 34 seul (A.chef-train prévenu, …lqg0) : kontrollen ①③, lesung-portes ①, liens ⑨, sceaux-morts ②.
- T02 @03f8b15442 : BLOQUÉ, liens ⑧ (porte neuve), chez A.chef-train.
  - 418480 : OUI d'A.mig ; l'acte c-eventlog +1 est à faire au montage.
- Consigne permanente : dist-nettoyer.sh à chaque reprise.
