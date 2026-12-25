# Wily : répond-il juste aux questions ?

S5, 25.12.2026. 3 880 questions libres, écrites par des mains qui ne voient pas le code, avec la valeur attendue. Juste = la bonne valeur est dans la réponse. Mesuré sur `c4/wily-suite-1224` 3061a05cd6, lecteur entraîné allumé, IA éteinte.

**1958 justes sur 3880 (50.5 %)**, 332 de plus en bouton, 60 dont la valeur arrive après.

| Module | Fenêtre | Justes | % | En bouton | Bonne question, valeur absente | Autre réponse | Carte | Rien |
|---|---|---|---|---|---|---|---|---|
| [geld](geld.md) | Z2 | 114 / 270 | 42 % | 12 | 46 | 88 | 2 | 7 |
| [lohn](lohn.md) | A6 | 131 / 300 | 44 % | 31 | 39 | 57 | 8 | 26 |
| [fuhr](fuhr.md) | Z1 | 224 / 360 | 62 % | 26 | 23 | 73 | 3 | 10 |
| [koo](koo.md) | SMART-1 | 213 / 550 | 39 % | 48 | 32 | 139 | 23 | 49 |
| [ln](ln.md) | Z2 | 198 / 370 | 54 % | 26 | 46 | 87 | 2 | 11 |
| [mat](mat.md) | Z1 | 226 / 410 | 55 % | 38 | 27 | 92 | 6 | 20 |
| [ma](ma.md) | MA-1 | 131 / 360 | 36 % | 14 | 36 | 80 | 79 | 3 |
| [plan](plan.md) | A1 | 260 / 490 | 53 % | 70 | 39 | 79 | 11 | 31 |
| [unt](unt.md) | A4 | 243 / 420 | 58 % | 31 | 45 | 81 | 6 | 14 |
| [pers](pers.md) | K7 | 218 / 350 | 62 % | 36 | 28 | 48 | 3 | 17 |

Chacun répare le contenu de ses réponses (« bonne question, valeur absente ») ; les phrases mal comprises vont au lecteur entraîné (COORD, S5). La solution d’un rédacteur peut aussi être fausse : vérifier avant de changer l’app.

Refaire : `WILY_FRAGEN=an NUR=<module> LESER=an BERICHT=<fichier> npx vitest run src/__tests__/wily-1224/fragen-werte-1225.test.js`
