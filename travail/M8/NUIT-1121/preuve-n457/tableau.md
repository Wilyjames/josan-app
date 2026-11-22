# n°457 — preuve visuelle (portail <MA> réel, harnais zz-sakra, DEMO en mémoire)

Tête m8/nuit-sakra-heute-1122 (:5195) contre prod 563ba21285 (:5194). Horloge 23.11.2026 14:00 Europe/Berlin, de-DE, mae:client=an (harnais).
fremd = 0 (toute requête hors localhost bloquée et comptée).

## AUS — md5 de #root.innerHTML, tête = prod
12/12 identiques.

| cas | largeur | écran | md5 tête | md5 prod | = |
|---|---|---|---|---|---|
| homo-B | 390 | plan | 7c57fac51df6 | 7c57fac51df6 | oui |
| homo-B | 390 | heute | a36cbfe447ca | a36cbfe447ca | oui |
| homo-B | 1280 | plan | 53404085e105 | 53404085e105 | oui |
| homo-B | 1280 | heute | da24316aa62c | da24316aa62c | oui |
| homo-A | 390 | plan | d83a067264f6 | d83a067264f6 | oui |
| homo-A | 390 | heute | a36cbfe447ca | a36cbfe447ca | oui |
| homo-A | 1280 | plan | 156dc80d41a5 | 156dc80d41a5 | oui |
| homo-A | 1280 | heute | da24316aa62c | da24316aa62c | oui |
| umben-R | 390 | plan | c6668c3033db | c6668c3033db | oui |
| umben-R | 390 | heute | cd383f861516 | cd383f861516 | oui |
| umben-R | 1280 | plan | 2b60153853cc | 2b60153853cc | oui |
| umben-R | 1280 | heute | 23c1375a044c | 23c1375a044c | oui |

## AN (ma:sakra_maid_1121 seule) — tête :5195

| cas | largeur | Heute « du bist Sakra » | Heute « Präsenz deines Teams melden » | nav « Profil · Sakra » | Heute « Sakra: … » | Plan « du bist Sakra » | capture Heute |
|---|---|---|---|---|---|---|---|
| homo-B | 390 | non | 0 | non | Testa Gleich | non | AN-homo-B-390-heute.jpg |
| homo-B | 1280 | non | 0 | non | Testa Gleich | non | AN-homo-B-1280-heute.jpg |
| homo-A | 390 | oui | 2 | non | — | non | AN-homo-A-390-heute.jpg |
| homo-A | 1280 | oui | 2 | oui | — | oui | AN-homo-A-1280-heute.jpg |
| umben-R | 390 | non | 0 | non | — | non | AN-umben-R-390-heute.jpg |
| umben-R | 1280 | non | 0 | oui | — | oui | AN-umben-R-1280-heute.jpg |

umben-R, Heute « non » : sous ma:sakra_maid_1121 SEULE, Heute ne liste pas la case de R (ancien nom, meineSchicht au nom tant que maheute:homonym_maid_1121 est AUS) — aucune Schicht, donc ni « du bist Sakra » ni Präsenz ; nav et Plan : Sakra. Voir le complément trois clés.
Plan « du bist Sakra » : texte visible de l'écran Plan sans ouvrir la feuille (à 390 il est dans la feuille).
À 390 la nav est la barre du bas (pas de « Profil · … ») : la mesure nav vaut à 1280.
Präsenz = 2 pour homo-A : sans maheute:homonym_maid_1121, Heute liste par le NOM les deux cases « Testa Gleich » (la sienne et celle de B), toutes deux du Kasten dont A est Sakra — comportement préexistant, identique en prod AUS.

## Témoin prod :5194 sous AN (même clé, avant le correctif) — mesures-prod-an.txt

| cas | largeur | Heute « du bist Sakra » | Präsenz | nav « Profil · Sakra » |
|---|---|---|---|---|
| homo-B | 390 | oui | 2 | non |
| homo-B | 1280 | oui | 2 | oui |
| homo-A | 390 | oui | 2 | non |
| homo-A | 1280 | oui | 2 | oui |
| umben-R | 390 | non | 0 | non |
| umben-R | 1280 | non | 0 | non |

## Complément : trois clés (sakra_maid + maheute:homonym_maid_1121 + mae:client) — tête :5195, mesures-3cles-n457.txt
La case de R porte l'ANCIEN nom : Heute ne la liste que sous maheute:homonym (meineSchicht au maId). Avec elle, R est Sakra dans Heute ; B ne l'est pas.

| cas | largeur | Heute « du bist Sakra » | Präsenz | nav « Profil · Sakra » |
|---|---|---|---|---|
| homo-B | 390 | non | 0 | non |
| homo-B | 1280 | non | 0 | non |
| homo-A | 390 | oui | 1 | non |
| homo-A | 1280 | oui | 1 | oui |
| umben-R | 390 | oui | 1 | non |
| umben-R | 1280 | oui | 1 | oui |
