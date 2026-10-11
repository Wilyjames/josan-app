# L'oracle des 21 jours (LAUF 4, lot K3)

Écrit le 11.10.2026. Chaque nombre ci-dessous est lu dans `src/__tests__/vt2609/welt/orakel.json`, dérivé par les moteurs de l'app (`_orakel-ableiten.test.js`, mode `orakel`) sur le monde rejoué du 26.11 au 16.12.2026. Rien n'y est posé à la main ; les cinq commandes de `WELT.md` le re-dérivent de zéro.

## 1. La règle des 21 jours

Les quatorze premiers jours sont ceux du LAUF 3, jeton pour jeton. Les sept chantiers finissent le 09.12 (`baustellenEnde`), le mois change le 01.12, novembre se clôt le 03.12 (joué au calendrier, sous le Lohn, Lohn-Monat et Büro-Monat). La troisième semaine (acte A4, du 10.12 au 16.12) ne pose aucun euro sur les chantiers de 2026 :

1. aucune Schicht sur B01 à B07 après le 09.12 (le générateur le refuse) ;
2. aucune Rechnung de plus : les sept chantiers sont facturés pour tout leur Leistungszeitraum (26.11 au 09.12) par les huit Rechnungen du sol, la dernière le 08.12 ; l'app ne connaît ni Schluss- ni Abschlagsrechnung ;
3. le nouvel Auftrag B08 (DB InfraGO · RB Südwest, A9001008, budget 14 500 €) est planifié pour sa première semaine, du 04.01 au 08.01.2027 : une Schicht planifiée en 2026, même non confirmée, ouvrirait une ligne de Rentabilität de 2026 (`statistik/logic.js:657`).

## 2. L'argent des 21 jours, par jalon

| Jalon | Lohn des Schichten | Brutto novembre | Brutto décembre | Kosten | Erlös | Gewinn | Marge |
|---|---|---|---|---|---|---|---|
| 30.11 | 43 605,48 | 44 882,28 | 0,00 | 76 525,48 | 147 000,00 | 70 474,52 | 47,94 % |
| 05.12 | 67 694,66 | 44 882,28 | 35 455,58 | 108 004,66 | 147 000,00 | 38 995,34 | 26,53 % |
| 09.12 | 91 500,00 | 44 882,28 | 65 894,52 | 130 830,00 | 189 300,00 | 58 470,00 | 30,89 % |
| 16.12 | 91 500,00 | 44 882,28 | 76 195,32 | 130 830,00 | 189 300,00 | 58 470,00 | 30,89 % |

Le Lohn des Schichten par mois : novembre 43 605,48 €, décembre 47 894,52 € (Zuschläge 4 653,00 et 4 748,78 €). Les absences payées : 1 276,80 € en novembre, 18 000,00 € en décembre au 09.12, 28 300,80 € au 16.12.

Les Kosten par source, identiques au 09.12 et au 16.12 : Lohn 91 500, Kraftstoff 8 400, Material 5 950, Unterkunft 6 500, Fuhrpark 4 910, Verwaltung 7 290, Statistiker 6 280, soit 130 830 €.

## 3. Par chantier, au 16.12 (égal au 09.12 et au cahier §5 J)

| Chantier | Erlös | Kosten | dont Lohn | Ergebnis | Au 05.12 |
|---|---|---|---|---|---|
| B01 | 34 400,00 | 18 332,41 | 14 800 | 16 067,59 | 34 400 / 16 278,65 |
| B02 | 27 500,00 | 18 339,90 | 13 600 | 9 160,10 | 27 500 / 14 589,86 |
| B03 | 30 600,00 | 21 832,84 | 14 900 | 8 767,16 | 28 000 / 18 436,64 |
| B04 | 18 500,00 | 20 443,72 | 12 400 | −1 943,72 | 18 500 / 16 725,32 |
| B05 | 21 000,00 | 12 385,13 | 10 200 | 8 614,87 | 0 / 9 317,73, unvollständig |
| B06 | 38 600,00 | 26 956,27 | 16 700 | 11 643,73 | 38 600 / 22 940,17 |
| B07 | 18 700,00 | 12 539,73 | 8 900 | 6 160,27 | 0 / 9 716,29, unvollständig |

## 4. Ce qui change par rapport aux 14 jours, et pourquoi

1. Rien sur les chantiers : la troisième semaine est la fin des chantiers, pas leur prolongation (concept §0 point 1).
2. Le Brutto de décembre grandit de 10 300,80 € entre le 09.12 et le 16.12, par les seules absences payées : six Urlaubsanträge du 14 au 16.12 (M01, M03, M05, M07, M08, M13), la Krankmeldung de M02 (14 et 15.12, Vollzeit, payée), l'Unterweisung de l'équipe B08 le 15.12 (M04, M06, M09, M10). La Krankmeldung de M12 (Teilzeit) n'est pas payée (n° 64). Quatre journées de bureau (M14 le 10.12, M03 et M11 le 11.12, M09 le 14.12) vont au Büro-Monat, pas au Brutto.
3. Le monde porte : novembre clos (Lohn et Büro), l'Auszug du 10.12 (aucun séjour ouvert après le 09.12), sept véhicules rendus le 11.12 (seul MA-VT 2602 reste à M09), le Projekt B08 et ses 20 Schichten planifiées en 2027 (0 €), sa Zuordnung de logement à U01 en janvier.
4. Le J0 porte le plan du 26.11 (16 Schichten, non confirmées) et 120 fiches, dont 105 anonymes sans Stundenlohn, comme le staging (relevé de la coordination).

## 5. Les trois variantes, dérivées par les mêmes moteurs

L'oracle de premier niveau paie au Grundlohn du sol. Le staging ne le fait pas : le semis de septembre y a laissé les Grundlöhne de septembre (M03 et M08 à 45,60 € au lieu de 51,60 €, les quinze plus bas de 3,60 à 9,60 €), et le complément du LAUF 3 y a versé le 08.10 ses taux datés tels qu'écrits.

| Variante | Lohn | Kosten | Gewinn | Marge | Brutto déc. |
|---|---|---|---|---|---|
| Sol (premier niveau) | 91 500,00 | 130 830,00 | 58 470,00 | 30,89 % | 76 195,32 |
| A : taux daté rebasé (M03 +2,40 €, M08 −1,20 € au 01.12) | 91 569,46 | 130 899,46 | 58 400,54 | 30,85 % | 76 322,38 |
| B : Grundlöhne du staging | 80 348,78 | 119 678,78 | 69 621,22 | 36,78 % | 66 783,16 |
| B+ : B et le complément tel qu'il est écrit | 80 418,24 | 119 748,24 | 69 551,76 | 36,74 % | 66 910,22 |

B+ est, selon le D0 du 11.10, le staging d'aujourd'hui. Tant que les quinze Grundlöhne du sol n'y sont pas posés (et les taux datés rebasés), aucun chiffre de Lohn ni de résultat ne peut fermer à l'écran sur le cahier.
