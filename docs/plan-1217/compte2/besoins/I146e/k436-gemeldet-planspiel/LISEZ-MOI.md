# I146e · k436-gemeldet rouge : lectures « gemeldet » nues dans planspiel1215 (zone interdite)

Rejoué le 19.12.2026 sur la tête `reprise/pose-1218-n-essai` @ f5f6772766 (balayage complet), puis à nouveau @ 7f29601cca (k436, aus-octet-hotfix7 et les bancs ciblés : mêmes résultats ; les 149 commits intermédiaires ne touchent pas les fichiers du patch), chaque banc lancé seul, `--maxWorkers=1`, en UTC et en Europe/Berlin.

| Banc | Tête f5f6772766 | Avec ce patch |
|---|---|---|
| `src/__tests__/m2-reste-1112/k436-gemeldet-nur-doppelschicht.test.js` | ROUGE ② (29 fichiers au lieu de 27) | VERT 2/2 |
| `src/modules/v2/__tests__/aus-octet-hotfix7-1219.test.jsx` | **déjà VERT** 19/19 (rien à faire) | VERT 19/19 |

## Cause
Le banc k436 (Wortlaut 436) refuse toute lecture de `.gemeldet` qui ne passe pas d'abord par « abgerechnet ». Trois lectures neuves en relèvent :
- `src/modules/planspiel1215/lesen/innen/_schichten.js:61`, commit 71e40a9940 (auteur REPRISE, PLANSPIEL-3 `schichtenAusWeeks`) ;
- `src/modules/planspiel1215/lesen/innen/wochenplan.js:94-95`, commit bb547abecf (auteur REPRISE, PLANSPIEL-3 LOT 7a, clé `planspiel:innen_wochenplan_1218` AUS).

Toutes trois prennent la personne d'une cellule du plan dans `gemeldet`, alors que le Wortlaut 436 veut « abgerechnet » d'abord. Il s'agit d'un vrai défaut et non d'un « autre sens » : on ne le blanchit donc pas dans ERLAUBT. La fixture `__tests__/_domaenen-hilfe.js:23` pose `abgerechnet: "X"` comme piège « paie » dans chaque cellule. Le lecteur a donc été écrit en ignorant exprès « abgerechnet ». Or « abgerechnet als » est la colonne qui désigne la personne effective, sans aucun montant.

## Correctif (`k436-gemeldet-planspiel.patch`, 3 fichiers, +6 −4)
- Code : on lit d'abord la colonne « abgerechnet », appariée à `abMaId`, puis on retombe sur « gemeldet », appariée à `maId`. C'est le même appariement par colonne que dans `planSenden.js` (weltFuerMa). « abgerechnet » n'est pris comme nom que s'il s'agit d'une chaîne : la fixture de `host/__tests__/innen-motor-1218.test.jsx:40` pose `abgerechnet: true` comme piège, et sans cette garde le banc passe de 22/22 à 21/22.
- Fixture : `abgerechnet` reprend le nom de `gemeldet` et `abMaId` reprend `maId`. La cellule n'a pas de remplaçant, et la fixture garde le sens qu'elle avait. Le contrôle « jamais abgerechnet à l'écran » (wochenplan.test.js:51) porte sur le mot et reste vert.
- Ce code reste derrière les clés planspiel AUS : avec les clés AUS, l'app est inchangée. Le patch ne touche aucun CSS, n'ajoute aucun lookbehind et n'approche pas la paie (woche.js n'a pas été ouvert).

## Bancs avec le patch, en UTC ET en Berlin, chacun seul (grep `failed|skipped|:: *$` vide)
k436 (2/2), innen-motor-1218 (22/22), les 13 bancs qui utilisent `_domaenen-hilfe` (dont schichten-aus-weeks 4/4, wochenplan 6/6, kw-cursor 11/11, sicht-ma-planspiel 13/13), c2-sicht-ma/sicht-ma-innen 19/19, c2-relecture-planspiel 8/8 et aus-octet-hotfix7 19/19.
Balayage des 177 bancs de `planspiel1215/**`, de `scripts/planspiel-1218/**` et de tous les bancs qui citent `planspiel1215`, chacun seul : les rouges qui restent ont **les mêmes comptes sur la tête sans le patch**. Ils sont donc hors de ce lot et déjà présents sur f5f6772766 :
- `planspiel1215/__tests__/rechte-matrix/rechte-matrix-1215.test.js` (1) : `zwilling_selbststaendigkeit_setzen` est désormais défini en dernier dans `20261219650000_selbst_recht_1219.sql:91`, alors que le banc attend `20261214120200_autopilot_autonomie.sql:286` ;
- `src/__tests__/quellen-factice/factice-erreichbar-1219.test.js` (5), `src/__tests__/rechte/rollen-recht-1219.test.js` (1), `src/__tests__/c2-langsam-1219/langsam-daumen-1219-chromium.test.js` (5), `planspiel1215/host/__tests__/wenn-browser-1219.test.js` (1), `planspiel1215/lesen/__tests__/katalog1217.test.js` (1) ;
- 1 skipped sur la tête : `planspiel1215/__tests__/pruefung/app-pruefung-1215.test.js` et `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx`.

## Appliquer (COMPTE 1 / REPRISE)
`git apply docs/plan-1217/compte2/besoins/I146e/k436-gemeldet-planspiel/k436-gemeldet-planspiel.patch`

## Banc k436 sous la règle paie (C1 07:44Z), commit COMPTE2 sur cette branche
Le banc k436 lisait tout `src/`, paie comprise (woche.js figurait même dans ERLAUBT) : sous `paie-garde.wache.mjs`, il était REFUSÉ (« lecture refusée (LohnAusgleichHinweis.jsx) »). Corrigé sur cette branche : PAIE_AUSSCHLUSS est passé à `git ls-files`, puis PAIE_NAME (avec et sans casse, comme le surveillant) filtre les chemins AVANT `readFileSync`. Le test ⓪ prouve le filtre. L'entrée `src/lib/woche.js` sort d'ERLAUBT, puisque ce fichier n'est plus lu.
Sous le surveillant, en UTC et en Berlin : sans le patch planspiel, le seul rouge restant est ② (les 3 lectures planspiel), avec « [wache] 282 lectures, 0 paie » ; avec le patch, 3/3, avec « [wache] 265 lectures, 0 paie ».
`planspiel1215/host/__tests__/innen-motor-1218.test.jsx` ne se charge pas sous le surveillant (`lohnKontoProfile.js` est importé transitivement par l'app). C'est déjà le cas sur la tête sans le patch, et c'est toléré par la décision C1 08:00Z (voie a). Lancé sans le surveillant : 22/22 avec le patch.
