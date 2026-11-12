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


# ANCIENNES PHOTOS D'ETAT.md (12.11 08:16Z → 09:55Z), archivées à 10:20Z

# ÉTAT D'A — 2026-11-12T09:55Z (photo tenue toutes les 30 min)

## Prod
- coord/train-ecrans-5 @41e9dfc9f7 (09:10Z) = 33b + 3 commits LOGO (public/ et desktop/ seulement, 0 ligne de src/), bundle index-_OnAG91x inchangé, 3 URL OK, journaux propres. Avant : 33b @ed6b4c7ad0 (BA06-B2 ①) déployé 08:05Z ; logo v1 @bc5303fb60 (10:00 locale) puis v2 @0ff68935e1. (33a @bcf6e6d236 index-CafIKff6 à 07:20Z.)
- La 33a contient la garde navigateur @6dfaaf9adb.
- Toutes les migrations du train 33 et de la 33a sont posées en prod (dernières : 429600, 429305, 429310). Sondes 39/39 + a7 OK.
- Interrupteurs allumés aujourd'hui : material.ma_nicht_erhalten = "ein" (07:25Z, staging + prod, 15 min sans erreur).
- Prod lue à 07:40Z : lohn:buero_korrektur_uhr = "an" ; suche:antraege_nur_antr = "an".
- Encore AUS, en attente de preuve : les 4 du 33 (schicht:nach_versand_streng « an », antraege_daten_nur_ansicht « ein », stammdaten.adresse_nur_recht, stammdaten.loehne_entfernen_lohn ; preuves M2.chef-profils-2) ; komm:antraege_ansicht → lohn_revue_lib → material:miete_zeilen (ordre fixé, preuves M2).

## EN COURS (qui tient, ce qu'on attend)
1. EXPRESS 33b : EN PROD 08:05Z @ed6b4c7ad0. Le 34 la fusionne.
2. TRAIN 34 (relecture A.mig finie @2e452a1be1 : 20 OUI ; 429430 sous AUS ou hors ; 418400 hors ; 429880 HORS par décision) : A.chef-train, a/train34-1112, échéance 08:45Z. D'abord sans migration (enveloppe-sondes @67ef97400f, lauf4-zero @841920dc50, l-refus-9b-34 @d74bcfc506, ersatz2 @509bbfcd03, rot-p047 @4abd4751e5, perf-rendu @3747d25894), ensuite les FAUTES, ensuite les migrations prouvées par A.mig. Après la mise en ligne, on allume lohn:urlaub_ohne_vertrag_unbezahlt APRÈS la preuve (DECISIONS.md).
3. ZÉRO ROUGE : docs/ZERO-ROUGE-1112.md (a/zero-rouge-1112). 2e passe sur la 33a par A.chef-train.zero. sceaux-morts ② : fenêtre sceaux de M2 avant 08:30Z.
4. SMART + Josan Assistant : M2. Premier jet de docs/PLAN-SMART-1112.md (m2/plan-smart-1112) attendu à 08:00Z.
5. FILE DE TRAVAIL : travail/FILE.md, avec T01–T48 + H-MAT-VERLUST + SMART-*. Prises au 07:35Z :
   - M1 : T01–T05, T07 ;
   - M3 : T27–T32 ;
   - A.chef-lib : T18, T21 ;
   - A.chef-uniques : T36 ;
   - M2 : T12–T17, T22, T38.
   Chaque RENDU part au train suivant ; le coordinateur le met en prod puis allume l'interrupteur.
6. HOTFIX H-MAT-VERLUST : M1.ba-05, express dès le RENDU vert.
7. Semaine 2056 : on l'archive dès que T21 a rendu le geste (RPC plan_woche_archivieren), staging d'abord.
8. M2 (…vsif) : les rouges p052-1, p082 et p085 ont une autre cause que la bascule (cause demandée avant tout code) ; ils se rejoignent avec T43.

