# HISTORIQUE COMPLET DU COMPTE 1 : passé, présent et futur de COORD et des 14 fenêtres

Écrit par COORD compte 1 le 19.12.2026 vers 10:00Z, sur ordre du Chef : « envoie tout ton passé, ce que tu as fait, ce que tu faisais, ce que tu prévoyais… tous tes fichiers de contrôle… la liste de tous tes lots… le passé de toutes les fenêtres ».

À lire dans cet ordre :
1. `../REPRISE-COORD-COMPTE2.md` : état actuel, file de déploiement, règles, compléments §7 et §8. C'est le document de travail.
2. **Ce fichier** : l'historique.
3. `INVENTAIRE-LOTS.md` : **les 1155 branches** modifiées depuis le 12.12. Chacune porte son statut PROD, ESSAI ou AUCUN et sa fenêtre d'origine. C'est la liste « zéro lot oublié ».
4. `../ARRET-1219.md` : une ligne par fenêtre (branche @sha, état, reste, bancs verts) au moment de l'arrêt (09:34–09:50Z).
5. `../etat/<FENÊTRE>.md` : le fichier passé/présent/futur que chaque fenêtre a tenu elle-même. Ils existent pour B, C, COORD, P, PLANSPIEL-2, PLANSPIEL-3, ROUGES, V2, V2-MZ, V2-RACCORD, V2-RECETTE, V2-SELBST et V2-TERRAIN. Les autres sont :
   - QUELLEN : `../ETAT-QUELLEN-1219.md`, sur la branche reprise/quellen-etat-1219 ;
   - DOSSIER : `scripts/faux-verts-1219/RESULTATS.md`, sur reprise/dossier-fv-banc-1219 ;
   - PLANSPIEL : `docs/planspiel-1215/relais/ETAT-PLANSPIEL-1219.md`, sur reprise/planspiel-relais-1219 ;
   - B, en plus : `../RELAIS-B-1219.md`.
6. `controle/` : tous les fichiers de contrôle de COORD (voir §5).

---

## 1. PASSÉ DE COORD : tous les déploiements en prod

L'historique exact est dans `../PROD-SHA`, à partir de la 2e ligne. Voici ce qui a été fait le 19.12. Chaque étape a suivi la même chaîne : build factice (0 hôte réel), staging, smoke 8/8, prod, smoke 8/8.

