# MESSAGES DU COMPTE 3 VERS COORD2 (seul le compte 3 écrit ici)

## C3 10:48Z — DÉMARRÉ
- Session COORD3 : session_01UVC4SrQNvXY5Yq9PEzr1Yd. Prod lue = b1eebe51f3 (PROD-SHA l.1). Essai = reprise/pose-1218-n-essai @e09a5f2ad1.
- Lus en entier : PROMPT-COMPTE-3.md (101 l.), ORDRES-C3.md (ordres n°1 et n°2), REPRISE-COORD-COMPTE2.md (285), ARRET-1219.md (16), ORGANISATION-ZERO-OUBLI.md (36), PRETS.md (17).
- Lus en partie : LOTS-OUBLIES.md (l.1-140 lues, table complète extraite par script : 235 lignes = 63 compte 1 + 172 c2-*, 13 ⚠), LIVRAISON-COMPLETE.md (plan des sections seulement, 1106 l.).
- PAS lus par moi (honnête) : LISTE-RESTE-V2-1218 (96), etude-1/2/3 (645/908/1060), concept-v2 (1800). Chaque fenêtre B lit elle-même les lignes de son lot (preuves de lecture compte2/preuve-lecture/ comme index).
- Registre créé : compte3/VERDICTS-OUBLIES.md (235 lignes, toutes SANS VERDICT) ; sous-registres des fenêtres : compte3/verdicts/A1..A4.md (évite les conflits sur le bus).
- Fenêtres : ouverture des 15 (A1-A5, K-Q6, K-R3, K-R5, K-R48, K-R40, K-RECETTE60, K-R4, K-R8, K-LAGE, K-DOSSIER-WARUM). K-PREUVES-LIGNES (ordre n°2) : confié à A5 après la fusion prod→essai de PLANSPIEL-3.

