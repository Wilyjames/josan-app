# RAPPORT — a/l-revue-a-1111 (A.l-revue-a, part A de src/lib)

Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30). 9 commits devant la candidate, 0 derrière.
Sur origin/coord/train-ecrans-5 @ac82d59cc9 : 500 devant, 0 derrière ; `git merge-tree --write-tree` propre.
Aucune migration, aucune PR, aucun geste prod/staging.

## FAIT
### 1. Rejeu de a/rev-lib-1111 sur la part A (TOUT ce qu'elle porte sur la part A est monté)
| origine | fichier | ici |
|---|---|---|
| 290086230 mod-lib 1 (L5 Nachtrag) | befehle.metier.js + banc n115 | 190bc62e5 (cherry-pick -x) |
| df49ba8ff rev-lib 4 (P006-F1) | eigene-unterweisungen.js + banc lot523 | 592749a1c (cherry-pick -x) |
| 74469398e mod-lib 6 (T1-T4 Excel) | excel.js | 97ae29f23 (cherry-pick -x) |
| b8291863d (P027-7/8 = P097-3) | aktionen.js | 74da770bd (cherry-pick -x) |
| 0cefa93b3 (P081-2) | assistent/lesehilfe.js | d8a4fecb8 (cherry-pick -x) |
| ef5e78af4 (P083-F5) | assistent/faktenraum.js + banc vt2609 | c4b23e203 (cherry-pick -x) |
| eafb57eed (F2), b4c3f5dc0 (N1), 6d12f7208 (T9, T11) — commits à plusieurs parts | arbzg.js, checkliste.js, baustellen-adresse.js, einsatzbereich.js (`git checkout <rev-lib> -- fichiers`, seuls ceux de la part A) | b400febdc, banc neuf src/__tests__/l-revue-a-1111/rejeu-mod-lib-part-a.test.js (9 rouges avant, 13 verts après) |

Les lignes Co-Authored-By / lien de session ont été retirées des messages repris.
NON pris (hors part A) : entscheidungen.js (A.l-p030), woche.js, schichtVollstaendig.js, maSuche.js, lnwMaterial.js, nachweis.js, etc. — les bancs d'origine f1-f2, t5-t12, n1-n3 (mixtes) restent aux autres parts.

### 2. « Reste à faire » / refus du RAPPORT de rev-lib
Aucun point ne tombe dans la part A (P083-F1/F2 → A.l-p083 ; F12g auftragLauf.js → A.l-f19).

### 3. Fautes routées
- P098-5-lib-2 entwurfWache.js:64 : `gefahr: false` — 4ad13b550, banc neuf p098-5-entwurf-frage-ohne-papierkorb.test.js (rouge avant, vert après).
- F22b eslint (part A) : ankunft.js:37, excel.js:48/230/232 (plus aucun eslint-disable), bancs hotfix-kaskade-tour6 et r34-checkliste — 0d30b20ff, banc neuf f22b-eslint-part-a.test.js (rouge avant, vert après). Les 11 autres fichiers renvoyés à A.q-f22b (bus …-pixm).
- P051-F5 (smart/startTag.js:122) et P025-F2 (smart/beifahrer.js:211) : DÉJÀ corrigées dans a/lot-c-sid-1111 @ec5216855 (rev-smart 2 et 14) — non refaites.
- Transmises : P094-01 kollisionsText.js et P098-2 files.js → A.l-revue-b ; P028-1 auftragKatalog.js → A.l-p083. Hors part, acquittées : P021-F1/F5, P068-F4, P100-06 (chunkFehler.js → A.l-perf).

## BANCS (codes nus)
- 259 bancs lecteurs des 10 fichiers repris + src/lib/assistent + src/lib/smart (295 fichiers, 5007 tests) @b400febdc : EXIT 1 — un seul rouge, DÉJÀ ROUGE SUR LA CANDIDATE @2a8b95bc09 : src/modules/verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen.test.js ② (« sans libellé : erneut_abgelehnt », code émis par src/modules/fahrgemeinschaft/repository.js:1665, absent de AKTION_LABEL — hors part A, à router).
- src/__tests__/l-revue-a-1111 + mod-lib-1111 + rev-lib-1111 (7 fichiers, 43 tests) : 0.
- lecteurs de excel.js et ankunft.js + bancs F22b (23 fichiers, 473 tests) @0d30b20ff : 0.
- p098-5 + audit-14-h2 (2 fichiers, 19 tests) : 0.
- `npx eslint --quiet` sur les 4 fichiers F22b : 0. `npm run build` @0d30b20ff : 0.
- Non rejoué après 0d30b20ff : la série des 295 (les fichiers touchés depuis — entwurfWache.js, ankunft.js, excel.js — ont leurs lecteurs rejoués ci-dessus).