## Nouveautés de cette photo (08:15Z)
- HOTFIX H-CSS-POSTFACH (Baustellen-Postfach sur téléphone, trop grossier) : PRIS par M3.chef-css @08:08Z, branche m3/h-css-postfach-1112, express. A le déploie dès le GO.
- RENDUS en pré-qualification t35 (A.chef-train) : T21 (402100 OUI A.mig), T43, T12, T17, T07 (@ecbd0c08eb), T22 étapes 3-5 (m2/t22-1112 @4a64486034), T33, T34, T45, SMART (CH1, CH3, CH6, CH7, CH11, CH14, JA1, JA2, JA3, JA9 ; 420100/420200 OUI A.mig), zeitbaenke, fautes-serveur.
- Numéros : travail/NUMEROS.md. SMART : 420300 et 420400, réserve 420500-990. M1 : T11 = 418440 ; M1 se sert désormais lui-même dans sa réserve.
- sceaux-morts ② : rejouer sur le staging est INTERDIT. A.chef-lib répond (…1ch8) ; c'est à lire et à trancher au prochain battement.
- Incidents navigateur 07:56–08:14Z (M2.smart-f1, fautes-app, reste-non-fait, M1.ba-14) : prod contrôlée en lecture seule, 0 dégât. Règle durcie : 2e infraction = la fenêtre est arrêtée.
- Plan Smart : la branche m2/plan-smart-1112 existe (b28ad9eb8b). C'est à lire.
- Fichiers des fenêtres : seul A.chef-train suit le gabarit complet. Les autres ont été relancés à 08:15Z.

## Nouveautés 08:55Z
- Fichiers de passation : 14/17 sont conformes au gabarit. t18, t21 et t35 ont été relancés.
- M2 a lu la passation (« PASSATION LUE »). Il lui faut CLOUDFLARE_API_TOKEN, SUPABASE_ACCESS_TOKEN et les 4 VITE_SUPABASE_* (CLOUDFLARE_ACCOUNT_ID n’est pas nécessaire).
- Interrupteurs prod : prod/READ_FROM.md.
- Express à venir : H-MAT-VERLUST (M1.ba-05 @5f180ef696, 418401, relu en priorité par A.mig), H-CSS-POSTFACH (M3.chef-css).
- Le lot D entre au 34 (registre vide en staging et en prod). T37 et T44 vont au 35, sauf relecture avant le FIGÉ.
- Question au propriétaire : komm:antraege_ansicht retire la rubrique Anträge à 8 profils. On attend sa réponse avant l’EIN.

## Rappels programmés dans la session d'A (ils disparaissent avec elle)
- Une photo de passation toutes les 30 min (mise à jour de ce fichier).