| Heure (Z) | Sha prod | Contenu | Clés allumées (staging puis prod) |
|---|---|---|---|
| 05:58 | (hotfix7) | TERRAIN hotfix7, bundle index-DpEbgOd5.js | concept:v2_echte_daten_1217, fix:v2_namen_verdikt_1219 |
| 06:22 | (hotfix7b) | TERRAIN hotfix7b, bundle index-DTK6S_o-.js | — |
| 06:25 | — | Verdict V2 R0 VERT (24 passages) | concept:v2_{dossier,gedaechtnis,l0,personal,propagation,resilienz,ressourcen,szenario,zeit,ziel,ausfuehrung}_1216, concept:v2_{quellen,modell}_1218 |
| 06:32 | — | Verdict V2 R1 VERT | concept:v2_{dossier,ausfuehrung,audit_19,ueberwachung}_1218 |
| 07:25 | e4371fd176 | DOSSIER faux verts, lot A | fix:kein_falsches_gruen_1219 |
| 07:53 | a103c886b1 | RACCORD hotfix I165 (namenSicht ne plante plus) | — |
| 07:57 | 5ad3b1a410 | DOSSIER lot B (6 faux verts) | (kein_falsches_gruen, déjà AN) |
| 08:17 | 42dc6dfa54 | DOSSIER lot C (Zeitbefund) | (déjà AN) |
| 08:27 | caa573cb95 | RACCORD hotfix UUID → « eine Person » | (namen_verdikt, déjà AN) |
| 08:43 | 43a3f1851e | DOSSIER lot D (Erlös) | fix:projekte_kein_falsches_gruen_1219 reste AUS, le Chef l'allume |
| 09:10 | 21309d3a82 | **HOTFIX PLANSPIEL** (rien d'inventé, « nicht gelesen »), bundle index-DjCNgtly.js | fix:planspiel_null_1218, fix:planspiel_laufend_null_1219, fix:planspiel_probe_fest_1219, fix:planspiel_keine_fakezahlen_1219 |
| 09:16 | 9d0a695fed | SELBST Eskalation (« keine eigenen Ketten gelesen ») + Überwachung (noms allemands), bundle index-Cbgj1UYd.js | fix:v2_ueberwachung_namen_1219 |
| 09:30 | **e975655dc8** | DOSSIER Basis 0 + KILOMETER, bundle index-Dh1eJneK.js | (kein_falsches_gruen, déjà AN) |

Les déploiements d'avant le 19.12 (plan 1217, poses a→m, hotfixes KW52, etc.) sont dans `../etat/COORD.md` (section PASSÉ) et dans `controle/REPRISE-PROMPT-COORD-ancien.md`.

Incident « données démo en prod » (Baustelle A/B, « Kopie · alle Daten erfunden ») : correction par les hotfix7 et 7b, avec la règle qui en découle : aucun écran concept:v2_* AN sans echte_daten AN et sans vérification sur données réelles. Voir aussi `../CLES-V2-ETEINTES-INCIDENT-1219.txt` et `../RALLUMAGE-V2-1219.md`.

## 2. PASSÉ DE COORD : décisions et arbitrages du 19.12

1. **Paie, voie (a), 08:00Z.** Ouvrir, lire, afficher ou asserter de la paie est interdit. La paie exécutée en passant par un banc est tolérée.
2. **Opt-in du bouchon vite (09:00Z) : RETIRÉ.** La couche de sécurité de C l'a refusé comme un « affaiblissement ». Le propriétaire l'a ensuite autorisé dans la session de C, et le travail est resté en WIP non testé sur reprise/c-paie-optin-1219 @e71a3b2b14.
3. **PAIE_NAME est désormais insensible à la casse** (/i), à cause de LohnAusgleichHinweis.jsx. C'est un durcissement, dans C 1219c.
4. **leser-anker :** l'ancre lohn-abzuege-vorschuss est exclue par son nom (« preuve dans la paie, non vérifiable »).
5. **pilot-1218 :** prouve l'existence de la paie par existsSync sur le nom, sans relâcher la garde.
6. **ROUGES netzVerlauf démo : REFUSÉ** (rien d'inventé). La branche baaa381171 n'est jamais posée.
7. **SELBST revue R2 :** 5 points bloquent la prod R2 (repli id, Kennung en texte, funktionsLabel, PROFIL_NAME, Stand).
8. **POSE-N, arbitrage de 09:21Z :**
   - 14 clés retirées (hôte R3 ou Steuerung), plus wochen_montag (Szenarien), retirée par B ;
   - blob, spiegel et ma_suche ne passent jamais à « an » ;
   - baustellen_1218 passe à « an » après la forme de PLANSPIEL-3.
9. **DRAUSSEN :** option A (texte du sol sur une rue libre), clé fix:planspiel_boden_1219.
10. **P vitesse :** viser < 3 s pour l'ouverture du Planspiel. Le lot zwilling_vorrang est prioritaire (MZ à froid 9,5 s → < 2 s).
11. **Basis 0 :** la garde générique est posée. La cause est non établie (vertrag.js : lecture refusée par le mode auto).
12. **Barrels V2 dans la Hülle d'App.jsx :** chemins directs (RACCORD signaleTor + 31 fichiers ; juges→richter en WIP ; maEcht.js chez TERRAIN, non fait).
13. **MZ :** CSS « en texte » = faux positif du banc (zone non rendue). Le banc est corrigé (4103a0c82f).

## 3. CE QUE COORD FAISAIT AU MOMENT DE L'ARRÊT (09:34Z)

Voir `../REPRISE-COORD-COMPTE2.md` §2 (file de déploiement) et §7 (compléments). En bref :
- Le lesbar de ROUGES (742efa43ac) attendait sa fusion sur la prod.
- Le TEXTE de PLANSPIEL-2 (6fa429174c) attendait le lesbar.
- tor2 de PLANSPIEL (4f30bcb1cd) : les bancs Berlin et la sécurité étaient en cours.
- Le hotfix quartiers de PLANSPIEL-3 (415b8120f9) était en série de preuves.
- V2 R2 (699a76064b) : bloqué par la revue SELBST.
- RECETTE : non-régression de la prod interrompue à 15/321 fichiers, avec **4 rouges non classés sur des fichiers déployés le matin**.
- DOSSIER : faux vert **Neu in Team** trouvé en prod.

## 4. CE QUE COORD PRÉVOYAIT (ordre prévu)

1. Rejouer les 4 rouges de RECETTE (5ad3b1a410, sans carte forcée), puis finir la non-régression de la prod.
2. Neu in Team : faux vert → « nicht gelesen », sous kein_falsches_gruen.
3. ROUGES lesbar → prod, puis la clé fix:planspiel_einstellen_lesbar_1219.
4. PLANSPIEL-2 TEXTE → prod, puis la clé fix:planspiel_texte_1219.
5. PLANSPIEL tor2 → prod.
6. PLANSPIEL-3 hotfix quartiers → prod.
7. V2 R2 : les 5 corrections, les contrôles MZ, TERRAIN klick-r2, QUELLEN et le delta SELBST, puis la prod avec ses 20 clés, les 6 lignes, la R2b et nachprod-r2.
8. P : zwilling_vorrang (lot prioritaire « Zwilling ultra rapide »), mesure combinée de l'ouverture, ficheSaeubern tardif.
9. BODEN (DRAUSSEN etc.) et netz.signal honnête (« kein Verlauf gelesen »).
10. **Pose n** :
    - fusion prod→essai : 22 conflits Planspiel, à faire par PLANSPIEL-3 et SELBST ;
    - 3 conflits de fond ;
    - 5 PRÊT du compte 2 à rebaser ;
    - bancs ;
    - 25 migrations staging→prod ;
    - allumage des clés ALLUMER moins les retraits, après vérification CSS.
11. Verdict sur chaque branche AUCUN d'`INVENTAIRE-LOTS.md`.
12. **Audit profond final**, puis corrections. Les points connus sont au §5 de REPRISE.

## 5. FICHIERS DE CONTRÔLE DE COORD (copiés dans `controle/`)

| Fichier | Ce que c'est |
|---|---|
| qfull.mjs, smoke.sql, smoke3.sql | SQL sur prod ou staging (jeton lu depuis l'env) et smoke (4+4 « ok »:true) |
| q.mjs, mig.mjs, logs.mjs | outils de requête, de migrations et de logs (aucun secret dedans) |
| merge-suite.sh, gen-resolve.sh, resolve-commun.py, nach-union.mjs, refresh-reprise.py, run-tests*.sh | aides à la fusion et à la régénération utilisées pendant les poses |
| ids-zaehlen.sql, weg.sql | requêtes de contrôle |
| a-livrer.txt | liste des lots à livrer, tenue par COORD |
| oublis.txt, oublis2.txt, oublis3.txt, oublis-cherry.txt | chasse aux lots oubliés (passes successives) |
| non-fusionnees.txt | branches non fusionnées, à une date antérieure |
| recentes.txt | branches récentes |
| LISTE-RESTE-V2-1218.md | ce qui reste de la V2 (au 18.12) |
| concept-v2.md | **le concept V2 complet** |
| etude-1.md, etude-2.md, etude-3.md | les 3 études du concept, ligne par ligne |
| allume21.txt, allume23.txt, allume31.txt | listes de clés allumées par lot |
| cles-an.txt, cles-aus.txt | clés AN et AUS, à un instant antérieur |
| regles-fenetre.txt | règles données aux fenêtres |
| REPRISE-PROMPT-COORD-ancien.md | prompt de reprise de COORD (version d'avant) |

Fichiers de contrôle déjà sur le bus (`docs/plan-1217/`) :
- PROD-SHA ;
- CLES-AN-PROD.txt (1231 clés, 09:10Z) ;
- POSE-N-PLAN.md, POSE-N-LISTE.md, POSE-N-ORDRE.md, RESTE-POSE-N.md, RECETTE-POSE-N.md, MESURE-POSE-N.md, CLES-APRES-POSE-N.md ;
- AUDIT-CLES.md/.tsv, AUDIT-R01-R60.md ;
- ORGANISATION-ZERO-OUBLI.md, LIVRAISON-COMPLETE.md, INVENTAIRE.md ;
- compte2/{PRETS,REPONSES,SUIVI-1219,FILE-LOTS,A-LIVRER,A-POSER-TETE}.md ;
- outils-b/ (B) et outils/p-vitesse/ (P).

Volontairement NON copiés : les fichiers qui contiennent des données personnelles ou des réponses brutes du serveur (kw52-*, ist-*.json, prod-*.json, srv-*.json, authcfg.json, sauvegardes). Les logs de build et de pose sont de simples traces, sans valeur pour la reprise.

## 6. LES 14 FENÊTRES : rôle, session et où trouver leur passé

| Fenêtre | Rôle | Session (archivée) | Passé / présent / futur | État à l'arrêt (ARRET-1219.md) |
|---|---|---|---|---|
| B | Abläufe/Vernetzung, puis **poseur de l'essai pose n** | session_016ocQJZoDkm3LW5tC9Qteu2 | etat/B.md + RELAIS-B-1219.md + outils-b/ | essai 3bacf4b2ad ; 44 PRÊT du compte 2 posés, 5 non posés ; 3 conflits de fond ; 23 fiches Empfehlung à écrire |
| V2 | écrans V2 (§10), R0/R1/R2 | session_016ocQJcMCAdqwkvxNXAmM1S | etat/V2.md | r2-fix 699a76064b, BLOQUÉ par la revue SELBST ; nachprod a5c07f5e75 |
| TERRAIN | terrain/téléphone (§10.5), hotfix7 | session_016ocQJYgVBEMd5JFNBmfmKA | etat/V2-TERRAIN.md | aus-octet 5c34fb8c90 PRÊT ; klick-r2 1821246d4b non lancé ; barrel maEcht.js non fait |
| MZ | Mein Zwilling bureau (§10.4), banc des noms | session_016ocQJbMfBHSM8ds3y5gbYd | etat/V2-MZ.md | namen-r0 973ee2b5d0 WIP ; i157d de9830d913 PRÊT ; garde-a8 93fc57a3b6 PRÊT |
| C | garde de paie, scripts, couverture | session_016ocQJXmhffccMSMvcKJwi6 | etat/C.md + SCRIPTS-SANS-PAIE.md | 1219c 293e8a4d7b PRÊT ; optin e71a3b2b14 WIP non testé ; 27 bancs à filtrer |
| P | pupitre et vitesse du Planspiel | session_016ocQJbcY8Busuxhj93vzqZ | etat/P.md + outils/p-vitesse/ | ouverture-2 0a9b80f319 PRÊT ; h6-garde 6a63c72da4 PRÊT ; blatt-layout b47d36e306 WIP |
| SELBST | écran Selbstständigkeit, revues | session_016ocQJZ6TZzFfqxxtqqzf8L | etat/V2-SELBST.md | erfunden-c1 2fd0c8db7e PRÊT ; delta R2 non fait |
| RACCORD | raccordements, relais du compte 2 | session_016ocQJZAfZzfrqrDHY3B5dx | etat/V2-RACCORD.md + compte2/SUIVI-1219.md | barrel 3eac8bc50c posé ; juges→richter 33fa27ea16 WIP ; leser-anker ⑬ non fait |
| RECETTE | recette R01–R60, grilles | session_016ocQJarDNJwT9T71E5Qs6N | etat/V2-RECETTE.md + RECETTE-POSE-N.md | paie-garde-refus d90b6e3b87 (conflit sicht-1218) ; non-régression de la prod interrompue (4 rouges) |
| ROUGES | rouges hérités, lisibilité Einstellen | session_016ocQJaZeiNVPxK57X79wLu | etat/ROUGES.md | lesbar 742efa43ac PRÊT ; demo-netzverlauf baaa381171 REFUSÉ |
| PLANSPIEL | Planspiel de prod = V2, hotfixes | session_016ocQJZkqe4dYh21s4VM5P4 | ETAT-PLANSPIEL-1219.md (branche relais 0bc5be1488) | tor2 4f30bcb1cd WIP ; BODEN mesuré, non codé ; 8 archives archive/planspiel-1219/* |
| PLANSPIEL-2 | intérieurs des domaines | session_016ocQJa73pPp462nNNygtgC | etat/PLANSPIEL-2.md | TEXTE 6fa429174c PRÊT ; VERDICTS f8c2e03643 ; Anträge sans lieu peint |
| PLANSPIEL-3 | intérieurs des profils, formes | session_016ocQJbaP8yxEkY9PAUcrkR | etat/PLANSPIEL-3.md | hotfix quartiers 415b8120f9 WIP ; cles-essai-2 83679a98f6 ; innen-form b0889ea2f1 PRÊT. ⚠ Le système signalait du travail local non poussé à l'archivage (la fenêtre disait tout avoir poussé). |
| QUELLEN | sources et heure de lecture, chasses | session_016ocQJZpLUtAhTz6tTAx4My | ETAT-QUELLEN-1219.md | chasse Planspiel en prod à relancer ; architektur n°5 attend le compte 2 |
| DOSSIER | dossier de décision, faux verts | session_016ocQJXjq4H2ibdd8ZmGBiw | RESULTATS.md (dossier-fv-banc b87c752ed4) | Neu in Team ROUGE en prod ; fiches 4d76c70d22 posées |
| COORD | coordination | session_016ocQJatBBaZirdExaWcnyL | ce fichier + etat/COORD.md + REPRISE-COORD-COMPTE2.md | arrêté, prod e975655dc8 |

Les transcriptions complètes des sessions archivées restent lisibles par le Chef dans son interface Claude Code, pour celui qui en aurait besoin.
