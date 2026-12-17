# PLAN DE TRAVAIL — à partir du 17.12.2026

Base : `docs/plan-1217/INVENTAIRE.md`. Ce plan s'applique tel quel. Toute modification y est écrite et poussée avant d'agir.

## Règles d'organisation (ordre de la Chefin)

- **3 sessions au plus en même temps** : A, B et C ci-dessous. Je suis la coordination : je n'écris pas de fonctionnalité, je fusionne, je pose et j'allume.
- **Aucune session ne lance de sous-agent** (outil Agent interdit) ni d'autre session.
- Une session travaille **lot par lot**. Après chaque lot :
  1. commit, puis push ;
  2. `git ls-remote` doit égaler le SHA local ;
  3. message à la coordination : « <SESSION> LOT n PRÊT <sha> ».
- Je ne ferme une session qu'après avoir vérifié son SHA sur GitHub et que `unpushed_work=false`.
- Quand une session a fini sa liste, elle reçoit la suivante de ce plan. Elle ne s'en invente pas.
- Les règles dures de toujours s'appliquent :
  - paie : seule la session B la lit (exception de la Chefin), personne ne la modifie ;
  - App.jsx et AssistentFrage.jsx : aucune ligne ajoutée ;
  - toute nouveauté sous une clé AUS, identique à l'octet ;
  - tests en UTC et à Berlin ;
  - fichiers générés uniquement par script ;
  - build ≤ 140 assets ;
  - pas de `git add -A`, pas de stash, pas de force-push, pas de PR ;
  - aucun nom réel, aucun secret.

---

## COORDINATION (moi) — dans cet ordre

