# JOURNAL BRUT DE L’ARRÊT (ancienne version de REPRISE-PAR-A, gardée comme annexe). ATTENTION : certaines têtes y sont périmées ; REPRISE-PAR-A-1111.md et TETES-1111.md font foi.

# REPRISE PAR A — ce qu'il faut faire en premier (écrit le 11.11 ~01:20Z par session_01UVC4SsMGAjbDYWFiz6cwMd)
Tout ce dossier (CHEFS-1111/) est la copie des relevés des sous-coordinateurs ; il est repoussé toutes les 5 minutes jusqu'au signal.

## 1. Où en est la prod
- coord/train-ecrans-5 = ac82d59cc9 = TRAIN 29, déployé staging + prod le 11.11 ~00:27Z (index-CWKZGTeb.js, 133 fichiers, 3 URL à 200).
- Migrations en PROD : jusqu'à 20261110121000 (735 au manifeste). En STAGING seulement (posées 00:50Z, code 0) : 20261111101000, 102000, 106000, 106100, 106200, 106300 — elles attendent la phrase de Wilfrid « pose <numéro> en prod ».
- Interrupteurs : TOUS AUS en prod, y compris read_from/eigen_zeile de 20261110120000 (docs/schalter/eigen-zeile.md ; staging non basculé non plus, pas d'outil dédié, c'est une requête SQL).

## 2. TRAIN 30 — à finir (rien n'est déployé)
- Candidate : branche `claude/coord-trains-27-28-pamhni` @2a8b95bc09 (= a/train-30-assemblage-1111 @ca9c91d7b4 + train 29 + corrections du coordinateur). Contenu et exclusions : train-30.md.
- FAIT sur cette tête : registre d'attente = 030100 + les 6 migrations ci-dessus, db-manifest vergleich 0, invariants 22520/21440/1901, recale (33 fichiers), gate-sweep 40/40, chaîne à 0 (kontrollen 2 passages, liens ×4, profil-tage, joubar, leseplan, leser-anker ×3, poser), deux portes 0, wortlaut 0, banc du train 0 (après 3 corrections : bloc monat de notationRepository.stellungnahmeSpeichern dans kontrollen.mjs ; greffes NACH_32 de w4-reihenfolge ; zeitraumWache remise sur ses lignes), build 0 (133 fichiers).
- EN COURS à 01:20Z sur la machine du coordinateur (PERDU à la passation) : banc ENTIER, tranches 1–3 lancées 01:05Z. État lu : « aucune tranche finie ».
- À FAIRE PAR A : rejouer le banc ENTIER depuis la tête de la candidate (6 tranches : `npx vitest run src/__tests__ src/lib src/components src/modules --shard=i/6 --maxWorkers=4`), rejouer seuls les rouges ; attention aux bancs qui dépendent de l'heure (sante-prod/s1-waechter-uhr-ticken-t23 est rouge entre 23:00Z et 00:00Z : décision n° 32, pas une régression) ; puis `npm run build`, `git push origin HEAD:coord/train-ecrans-5`, `npm run deploy:beide`, curl des 3 URL, section dans ETAT. Ne PAS réécrire le manifeste prod avant que Wilfrid ait donné sa phrase pour les 6 migrations.

