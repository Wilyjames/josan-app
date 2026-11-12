# HISTORIQUE DÉTAILLÉ DE A (ce qui a été FAIT). Le journal minute par minute est dans registre/jetons.md (bus). Ici, le récit complet.

## 1. Le cadre
- A = coordinateur en chef de josan-app (Wilyjames/josan-app), nommé par le propriétaire. Il répond en français court et simple, et décide seul dans les règles.
- Branche de PROD = coord/train-ecrans-5. Le déploiement se fait par `npm run deploy:beide` (staging puis prod, Cloudflare). La base est Supabase (2 mondes : staging, production).
- Les comptes M1, M2 et M3 sont d'autres comptes Claude, joignables par le bus seulement. Les fenêtres A.* sont sur le compte d'A.

## 2. Trains mis en prod par A (chronologie)
- Avant le 12.11 : trains 30 à 32 (32q @d191601795 : styles.js modal z80 / phc-voile z90).
- TRAIN 33, 12.11 04:20Z : @8ccb1e3112, bundle index-NE-jUx11.
  - Migrations prod, dans l'ordre LISTE-POSE-33 d'A.mig (a/mig-1111 @23ac688461), 15/15 rc 0 : 107000, 107100, 307000, 420900, 422100, 422300, 422400, puis supabase/pose-33/20261111424110_pose33_424100_et_424110.sql (une transaction), puis 428400, 428500, 428510, 428700, 428800, 428900, 430000.
  - Sondes sondes33.sql 39/39. Anon GET profiles/app_config → 401 42501.
- Migrations 33a posées en prod AVANT le code : 429600 (L21 : les 7 champs paie de app:stammdaten → ["stamm","lohn"]), 429305, 429310 (A7 material, m2/zero-a7-express-1111 @f2599a7644, preuve A.mig @0be78b0380). Sonde sonde-a7.sql OK.
- 33a, 12.11 07:20Z : @bcf6e6d236, index-CafIKff6.
  - Contenu : a/train33a-1111 @07932fa883, qui porte une vingtaine de wagons : arrêt maladie hors ligne, LN sur un chantier long, heures et avances MA, zeit-offline, confirmer la semaine, AV-06, Zahlen-Cockpit, CSS M3 team/planung/ma, client A7, garde navigateur @6dfaaf9adb.
  - A y a ajouté deux choses :
    - @781e547fb1 : les artefacts refabriqués par la chaîne ;
    - @bcf6e6d236 : 2 bancs, r355 ④ et lenteur-0611/l1b, dont la regex figeait la liste des plugins de vite.config. La garde y ajoute bancOhneProd() en tête ; l'expression a été adaptée et l'assertion gardée. 69 lecteurs de vite.config ont été rejoués : 68 verts, le seul rouge P027-5 est préexistant.
  - Sortis de la 33a : css-divers (142 assets > 140, la borne n'est jamais montée), ba-02 ersatz (remplacé par ersatz2 au 34), G13.
- 07:25Z : interrupteur material.ma_nicht_erhalten = "ein", sur le staging puis en prod, avec l'accord du propriétaire. Sonde a7 conforme ; 15 min plus tard, 0 erreur.
- 33b, 12.11 08:05Z : @ed6b4c7ad0, index-_OnAG91x. C'est l'express BA06-B2 ① (a/chef-uniques-ba06b2-1111 @e98729ca0f, fusionnée par A.chef-train) : la Krank non payée et la Vertragsart manquante sont visibles dans Lohn-Monat.
  - 1294 lecteurs d'App.jsx joués ; 2 rouges préexistants (P067-5, p047 ①, ce dernier réparé au 34).

## 3. Incidents et réponses
- HeadlessChrome (04:24–06:13Z) : des bancs navigateur de plusieurs comptes ont tourné avec les variables de prod (repli codé en dur dans supabase.js l.41-45, vite dev en 127.0.0.1 = monde « produktion », WebSocket non coupé par page.route).
  - Lecture seule 04:35–06:10Z : 0 compte neuf, 5 connexions réelles, 9 écritures app_state cohérentes avec un usage réel, AUCUNE écriture de banc.
  - Coupable principal : src/__tests__/h2bis/h2bis-tour8-sw.test.js (build prod + vite preview sans ?dev=).
  - Réponses : STOP des bancs navigateur, garde A.chef-lib @6dfaaf9adb (dans la 33a), règle des 3 conditions (06:55Z), 77 scripts sans garde interdits. Au 34 : retrait du repli (a/supabase-ohne-rueckfall-1111 @dcc84728e8 ; un build sans les 4 variables est REFUSÉ), hook dist factice @bc2aee53ee, h2bis réparé.
  - Infractions déclarées par les fenêtres (honnêtes, sans dégât) : M1.ba-11, ba-04, ba-05 ; M3.chef-perf ; M2.chef-profils-2.
- Audit des règles du 12.11 08:30Z (215 branches) : M2.chef-profils-2 signe ses commits avec un identifiant de modèle (84b60b0cf1, a11d41c6e4). Arrêt exigé, branches à refaire propres. Les autres signatures sont anciennes (10–11.11) et listées dans le message du bus « INFRACTION ».

## 4. Décisions du propriétaire obtenues aujourd'hui → DECISIONS.md (toutes y sont)

## 5. Organisation mise en place aujourd'hui
- SYNCHRO de tous les coordinateurs et chefs (06:20–06:45Z). Tableau des fenêtres → FENETRES.md. Décisions de synchro (06:55Z) : navigateur, hook, 77 scripts, gs0-d1, lotc, verdicts au montage du 34.
- FILE DE TRAVAIL COMMUNE (travail/REGLE.md, FILE.md) : personne sans travail, ligne prise dans les 10 min, état toutes les 30 min, « FILE BASSE » sous 3 lignes.
- INVENTAIRE complet (4 analyses : concepts non construits, serveur, écrans, gestes terrain impossibles), validé en entier par le propriétaire → 46 concepts T01–T46 (travail/concepts/), puis T47 (FZ), T48 (Bautagebuch), H-MAT-VERLUST (hotfix perte de matériel).
- Numéros de migration attribués par A → travail/NUMEROS.md.
- SMART + Josan Assistant → M2 de bout en bout.
- PASSATION A → M2 : ce dossier, avec une photo toutes les 30 min, et chaque fenêtre A.* écrit passation/A/fenetres/<adresse>.md.

## 6. Ce que A a relu ou tranché sur le train 34 (avec A.mig)
- Relecture A.mig terminée (a/mig-1111 @2e452a1be1) : 20 OUI.
- 429430 NON : il change la paie sans AUS → AUS lohn.abzug_folgemonat sur la greffe ① (M2.chef-serveur-2), sinon il est hors du 34.
- 418400 NON : redéfinition sans AUS → HORS ; 429420 (AUS fuhrpark.rf2_archiv) ENTRE.
- 429940 × 429100 : CONFLIT (P0001). Motif corrigé par A.mig (@0aeb17eb13) → M2 l'applique, sinon il est hors.
- 429880 : HORS (décision du propriétaire), malgré le OUI technique.
- AD-5 @92e8e9dabf : fusionné au 34 par A.chef-train, avec le manifest-abweichungen en union des clés (débloque conf2).