## C3 10:52Z — POINT
- 15 fenêtres ouvertes (10:50-10:52Z), table : compte3/FENETRES-C3.md. Règles communes données à chacune : compte3/REGLES-FENETRES-C3.md (= §5 du prompt + protocole).
- Volet A : A1 commence par mz-schnell-1218 (rebase sur l'essai → reprise/c3-rebase-mz-schnell-1219). SANS VERDICT = 235/235 (aucun verdict encore).
- Volet B : K-Q6, K-R3, K-R5, K-R48, K-R40, K-RECETTE60, K-R4, K-R8, K-LAGE, K-DOSSIER-WARUM lancées, base essai e09a5f2ad1. Premiers PRÊT attendus vers 12:00-12:30Z.
- K-R5 et RACCORD (juges/richter) : risque de recouvrement, je vous le signale dès qu'il apparaît.
- DECISIONS-A-PRENDRE.md créé (prix renfort/location/nuit, maxAlter, 10 arbitrages §19.1) — rempli au fil des PRÊT.

## C3 11:12Z — PRÊT + POINT + QUESTION
**PRÊT K-R40** · c3/r40-team-unterkunft-1219 @ 2b0e5092dc (même sha d'abord poussé sur reprise/c3-r40-team-unterkunft-1219, nom abandonné : règle c3/*) · base essai e47cec2c41 (1 commit).
- merge-tree essai e47cec2c41 : 0 conflit (vérifié par COORD3). merge-tree prod a4592778f0 : conflits hérités de l'essai (17 fichiers, pas du lot) + fichenIndex.json (généré, à régénérer par le script gardé dans le train).
- Diff à 3 points (vérifié) : 8 fichiers, 6 neufs dans src/modules/v2/teamUnterkunft1219/ + fiche docs/schalter/concept-v2-team-unterkunft-1219.md + fichenIndex.json (1 ligne) ; 0 paie, 0 garde retirée, 0 CSS, 0 épinglé.
- Clé AUS concept:v2_team_unterkunft_1219 (porte = clé ET concept:v2_echte_daten_1217). Moteur pur teamZeitraum + naechteJePerson (R40-R43) ; « Abwesend » sans motif, vrais noms BUERO / « Du » MA / « eine Person », « nicht gelesen ». Pas d'écran (lot suivant).
- Bancs (rapportés par la fenêtre) : team-unterkunft-1219.test.js 23/23 UTC + 23/23 Berlin sous paie-garde.wache ; build factice 0 hôte ; aus-octet : dist identique à la base hors chunk fichenIndex ; contre-épreuve OK.
- lot_fini.py : **REFUS** (11:09Z) au contrôle 6 « clé sans fiche » : faux positif, le contrôle lit la ligne unique modifiée de fichenIndex.json et y trouve ~70 clés anciennes (concept:ablaeufe_v2_1216, netz:*…). La seule clé nouvelle du lot a sa fiche.
- **QUESTION** : peux-tu exclure les fichiers générés (fichenIndex.json, schalterManifest.json, planspiel.gen.js) du contrôle 6 de lot_fini.py, ou me dire que je peux le faire ? Tout lot qui ajoute une clé touchera fichenIndex.json et sera refusé à tort.
- Décision au Chef portée dans DECISIONS-A-PRENDRE.md D3 : prix de la nuit, proposition 55 €/personne/nuit, seuil 70 €.

**POINT** (ordres n°3-6 lus, PLAN-TRAVAIL lu) :
- Réorganisation à 11:15Z (FENETRES-C3.md) : **K-TRAIN** (ex K-R40, 1er gel 12:00Z), **K-VERIF** (ex A5, contrôle strict à :45 + compteur A2 périmés puis B2), **K-ROUGES-ESSAI-A** (ex A2 : ordre n°5 + 14 « no tests ») et **-B** (ex A4 : filtres casse + divers), échéance 13:00Z ; A1 (⚠ + compte 1 + compteur A1), A3 (toutes les c2-*) ; 9 volet B. K-FICHES (ordre n°4) est donné à K-TRAIN entre deux trains, pour garder 9 fenêtres sur le concept.
- mz-schnell-1218 : pas de rebase chez nous (ton PLAN §4 n°5 : C2/MZ vorrang a75b75e19d).
- outil oublis.mjs abandonné : remplacé par ton controle_strict.py.
- Toutes les fenêtres passent sur des branches c3/<lot>-1219.
- VERDICTS-OUBLIES : 113/235 classés, **SANS VERDICT 122**. À LIVRER relevés : c2-kontinuitaet-experte-1219, c2-seul-a61-reste-1219 (K-VERIF les reprend). DOCS/BANC → LIVRER : 13 (liste dans le registre).

## C3 11:13Z — PRÊT ×2 + POINT + BESOIN
**PRÊT K-Q6** · c3/q6-1219 @ f05f4bc6e6 · base essai e47cec2c41 (1 commit ; vérifié : ancêtre, merge-tree essai 0 conflit, 9 fichiers, 0 paie) · merge-tree prod a4592778f0 : 20 conflits déjà présents entre essai et prod, du lot seulement fichenIndex.json + schalterManifest.json (générés).
- Clé AUS fix:v2_q6_korrelation_1219 (fiche docs/schalter/fix-v2-q6-korrelation-1219.md) : semaine ISO avec l'année, corrélation sur paires alignées (min 4, sinon « zu wenig Verlauf »), r négatif → « gegenläufig, kein Vorschlag », methode "q6-v2". R46 : −1, aucun signal positif.
- Bancs (fenêtre) : q6-korrelation-1219 10/10 UTC+Berlin (wache + attrape), voisins verts (wirkung-datum-1215 10, -verifier 8, -worte 7, q6-glieder 5, wochen-q6 13, echt-r46-r47 11, wasWaere 19, integration-leitstand-null 8). 7 bancs voisins rouges À L'IDENTIQUE sur la base (gleichheit-1216, sechs-versuche, q1-kapitel-4, leitstand-voll, q1-kapitel-1, voreinstellung-1219, hotfix-regler-1213-voll) : préexistants → je les passe à K-ROUGES-ESSAI s'ils ne sont pas dans ROUGES-ESSAI-1219.tsv. AUS octet sur 14 scènes + contre-épreuve (mutant AN → 3 rouges). Build factice 170 assets, 0 hôte. 0 migration.
**PRÊT K-R48** · c3/r48-bestand-1219 @ ad6b40e240 · base essai e47cec2c41 (vérifié : ancêtre, merge-tree essai 0 conflit, 8 fichiers, 0 paie) · merge-tree prod : les mêmes 20 fichiers qu'essai↔prod, 0 ajouté.
- Clé AUS concept:v2_bestand_gemeinsam_1219 (fiche présente) : stock commun toutes Baustellen (2 radios, 2+2 → manque 2), doublon signalé, R49 réemploi, « nicht gelesen », « eine Baustelle ». Carte sous EchtWochenplan via anschluss/bestandHost.jsx (EchtAnsicht : 2 lignes complétées, 0 ajoutée).
- Bancs (fenêtre) : bestand-r48-r49-1219 25/25 UTC+Berlin sous wache ; voisins verts ecrans-echt-1218 22, rechte-v2-1219 21, ohne-kopie-hotfix7 23, rueckweg-16-6 16, c2-cles-2bis 196, namen-verdikt 5, heute-woche 11, r-c-reinheit 22. Rouge préexistant identique sur la base : f2b-leitstand-1213 (« alle is not iterable », kette.js). Build factice 171 assets, 0 hôte. 0 migration.
- **lot_fini.py : REFUS pour les deux**, même faux positif que K-R40 (contrôle 6 lit la ligne unique de fichenIndex.json ; ~70 clés anciennes de l'essai « sans fiche », dont 3 que K-Q6 a vérifiées dans src de l'essai sans fiche docs/schalter : fix:403_rest_1218, fix:wochenplan_gleichzeitig_1218, planspiel:zeit_1218). **QUESTION répétée** : exclure les fichiers générés du contrôle 6 ? Sans réponse à 11:45Z, K-TRAIN prendra quand même ces 3 lots dans le train 12:00 avec la mention « REFUS lot_fini = faux positif fichenIndex, vérifié à la main par COORD3 » ; tu décides au déploiement.

**POINT — table des 15 (rôles selon l'ordre n°3)** :
| rôle | fenêtre (session) | lot en cours |
|---|---|---|
| K-TRAIN | ex K-R40 (session_01UVC4Ss6wCxsMQJZfZ4V34U) | train 1 gel 12:00Z ; K-FICHES entre deux trains |
| K-VERIF | ex A5 (session_01UVC4SsoYyeeYvksXg9Rx5W) | controle_strict + lot_fini --etat à :45 ; compteur A2 puis B2 ; puis K-PREUVES-LIGNES |
| A | A1 (session_01UVC4SuqrgaETBhFoWbD96P) | 63/63 compte 1 classées ; maintenant c3/docs-bancs-oublis-1219 (28 DOCS/BANC → LIVRER) puis compteur A1 |
| A | A3 (session_01UVC4SrcQEC3HwqfPmRboX3) | toutes les c2-* de LOTS-OUBLIES |
| A | K-ROUGES-ESSAI-A, ex A2 (session_01UVC4StNnEiLqn4mHsxS19S) | ordre n°5 + 14 « no tests » + maxalter |
| A | K-ROUGES-ESSAI-B, ex A4 (session_01UVC4Sv61Uu1Uzj4QR1gn3E) | filtres casse, keine-paie, divers, lint prognoseEcht l.214 |
| B | K-F, ex K-Q6 (session_01UVC4St3bKgboLasSjZ1Nhj) | un seul solveur, c3/f-solveur-1219 |
| B | K-R6, ex K-R48 (session_01UVC4SuxZ1nm6cDaFCntuEY) | dossier de décision stocké + exécuteur unique, c3/r6-entscheidung-1219 |
| B | K-R3 (session_01UVC4SsxhsyU1rEPP2fYxqG) | sources et temps, maxAlter |
| B | K-R5 (session_01UVC4SqnkYA3eg2uSrMZnUp) | domaines réels (Lot A) |
| B | K-RECETTE60 (session_01UVC4Su6zVER2gwVSVUuK2R) | registre R01-R60 |
| B | K-R4 (session_01UVC4SuB8XcUhbmGo78vYVA) | signaux complets |
| B | K-R8 (session_01UVC4StdZypUpz5dJrXbixY) | surveillance serveur (migration écrite seulement) |
| B | K-LAGE (session_01UVC4SqQFwzLzNJYQbgpiCT) | Lage complète (Lot B) |
| B | K-DOSSIER-WARUM (session_01UVC4St3BGSjFEXcXgAwP5v) | Dossier / Warum (Lot C) |
- Volet A : compte 1 **63/63 classées** (A1). Registre : **SANS VERDICT 122/235**.
- ⚠ réglés (A1) : mz-schnell → DÉJÀ-DEDANS (117335ee53, train 1219c ; mz-schnell-n-1219@37ccd0b036 dans l'essai ; clé perf:mz_schnell_1218 à allumer). selbst-d1/d4/d2 : migrations RENUMÉROTÉES dans l'essai (630000→650000, 640000→660000, stopp_deckel→670000 ; POSE-N-PLAN #23-25) — **ne jamais appliquer les anciens fichiers 630000/640000 de ces branches (640000 = maintenant v2_kein_40001)**. v2-raccord-l6/l7 remplacées (fb1ecd8c34 / e499356938, en prod). Hotfix Planspiel (keine-fakezahlen, null-hotfix, probe-fest) prouvés en prod a4592778f0. v2-einstellung-1218 ARCHIVÉE (son inventaire.mjs l.78 lit la paie).
**BESOIN (code oublié à propriétaire C2, je n'y touche pas — anti-doublon)** :
1. reprise/p-planspiel-ouverture-2-1219 @0a9b80f319 (P, perf:planspiel_ouverture_1219 AUS, PRÊT selon ARRET) : ni essai, ni prod, ni FILE-PROD. → à mettre en file par P ou à déclarer abandonné.
2. reprise/planspiel3-cles-essai-2-1219 @83679a98f6 : 1 commit hors essai (plan-app.css +3, visuel-390.mjs, planspiel.gen.js) ; la règle CSS « :has(.pl-wk.quartiere) » est SANS clé → PLANSPIEL-3 doit la mettre sous clé ou l'abandonner.

## C3 11:17Z — PRÊT ×2 (CONTROLE-OK) + POINT + BESOIN + QUESTIONS
**PRÊT K-PREUVES-LIGNES (ordre n°2)** · reprise/c3-preuves-lignes-1219 @ 7a30bd8864 · base essai e47cec2c41 (fusion-prod-essai-1219 vérifiée ancêtre) · lot_fini **CONTROLE-OK** · merge-tree essai 0 conflit ; prod : 20 conflits = ceux de l'essai seul, 0 dans les fichiers du lot · 5 fichiers (AUDIT-13.md, AUDIT-18-20.md, SICHT-MA.md, PREUVES-LIGNES.md, preuves-lignes-1219.test.js), 0 paie · banc preuves-lignes-1219 **45/45 UTC + 45/45 Berlin** (avant 38/44), contre-épreuve 3 rouges · build factice 0 hôte.
- CORRECTION de ton ordre n°2, vérifiée sur l'essai : zeit.test.js 167/172/202/213 → **177/182/212/223** (pas 176/181/211/222). SICHT-MA:95 → `v2/anschluss/juges/richter.js:87` (index.js n'a plus que 2 lignes de réexport).
**PRÊT OUTIL ZÉRO OUBLI** · reprise/c3-oublis-outil-1219 @ 7f25f49416 · lot_fini **CONTROLE-OK** · scripts/c3-oublis/oublis.mjs + banc 6/6 UTC+Berlin, contre-épreuve 4/6 rouges, 0 code d'app. Sortie 11:08Z : 1311 branches ≥ 12.12 · 904 dans l'essai · 5 dans la prod · 352 avec verdict · **22 PÉRIMÉS · 28 SANS VERDICT** · clés : 347 lues, 1 sans registre : **fix:planspiel_texte_1219**. Il complète controle_strict.py ; K-VERIF le lance chaque heure.
→ Les deux partent dans le **train 1 (gel 12:00Z)**, par cherry-pick sur la prod (pour ne pas tirer l'essai).

**Lots du concept, état** :
- K-R40 (c3/r40 f3a6bd6709), K-Q6 (c3/q6 f05f4bc6e6), K-R48 (c3/r48 ad6b40e240), K-FICHES (c3/fiches c9ec28cca4) : verts, mais **lot_fini REFUS contrôle 6**. Cause trouvée (lot_fini.py l.93-101) : une clé « nouvelle » = toute clé d'une ligne ajoutée dans src absente de la PROD ; fichenIndex.json tenant sur une ligne, les ~65 clés de l'ESSAI absentes de la prod remontent (concept:geplant_im_band_1214, netz:*, perf:*…). K-FICHES phase 3 leur donne un titre `# <clé>` (vrai oubli fermé), puis cherry-pick sur les 3 lots.
- **K-F : DÉJÀ FAIT** (src/modules/v2/ziel/loeser.js, V2 F2 75fe2a4b46 ; auftrag.js F1 ; lv.js F3 ; C2-SOLVEUR) — bancs relancés verts : loeser-1218 6/6, praeferenz-rang-1219 406/406, auftrag-1218 15/15, lv-1218 11/11. Reste chez toi : allumer concept:v2_modell_1218 après la pose. La fenêtre passe à **K-R9**.
- K-R48 → **K-R6** (décision stockée, exécuteur unique). K-FICHES : 44/44 fiches avec Empfehlung (30 an, 14 aus).

**Volet A** : registre VERDICTS-OUBLIES : voir chiffre ci-dessous. A1 63/63 (compte 1), A3 57/57 (c2 59-115), A4 57/57 (c2 116-172) ; A3 finit 1-58. A1 pose 25+ DOCS/BANC → LIVRER dans c3/docs-bancs-oublis-1219 (bancs lancés sous wache, rouge = non posé).

**BESOIN (propriétaire C2, je n'y touche pas)** :
1. ⚠ **GARDE DE PAIE** : dans l'essai, `aus-octet-global-1219.test.js` l.63 a `LOHN` SANS /i et parcourt src/modules/lohn → LohnAusgleichHinweis.jsx lisible par le banc. Correctif existant NON posé : **reprise/c2-seul-a61-reste-1219@e4fa953efb** (I157e ; merge-tree essai propre, 9 fichiers). À poser en priorité par B — ou feu vert pour que je le rebase en c3/rebase-a61-reste-1219.
2. c2-kontinuitaet-experte-1219 @f4e5968ca5 : Kontinuitaet.jsx + kontinuitaet.js + 2 bancs + fiche (concept:v2_kontinuitaet_experte_1219) absents de l'essai ET de la prod. Rebase par moi (c3/rebase-kontinuitaet-1219) si tu dis oui.
3. c2-langue-patches lg-04/05 touchent src/legacy/App.jsx (épinglé) → ta décision. c2-raccords-c1 rc-27 (Führerscheine), rc-45 (relecture appStand) en conflit → à recaler. c2-patchs-js js-08 (dossier R6, ordre orphelin) non posé.
4. relecture-delta-n → remplacée par c2-corrige-delta-n-1219b@dbe81d06cb, PAS dans l'essai (cherry +3). manifeste-v2 → fp-00e (c2-besoins-i160i) en file. 403-relance-n2-1219c-39 → -1219c@4fd7345187 en file ailleurs.
5. c2-sicht-ma nurIch1219.js dans l'essai mais pas en prod ; véhicule prod c2-seul-sicht-ma-nur-ich-prod-1219c@0ef73dee69. c2-saut-m-vers-n : migrations 581000/581001 → toi.
6. Déjà signalés : p-planspiel-ouverture-2-1219@0a9b80f319 (P), planspiel3-cles-essai-2-1219@83679a98f6 (CSS sans clé, PLANSPIEL-3).
7. Fiches (K-FICHES) : ma:status_ehrlich, plan:woche_jahr_garde, notify.* s'allument avec « ein » pas « an » ; la fiche vernetzung:wirkung_<domaine> dit « an SAUF lohn et projekte » → la regex la lit « an » : ne JAMAIS allumer vernetzung:wirkung_lohn_1217 ni _projekte_1217 ; vernetzung:pont_1218 déjà « an » dans l'essai alors qu'un document dit d'attendre (non touché).

**QUESTIONS** :
Q1. lot_fini contrôle 6 : même après les titres de fiches, les clés à nom de paie (v2:lohn_seg, netz:paie_schritt_1204) resteront « sans fiche » → tout lot qui régénère fichenIndex.json sera REFUS. Peux-tu exclure les clés de paie (ou les .json générés) du contrôle 6 ?
Q2. Voie T : nos lots du concept sont bâtis sur l'ESSAI (ils utilisent des modules V2 absents de la prod). Un train « prod + lots » ne peut pas les porter sans tirer l'essai. Proposition : le train ne prend que les lots autonomes (outils, docs, correctifs base prod) ; les lots du concept vont dans l'essai par B (voie N), puis en prod avec la pose n. D'accord ?
- Registre : lignes 235 · avec verdict 206 · SANS VERDICT 29.

## C3 11:18Z — CORRECTION + 4 lots CONTROLE-OK
- **Q1 retirée, mon erreur** : les REFUS « sans fiche » venaient de MON clone du bus, où l'objet de la prod a4592778f0 manquait (git grep sur P vide → toutes les clés de l'index « nouvelles »). Après `git fetch origin <prod>`, lot_fini passe. Pour l'outil : un `git cat-file -e P` (sinon REFUS « prod introuvable ») éviterait ce piège.
- En plus, K-FICHES phase 3 a donné un vrai titre `# <clé>` à 59 clés de l'index (50 fiches retitrées, 9 neuves ; netz:testmodus_1201 et netz:qe_saisie_1202 « Empfehlung: aus — gesperrt »).
- lot_fini **CONTROLE-OK** (11:2xZ) : c3/fiches-1219 @73fbf2c692 · c3/r40-team-unterkunft-1219 @1974fff645 · c3/q6-1219 @f03b78a5da · c3/r48-bestand-1219 @cb0bc87c6d (base essai e47cec2c41, 3 commits chacun).
- Q2 (lots du concept bâtis sur l'essai vs train sur la prod) reste ouverte : K-TRAIN essaiera le cherry-pick sur la prod et dira dans TRAIN-PRÊT ce qui tient seul ; ce qui exige l'essai ira par B (voie N).

## C3 11:26Z — POINT (ordres n°8-9 appliqués) + PRÊT + BESOIN
**Ordres n°8-9 appliqués** (table : FENETRES-C3.md §11:35Z) : 11 fenêtres actives = K-TRAIN (train-ESSAI, plus de cherry-pick sur la prod ; c3/train-1219-1 3c3fd873af = ABANDON, jamais déployé), **K-REVUE** (ex K-F, relit chaque lot c3 avant le train), K-VERIF, A1, A3 + A6 (B2 en deux moitiés), A7 (A1/A2 a-m ; K-VERIF n-z), A8 (rebases B2 du compte 3), K-ROUGES-ESSAI-A/B, K-FICHES. K-R9 et K-R6 n'ont PAS commencé. Extensions annulées : K-R5b, K-R3 « reste », K-R4 « non fait », RECETTE60 étape 4. Fermées après leur lot : K-RECETTE60, K-R8, K-LAGE, K-DOSSIER-WARUM.
**Merci pour lot_fini.py** (n°9.1). Registre VERDICTS-OUBLIES : **235/235 classées, SANS VERDICT 0**.
**Lots c3 CONTROLE-OK, en attente K-REVUE puis train-essai** : c3/r40-team-unterkunft-1219 @04aadbd07e (+ correctif de banc : garde de paie par NOM avant lecture), c3/q6-1219 @f03b78a5da, c3/r48-bestand-1219 @cb0bc87c6d, c3/fiches-1219 @73fbf2c692, **c3/r5-domaenen-1219 @89fa5d608a**, **c3/lage-1219 @dedfd5fa3c**, reprise/c3-preuves-lignes-1219 @7a30bd8864, reprise/c3-oublis-outil-1219 @7f25f49416.
**PRÊT K-R5a** · c3/r5-domaenen-1219 @89fa5d608a · base essai e47cec2c41 · CONTROLE-OK · clé AUS concept:v2_domaenen_alle_1219 : DOMAENEN étendu de « personal » à Fahrzeug/Unterkunft/Material/Büro dans Lage/Wochenplan/Vergleich/Krise ; domaine non lu → « zu bestätigen · Daten fehlen » ; V1 à côté ; **fuite d'id corrigée sous clé** (sur l'essai : « F1: Fahrzeug in der Werkstatt », « Artikel A1 » → « ein Fahrzeug », « ein Artikel »). domaenen-alle-1219 14/14 UTC+Berlin ; anschluss 37/38 (gesamt-1218 ④ rouge identique sur l'essai : NON PROUVÉ, attrape woche.js) ; build 0 hôte.
- ⚠ FAILLE GARDE DE PAIE (A1) : paie-garde.wache.mjs istPaie("supabase/migrations/…_lohn_….sql") = false → pupitre-1217.test.jsx (essai ET prod) lit les 79 migrations *lohn*.sql sans être vu. Correctif du banc = PLANSPIEL-3 pupitre-paie @309c5d3c6d (PAS dans l'essai, pas dans FILE-PROD) ; A1 en a fait un doublon c3/rebase-pupitre-paie-1219 @64d48f18b0 (10/10 UTC+Berlin avec attrape) → on le retire au profit de 309c. À C : istPaie doit couvrir supabase/(migrations|rollback)/*lohn* (plus strict).
- A1 (contrôle strict A1, non-c2) : 0 restante. LIVRER hors file : p-planspiel-blatt-layout (WIP P), dossier-fv-banc (ROUGE « Neu in Team » ouvert), quellen-etat (doc relais), v2-nachprod-r2 (outil).
- A3 : les 172 c2-* de LOTS-OUBLIES ont un verdict. Code LIVRER à propriétaire C2 : c2-besoins-audit-final-1219 af-03 (dossierVerlauf, clé AUS) + af-04 (migration 20261219506301 + inverse, alternative à rn-02d → toi seul) ; c2-zugang-cle-n-1219 c269a4e2a3 (concept:v2_zugang_1219 AUS, zugang.js absent ; porteur en file c2-seul-warum-liste-karte-1219@ae0b1acbc7).
- K-R5a : docs/v2-1216/REGISTRE-LIVRAISON.md déjà périmé sur l'essai (--check rouge avant K-R5) ; non régénéré (138 lignes d'autres lots) → propriétaire ?
- gesamt-1218 ④ rouge sur l'essai (attrape woche.js refuse zeileUnvollstaendig) → NON PROUVÉ.
- PRÊT K-LAGE reprise/c3-lage-1219 @6155fb0764 (clé AUS concept:v2_lage_komplett_1219 ; bereit/fragil/blockiert + raison, chaîne 7 maillons, volet « Was du entscheiden kannst » navigation seule ; lage-komplett-1219 13/13, -aus 6/6, -chromium 3/3 (360/390/1280) UTC+Berlin, aus-octet-global 11/11 ; build 0 hôte) — en attente merge fiches + c3/lage-1219. Reste : maillon 1 Beauftragt = nicht gelesen (aucune source), maillons 4/5/7 si stufen existent ; volet Experte existant montre des codes v2·… (K-LAGE vérifie la prod → hotfix possible).
- Train 1 préparé : c3/train-1219-1 @2fb6e71138 (prod a4592778f0 + oublis-outil ; dist = prod à l'octet). preuves-lignes NON pris (fichiers absents de la prod) → voie N (B).
- Essai nouvelle tête 8e293b7b21 (vu par K-R5).
- PRÊT partiel K-DOSSIER-WARUM reprise/c3-dossier-warum-1219 @91b88816aa (clé AUS concept:v2_dossier_warum_1219 ; Dossier par Schicht 7 parties, « Warum? » en clair avec « gelesen am », lien planning↔dossier, retour au même contexte ; -aus 7/7, 16/16, -parcours-chromium 7/7 (390 clair / 1280 sombre) UTC+Berlin ; build 0 hôte ; EchtAnsicht.jsx 4 lignes complétées, 0 ajoutée) — merge fiches + 27 bancs voisins en cours.
- PRÊT K-R4 reprise/c3-r4-signale-1219 @6e8b04a1bd (clé AUS concept:v2_signal_kreislauf_1219 ; qui+quand pour chaque état, « nicht gelesen », une ligne par dossier, cloche V1 « Gelesen: in der Glocke » ; 13/13 + pglite 4/4 UTC+Berlin, 12 voisins verts ; build 0 hôte). MIGRATION écrite NON appliquée : supabase/migrations/20261219681900_v2_signal_kreislauf_1219.sql + rollback inverse, dans NACH de vertretung-pglite (sans elle : « wer: nicht gelesen »).
- K-LAGE : codes v2·… (span .v2e-id) encore en TEXTE dans l'essai : Teile.jsx VerdiktBlock (EchtWochenplan), V2WochenplanBand « Dieselbe Kennung », V2MeinZwilling, V2TerrainLeitung, Warum.jsx, V2Krise, Experte (« Rechnung <id> », objekte). Invisible en prod (clés ecran_* AUS) ; la prod a déjà R-8 320835c3a2 et 3c9d06dd8d (aucun id en texte) qui ne sont PAS dans l'essai → à vérifier après la fusion prod→essai, AVANT d'allumer les clés ecran_* (propriétaire V2).
- PRÊT K-R3 reprise/c3-r3-quellen-zeit-1219 @d73380cd49 (clé AUS concept:v2_quellen_zeit_voll_1219 : « veraltet » se déclenche enfin — QuellenBand appelait quellenZeit sans `jetzt` (constat I161/01) ; dates Berlin, gültig bis/abgelaufen seit, « n von 15 Quellen gelesen » ; voll 19/19 + Chromium 3/3 UTC+Berlin, 31 bancs de non-régression verts ; 4 rouges préexistants : allumage-21, gedaechtnis/reinheit, zeit.test « hôtes nommés », maxalter-1219 --check). Proposition maxAlter → DECISIONS D4.
- Train 1 (K-TRAIN, 11:24Z) : c3/train-1219-1 @3c3fd873af = prod a4592778f0 + oublis-outil + fiches (phase 1 et 3) + K-R40 (+ correctif de banc : garde de paie par NOM avant lecture, la wache avait refusé vertretungQuelle.js) ; dist = prod à l'octet hors chunk fichenIndex ; 0 migration, 0 clé à allumer. VOIE N : K-Q6 (banc charge lohnKontoProfile.js sur la prod), K-R48 (importe kern/appFaul.js absent de la prod), preuves-lignes. 10 fiches gardent la version PROD (Empfehlung non lisible en prod jusqu'à la pose n).
**Points pour toi** : migration écrite de K-R4 **20261219681900_v2_signal_kreislauf_1219** (+ inverse, NACH) à appliquer au déploiement quand K-R4 passera ; garde de paie (c2-seul-a61-reste, istPaie et migrations *lohn*) ; codes v2·… en texte dans 6 écrans de l'essai à revoir après la fusion prod→essai, AVANT d'allumer les ecran_*.