## Nouveautés 09:22Z
- LOGO (hotfix propriétaire) : nouvelle icône = le train du logo Josan-Bahnbetrieb en BLANC sur dégradé bleu (#3A9BF0 → #0B4FA8), qui remplit 90 % de l'icône (variante « A 90 % » choisie par le propriétaire ; la v1 or sur nuit a été REFUSÉE : « trop nul », train trop petit). Fichiers : public/icon-192/512/180/maskable-512, favicon.png/.svg, badge-96.png (sw.js l.287 badge → /badge-96.png : fin du carré blanc Android), icon-monochrome-512.png (manifeste purpose monochrome). Sources de rendu : scratchpad A logo2/ (train-masque.png extrait de docs/handbuch/installation/logo-farbe.png, v2.cjs). Test-garde : agenten-axe-r24-a3 ⑮ (chaque fichier du noyau < 200 Ko) → images quantifiées 256 couleurs.
- LOGO, reste à faire SUR LE PC DU BUREAU (clé TWA + csc.exe là-bas seulement) : desktop/LOGO-1112-AUF-DEM-PC.md. (1) bauen.ps1 SANS -IconNeu → JosanCockpit-Setup.exe 1.0.1 (VERSION déjà montée, ico/kachel déjà refaits) ; (2) twa-manifest.json : monochromeIconUrl, bubblewrap update (versionCode 3), build-twa-gradle.sh, puis bauen.ps1 -AndroidVersion 3. Ensuite commit + déploiement par le coordinateur. NE PAS compiler l'exe ailleurs que sous Windows : il se remplace tout seul sur chaque PC.
- Relance des fenêtres (ordre propriétaire 09:10Z) : zero (en fait vivante), chef-uniques, t23 relancées ; M1/M2/M3 priés de relancer les leurs (M3 : 0 interrompue, 5 vivantes).
- Numéros : NUMEROS.md fait foi — T48 = 418470, T49 = 418500 (mon message contraire de 09:05Z annulé). M1 renomme/pousse, A.mig rejoue et donne les md5.
- 5 rendus M2 (429900, 429940, 429941, 429950, 429960) : tous OUI d'A.mig, prouvés avec le 34 (@fe0fd77ef4) ; A.chef-train les met en TÊTE DU 35. 429960 reste AUS tant que App.jsx:2433 (succès optimiste lohn) n'est pas corrigé.
- Zéro rouge : 7 délais → ZEITBAENKE, r1-nachzug (schreibRollen hors boucle), dokumente-je-tuer : porteur A.chef-lib, train 35.
- T37-bis : fenêtre A.t37b (session_016ocQJcNQr9cCZ5oEYpWC82), extension 402180, les 3 correctifs avant EIN.
- H-MAT-VERLUST : ENTRE au 34 (dernière des 28, FILE-34 @8676306d48), pas d'express.
- H-CSS-POSTFACH rendu @bb1434959b (M3) + W9a sombre @fee73911f7 : demandé à A.chef-train « DANS 34 » ou « EXPRESS 34b ».
- Fichiers fenetres/ : 19/19 au gabarit (7 sections).

## Nouveautés 09:55Z
- Prod inchangée @41e9dfc9f7. Train 34 : a/train34-1112 @d623f6103f, 28 migrations, acte c-eventlog 78→82 vert ; seul verrou m02 (46 objets non déclarés de T21/T37/431000, A.mig déclare). H-CSS-POSTFACH + W9a : DANS le 34.
- Zéro rouge 3e passe : 7 114/7 114 hors navigateur ; aucun rouge n'accuse l'app. Vague navigateur (165) : option (b) de A : mur + lanceur-piège + env -u + guetteur IP prod ; arrêt immédiat si UNE connexion sortante est ACCEPTÉE (les sondes Google de Chromium sont refusées par le mur et comptées). Échéance 11:00Z.
- A.mig : 9 OUI pour le 35 (T04 418410, T11 418440, T08 418510, ba-09 418520, T38 431100-120, T20 402120, T40 402140, T48 418470 md5 a19f5aa5…, T49 418500 md5 de61d620…). c-eventlog 82→85 au 35. trg_00_pruefer_schreibsperre lit app_config à chaque écriture de app_state : coût à mesurer au 35.
- T51 : SPEC relue, OUI (m1/t51-nachtrag-1112 @ea03bb8384). M1 lance W6, W2, W1 (puis W3→W4→W5), tout sous read_from["projekte:nachtrag_tracker"], sans migration. E1–E17 posés au propriétaire ; sans réponse, on suit les recos de M1 (côté tableur dans le doute).
- T36 / drehbuch : décision (c) — rechtUmschalten et rechteStandard restent à App.jsx:18377/18380 ; on ne touche jamais au drehbuch ; sinon (b) T36 attend.
- M2.chef-profils-2 : 21 branches refaites propres (-1112, auteur M2 <m2@bus>, 0 signature). FEU VERT pour reprendre, sous conditions. Les -1111 ne sont JAMAIS prises.
- komm:antraege_ansicht : valeur « eigene » (431180, m2/antraege-eigene-1112 @2cf793d2a1). La liste courte des autres reste dans l'appareil, comme aujourd'hui (428510). Ensuite : preuves (22 Team navigateur + 21 profils), puis train 35, puis EIN « eigene ».
- off-l-03 (start_wache_netz_tot) : part 3 à A.chef-lib (storage.js, supabase.js), part 2 à A.chef-train (AuthGate.jsx, StartWache.jsx), train 35.
- M1 : 9 fenêtres vivantes (ba-01, ba-11 relancées). M2 : 12 actives. M3 : 5 vivantes, 0 interrompue.
- 10:11Z : A.chef-uniques a joué des bancs navigateur SANS lanceur-piège : lui-même de 09:25 à 10:10Z, et A.u-app3 sur son ordre de 10:01 à 10:11Z, jusqu'au STOP. Il l'a déclaré lui-même. Contrôle de la prod en lecture seule, 09:20–10:15Z : 0 compte neuf, 1 session réelle (Android, réseau mobile allemand), staging 0 session, aucun dégât. C'est la 1re infraction d'A.chef-uniques ; A.u-app3 n'est pas en faute.
- 10:32Z : A.mig déclare que son script de relecture a lancé par vitest des bancs navigateur, sans lanceur-piège ni env -u : conf2 vers 09:57 et 10:01Z, SMART FINAL vers 10:28Z. Les gardes bancOhneProd et netzsperre étaient actives. Contrôle de la prod en lecture seule 09:50–10:35Z : 0 compte neuf ; 7 sessions, toutes de vrais appareils sur des réseaux allemands, 0 headless ; staging 0. Aucun dégât. 1re infraction d'A.mig ; script corrigé.
