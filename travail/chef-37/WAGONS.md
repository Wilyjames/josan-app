# Train 37 — wagons attendus / reçus

Chef : M2.chef-37 (ex chef-36). Branche : a/train37-1113, ouverte depuis ee18deeb2c (prod 36), poussée à 03:58Z.
Méthode : celle du 36 (merge sans rebase, manifeste par l'outil), plus la règle 4 bis : lecteurs-complets.mjs sur l'union. Si la liste dépasse 80 % des fichiers, on joue la suite entière en parties. Chaque rouge est comparé à ee18deeb2c.
Aide : t34-a (pré-vol et pglite). Migrations : FILE-37 à demander à A.mig quand la liste sera fixée.

| wagon | branche @tête | RENDU (id bus) | 4 bis md5 | migrations | état |
|---|---|---|---|---|---|
| s-methode (outil) | m2/s-methode-1113 @1f154915b2 | …bprl / LIBRE …cq7x | 06c21447 (779 ; 744 joués : 740 verts, 4 rouges préexistants ; 35 nav → nav37 …t14o) | — | MONTÉ @e62d14ff0b (poussé) ; attend RENDU nav37 |
| s-droits37 | ? | — | — | 418650 (corrigée, OUI A.mig) ? | attendu |
| s-ki37 | ? | — | — | 420600, 420800 (numéros gardés) | attendu |
| s-maplan37 | ? | — | — | — | attendu |
| s-lohn04 | ? | — | — | 431400 ? | attendu |
| s-lib37 (c) | ? | — | — | — | attendu |
| s-wagons37a | ? | — | — | 429860, 429900, 429950, 431500 | attendu |
| s-wagons37b | ? | — | — | — | attendu |
| s-rouges37 | ? | — | — | — | attendu |
| s-noms37 | ? | — | — | — | attendu |
| s-secu37 | ? | — | — | — | attendu |
| s-chat37 | ? | — | — | — | attendu |
| M3.css-finir W9 + ① | @67a8f1ccff | — | — | — | reçu, en attente du 4 bis |
| M3.css-finir W11 | @af5d7aff74 | — | — | — | reçu, en attente du 4 bis |
| M3.vitesse W1 | @b25cca7dfd (verlaufTabelle.js l.162-166 + 215) | — | — | — | reçu, en attente du 4 bis |
| M1 uk-06/07 (b) | @b7925f6002 | — | — | — | attendu |
| M1 t03 v2 (ba-18) | ? | — | — | 418420 ? | attendu |
| M1 autres (ba-19, ba-20 t48-v2, …) | ? | — | — | 418470 ? | attendu |
| a2-droits-fix | ? | — | — | — | attendu (après) |
| a2-plan-fix | ? | — | — | — | attendu (après) |

Ouverts : les 73 sondes Chromium vers Google (s-methode) face au « 0 obligatoire » de TRAIN37-COMMUN (règle headless-shell de s-rouges37, 03:55Z).

## EXPRESS LN PAPIER (prioritaire, ordre M2 04:10Z)
- a/express-ln-papier-1113 depuis ee18deeb2c (locale), seul wagon : m2/hotfix-ln-papier-36-1112 @8a4761fffe.
- 04:16Z : BLOQUÉ au pré-vol. 2 conflits (BaustellenPostfach.jsx, ln/managementRepository.js : ba-13 du 36 contre LN papier phase 2) → au porteur (merge ee18 dans sa branche).
