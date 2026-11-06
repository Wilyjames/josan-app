# Lot « rouges tolérés » : ORDRE DE WILFRID (06.11, 18:55) : TOUS doivent être corrigés

Wilfrid : « les rouges vus par K3 qui ont été tolérés doivent être corrigés ».
Ils ont été admis pour déployer t21 (prod 0da52d588), mais ils ne le sont plus comme état durable. Chaque rouge ci-dessous doit finir VERT dans la suite entière, sur une branche relue puis déployée par un train.

## Règles (inchangées)
- On ne monte JAMAIS une borne de banc : ni seuil de temps, ni ratio, ni testTimeout, ni compte attendu « ajusté » sans preuve.
- Une citation de lignes (`.toBe(2420)`) ne se recale QUE si le diff qui la déplace est nommé, lu et voulu.
- Patron : rouge sur la base, vert, mutants, RENDU (sha, patch-id, codes nus), puis relecture adverse.
- Le verdict se donne dans la SUITE ENTIÈRE (sous charge), pas seulement banc par banc : c'est là qu'ils étaient rouges.

## La liste (sources : lots/k3.md §9bis/§9ter l.147–153, 390–393, 510–534 ; ETAT-BASCULE B3)
| # | Rouge | Fichier | Cause connue | État | Propriétaire / geste |
|---|---|---|---|---|---|
| 1 | sim5-t6u ⑨ « LES FICHIERS CITÉS NE BOUGENT PAS » | src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js:241 | unterkunft/repository.js passe de 2420 à 2422 lignes avec le hotfix 7aed5e9b6 | CORRIGÉ sur k3/rouges 974376f61 (citation 2422), EN RELECTURE K3-t3 | K3 : relecture → train 22. Le relecteur vérifie que les 2 lignes sont bien celles de 7aed5e9b6. |
| 2 | flex-zeilen (sweep) | src/__tests__/flex-zeilen.sweep.test.js (TeamleiterBereich:438/440) | règle CSS cassée par 5fbea4be8 | CORRIGÉ sur k3/rouges 974376f61 (`.ko-schirm .koo-betraege>.kf-lt-b{min-width:min(100%,140px)}`, src/styles/refonte/koordination.js:75), EN RELECTURE K3-t3 | K3 : relecture → train 22 |
| 3 | g6-eigen-viele-pglite ② (chronométrage) | src/__tests__/audit-g6/g6-eigen-viele-pglite.test.js:63 `expect(neu).toBeLessThan(alt / 2)` | rouge sous la charge de la suite (1614 ms), vert seul (811 ms sur t21, 787 ms sur 78c7a3e0d) | NON CORRIGÉ | À faire : rendre la MESURE robuste sans toucher au ratio /2. Par exemple, mesures alt et neu entrelacées, médiane de N passages, ou compter le travail (requêtes, lignes lues) au lieu des ms. Rouge à prouver : la suite entière, ou une charge parallèle simulée. |
| 4 | josan-v2-001 (dépasse 20 s sous charge) | src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js | lenteur sous charge ; passe avec --testTimeout=60000 | NON CORRIGÉ | Interdit : monter le timeout. Trouver ce qui coûte (profil), l'alléger, ou isoler le travail lourd (fixture préparée une fois). Vert exigé dans la suite entière au timeout par défaut. |
| 5 | n486 « der Wächter der nur beim Deployen scharf war » | src/__tests__/n486-der-waechter-der-nur-beim-deployen-scharf-war.test.js | vu ROUGE sur la base par droits-fuites (lots/droits-fuites.md l.224, 337), absent de la liste rouge de K3 sur t21 | À MESURER | Rejouer seul puis dans la suite, sur la prod 0da52d588. S'il est rouge : en trouver la cause et le corriger. S'il est vert : noter le passage (sha, code) et le fermer. |
| 6 | v10.oeil-sol-propre-port-libre (3 essais) | src/__tests__/v10.oeil-sol-propre-port-libre.test.js | faux rouge sans `dist/` | procédure | Faire échouer le banc avec un message clair (« lance npm run build ») plutôt qu'avec un faux rouge, OU le faire construire `dist` lui-même. À trancher par le lot ; ne jamais le sauter. |

Hors liste, pour mémoire. Ce sont des rouges de procédure SUR LES BRANCHES DE LOT, pas des rouges de prod ; ils disparaissent à la chaîne du train : kontrollen ①, liens ⑦, leser-anker-poser ⑬. À ne pas « corriger » sur une branche de lot (règle du skill lauf4-train).

## Ordre conseillé
1. Accepter la relecture K3-t3 de k3/rouges (1 et 2), qui entrent au train 22.
2. Lot neuf « rouges-charge » pour 3 et 4 : une seule fenêtre, puisque c'est la même cause (charge).
3. Points 5 et 6 : mesure rapide par K3 ou par le lot neuf.
4. Critère de fin : la suite entière sur la tête du train à 0 rouge, sans aucune borne montée. Le coordinateur l'écrit dans ETAT et dans ANTWORTEN.

## Mesure n486 (K3, 06.11, 18 h 40)
- SEUL, sur la prod 0da52d588 : `npx vitest run src/__tests__/n486-der-waechter-der-nur-beim-deployen-scharf-war.test.js`, EXIT=0, 9 tests sur 9.
- DANS LA SUITE ENTIÈRE, sur e3cbfb137 (= 0da52d588 sans les 3 correctifs ni les artefacts post-correctifs, qui ne touchent pas n486) : VERT. Il est absent des 7 fichiers rouges (4400 passés sur 4408).
- Conclusion : n486 n'est pas rouge sur la prod actuelle, ni seul ni dans la suite. Le rouge vu par droits-fuites sur l'ancienne base n'est pas reproduit ; il reste à le rejouer dans la composition de droits-fuites pour savoir s'il dépend de l'ordre.