## 3. TRAIN 31 — déjà prêt à assembler (base = candidate du train 30)
- Correctifs du coordinateur (branches poussées) : a/fix-lib-2-1111 @6d31bbf364 (P020-F9, F7, F15) · a/fix-styles-1111 @8886bbb4b0 (P036-F2, P065-G4, P092-4, P005-06, F74, PH-H1 ; styles.js 21440 lignes, 10+/10− ; mesuré sur squelettes Chromium, pas à l’écran) · a/fix-lib-3-1111 (en cours à 01:20Z : P030-1/2/3 ; voir si la branche existe sur origin).
- Wagons : toutes les lignes « WAGON PRÊT : » de groupe-1.md … groupe-4.md (une revue ou un lot = un wagon). Lots J et L : seulement après qu'ils ont fusionné a/train-30-assemblage-1111 (J : conflit dokumentation/repository.js, antraege/logic.js ; L : banc hygiene-base/c-eventlog ⑤ à 73 ; pour L il faut d'abord `git revert ca9c91d7b4`). Lot C : seul auteur de src/legacy/App.jsx, se fond APRÈS K, G, E, D, quand il annonce FINI.
- Migrations neuves annoncées et leurs numéros : NUMEROS-1111.md. À renuméroter avant fonte : rev-fuhrpark (318000 → 308000), rev-ln (322000/322100 → 306000/306100), notation W1 (331100 → 309000) ; rev-ma-design a fusionné rev-ln aux anciens numéros (à refusionner).
- Méthode d'assemblage qui a marché (30 min pour 26 branches) : un agent local en worktree, consigne dans train-30.md (ordre, cas de conflit « côté train », exclusions).

## 4. Fenêtres
- Relevés : groupe-1.md (lots, vidéo) · groupe-2.md (revues 01–17) · groupe-3.md (18–34) · groupe-4.md (35–50) · groupe-5.md (parcours 001–035) · groupe-6.md (036–070) · groupe-7.md (071–100). Règles des sous-coordinateurs : BRIEF.md (avenants 1–15). Archivées : archives.md + mentions dans les relevés.
- Les sous-coordinateurs sont des agents LOCAUX de la session du coordinateur : ils MEURENT à la passation. A doit en relancer (un par relevé, avec BRIEF.md) ; chacun tient 15 à 60 min avant de remplir son contexte, d'où les « rapports de relève » en bas des relevés.
- Quota de machines du compte : ~45 % des réveils acceptés, par bouffées ; UN SEUL émetteur de réveils à la fois, un envoi toutes les 20–25 s. Les fenêtres n'obéissent qu'à leur session mère (celle du coordinateur) : si A ne peut pas leur écrire, il lit leurs branches (tout est poussé) et reprend le travail dans SES fenêtres.
- VIDÉO (session_01UVC4Su7hAByQ8ps3LLzpUU) : rien de poussé ; elle attend le feu vert DIRECT de Wilfrid dans sa fenêtre (options : scripts + .md seulement — recommandé ; tout ; rien).
- archive_session a été REFUSÉ par les permissions à un sous-coordinateur (Audit 12) : non contourné. Liste « À ARCHIVER » dans groupe-2.md.

## 5. Décisions
- DECISIONS-1111.md : 35 points tranchés par le coordinateur sur ordre de Wilfrid (« sur chaque décision ouverte, tu dois trancher »). RESTENT DES GESTES DE WILFRID : migrations en prod, interrupteurs en prod, suppression/réécriture de données.
- Non tranché, arrivé après : F91 (`.aufg-d-befehle` : la correction demandée contredit le banc todo d2-aufgabe-panel-kette l.426-432 « sticky en bas sous 430 px » → laissé INCHANGÉ) ; P020-F3 (contredit n3-lupe clause 407 → INCHANGÉ) ; P008-3 et P067-6 (données de démo qui entrent dans un calcul de paie → INCHANGÉ) ; P059-1 (lohnsaetze.js:661, Stundenlohn refusé 403) et P044-1 (kvEigen.js:168, faux « gespeichert ») : à instruire.
- BLOQUANTS ouverts connus : P029-3 (App.jsx:18516, 3050 : renommage refusé par le serveur mais gardé à l'écran → Lot C) ; 046-1 (supabase.js + kvEigen.js → Revue 50). Corrigés, à faire monter : planMerge (train 30), « Neu laden » hors ligne (train 30), P010-1 PWA (rev-lib 50c7f2a8f7), P002-5 (lot G eb8976231b).

## 6. Règles permanentes (inchangées)
Pas de secret ni de jeton dans un commit ou un message ; pas d'identifiant de modèle dans un commit ; pas de nom de personne réel ni de donnée de paie dans le dépôt ; pas de PR, pas de stash, pas de force-push, on ne touche pas à main ; staging avant prod ; chaque migration en prod = une phrase explicite de Wilfrid ; aucun droit retiré, aucune donnée supprimée sans lui ; App.jsx 22520, styles.js 21440, roles.js 1901 lignes (on remplace, on n'insère pas) ; personne n'ouvre l'app du staging ni de la prod.

