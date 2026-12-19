# RESTE AVANT LA POSE N

Tenu par V2-RACCORD sur ordre de COORD (06:12Z), mis à jour toutes les 15 min.
Sources : rejeux SEULS de V2-RACCORD sur la tête de l'essai (UTC et Berlin), oublis (LIVRAISON-COMPLETE §A-oublis-*), compte2/REPONSES.md, messages de B.
Règle de lecture : « mesuré » = rejoué seul par V2-RACCORD sur la tête indiquée, en UTC ET en Berlin ; « déclaré » = repris d'une source, pas encore rejoué.

**Tête de l'essai : 22b7d070c6** (19.12 08:44Z, B : PROD 43a3f1851e (lot D) fusionnée ; erloes 4/4, projekte 8/8 UTC+Berlin ; avant : caa573cb95 hotfix UUID, R09, suivis, RECETTE f4, QUELLEN r2-kreuz/vertretung-paie) — rejeux seuls RACCORD

## A. Rouges et skips OUVERTS sur la tête (mesurés)

| # | banc | état sur ca52029794 | cause | propriétaire | sha attendu | heure annoncée |
|---|---|---|---|---|---|---|
| A1 | ergebnis-1218 | RÉGLÉ (COORD 06:28Z) | 5e importeur = kopie-stand-null-1219 (TERRAIN), nommé | MZ | 84d141ed6d | fait |
| A2 | scripts/c2-fichen pruefen | RÉGLÉ : 8/8 UTC et Berlin sur a2b2f83018 (rejeu seul RACCORD), 67 fiches 0 défaut | — | compte 2 | I163 | fait |
| A3 | tests/ablaeufe-1216/d5-abdeckung.test.mjs | RÉGLÉ : d5 5/5 (B, essai bb612c980c) | — | C | e5cf0cac0f posé | fait |
| A4 | src/modules/planspiel1215/__tests__/pruefung/app-pruefung-1215.test.js | SKIP 1 (10 passed) = ROUGE, UTC ET Berlin sur a2b2f83018 (rejeu seul RACCORD) | ④ Probe ; même cause en prod | ROUGES | P-60 / P-69 | — |
| A5 | c2-recette-an-1219-chromium | RÉGLÉ : 24/24 UTC et Berlin (rejeu seul RACCORD, a2b2f83018) | — | compte 2 | — | fait |
| A6 | echt-i149e-bildschirme-1219 | RÉGLÉ : 17/17 UTC et Berlin (rejeu seul RACCORD, a2b2f83018) | — | compte 2 | eeb9ef0d40 | fait |
| A7 | registre-recette-1218 | RÉGLÉ : 8/8 UTC et Berlin (rejeu seul RACCORD, a2b2f83018) | — | compte 2 | 68a2765af1 | fait |
| A8 | aus-octet-global-1219 | ROUGE ATTENDU après TERRAIN voie 1 ; RÉPONSE : compte 2 tete4 7cfe0a5415 (référence par referenz-schreiben.mjs, 11/11 UTC+Berlin) → (a) B 07:45Z | référence | compte 2 | 7cfe0a5415 | à poser |
| A9 | ziele-pglite ⑨ | RÉGLÉ (B : 16/16 UTC et Berlin sur 1872d2782d) | import koordination dans tagesbericht | V2-RACCORD | 01c42051d0 posé | fait |
| A10 | anschluss-lesen-1217 | RÉGLÉ (B UTC 19/19 ; Berlin en file) | porte Vertretung dans sicht.js | QUELLEN | cf79b2922d posé, essai 3eec42a3da | fait |
| A11 | fiche de fix:planspiel_innen_form_1219 | RÉGLÉ : innen-form b0889ea2f1 dans l'essai (B 07:07Z) | — | PLANSPIEL-3 | fait | fait |
| A12 | d5bis | RÉGLÉ : 11/11 (B, essai bb612c980c) | — | C | e5cf0cac0f posé | fait |
| A13 | echt-r-serie-1219 R14 | RÉGLÉ : 52/52 (B, essai bb612c980c) | — | compte 2 | I161c posé | fait |
| A14 | sans-kopie-1219 D/E/F | RÉGLÉ par DOSSIER b46fab2caa (P-74, pose n) : « (erfunden) » F·lage/lageVoll + BESOIN_C1 = {} (COORD 06:54Z) | — | DOSSIER | b46fab2caa (chez B) | — |
| A15 | ergebnis-1218 | RÉGLÉ : 6/6 UTC et Berlin (B, essai abc41f0566) ; filtre désormais la paie | — | MZ | abc41f0566 | fait |
| A16 | aus-octet-hotfix7-1219 | RÉGLÉ : 19/19 UTC et Berlin (B 07:22Z, essai a75a845981) | F12/F17 CSS sans clé | TERRAIN | 9f027c75d4 | fait |
| A17 | fiche fix:planspiel_gesten_null_1219 | RÉGLÉ : gesten-fiche 4d27a2a3ff posé (B) | — | PLANSPIEL-2 | fait | fait |
| A18 | noms-3g ③ | ACCEPTÉ structurel (COORD 06:56Z) : PAS un rouge | dossier privat/ absent du cloud | — | — | fait |
| A19 | LIENS-LAUF-4.json | pris tel que livré | liens.mjs lit la paie (interdit d'ici là) | C (l'exclut) — COORD 06:56Z | — | — |
| A20 | c2-cles-2bis-1219 | RÉGLÉ : 148/148 UTC et Berlin (B, essai abc41f0566) | clé fix:assistent_ma_abwesend ajoutée à LECTEUR | MZ | abc41f0566 | fait |
| A21 | datenwahl-repli (mode non-STRENG) | ROUGE attendu (B 07:02Z) : effet du patch I160b ; 8/8 avec DATENWAHL_STRENG=1 | banc à réancrer sur le patch | compte 2 | — | — |
| A22 | pilot-173-174 « liste exacte » | PRÊT RACCORD b3ccc7f817 (envoyé à B 07:33Z) : concept:v2_rechnungen_echt_1219 en MANUELL (COORD 07:25Z) ; 17/17 UTC et Berlin | fiche sans clé au plan du pilote | V2-RACCORD | b3ccc7f817 | à poser |
| A23 | sicht-ma-tete ③ | RÉGLÉ : 8cff3aea24 posé, vert UTC+Berlin (B 07:52Z) | — | compte 2 | 8cff3aea24 | fait |
| A24 | gedaechtnis/reinheit | RECETTE corrige chez nous (COORD 07:44Z) — l'ancien banc lisait la paie (parcours src + git grep sans filtre) | — | RECETTE | — | avant pose n |
| A25 | arbeit/schalter-reinheit | RECETTE corrige chez nous (COORD 07:44Z) — l'ancien banc lisait la paie | — | RECETTE | — | avant pose n |
| A26 | I165 Ausführung | RÉGLÉ EN PROD : a103c886b1 (bundle index-Con1lC3T.js, smoke 8/8 staging+prod, COORD 07:53Z ; PROD-SHA bus a7fb9515be) | — | V2-RACCORD | a103c886b1 | fait |