| # | Tâche | Condition |
|---|---|---|
| K1 | Fusionner Planspiel **05e4f300d8 (VERT)** dans la pose `reprise/pose-1216-e`, régénérer par script, build (≤ 140, 0 hôte prod), puis **staging, puis prod** | tout de suite |
| K2 | Appliquer les migrations (staging, puis prod) et allumer les clés, une étape à la fois, en vérifiant chacune : kette_historie (clé puis 110000) → chiffres → eine_quelle → automatik_alle (110100) → frist_eine (110200) → heute_fenster, fenster_soll, ma_mindestens, prognose_klar → freigabe_vorab → SIGNALE (300000, clé, `signale_v2_cron_anwenden()`) → ADAPT (400000/400100/400200, clés ablaeufe_v2 et jumeau_ablaeufe) | après K1 |
| K3 | Reposer les Soll des maillons devenus mesurables (règle de l'app, garde serveur) | après 110000 |
| K4 | Extraire de l'historique des fenêtres fermées les fichiers écrits par FIX-VITESSE, FIX-COHÉRENCE, V2 T-A et V2 T-B, et les pousser bruts sur `reprise/recup-historique-1217` (dossier par fenêtre, ordre chronologique). C'est la matière que C rejouera. | en parallèle de K1–K3 |
| K5 | À chaque « LOT PRÊT » vert : fusion dans la pose, build, staging, prod, et mise à jour de ce plan (colonne « Fait ») | en continu |

Pas touchés sans la Chefin (§8 de l'inventaire) : purge des notifications, `file:*`, Lexoffice, ArbZG, Treffpunkt, Notation.

---

## SESSION A — PLANSPIEL (finir et mettre en prod)

Branche : `reprise/planspiel-korrektur-1216` (départ f9a1588ada).

| Lot | Contenu | Fini quand |
|---|---|---|
| A1 | Bancs complets sur f718fbcc24 : Planspiel UTC+Berlin, sécurité 8/8 dans les deux fuseaux, O11 « tournée » rejoué seul | « VERT <sha> » → K5 |
| A2 | Soll dans la ville : bestätigen / ersetzen / zurück et « Alle abgeleiteten Sollwerte bestätigen », par le vrai setter `zwilling_soll_setzen` (garde serveur), banc PGlite | VERT |
| A3 | Autopilot par domaine (`autopilot_stufen_lesen` et son setter) et Netz 0–3 réglables depuis la ville, banc | VERT |
| A4 | Banc de fidélité PGlite « N faits → N animations, 0 sans fait » | VERT |
| A5 | Seulement après B4 : la ville lit les envois de signaux et la file du Kompass (miroir en lecture seule, clé AUS), ponts réels | VERT |

## SESSION B — CATALOGUE DES ABLÄUFE puis VERNETZUNG (relier tout, 5 niveaux qui marchent)

Branche : `reprise/ablaeufe-katalog-1217`, partie de D2 3e0fdcfe03, avec D4 ea146178c4 et D5/D-LOHN 9408934cd1 fusionnés. Seule session qui lit la paie, sans la modifier.

| Lot | Contenu | Fini quand |
|---|---|---|
| B1 | Finir D2 : banc rouge `fristUmziehen` → `fristenPflegen`, `d2-alt-zuordnung.json`, `stufen_befunde` dans la référence, D2.md régénéré | banc D2 10/10 |
| B2 | Finir D-LOHN dans `docs/ablaeufe-1216/dissection/lohn/` : fusion `zusammenfuehren.mjs` ; contrôle ligne contre contenu des lots 01, 03, 05 et 06 ; enchaînement avec D5 ; banc ; trancher `vorschuss` avec preuve | banc vert |
| B3 | **Catalogue unique** D1 + D2 + D3 + D4 + D5 + LOHN : un seul fichier, doublons fusionnés, chaque Ablauf avec son événement, ses pas, son signal de fin et sa suite. Ce fichier contient aussi la table « ancien id → nouveau ou périmé » et la liste exacte des anciens Abläufe à **effacer complètement** | banc de cohérence vert |
| B4 | **Spécification VERNETZUNG**, en lots codables. Elle couvre :<br>① un seul point de lecture du niveau, par Ablauf, par pas et par chaîne, qui remplace les 4 endroits actuels ;<br>② l'héritage le long d'une chaîne ;<br>③ chaque Schutz devient un Regler, avec la valeur d'aujourd'hui par défaut (paie 0, garde-fou 1) ;<br>④ pour chaque « Regler ohne Wirkung », le branchement qui le fait agir ;<br>⑤ pour chaque trou, l'événement qui lance la suite ;<br>⑥ un banc par niveau (1–5) qui prouve l'effet réel ;<br>⑦ l'effacement des anciens Abläufe périmés | document + liste de lots chiffrée |
| B4b | **Relire D1 en entier** : la preuve D1 ne tient plus sur le code actuel (82 fichiers absents, 11 261 lignes : abwesenheit, bestaetigung, durchfuehrung, ma-* ; App.jsx 3050–3131 et 6746–14248). Compléter D1, réinjecter dans KATALOG.json et VERNETZUNG | après V2, avant les lots V6/V8 qui touchent ces domaines |
| B5+ | Mise en œuvre VERNETZUNG, lot par lot selon B4, chaque lot sous clé AUS avec son banc ; d'abord hors paie, puis paie (seulement le branchement des déclencheurs, calculs intouchés) | chaque lot VERT → K5 |

## SESSION C — RATTRAPAGE (ce qui a été perdu ou oublié)

Branche : une par lot, `reprise/c<n>-<nom>-1217`, partie de la pose à jour.

| Lot | Contenu | Fini quand |
|---|---|---|
| C1 | Remettre dans le dépôt les 4 migrations déjà en prod `20261214120800–121100` (branche `reprise/l-1215`, sans les réappliquer), avec inverses et bancs ; listes de tests et manifest-abweichungen à jour | bancs verts |
| C2 | TEL-PREMIUM : `--tp-linie-stark` (T1 604bcad792) et `.mx-sh-h small` (T2 40bd708c1d) | captures + bancs |
| C3 | FIX-VITESSE : rejouer depuis `reprise/recup-historique-1217/fix-vitesse` (K4), sinon refaire. Points 3, 7, 8, 6 ; migration dokumente_work_mem écrite seulement ; build ≤ 140 avec marge | mesures avant/après |
| C4 | FIX-COHÉRENCE lot 1 « mots vrais » (clé hotfix:wahre_worte_1216) : rejouer depuis K4, sinon refaire ; puis glossaire et « du » | bancs |
| C5 | Migration `20261116100000_projektierung_kv_rechte` : périmée ou à appliquer, avec preuve | note + décision technique |
| C6 | FIX-SERVEUR : ① fusion de pose-1216-a ; ② précalcul par tic de autonomie_stufe et de la matrix | mesures |
| C7 | FIX-PROFILS : renuméroter la migration, finir le lot 1, puis lots 2–6 | bancs |
| C8 | FIX-CHIFFRES lot 11 (TempoKarte C3–C12) ; ADAPT-JUMEAU-2 : 34 filtres `[1-8]`, 8 ids trop longs | bancs |
| C9 | V2 : rejouer les vagues 2 de T-A et T-B depuis K4, puis intégrer V2 (socle, T-A–T-D, R-A–R-D, integration) sous clés AUS ; corriger les 4 rouges « keine Lohn » | bancs UTC+Berlin, build ≤ 140 |
| C10 | AUDIT 1–4 : finir les preuves de lecture intégrale et verser les rapports | preuves |

---

## Ordre de démarrage

1. Maintenant : K1, puis K2 et K3 (moi). K4 tourne en parallèle.
2. Sessions **A** (A1) et **B** (B1) tout de suite, puis **C** (C1). Trois en tout.
3. Quand une session finit sa colonne, elle continue sur la ligne suivante de **sa** colonne.
4. Quand A a fini A4, elle attend B4 pour A5, ou prend la suite de la colonne C si C est en retard.

## Suivi

Ce fichier est mis à jour par la coordination à chaque lot (colonne « Fait » ajoutée ligne par ligne, SHA vérifié).

## Fait (mis à jour 17.12, 01:20 Berlin)

| Lot | SHA (vérifié ls-remote) | Note |
|---|---|---|
| K1 | pose-1216-e 03b1782844 | Planspiel 05e4f300d8 puis d10f0d354b fusionnés ; ablaeufeV2_1216.gen.json régénéré ; build 140, 0 hôte |
| K1 PROD | front 03b1782844 (index-grLGgJFj, version 0c7d1379) | posé 17.12 01:18 Berlin après sécurité 8/8 sur la pose fusionnée |
| K2 | staging puis PROD | 110000, 110100, 110200, 300000 (+ cron), 400000–400200 appliqués ; 13 clés AN (staging et prod) |
| K3 | — | rien à poser : maillons 4–7 sans mesure réelle (faux 0 devenus « nicht gemessen ») ; à refaire quand une semaine est mesurée |
| A2 | 951f18e21b | Soll dans la ville, clé planspiel:soll_gesten_1217 AUS — prochaine pose |
| B5 (V1) | fc2b2ee7d8 | lecteur unique du niveau, migration 20261217120000 écrite — prochaine pose |
| K4 | recup-historique-1217 b2c1fb1b57 | FIX-VITESSE, FIX-COHÉRENCE, T-A, T-B extraits |
| A1 | d10f0d354b | VERT : Planspiel 32/32, sécurité 8/8, O11, UTC + Berlin |
| B1 | 4591c1f11b | D2 fini ; correction : fall_dossier N'EST PAS périmé |
| B2 | 845810acf7 | D-LOHN fini ; vorschuss et monatsabschluss_lohn NE SONT PAS périmés |
| B3 | af80c068cc | KATALOG.json : 700 Abläufe, 763 trous, 14 anciens périmés (liste d'effacement) |
| B4 | 817e659728 | VERNETZUNG.md : 53 lots, clés AUS …_1217 ; 3 décisions paie → Chefin |
| INCIDENT 02:40 | — | « Der Regler konnte nicht gelesen werden » : clé zwilling:freigabe_vorab_1216 remise AUS en prod (freigabe1216.js prend maId pour une session MA ; App.jsx:1350 pose maId sur les comptes de bureau). Correction confiée à C (lot C2b) |
| K5 PROD | front 94828dd43d (index-AcqVjDpk, version 6b2074c7) | A2 + A3 + A4 + C1 + C2 ; bancs touchés 32/32 UTC+Berlin, sécurité 8/8 ; clés planspiel:soll_gesten_1217 et planspiel:autopilot_netz_1217 AN (staging + prod) |
| C1 | 546fbaa6cd | 4 migrations 20261214120800–121100 remises dans le dépôt (déjà en prod) |
| C2 | ef08af7b43 | TEL-PREMIUM T1/T2 rejoués |
| B6 (V2) | 15c149b2ec | lecteurs passés par vernetzung, migration 20261217120100 écrite — prochaine pose |
| A5 | 10b1daca95 (pointe de39631b80) | ville : envois de signaux + file du Kompass (miroir lecture seule), ponts réels ; clé planspiel:spiegel_1217 AUS — prochaine pose. **Colonne A terminée.** |
| C3 | b329aa4cc5 | FIX-VITESSE rejoué depuis l'historique ; démarrage −8,7 % (clé AN : 139 assets) ; point 8 : 1 779 → 22 ms — prochaine pose |
| B7–B9 (V3–V5) | 913441c5a1, 879a6f47af, 452d7877d7 | Schutz réglables, chaînes (88), exécuteurs communs niveaux 1–4 — prochaine pose (migrations 120200–120400) |
| RÉPARTITION | — | A prend C9 (V2 : rejouer T-A/T-B vague 2 + intégrer) ; C garde C2b, C4–C8, C10 |
| SESSION V2 | session_01XpNVG3HeiMc1dW5hEqgvrH | remplace A (A ne pouvait pousser que sur sa branche) ; tout sur reprise/c9-v2-1217 |
| C9 | 72469c9e16 | V2 intégrée (T-A/T-B vague 2 rejouées depuis l'historique), 739/739 UTC+Berlin, keine-paie 110/110, clés concept:v2_* AUS — prochaine pose |
| B10–B11 | f5d8f548b8, b7ccb3a1ea | V6 socle + verw.1a, verw.1b |
| RÉPARTITION 2 | — | V2 prend C7 et C8 ; C garde C2b (prioritaire), C4, C5, C6, C10 |

### Pose 1217-a (17.12, ~04:20 Berlin) — en prod
- Front prod : pose-1216-e @ 29d1d7a336 (index-CH8fGbDg.js). Contient : C2b (Regler, profil et non maId), C3 vitesse, C4 mots justes, C9 V2 entière, C7 lots 1–6 (FIX-PROFILS), B (catalogue + VERNETZUNG V1–V6, verw.1a–1c), Planspiel A5.
- Correctifs de pose : wirkung importé statiquement (141 → 140 assets) ; ZwillingModulBand.jsx rendu à 195 lignes (garde H4).
- Tests : 81 fichiers touchés UTC + Berlin verts, sauf 2 connus (garde droles → V2/C8 ; lesen-skript = .env du dossier de pose) ; banc sécurité Planspiel 8/8 UTC + Berlin ; build 140, 0 hôte prod.
- Migrations staging + prod : 20261216100900, 20261217120000–120500, 20261217200000–200500. 20261116100000 inscrite au registre (contenu vérifié 2/1/3).
- Clés AN staging + prod (31) : zwilling:freigabe_vorab_1216 ; perf:zwilling_schnell/wochenplan_impakt/dokumente_archiv_hinten_1216 ; hotfix:wahre_worte/du_std/glossar_1216 ; concept:v2_* (11) ; fix:profile_sicht_1216, vertretung_vorschlag/traeger_profil/unterkunft_lesen/eine_abwesenheit/vertretung_recht/profile_alle_1217 ; concept:vernetzung_1217, vernetzung:leser/schutz_regler/kette/ausfuehrer/wirkung_verw_1217.
- Restent AUS : perf:vendor_export_1216 (clé de build), vernetzung:wirkung_<autres domaines> (pas encore de fichiers de branchement).
- Suite : pose 1217-b = C8 lot 1 (68131129c0) + C6 (7fc517ebd2, migration 20261217100000) + B verw.1d/1e + C8 lots 2–3.

### Pose 1217-b (17.12, ~06:20 Berlin) — en prod
- Front prod : pose-1216-e @ 89c92d9b32 (index-CLeV_P9Z.js) : C8 lot 1 (FIX-CHIFFRES lot 11), C6 (+ fix du monde de banc), B lots 13–16 (V6.verw.1d–2c), C5 + C10 (docs).
- Tests : 26 fichiers touchés UTC + Berlin verts (regler-messung vert après 89c92d9b32) ; banc sécurité Planspiel 8/8 UTC + Berlin ; build 139, 0 hôte prod.
- Migration 20261217100000 staging + prod. Clés AN staging + prod : zwilling:einheitlich_ensemble_1217, hotfix:chiffres_c_1217.
- Mesure prod : zwilling_autonomie_einheitlich 487 ms (2 600 ms avant), regler_lesen 269 ms.
- En file pour 1217-c : B lots 17–18 (verw.3a/3b), C8 lot 2 (+ migration 200600 ; 400200 et 200400 à rejouer pour réaligner), C11, C12 (+C12b), C13 (docs), C14 sécurité (f2b DDL, Krankmeldung DSGVO, eine_hand_messen).

### Pose 1217-c (17.12, ~07:30 Berlin) — en prod
- Front prod : pose-1216-e @ 26edd8875c (index-qW6heGdK.js) : B lots 17–19 (V6.verw.3a–3c, Verwaltung complète : 74 Abläufe), C8 lot 2 (rouges hérités : 39/40 verts), C11, C12 + C12b, C13 (audit 2 intégral).
- Tests : 37 fichiers touchés UTC + Berlin verts ; banc sécurité Planspiel 8/8 UTC + Berlin ; build 139, 0 hôte prod.
- Migrations : 20261217200600 (classes de tables) + blocs de classement de 200400/200500, staging + prod. 400200 NON rejouée (jumeau_ersetzen sur corps vivant : P0001) → V2 livre 20261217200900 (commentaire seul).
- Aucune clé nouvelle (lager_zuordnen et wirkung_verw déjà AN).
- Recadrage B (06:05 UTC) : plafond = ce que le code permet ; 1 seulement pour impossibilité technique (App.jsx) ou légale (Art. 9, signature, fait physique) ; reprise V6 des domaines faits.
- En file pour 1217-d : B lots 20–29 (plan, terrain, res, komm, netz.1, geld, ln, projekte, notation ; à reprendre sous la nouvelle règle), C14 ①② (+③ en cours), C8 lots 3–4 + 200800 (ids moteur en prod) + 200900 ; après pose : jumeau_nr_filter_setzen(true).

### HOTFIX Mein Zwilling (17.12, ~07:50 Berlin) — en prod
- Import signaleAn/meinZwillingSignale perdu à la fusion 14128992a7 (16.12) → ReferenceError pour tous depuis 94828dd43d. 2a76e1a9ce sur 26edd8875c (index-VEI0TXWZ.js). Bancs navigateur 32/16/18 verts. Trouvé par V2.

### Pose 1217-d (17.12, ~08:45 Berlin) — en prod
- Front prod : pose-1216-e @ 4bd7ed7b43 (index-B6vqBCjv.js) : C14 ①②③ (+ C15 profil principal, 410100 rejouable), C8 lots 3–5 + pose-d (535 Abläufe, 18 ids moteur, 201000/201100), B lots 20–34 (V6 plan…notation, netz.2–3, frist.einheit, autonomieMelden, V7 ereignis, V8 socle), hotfix Mein Zwilling.
- Tests : fichiers touchés UTC + Berlin verts sauf m02-rekonstruktion (126 écarts préexistants → C17) ; banc sécurité Planspiel 8/8 UTC + Berlin ; build 139, 0 hôte prod.
- Migrations prod : 120600, 120700, 200700, 200800, 200900, 201000, 201100, 410000, 410100, 410200. Comptage ids longs avant 58/9 → après 0 (75 et 9 en forme moteur). Catalogue prod 1 604 lignes / 616 Abläufe ; 226 lignes de 91 Abläufe absents du code laissées (décision de la Chefin).
- jumeau_nr_filter_setzen(true) en prod : 36 fonctions (c14roh compris), 2e appel 0.
- Clés AN prod + staging : sicherheit:f2b_nur_service_1217, sicherheit:krank_datum_1217, sicherheit:eine_hand_beweis_1217.
- Restent AUS : vernetzung:ereignis_1217, luecken_*, wirkung_<9 domaines>, frist_einheit, autonomie_beleg (en attente de V6.reprise).
- En cours : B V6.reprise (plafonds = ce que le code permet) ; C16–C18 ; V2 : 43 rouges.

## Pose 1217-e — EN PROD (17.12, 11:40)
- Front : reprise/pose-1216-e @ 92570e91c6 → index-Bgbeuv5j.js (staging + produktion).
- Tests : 52 fichiers UTC + Berlin verts ; banc Planspiel 8/8 UTC + 8/8 Berlin.
- Migrations prod : 20261217201200, 201300, 420000, 420100. Event trigger c19 = 1 ; anon sans execute sur signale_v2_an.
- Clé prod AN : sicherheit:sperre_folgt_1217. Smoke (smoke.sql, smoke3.sql) : 8/8 ok.
- Pose 1217-f ouverte : reprise/pose-1217-f @ 4ba4e0e177 (C22+C23 2ec5962336, V2 K1+K2 fb15653fe1, K3 4c5eb7ce01). Migrations à poser : 201400, 201500.
- Décision Chefin : Tagesbericht = profils du bureau seulement (pas les Mitarbeiter) → lot V2 K4 (201600).

## Pose 1217-f — EN PROD (17.12, 12:35)
- Front : reprise/pose-1217-f @ f911167e91 → index-CUYYmkib.js. C22+C23, V2 K1+K2+K3.
- Tests : 59 fichiers UTC + Berlin verts ; banc Planspiel 8/8 UTC + Berlin. Build 139, 0 hôte prod.
- chiffres-einsatz ⑤ : version C23 (fichiers épinglés à l'octet ; C22 a déplacé Std./wahrerSatz/schnell dans planZwillingStd.js, netzCockpit.js, zwillingStand.js) + garde paie K3.
- Migrations prod : 20261217201400, 201500. Catalogue prod = code (1 376 lignes). Smoke 8/8.
- Pose 1217-g ouverte : reprise/pose-1217-g (B lots 36–40 : V6.reprise verw, plan.r1, plan.r2, terrain, res, komm ; aucune migration).
- Décisions E de B tranchées : demo.reset 1 ; rg.annehmen 3 dès porte serveur ; dc.wiederherstellen 3 ; st.arbzg plafond 4, niveau réglé inchangé.
- En cours : C25 hotfix CSS « Anträge & Belege » (clé hotfix:antraege_css_1217) ; V2 K4 (Tagesbericht bureau seulement) ; C24 (tous les tests) en pause.

## Pose 1217-g — EN PROD (17.12, 13:15)
- Front : reprise/pose-1217-g @ 7a02de062f → index-BthBHL3s.js (B lots 36–41, aucune migration). 51 tests UTC + Berlin verts, build 139, 0 hôte.
- Clés prod + staging AN : vernetzung:wirkung_plan_1217, wirkung_terrain_1217, wirkung_res_1217, wirkung_komm_1217 (verw déjà AN). Smoke 8/8.
- Staging : clés alignées sur la prod (value || prod) — « Ausgeschaltet » sur staging venait d'une clé Leitstand restée AUS là seulement.
- Décisions : Lohnbuchhaltung relancée pour son Tagesbericht (V2 K5, 201700) ; B V9a callAdmin en module, V9b brouillon structuré, V9c porte identité — après netz/geld/ln/projekte/notation, avant C5.
- Prochaine pose h : V2 K4 31347b9f20 (201600) + K5 + C25 (hotfix CSS Anträge) + B suivants.

## Pose 1217-h — EN PROD (17.12, 13:40)
- Front : reprise/pose-1217-h @ a96a7dd067 → index-DJICA3ti.js. B lots 42–46 (V6.reprise finie, 10 domaines), V2 K4+lohn 3e2ba4e058 (K5/201700 non fusionné), C25 19ae0bb022.
- Tests : 71 + 23 UTC, 92 Berlin, tous verts ; build 139, 0 hôte.
- Migration prod : 20261217201600 (tagesbericht_erinnerung = 14 profils bureau + lohn ; aucun Mitarbeiter).
- Clés prod + staging AN : hotfix:antraege_css_1217, vernetzung:wirkung_geld/ln/projekte/notation/netz_1217. Smoke 8/8 dans les deux mondes.

## Pose 1217-i — EN PROD (17.12)
- Front : reprise/pose-1217-i @ f0f94a710b → index-Drs0fgTu.js. B 47 V9a, 48 V9c, 49 V9b-res ; V2 K6 (abdeckung). 60 tests UTC + Berlin verts ; build 139, 0 hôte. Aucune migration.
- Clés prod + staging AN : vernetzung:admin_tuer_1217, ich_1217, entwurf_objekt_1217 ; aussi frist_einheit, autonomie_beleg, ereignis, luecken_* (10). Smoke 8/8.
- Ordres Chefin : AUTO-MAX sauf paie (B LOT 51) ; Planspiel = pupitre (fenêtre P) ; anciens Abläufe effacés partout (V2 K8).

## AUTO-MAX en PROD (17.12, ~14:15) — ordre de la Chefin « tout au plus haut sauf la paie »
- Clé vernetzung:auto_max_1217 AN (prod + staging), puis migrations B LOT 51b (reprise/b51-auto-max-1217 @ 17d1cc9495) : 20261217202000_auto_max et 202100_auto_max_katalog, posées en staging puis en prod.
- Résultat prod : zwilling_ablauf_stufe 168 Abläufe (32 à 2, 65 à 3, 71 à 4) ; zwilling_autonomie 1 483 lignes (1 480 à 4, 3 à 5). Avant, les deux tables étaient VIDES (tout en « Standard »).
- Paie intouchée (11 Abläufe, ancres lohn exclues). Retour : inverse 202100 PUIS inverse 202000. Smoke 8/8.
- Le code de b51 (générateur, bancs) entre dans la pose k.