URGENCE 01:24Z (ordre de Wilfrid : usage du compte fini) — toutes les fenêtres ont reçu « commit WIP + push + arrêt ». a/fix-lib-3-1111 poussée @e787c03a98 (WIP, à relire). Train 30 inchangé @2a8b95bc09, banc entier NON fini.

### a/fix-lib-3-1111 @e787c03a98 (arrêtée sur ordre, 01:23Z) — état exact
- P030-3 corrigée (ce7d2cbc7f) derrière interrupteur AUS `read_from["entscheidungen:nur_recht"]="an"` : la fuite reste ouverte tant que l'interrupteur n'est pas posé (geste de Wilfrid).
- P030-1 corrigée (7fd36dbfa1) dans globalSuche.js ; RESTE : src/legacy/App.jsx:4986 doit transmettre `nichtGemessen` (remplacement de ligne), sinon sans effet à l'écran.
- P030-2 corrigée (e787c03a98).
- P059-1 REFUSÉE : droit/paie (projection serveur de app:stammdaten, migration 20261028020400) ; corriger côté client rouvrirait la faille n°370. Remède = migration de droit ou voie sans code. Pour Wilfrid.
- P044-1 NON touchée : kvEigen.js:168, `unveraendert:true` alors que la valeur diffère → ne plus rendre un succès (merk.vergessen + « Nicht gespeichert … »). Banc p044-eigen-unveraendert-ist-kein-erfolg.rouge.test.js.
- NON VÉRIFIÉ : voisins de globalSuche.js après P030-1/2, 32 bancs entscheidungen (dont pglite). À rejouer avant fonte.

## FENÊTRES QUI ONT CONFIRMÉ « POUSSÉ + ARRÊTÉ » (reçu directement par le coordinateur)
- 01:22Z Lot H — a/lot-h-banc-rapide-1111 @e6b35ddcbc, RAPPORT à la racine. −35 % mesuré sur tranches 1–5 (4056 s → 2759 s), tranche 6 non mesurée. Migration 20261111301000 NON posée.
- 01:22Z Parcours 025 — a/parcours-025-1111 @2b093eaf31, RAPPORT + docs/PARCOURS-1111/025.md. 7 fautes (F7, F4 majeures), 7 bancs .rouge ; reste : application par abwesenheit/antraege/smart.
- 01:22Z Lot K — a/lot-k-paie-reste-1111 @762f613780, RAPPORT à la racine. Faits : P058-3, P058-5, P088-1, P059-2, P059-5 (sans banc). Restent : P059-6, P053-5, P053-1. Non rejoué : lohn/__tests__ et lecteurs extérieurs.
- 01:23Z Lot C — a/lot-c-sid-1111 @cfd0bada7a, RAPPORT (= docs/LOT-C-1111/RAPPORT.md). P029-3 couvert par 477154e540 (banc navigateur vert). Fusionnés rev-dispoteam, rev-zeitbefund, rev-ln : passe complète des bancs NON refaite après. File 00:57–01:17Z non commencée (liste dans le rapport). PAS FINI.
- 01:23Z Parcours 026 — a/parcours-026-1111 @df49bf2827, docs/PARCOURS-1111/026.md, 4 fautes (1 majeure), bancs .rouge.
- 01:23Z Parcours 022 — a/parcours-022-1111 @e554230a8f, docs/PARCOURS-1111/022.md + RAPPORT. 3 MAJEURES : P022-1 (zeitbefund/repository.js l.403, l.627), P022-2 (Zeiterfassung.jsx l.1029), P022-3 (repository.js l.1129). Non routées.
- 01:23Z Parcours 023 — a/parcours-023-1111 @4a31683a0c, docs/PARCOURS-1111/023.md. 4 fautes : F1 MAJEURE kraftstoff/logic.js:1468, F2 App.jsx:18970, F3 styles/scrollFein.js:86, F4 dateien/BaustellenPostfach.jsx:516. Non routées.
- 01:23Z Parcours 021 — a/parcours-021-1111 @28717389d3, docs/PARCOURS-1111/021.md. 5 fautes, 4 bancs rouges ; F6 (Präsenz) sans banc, à vérifier.
- 01:23Z Revue 46 unterkunft — a/rev-unterkunft-1111 @37d6294bc6, arbre propre, RAPPORT à la racine. Seul rouge : liens ⑧ (vert quand le train refabrique les artefacts). Migration 20261111305000 NON posée.