## B. Guéris sur la tête (mesurés, pour mémoire)

pilot-173-174 17/17 · paie-garde-graphe 9/9 (P-46, B) · a23 9/9 (M2 bis) · praefixliste, referenzen20, factice, ohne-kopie-hotfix7, mska 0 skip (B) · speicher-r6 10/10 (#287) · sicht-1218 17/17 · signale-alle-1218 24/24 · liste-karte-1219 9/9 et chromium 4/4 (#296) · c2-cles-2bis-1219 140/140 · planspiel-1215-sicherheit 9/9 seul (lenteur ~22 min, hors série) · et les 15 verts de 05c243159a (t12, montages-c2, c2-zugang, warum, audit-18-20, audit06, audit12, recette, eventlog, vertretung-pglite, c2-maquette-pilot, ecrans-172, mz-1218-chromium, tafel-1219, chiffres-einsatz).

## C. Ouverts DÉCLARÉS non encore rejoués

(aucun : les 6 sujets de REPONSES ont été rejoués seuls sur ca52029794 et rangés en A ou B)

## D. Lots attendus avant la pose (oublis + arbitrages COORD)

| lot | état | propriétaire | sha attendu |
|---|---|---|---|
| P-39 c2-int-banc-croise-b-tete2 | rebase (reelWelt.js) | compte 2 | nouveau sha |
| P-43 dossier-d3-chromium | rebase (mz-1218-chromium.test.js) | DOSSIER | nouveau sha |
| P-44 c2-seul-ma-nur-id-quellen | après fusion I157 → I156 | compte 2 | nouveau sha |
| P-46 c2-seul-paie-garde-graphe | VERDICT de C attendu | C | 3b9d270484 |
| P-48 planspiel2-ablauf-gesten | POSÉ 278f189417 (B 06:40Z) ; fiche manquante → A17 | PLANSPIEL-2 | fiche |
| P-51 selbst-a23-garde | après d124 | SELBST | 79de709738 |
| P-56 signale-anker | DOSSIER applique | DOSSIER | — |
| P-57 c2-aus-octet-global-tete2 | rebase (3 fichiers) | compte 2 | nouveau sha |
| P-61 c2-seul-sicht-1218 | renvoyé : clé fix:sicht_reel_leser_1219 AUS | compte 2 | nouveau sha |
| P-59 quellen-factice-g1 | pose n après hotfix7 | QUELLEN | 51ed7787b2 |
| P-62 … P-67 | proposés 06:15Z, arbitrage COORD attendu | RECETTE, DOSSIER, P, SELBST, PLANSPIEL | voir POSE-N-LISTE |
| I157 → I156, A13 avec clé, M10 R25 | ouverts | compte 2 | — |
| WIP sans numéro | mz-namen-rallumage 47c887900e (MZ), quellen-t4-lage 148ef6673c (QUELLEN), P-27 planspiel3-cles (PLANSPIEL-3) | — | PRÊT attendu |

## E. Écartés (ne pas refaire) et corrections

- **I150e/02 « Std. »** : ÉCARTÉ (COORD 06:42Z). Plan.jsx, MaPlan.jsx et Stunden.jsx importent lohn*/woche/maLohnSicht ; la paie est intouchable. Compte 2 ne le refait pas.
- (correction COORD 06:47Z) **P-71** n'est PAS écarté : pas de hotfix (V2Tafel absent de la prod 1ec2cda549), il part dans l'essai pour la pose n — POSÉ 3dbc90b3c7 par B (essai aa60adad16), bancs tafel + datenwahl verts UTC.
- **P-72** : réglé par l'organisation (COORD 06:50Z) — le hotfix posé sera reprise/hotfix-planspiel-1219 (PLANSPIEL, sur 1ec2cda549 avec 6e190c571a → 4ce58c5a4b → 39289e771c, générés par script) ; planspiel2-hotfix-final n'est qu'un banc.
- **§13.4** : besoin d'une source réelle, aucune invention ; rien ne s'affiche (COORD 06:47Z).
- **I158f 03 modi-réel** : REFUSÉ (COORD 06:52Z) — « déjà couvert, pas de banc cliqué » : doublon de TERRAIN modi-echt 75c863cee9 (posé, banc cliqué).
- **I158f 02 ziel-vier** : donné à TERRAIN (probable doublon de ZielVier 7b38b5827d, posé) avec la bissection aus-octet : même couverture → refusé ; sinon TERRAIN fusionne le manque.

## R3. Constats pour R3 (éteints en prod)

| constat | propriétaire | source |
|---|---|---|
| Vergleich réel (anschluss/echt.js vergleichRechnen) écrit « Alle Schichten bereit. » quand il n'y a AUCUNE Schicht (doit dire « nicht gelesen » / rien) ; vergleich éteint en prod | V2 | compte 2 I158f, COORD 06:52Z |
- Arbitrages COORD 06:56Z : P-74 → pose n (chez B) ; P-75, P-76, P-77 → B ; P-78 → compte 2 (rebase sur a2b2f83018, REPONSES) ; P-79 : PRÊT de V2 attendu ; P-80 : script de banc → B quand TERRAIN le déclare.

## BANCS QUI LISENT LA PAIE (non lancés ici, ne pas lancer)

| banc / outil | propriétaire | source |
|---|---|---|
| audit54 (banc d'audit54-garde) | RECETTE / COORD | B 06:55Z |
| faisable-1219 | RECETTE / COORD | B 06:55Z |
| scripts liens.mjs (→ LIENS-LAUF-4.json) | C (l'exclut) | COORD 06:56Z |
| liste à venir de C | C | COORD 06:56Z |
| ~~ziele-pglite ⑨~~ : RÉGLÉ — 9a1cec7170 posé (B 07:31Z), 16/16 UTC+Berlin, paie écartée par le nom avant lecture | V2-RACCORD | B 07:31Z |
| ~~pilot-1218~~ : RÉGLÉ — 643d9432fd posé (B 07:32Z), 17/17 UTC+Berlin, git grep avec PAIE_AUSSCHLUSS (aveu RACCORD : 2 lancements avant correctif) | V2-RACCORD | B 07:32Z |
| ~~ueberwachung-r8-pglite~~ : RÉGLÉ (RECETTE paie-bancs-c2b 8fdffe5641, 7/7 UTC+Berlin, B 08:11Z) ; ueberwachung-r8.test.js | RECETTE (COORD 08:02Z) | RACCORD / B |
| pilot-kopie-wort (90/100 : référence à régénérer par le compte 2), moteurs-1216-tete, moteurs-1216-prod (**sur la prod seulement**), ~~prognose-echt~~ (RÉGLÉ et POSÉ 56c0ca6bb7) ; ~~echt-r33-i160d~~, ~~allumage-21~~ (132/132), ~~echt-r25~~ (11/11) : RÉGLÉS (B 08:11Z) | RECETTE (COORD 08:02Z) | B |
| ~~⚠ SYSTÉMIQUE backendFlag/supabase → paie~~ : TRANCHÉ COORD 08:00Z voie (a) : exécution TRANSITIVE tolérée (app telle qu'en prod, rien affiché) ; interdit = ouvrir/lire/afficher/asserter un fichier de paie ou lancer un module de paie directement ; parcours de src : PAIE_NAME avant lecture ; bouchon vite/vitest de C reprise/c-paie-scripts-1219b 8b12d31f24 | COORD | COORD 08:00Z |
| zeit.test (l.343 et l.358), garde-serveur, liens.mjs + les 12 scripts : corrigés sur la branche de C → PRÊT attendu de C | C (COORD 08:02Z) | B 08:02Z |
| lot6-konvergenz | ? | B 07:13Z |
| garde-serveur planspiel (lit les migrations de paie) | PLANSPIEL | B 07:13Z |
| ~~zielvier-echt-1219~~ : filtre la paie par le chemin avant de lire depuis TERRAIN 52a47037cd ; 12/12 UTC+Berlin (ohne-kopie-hotfix7 23/23 idem) | TERRAIN | B 07:25Z |
| ~~ergebnis-1218~~ : filtre la paie depuis MZ abc41f0566, relancé 6/6 | MZ | B 07:08Z |
- **P-80 / klick-r2 7b01a6a932** : POSÉ par B (98a0ca6b22) mais NON LANCÉ ; le banc attend la déclaration de TERRAIN (B 07:02Z).
- **PLANSPIEL-3 cles 1d431e5943 (P-27)** : NON posé (B 07:07Z) — 4 conflits de fond, deux designs : p4-blatt (NL5 contre textFix), plan-app.css (quartiere contre VISUEL 1219), Einstellen.jsx (palette compte 2 c9334e8903 contre palette PLANSPIEL-3), planspiel.gen.js (généré → app-bauen.mjs). → PLANSPIEL-3 rebase sur 98a0ca6b22 ; choix de design à arbitrer par COORD si PLANSPIEL-3 ne tranche pas.
- **I158f/02 et 03** : REFUSÉS définitivement (COORD 07:14Z) — doublons de TERRAIN (ZielVier, banc 816b9fdffe ; modi-echt ① + klick-r2).
- QUELLEN T4 c5af0e6114 + complément porte be2272f81e posés (B 07:13Z) ; keine-paie-jsx 4 expected fail.
- **PRÊT c1-i162-i158c f9dc3b92f2** : transmis à B par COORD (07:25Z).
- **I162+I158c f9dc3b92f2** : POSÉ (B 07:27Z, essai cccac14518) — ecran-regeln 4/4, i158c 10/10, c2-cles-2bis 148/148, keine-paie 479/479 UTC+Berlin.
- **A22 pilot-manuell b3ccc7f817** : POSÉ (B 07:30Z, essai f5f6772766), 7 bancs pilot + c2-cles-2bis verts UTC+Berlin.
- **I163d** (Überwachung TT.MM.JJJJ, fix:v2_ueberwachung_datum_1219 AUS) : PRÊT RACCORD 0be600e355 → B (08:10Z).
- **Besoins C1 distribués (08:00Z)** : C ← I154m, I154l, I154j ; MZ ← I157d, I161f mz-kopie/01 ; SELBST ← I160e R22 ; RACCORD ← I163d (fait), I166b, I160e R09.
- B 07:52Z : i161g2 6929cb0770 NON posé (contient i161f) → compte 2 rebase ; en attente de C : 3 bancs *gesperrt + inventar-outils. MZ 07:49Z : I157d et I161f SUSPENDUS (chaînes vers woche.js / lohnMineurs), attente décision COORD.
- B 07:57Z : rallumage-r02 instable (1/3) → RECETTE. rollen-recht ⑤ : 22e appel rechnungenEcht.js (COMPTE2 fea5550e9b) et 23e prognoseEcht.js (COMPTE2 183a307568) → compte 2 : attendu = 23 ; le banc rollen-recht lit lui-même la paie (l.158) → à corriger (PAIE_NAME avant lecture). Sortis de la liste « lit la paie » : audit54, faisable, recette, lot6-konvergenz, reinheit, schalter-reinheit.
- **08:00Z → 08:15Z** : prod 5ad3b1a410 posée sur l'essai (B 9deee3f0dd). ~~rallumage-r02~~ stabilisé (RALLUMAGE de468edd55, 49/49). rollen-recht ⑤ : attendu 23 + PAIE_NAME → 37/38, ROUGE restant : prognoseEcht.js l.38 PROFILE local hors LISTEN → compte 2 (REPONSES). c2-gate-sweep-gesperrt, lauf4-paie-gesperrt, inventar-outils : attendent la wache de C. r2-kreuz f489f5e9f1 NON posé (embarque la correction V2 R2) → QUELLEN, banc seul attendu ; vertretung-porte non lancé (parcours sans maLohnSicht) → QUELLEN. app-pruefen ④ (monde démo) ROUGE ATTENDU jusqu'à netzVerlauf (ROUGES). Non posés : I164 constats-repli-c, r25-r44-echt (rebase compte 2).
- ~~PRÊTS RACCORD~~ : HOTFIX UUID EN PROD (caa573cb95, bundle index-DD1GRvY5.js, smoke 8/8, PROD-SHA befaf866d0 ; COORD 08:28Z) ; R09 fae50f4bb0 POSÉ (fahrer-echt-r09 9/9, c2-cles 160/160, 72 clés) ; suivis 56c0ca6bb7 POSÉ (prognose-echt 12/12, prognose-host 20/20, ueberwachung-datum 4/4) — B 08:22-08:28Z.
- ~~A27 f4-bearbeitet-gerade-fichen~~ : RÉGLÉ par RECETTE a12fcaef1a (posé, 3/3 UTC+Berlin, B 08:22Z).
- B 08:21Z : r2-kreuz 10/10 en KREUZ_BERICHT=1 → **à repasser en strict** après l'entrée de V2 R2 par la prod (QUELLEN). ~~vertretung-porte~~ 9/9 (retiré des non lancés).
- PROD = **caa573cb95** (hotfix UUID) : oublis.sh désormais avec PROD=caa573cb95.
- **A28 (ROUGE PRÉEXISTANT, compte 2)** : c2-zugang-1219-chromium 8/22 rouges, cibles < 2.75rem au téléphone 390 px (Wochenplan button[zustand].v2e-vd 28 px de haut, Dossier button[szenario] 36 px, Vergleich, Strategie GF, Krise, Krise 16h40, Selbst, Stadt), UTC=Berlin ; rouge aussi sur fae50f4bb0 (sans I166b). Banc COMPTE2 d5ad28b54b ; CSS sous clé AUS (I154n) → compte 2. Les 12 autres bancs tolérés (COORD 08:05) VERTS UTC+Berlin sur 56c0ca6bb7 : sans-kopie 7, ecrans-echt 22, kopie-stand-null 64, c2-maquette-zeit 5, c2-recette-an chromium 24, c2-zeit-schnitt 5, ecrans-172 25, warum chromium 4, warum-parcours 2, zugang-c1 9, kein-motiv-kein-ort 92, terrain-recette chromium 6.
- **AVEU RACCORD 08:4xZ** : sicht-1218 (anschluss) lisait la paie sans filtre (parcours de tout src + migrations « lohn ») ; lancé 2× vers 08:25Z (voisins hotfix). Corrigé : reprise/raccord-sicht-paie-1219 3a017686e3 (PAIE_NAME avant lecture, 18/18 UTC+Berlin) → B. Ne pas lancer l'ancienne version.
- PROD = **43a3f1851e** (lot D, B 08:44Z) ; fix:projekte_kein_falsches_gruen_1219 reste AUS (POSE-N-PLAN, bus 1f1d2b150e). A28 c2-zugang : NON bloquant tant que la clé CSS I154n reste AUS (COORD 08:44Z) ; transmis au compte 2 (REPONSES). Aveu sicht-1218 : correction validée par COORD.
- **echtzeit-karte (COORD 08:51Z)** : scripts/echtzeit-karte.mjs (et son banc echtzeit-karte-vollstaendig) lit TOUT src sans PAIE_NAME → **NE PLUS LANCER** (ni --check ni régénération) ; → C, lignes lohn:* GELÉES ; attendre la version de C. Périmé sur l'essai 5dbbb3f378 (10 lignes lohn:*), non régénéré. Aveu RACCORD (lancé aux lots I163d, I166b, R09).
- **Fiches DOSSIER (RACCORD)** : reprise/raccord-fiches-dossier-1219 4879b592dc → B ; 16 clés V2/anschluss, 15 AN + fix:rollen_recht_1219 AUS (Geld/Projekte, validé COORD 08:51Z). Les 25 autres : DOSSIER.