## FAUTES REÇUES NON TRAITÉES
- 20261111T041230Z-M2_v07-A_l-revue-a-wnbn : P033-F2 smart/startseite.js:46, correction e894d949aa sur a/rev-smart-1111 « hors hash vert » — à lire, vérifier si a/lot-c-sid-1111 la porte, sinon la monter (cherry-pick -x).

## RELÈVE (11.11, 09:40Z →)
- Train 30 fondu (merge b6186bfe0). Lot 1 rejoué : 33 fichiers de bancs (375 verts, 2 sautés) : 0 ; k1676 vert ; build 0. RENDU lot 1 (bus …-zhbn).
- PR-ma-c-01 (BLOQUANT) + R24-05 — echtzeitAbgleich.js, c8fb6adb9 : le planificateur REPORTE (echoMs 1700, une relance par clé) le signal reçu dans la fenêtre de l'écho au lieu de le jeter ; zieleFuer/invalidierungFuer lisent demo:<clé> comme <clé>. Bancs neufs l-revue-a-1111/pr-ma-c-01-fremd-im-echofenster.test.js (2 rouges avant) et r24-05-demo-schluessel-leser.test.js (5 rouges avant), verts après ; lecteurs de echtzeitAbgleich.js (15 fichiers, 132 tests) : 0. Rien à faire dans storage.js ni App.jsx (dit à A.l-storage et A.u-app2). RENDU lot 2 (…-21bw).
- P033-F2 smart/startseite.js — 8514356fd (cherry-pick -x de e894d949aa) : banc rev-smart-1111/p033-f2 2 rouges avant, verts après. RENDU lot 3 (…-s120).
- R24-01 suite (baustelleCascade.js:3077) : EN ATTENTE du wagon a/l-f12-1111 (sammleBackupSicher absente du train). Patch : remplacer `sammleBackup()` par `sammleBackupSicher({}, "Löschen abgebrochen: Stand")` + import ; banc l-revue-a-1111/r24-01-kaskade-foto-gejudged.test.js (mock de backup.js, rouge avant).
- P037-F6 (smart/startTag.js:135) : EN ATTENTE du VERDICT de a/lot-c-sid-1111 (même ligne réécrite par d04d6564b).

## REVUE EN PROFONDEUR (commencée 09:50Z, par nombre d'importeurs)
- einsatzbereich.js (22 importeurs) : pur ; verrou des mois clos (≥ mois de « ab ») juste ; identité de liste gardée (WeakMap) — rien.
- baustellen-adresse.js (17) : essai direct : une adresse réécrite en texte avec « , Deutschland » ou sans espace après la virgule perd ses coordonnées et se relit en « quelle: text » — c'est la règle écrite du fichier (« des coordonnées ne survivent qu'au même texte ») : pas une faute.
- dienste.js (12) : best-effort après écriture, refus tracé sans attente — rien.
- duplikationSchreiben.js : écritures sérialisées par clé (sSeriell) et CAS du magasin — rien.
- Écritures de la part A (collisions) : seulement baustelleCascade.js, dateienSpeicher.js, demoWeltRest.js, duplikationSchreiben.js. Reste à lire : checkliste.js (15), befehle.metier.js, atws.js, akte.js, aktionen.js, dateienSpeicher.js, smart/** (après a/lot-c-sid), assistent/**, ki/**.

## POINT D'ARRÊT (11.11, 09:55Z)
Tête : voir git log -1. Lots 1-3 rendus (…-zhbn, …-21bw, …-s120). Suite : revue en profondeur à partir de checkliste.js (liste ci-dessus) ; R24-01 dès que a/l-f12 est en prod (patch décrit plus haut) ; P037-F6 dès que a/lot-c-sid est en prod ; à chaque TRAIN : merge.