## GROUPE 7 — RELEVÉ FINAL (01:24Z, détail dans groupe-7.md)
- Parcours 071–100 : 29/30 finis, routés, archivés, rapports docs/PARCOURS-1111/NNN.md poussés. Parcours 090 : JAMAIS joué, aucune branche, tout reste à faire.
- a/corr-lib-sous-dossiers-1111 @29f49f8d48 : WIP final NON confirmé — relire la tête avant fonte.
- ~180 fautes suivies, 48 ouvertes. « CORRIGÉE » = titre de commit, pas banc rejoué.
- Bloquant ouvert : P100-06 (src/lib/hartNeuLaden.js:26-38) chez Revue 50 lib. P100-07 corrigée par rev-lib 50c7f2a8f7, banc du parcours 100 pas repris.
- Sans propriétaire : P096-04 (src/supabase.js:288), P083-F1, P083-F2, P091-2 (storage.js:255).
- Lot C non fait : P075-2/3, P080-6, P087-F6, P094-02, P098-2/3, P099-04, P100-11, banc P082-2. Les 8 fautes du 098 : aucun commit vu. Aussi sans commit : P089-1, P099-01/07, P094-06, P096-03/07, P080-1, P091-3.
- Gestes de Wilfrid : interrupteurs P082-1, P085-3, komm:antraege_ansicht, P082-3 ; migrations du Lot L en prod ; P095-Q1 (réécriture de données).

## GROUPE 5 — RELEVÉ FINAL (01:24Z, détail dans groupe-5.md, parcours 001–035)
- Les 6 parcours vivants ont poussé (têtes relues par git, elles remplacent celles notées plus haut) : 021 @9dbd1a85ac (final), 022 @21d773e6a1 (final), 023 @e35b0ce85f (WIP), 024 @6f6cb13735 (WIP, 8 fautes), 025 @2b093eaf31 (WIP), 026 @9ee16a370c (final). Non archivées.
- NON ROUTÉES : fautes de 021, 022, 023, 024 (lignes « À ROUTER » de groupe-5.md, non relues) ; les 4 fautes de 026 sont dans docs/PARCOURS-1111/026.md.
- Routées 01:16–01:21Z, prise en compte non vérifiée : fautes de 028, 032, 034, 025.
- P029-3 BLOQUANT : le Lot C dit « couvert par 477154e540 » ; le chef 5 ne le confirme pas. À vérifier par banc.
- Ouvertes sans commit : P005-07, P027-2, P031-F4, P031-F2 (App), P035-1/2/3, P004-02, P029-1/2/4/5, P030-4/5, P033-F3..F6.
- Sans propriétaire : P028-3 (fehlerKlartext.js:79, storage.js:809, supabase.js:386), P032-4 MAJEUR (woche.js:969), P032-3 (entscheidungen.js:879), P061-5 (styles.js), P019-F7 (supabase/seed.sql:158-163).
- Migration 20261111307000 écrite (d0d5d7d277, AUS), non posée.

