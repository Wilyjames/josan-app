# RAPPORT M2.v17 — preuves des parcours 081–085 (poste n°33–42)

Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (tête inchangée à 04:20Z ; prod = train 29 @ac82d59cc9).
Branche : `m2/v17-1111`. Fiches : `docs/PREUVES-1111/081.md` … `085.md`. Aucun fichier de l'app touché.

## Fait
- Liste de toutes les fautes des 5 parcours (rapports des branches `a/parcours-08x-1111`, `groupe-7.md`, DECISIONS-1111, bus).
- Pour chaque correctif : `git merge-base --is-ancestor <hash> 2a8b95bc09`. **Aucun correctif des parcours 081–085 n'est dans le train 30.** Seul 5ef6cf1730 (lot L, P082-1) est ancêtre, mais le lot a été retiré par ca9c91d7b4 (ses migrations 2026111111* ne sont pas dans l'arbre).
- Les 22 bancs `.rouge` des parcours sont copiés sans changement dans `src/__tests__/preuves-1111/` (+ 2 harnais navigateur `p081-app-im-browser.mjs`, `p084-harnisch.mjs`, copiés tels quels ; seul le chemin d'import du harnais est corrigé dans 3 bancs).
- Chaque banc est joué SEUL sur le train 30 (tous rouges, code 1 : la faute est encore là) ET sur la tête de la branche qui porte le correctif (worktree détaché, vert).
- Aucune faute ROUVERTE. Un RENDU « FAUTE P085-6 » (banc à reprendre) et trois INFO P083-F1 envoyés à la demande du chef.

## Compte par parcours (train 30)
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 081 | 2 | 2 | 0 | 0 | 2 | 0 | 0 | 1 (P081-D1) |
| 082 | 3 | 2 | 0 | 0 | 2 | 0 | 1 (P082-3) | 1 (n°19) |
| 083 | 7 | 7 | 0 | 0 | 7 | 0 | 0 | 0 |
| 084 | 5 | 5 | 0 | 0 | 5 | 0 | 0 | 0 |
| 085 | 6 | 5 | 0 | 0 | 5 | 0 | 1 (P085-2) | 0 |
| **total** | **23** | **21** | **0** | **0** | **21** | **0** | **2** | **2** |

## À rejouer au train qui porte la branche (delta)
| branche (tête jugée) | fautes | bancs `src/__tests__/preuves-1111/` |
|---|---|---|
| a/lot-c-sid-1111 @37ceba7d0e | P081-1, P082-2, P083-F1 (part App.jsx) | p081-material-selbstmeldung (navigateur), p082-kasten-felder-nur-lesen, p083-1 (avec a/l-p083) |
| a/l-p083-1111 @8a9a77bd6f | P083-F1 (part lib), P083-F2 | p083-1, p083-2 |
| a/rev-lib-1111 @1af4f418fd | P081-2, P083-F5, P084-05 | p081-frage-datum-unmoeglich, p083-5, p084-05 (navigateur) |
| a/corr-g3-divers-1111 @ab3622c046 (WIP) | P083-F3, P084-02, P084-03, P084-04 | p083-3, p084-02, p084-03, p084-04 |
| a/rev-dateien-1111 @188a4bbf69 | P083-F4, P083-F7 | p083-4, p083-7 |
| a/rev-components-1111 @7ac855778d | P083-F6, P084-01 | p083-6, p084-01 (navigateur) |
| a/fix-lib-3-1111 @e787c03a98 | P085-6 | p085-globalsuche-antrag-titel-deutsch (restera rouge : la reprise de A.l-p030 juge) |
| a/rev-dispoteam-1111 @a8927acd0e | P085-1 (AUS), P085-4, P085-5 | p085-komm-* ; pour P085-1 la reprise deux positions de la branche |
| a/lot-l-sicherheit-1111 @20df75e5fa | P082-1 (AUS), P085-3 (AUS) | bancs du lot : l14, l15 (le banc du parcours 082 reste rouge tant que l'interrupteur est AUS) |

## Wagons (AVENANT 1 §3) — chaque correctif est-il dans le hash vert de son wagon ? (REPRISE §4, `git merge-base --is-ancestor`, code 0 partout)
| faute | correctif | wagon (hash vert) | dedans ? |
|---|---|---|---|
| P081-1, P082-2, P083-F1 (App.jsx) | d63e61ac0c, 76939c4b0e, 07ed8e405a | lot-c 13ea8ecf1a (fondu en dernier, train 32) | oui |
| P083-F1 (lib), P083-F2 | dd0c95ee2 | a/l-p083-1111 8a9a77bd6f (WAGON rendu sur le bus, cb5d728e4) | oui |
| P083-F3, P084-02/03/04 | 7b7b05a9cf, 4d4244fece, f6548e101f | corr-g3-divers 17aab2113b (+5 WIP non fondus) | oui, dans le hash vert |
| P083-F4, P083-F7 | ca405315a | rev-dateien 694cbb5db1 (+3) | oui, dans le hash vert |
| P083-F6, P084-01 | c1b1312db7, 97ec70b6a3 | rev-components c1b1312db7 (+7) | oui, dans le hash vert |
| P085-1, P085-4, P085-5 | d57a246b18 | rev-dispoteam a8927acd0e TÊTE | oui |
| P082-1, P085-3 | 5ef6cf1730, 5cfd300766 | lot-l 99a730dd77 (train 32, après revert de ca9c91d7b4) | oui |
| P081-2, P083-F5 | 0cefa93b36, ef5e78af49 | rev-lib : PAS DE WAGON — mais repris à la main par A.l-revue-a (`a/l-revue-a-1111` @0d30b20ff4, lesehilfe.js:119, faktenraum.js:912) | bancs du parcours rejoués là : code 0 |
| P084-05 | c5a22d9ef | rev-lib : PAS DE WAGON — repris par A.l-revue-d (`a/l-revue-d-1111` @bbdd9381ce, verlauf.js:440) | banc navigateur rejoué là : code 0 |

Aucune correction de 081–085 n'est orpheline (ni sans wagon, ni seulement dans une tête WIP) : rien à signaler aux propriétaires. Les 10 fichiers rouges de l'AVENANT 2 ne touchent pas mes parcours : ni comptés, ni routés.

## Bancs joués (chacun seul, `TZ=Europe/Berlin npx vitest run <fichier>`, codes nus)
```
T30 | src/__tests__/preuves-1111/p081-frage-datum-unmoeglich.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed | 1 passed (2);
T30 | src/__tests__/preuves-1111/p082-kasten-felder-nur-lesen.rouge.test.jsx | code 1 |  Test Files 1 failed (1); Tests 2 failed | 3 passed (5);
T30 | src/__tests__/preuves-1111/p082-material-schreibt-keine-stunden-pglite.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 20 failed | 14 passed (34);
T30 | src/__tests__/preuves-1111/p082-suche-zeigt-fremde-antraege.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 2 failed | 2 passed (4);
T30 | src/__tests__/preuves-1111/p083-1-josan-oeffnen-oeffnet-nichts.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 3 failed | 1 passed (4);
T30 | src/__tests__/preuves-1111/p083-2-josan-kraftstoff-auffaellig-antwortet-mit-plan.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 3 failed | 1 passed (4);
T30 | src/__tests__/preuves-1111/p083-3-postfach-kraftstoff-fremde-woche.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 2 failed | 1 passed (3);
T30 | src/__tests__/preuves-1111/p083-4-postfach-liter-dezimalkomma.rouge.test.jsx | code 1 |  Test Files 1 failed (1); Tests 1 failed | 1 passed (2);
T30 | src/__tests__/preuves-1111/p083-5-josan-zaehlt-ausfallschicht-pglite.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed | 1 passed (2);
T30 | src/__tests__/preuves-1111/p083-6-hors-ligne-sagt-neue-version.rouge.test.jsx | code 1 |  Test Files 1 failed (1); Tests 1 failed | 1 passed (2);
T30 | src/__tests__/preuves-1111/p083-7-postfach-oeffnet-aelteste-woche.rouge.test.jsx | code 1 |  Test Files 1 failed (1); Tests 1 failed | 1 passed (2);
T30 | src/__tests__/preuves-1111/p084-02-storno-nach-rueckgabe.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed | 1 passed (2);
T30 | src/__tests__/preuves-1111/p084-03-entscheidung-veraltet.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed | 1 passed (2);
T30 | src/__tests__/preuves-1111/p084-04-zahl-erster-treffer.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 9 failed | 2 passed (11);
T30 | src/__tests__/preuves-1111/p085-globalsuche-antraege-ohne-recht.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 2 failed | 1 passed (3);
T30 | src/__tests__/preuves-1111/p085-globalsuche-antrag-titel-deutsch.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed (1);
T30 | src/__tests__/preuves-1111/p085-komm-antraege-ohne-recht.rouge.test.jsx | code 1 |  Test Files 1 failed (1); Tests 1 failed | 3 passed (4);
T30 | src/__tests__/preuves-1111/p085-komm-antrag-abwesend-label.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed | 1 passed (2);
T30 | src/__tests__/preuves-1111/p085-komm-push-hinweis-leerzeichen.rouge.test.jsx | code 1 |  Test Files 1 failed (1); Tests 1 failed | 1 passed (2);
revlib | src/__tests__/preuves-1111/p081-frage-datum-unmoeglich.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
revlib | src/__tests__/preuves-1111/p083-5-josan-zaehlt-ausfallschicht-pglite.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
revlib | src/__tests__/rev-lib-1111/p083-5-josan-zaehlt-ausfallschicht-pglite.test.js | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
revlib | src/__tests__/rev-lib-1111/p084-05-verlauf-offline-s1.test.js | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
g3 | src/__tests__/preuves-1111/p083-3-postfach-kraftstoff-fremde-woche.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 3 passed (3);
g3 | src/__tests__/preuves-1111/p084-02-storno-nach-rueckgabe.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
g3 | src/__tests__/preuves-1111/p084-03-entscheidung-veraltet.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
g3 | src/__tests__/preuves-1111/p084-04-zahl-erster-treffer.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 11 passed (11);
dateien | src/__tests__/preuves-1111/p083-4-postfach-liter-dezimalkomma.rouge.test.jsx | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
dateien | src/__tests__/preuves-1111/p083-7-postfach-oeffnet-aelteste-woche.rouge.test.jsx | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
comp | src/__tests__/preuves-1111/p083-6-hors-ligne-sagt-neue-version.rouge.test.jsx | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
dteam | src/__tests__/preuves-1111/p085-komm-antraege-ohne-recht.rouge.test.jsx | code 1 |  Test Files 1 failed (1); Tests 1 failed | 3 passed (4);
dteam | src/__tests__/preuves-1111/p085-komm-antrag-abwesend-label.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
dteam | src/__tests__/preuves-1111/p085-komm-push-hinweis-leerzeichen.rouge.test.jsx | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
lotc | src/__tests__/preuves-1111/p083-1-josan-oeffnen-oeffnet-nichts.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 3 failed | 1 passed (4);
lotc | src/__tests__/lot-c-app-1111/p083-f1-oeffne-ziel-sagt-nein.test.js | code 0 |  Test Files 1 passed (1); Tests 4 passed (4);
lotc | src/__tests__/lot-c-app-1111/p081-1-material-meldet-sich-nicht-selbst.test.js | code 0 |  Test Files 1 passed (1); Tests 3 passed (3);
lotc | src/__tests__/preuves-1111/p082-kasten-felder-nur-lesen.rouge.test.jsx | code 0 |  Test Files 1 passed (1); Tests 5 passed (5);
lotl | src/__tests__/preuves-1111/p082-material-schreibt-keine-stunden-pglite.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 20 failed | 14 passed (34);
lotl | src/__tests__/lot-l-sicherheit/l14-stunden-nicht-mit-plan-write-pglite.test.js | code 0 |  Test Files 1 passed (1); Tests 38 passed (38);
lotl | src/__tests__/lot-l-sicherheit/l15-antraege-daten-nur-mit-ansicht-pglite.test.js | code 0 |  Test Files 1 passed (1); Tests 4 passed (4);
lotl-OHNE | src/__tests__/lot-l-sicherheit/l14-stunden-nicht-mit-plan-write-pglite.test.js | code 1 |  Test Files 1 failed (1); Tests 22 failed | 16 passed (38);
lotl-OHNE | src/__tests__/lot-l-sicherheit/l15-antraege-daten-nur-mit-ansicht-pglite.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed | 3 passed (4);
dteam | src/__tests__/rev-dispoteam-1111/parcours/p085-komm-antraege-ohne-recht.test.jsx | code 0 |  Test Files 1 passed (1); Tests 6 passed (6);
l-p083 | src/__tests__/preuves-1111/p083-1-josan-oeffnen-oeffnet-nichts.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 4 passed (4);
l-p083 | src/__tests__/preuves-1111/p083-2-josan-kraftstoff-auffaellig-antwortet-mit-plan.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 4 passed (4);
fix-lib-3 | src/__tests__/preuves-1111/p085-globalsuche-antrag-titel-deutsch.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed (1);
fix-lib-3 | src/__tests__/preuves-1111/p085-globalsuche-antraege-ohne-recht.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 2 failed | 1 passed (3);
fix-lib-3 | src/__tests__/preuves-1111/p082-suche-zeigt-fremde-antraege.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 2 failed | 2 passed (4);
comp | src/__tests__/preuves-1111/p084-01-doppeltipp-frage-browser.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 1 passed (1);
comp | src/__tests__/rev-components-1111/p084-01-doppeltipp-frage-browser.test.js | code 0 |  Test Files 1 passed (1); Tests 1 passed (1);
revlib | src/__tests__/preuves-1111/p084-05-offline-miete-browser.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 1 passed (1);
build <worktree>/lotc code 0
lotc | src/__tests__/preuves-1111/p081-material-selbstmeldung.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
T30 | src/__tests__/preuves-1111/p084-01-doppeltipp-frage-browser.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed (1);
T30 | src/__tests__/preuves-1111/p084-05-offline-miete-browser.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed (1);
build train30 code 0
T30 | src/__tests__/preuves-1111/p081-material-selbstmeldung.rouge.test.js | code 1 |  Test Files 1 failed (1); Tests 1 failed | 1 passed (2);
l-revue-a | src/__tests__/preuves-1111/p081-frage-datum-unmoeglich.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
l-revue-a | src/__tests__/preuves-1111/p083-5-josan-zaehlt-ausfallschicht-pglite.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 2 passed (2);
l-revue-d | src/__tests__/preuves-1111/p084-05-offline-miete-browser.rouge.test.js | code 0 |  Test Files 1 passed (1); Tests 1 passed (1);
```
Étiquettes : T30 = arbre fondu @2a8b95bc09 ; revlib, g3, dateien, comp, dteam, lotc, lotl, l-p083, fix-lib-3, l-revue-a, l-revue-d = tête de la branche du correctif ; lotl-OHNE = lot L avec `LOTL_OHNE=1` (témoin sans la migration).
Rouges voulus sur les branches : `p082-material-schreibt…` sur lotl et `p085-komm-antraege-ohne-recht.rouge` sur dteam (correctif derrière interrupteur AUS, le banc du parcours ne le bascule pas) ; `p083-1` sur lotc (la part lib est sur a/l-p083).

## Remarques
- P085-6 (= P030-2) : comptée « dite corrigée » par a/fix-lib-3-1111 @e787c03a98, qui écrit « Urlaub / Abwesenheit » ; le banc du parcours 085 attend « Urlaub » et restera rouge. Tranché : le texte de fix-lib-3 est le juste (même nom que l'écran des Anträge ; le Wortlaut n'impose rien). RENDU « FAUTE P085-6 » à A.l-p030 (id 20261111T041834Z-M2_v17-A_l-p030-1bia) : reprise du banc demandée, pas de changement de code.
- P083-F1 : INFO à A.l-p083, M1.lot-c, A.u-app1 (ids dans docs/PREUVES-1111/083.md) : verdict seulement au train qui fond les deux branches.
- Harnais navigateur 081 : son build interne dépasse la borne `MAX_ASSETS 140` (274 fichiers). Borne et harnais non touchés ; build fait à part et passé par `PARCOURS_DIST`.
- Mon premier commit (2ed7f7a06) porte par erreur une ligne « Co-Authored-By » avec un nom de modèle. Pas de force-push : il reste ; les commits suivants n'en portent plus.

## POINT D'ARRÊT
Passage train 30 fini, attend le train suivant. À l'INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), `git diff --name-only 2a8b95bc09 <tête>`, puis rejouer les bancs du tableau « À rejouer » pour les branches fondues ; verdict PROUVÉE si code 0 et correctif ancêtre.