## ARRÊT GÉNÉRAL 01:25Z (ordre de Wilfrid) — banc entier du train 30 ARRÊTÉ par le coordinateur (aucune tranche finie : à rejouer en entier). Les relevés groupe-1..7.md font foi pour les têtes.
### GROUPE 1 (lots) — final
- Tous ont poussé WIP + RAPPORT racine : C @13ea8ecf1a (PAS fini, se fond en dernier), H @e6b35ddcbc (migration 301000 non posée ; reste banc « après » tranches 2–6), J @9287a29b8c (WAGON PRÊT, contient train 30 assemblage ca9c91d7b4, migrations 109000/109100 ; 390/392 à 323af1b30a, tête non rejouée), L @99a730dd77 (n'a PAS fusionné le train 30, voulu : `git revert ca9c91d7b4` puis fondre ; 17 migrations 111000…111970), K @762f613780 (WIP non confirmé au-dessus de 9d7684a035 → fondre 9d7684a035 ou relire son rapport). D @ae368f2b0b, G @eb8976231b, M @e970f0207c : WAGON PRÊT.
- Vidéo : RIEN poussé (attend le feu vert direct de Wilfrid) ; ses scripts video-ma/outils/ ne vivent que dans son conteneur.
- Rouges : R4 vt-lns-lohn-klaerung-freigabe.test.js (2/21, cause non instruite, voir rapport de K) ; R5 déjà corrigé dans le train 30 (NACH_32) ; R6 rechte/rollen-inventar-wache.test.js:44 → rev-koordination @70719f19d1 à relire.
### GROUPE 2 — final
- Têtes : rev-dispoteam @a8927acd0e (WAGON PRÊT, contient rev-chat 61524bbb84 donc migration 208000), rev-bestaetigung @ebf9558afc (WAGON PRÊT, migration 310000 non posée), rev-dokumentation @0582a5b07d (vert confirmé à 108ccd7360), rev-audit @2f5b3a6dcc, rev-einsatzsteuerung @496dff4d85.
- NON CONFIRMÉ : rev-datencenter @3439eab82e, rev-dateien @6b87b6c5ed → rejouer ; têtes vertes connues 992228966b et 694cbb5db1.
- 20 fautes ouvertes sur 39 ; rouge ouvert : F22b (eslint audit).
### GROUPE 3 — final
- 14 WAGON PRÊT (suche, matabbar, koordination, ma-einreichen @3f130d7a51, mab3, maheute, mateam @fb1ba0aaf5, ma-profil, ln @26d9fa1e88 [306000/306100], notation @476fe4c0bb [309000], ma-design @7a09d56683, fuhrpark @24cf919747 [308000], notifications @81237a0a5d, corr-g3 @17aab2113b).
- corr-g3 tête d0d5d7d277 : WIP NON CONFIRMÉ, migration 307100 NON écrite → fondre 17aab2113b seulement.

### Confirmations directes 01:24–01:26Z (poussé + arrêté)
- Correctifs verwaltung — a/corr-verwaltung-1111 @bf91b449df, RAPPORT racine ; code vérifié à ad3cf8a341 (4977 tests verts, build 0).
- Parcours 039 — @90662ab051, final, 7 fautes, docs/PARCOURS-1111/039.md.
- Parcours 045 — @3ee29f931b, rapport + banc rouge.
- Parcours 047 — @196f59b0f5, final, 5 fautes : F1 BLOQUANT Schwarzes Brett Dispo injoignable (KommTeam.jsx:933/444, portail retiré par 7e4be64d68) ; F2, F3 (App.jsx:4335) majeures. NON ROUTÉES.
- Parcours 051 — @4a3fc407db. Parcours 090 — @70b774615c (WIP, à lire).
- Revue 49 components — a/rev-components-1111 @7ac855778d, RAPPORT racine, 61 fichiers verts. Reste hors périmètre : P098-5 (datevPersonalnr.js:121, bueroPlausi.js:121, LohnBereich.jsx:709/890), P025-F3 (App.jsx:13595).
- Audit 45 tutorial — a/mod-tutorial-1111 @943405f899 (WIP), 141/141 ; reste 13 chapitres + visites de seiten.js ; rapport dans src/__tests__/mod-tutorial-1111/.
- Revue 48 zeitbefund — a/rev-zeitbefund-1111 @4852570c28, RAPPORT racine, 1291/1291, build 0, aucune migration ; à fondre.
- Ordre d'arrêt envoyé directement par le coordinateur à 01:25Z, PAS ENCORE CONFIRMÉ : Correctifs G3, Parcours 037, 038, 040, 041, 060, 068, Revue 10 datencenter, Revue 09 dateien.

### GROUPE 6 (parcours 036–070) — final 01:26Z, détail dans groupe-6.md ; têtes : TETES-1111.md fait foi
- Rapport final poussé : 039, 043, 048, 052. WIP avec rapport : 041, 045, 047, 051. WIP partiel : 037, 038, 060 (rapport WIP, bancs rouges non écrits), 068 (pas de rapport). 040 : aucune branche vue.
- NON ROUTÉES : toutes les fautes de 039, 041, 043, 045, 047, 048, 051, 052 (~36). Lues : P043-1 MAJEUR App.jsx:11099/11104/11111 → Lot C ; P043-2 gemeinsam/zentralen.js:46 → Revue 19 ; P048-1 MAJEUR App.jsx:12532 → Lot C ; P048-2 MAJEUR dokumentation/buecher/verwaltung.js:153/171/174 → Revue 13 ; P048-3 src/lib/export/pdf.js:86-99. P047-F1 BLOQUANT (KommTeam.jsx:933/444).
- 108 fautes ouvertes comptées + ces ~36.

### GROUPE 4 — final 01:28Z, détail dans groupe-4.md
- WAGON PRÊT à têtes VERTES CONFIRMÉES (fondre CES têtes, pas plus récent sans rejouer) : components c1b1312db7 · verlauf 2af3435417 · statistik b566f39087 · pflichten fb82635cf3 · rechte ca7709ef22 · stammdaten 43246066d8 · zeitbefund f18b5f769e · smart 8d2b17a694 · papierkorb a53999bf60 · pwa c5ca6e3ad1 · projekte 03801bf5ff · phasec 166c5a9c10 · tutorial 32f2524cc0 · todo 25e755ef63.
- PAS DE WAGON : rev-unterkunft, rev-lib @1af4f418fd (jamais déclarée verte), corr-verwaltung (lire son RAPPORT), mod-tutorial (inachevé). Revue 35 papierkorb : 2 rouges vus à 01:14, lire son RAPPORT.
- Sans RAPPORT : rev-statistik @4616bdcf97, corr-lib-sous-dossiers @29f49f8d48.
- Migrations écrites, AUCUNE posée : 302000 (papierkorb), 303000 (rechte, prête), 304000–304300 (verlauf, tête WIP), 305000 (unterkunft).
- Sans propriétaire : supabase/seed.sql:158-163 (P019-F7) + banc w4/w4-rechte-einheit-pglite.test.js:153-161.
- Interrupteurs AUS : pflichten:medizin_unbewertet, pflichten:umfang0_ohne_plakette, verlauf:lohnsatz_maske, cloche Befund statistik.

## ÉTAT À 01:29Z : les 7 chefs ont rendu leur relevé final et sont arrêtés. Toutes les fenêtres actives ont reçu l'ordre d'arrêt ; toutes ont poussé sauf Parcours 068 (tête 7f5ecdb4ed de 01:02Z, pas de réponse) et Vidéo (rien poussé, attend Wilfrid). Plus aucun banc, agent ni tâche programmée ne tourne chez le coordinateur.

## FENÊTRES À LANCER PAR A (01:32Z) — ce que le coordinateur n'a PAS pu lancer avant l'arrêt
Mesuré par git : TOUTES les fenêtres prévues ont été lancées et ont une branche (100 parcours, 50 audits a/mod-*, 50 revues a/rev-*, 13 lots, 4 correctifs). Aucune fenêtre prévue n'est restée sans démarrer. Ce qui manque, ce sont les fenêtres de la SUITE, que l'arrêt a empêchées. À créer sur ton compte (les miennes ne t'obéissent pas), base = tête du train 30, une branche neuve chacune :
1. ASSEMBLEUR DU TRAIN 31 — fondre dans l'ordre de REPONSE-A-A-1111.md §4 ; ne prendre que les têtes « vertes confirmées » des groupe-N.md ; rejouer d'abord le banc entier du train 30 (6 tranches, aucune finie chez moi).
2. ROUTEUR DES FAUTES NON RÉPARTIES — lire docs/PARCOURS-1111/NNN.md des parcours 021, 022, 023, 024, 026, 039, 041, 043, 045, 047, 048, 051, 052, 060, 037, 038, 040, 090 (≈60 fautes) et les donner à leur propriétaire. Deux BLOQUANTES dedans : P047-F1 (KommTeam.jsx:933/444) et P029-3 (à prouver par banc).
3. CORRECTIFS LIB 4 (un seul auteur pour src/lib) — P044-1 (kvEigen.js:168), P100-06 = P070-01 (hartNeuLaden.js:26-38, BLOQUANT), P096-04 (supabase.js:288), P083-F1 (auftragKatalog.js), P083-F2 (fachfragen.js), P091-2 (storage.js:255), P028-3, P032-4 (woche.js:969), P032-3 (entscheidungen.js:879), P048-3 (export/pdf.js:86-99), P098-5.
4. CORRECTIFS App.jsx (un seul auteur, remplacements purs, 22520 lignes) — reprendre la file du Lot C (liste dans RAPPORT-a-lot-c-sid-1111.md) + P030-1 (App.jsx:4986), P043-1, P048-1, P025-F3 (App.jsx:13595), P087-F6, F39.
5. CORRECTIFS styles.js — P061-5 (seule faute styles restante ; 21440 lignes).
6. BANC/SEED — P019-F7 (supabase/seed.sql:158-163 + w4-rechte-einheit-pglite.test.js:153-161) : personne ne possède ce fichier.
7. PARCOURS À REFAIRE — 090 (arrêté presque au début, WIP @e0a944f530) et 068 (pas de rapport, tête 7f5ecdb4ed de 01:02Z, n'a pas répondu à l'arrêt). Parcours 060, 037, 038, 040 : WIP, à finir si utile.
8. FINIR LES INACHEVÉS — Lot C (pas fini), Lot H (banc « après » tranches 2–6), Audit 45 tutorial (13 chapitres), Revue 50 lib (file longue), Correctifs G3 (migration 307100 non écrite), Revue 22 ln (parcours 032 non commencé), Lot K (P059-6, P053-5, P053-1).
9. VIDÉO — rien dans git ; seul Wilfrid peut lui dire d'enregistrer (elle est sur mon compte).
Conseil de cadence : le quota de machines refuse environ un démarrage sur deux → un seul émetteur, un envoi toutes les 20–25 s, pas plus d'une quinzaine de fenêtres à la fois.

CORRECTION 01:33Z : Parcours 068 a répondu — a/parcours-068-1111 @333ef7dfe8, rapport docs/PARCOURS-1111/068.md, 5 bancs rouges. Il n'est donc PAS à refaire (seul 090 l'est) ; ses fautes sont à router. Seule la Vidéo n'a rien dans git.
