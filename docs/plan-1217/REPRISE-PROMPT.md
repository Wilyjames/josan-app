# PROMPT DE REPRISE — COORDINATION josan-app (plan 1217)

Mis à jour : 17.12.2026, soir (Berlin), par la coordination session_016ocQJatBBaZirdExaWcnyL. COMMENCE PAR LA SECTION 00.
L'état exact des fenêtres est dans `docs/plan-1217/etat/<B|V2|C>.md`, sur LEUR branche. Chacune le pousse toutes les 10 minutes.

---

Tu reprends la COORDINATION du dépôt Wilyjames/josan-app (React + Supabase), session « la Chefin ».

## 00. LIS D'ABORD — REPRISE DU 17.12.2026 AU SOIR (coordination session_016ocQJatBBaZirdExaWcnyL)

Cette section PRIME sur tout ce qui suit quand ils se contredisent (§4, §5, §6 et §10 plus bas datent de 14:15).
Le reste du fichier (règles §1, outils §2, mode d'emploi des tests §2bis, informations §2ter, procédure §3, objectifs §8, historique) reste valable.

### 00.1 Qui tu es, d'où tu repars

- Tu es la COORDINATION du plan 1217 (dépôt Wilyjames/josan-app). Tu parles à la Chefin en français simple ; l'app est en allemand.
- Chaîne des coordinations :
  1. ancienne coordination session_01XpNVG6GcYKFZtTFzbKcbPz (autre compte) : plus d'usage, INJOIGNABLE (get_session/send_message → « not found ») ;
  2. coordination session_016ocQJatBBaZirdExaWcnyL (17.12, 14:20 → soir) : a fini la pose j, levé la limite des assets, établi l'état réel de la V2. C'est elle qui écrit cette section ;
  3. toi.
- Les fenêtres B, V2, C, P (session_01XpNVG7BeRo2QuZReuKmFeA, …3HeiMc1dW5hEqgvrH, …2n4ECKESytF7zjCRs, …XpNVG35q54gBfvnmnzjyof) sont dans l'AUTRE compte : plus d'usage, injoignables. Ne pas leur écrire. Leur travail est sur leurs branches (§00.5). La fenêtre C a encore poussé etat/C.md à 14:26, 14:37, 14:47 (probablement ses derniers états automatiques) ; rien depuis.
- Le scratchpad de l'ancienne coordination (résultats de tests resj-*, worktrees wt-f…) est PERDU. Ne pas le chercher.

### 00.2 Ordres de la Chefin aujourd'hui (verbatim ou presque, dans l'ordre)

1. « L'ancienne coordination n'est plus disponible… il y a quelque chose qui était déjà en staging. Mets ça dans la prod, quand ça va passer tous les tests. »
2. « Aucune session ne peut plus répondre… Tu dois continuer exactement là où elles se sont arrêtées. Mais tu vas lancer les nouvelles sessions à partir de VENDREDI 14 h. Maintenant, continue juste le travail de ce qui était au staging et mets-le en production après que ça passe tous les tests. »
3. « Tu dois continuer les tests où ça s'est arrêté. Tu ne dois pas reprendre à 0. » → RÈGLE : un résultat consigné (PLAN/COORD/etat) compte ; on reprend au point d'arrêt.
4. Modèle : Sonnet 5.5 accepté pour le mécanique (tests, pose) ; Opus pour le code, les fusions, les rouges à comprendre, les fenêtres (plancher fixé par elle : jamais Haiku).
5. « Tu t'arrêtes à la mise en production, c'est fini. On continue le reste vendredi à 14 h. » (fait : arrêt après la pose j.)
6. « C'est le concept de la V2. Tu le lis. » → concept = docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md (1 800 lignes, 20 chapitres, lots L0–L7).
7. « Dis-moi exactement où nous en sommes. C'est très important pour moi. » → §00.4.
8. « Je n'ai jamais mis une limite… lève-la, c'est un ordre. » (limite des 140 assets) → fait, §00.3.
9. « Écris un prompt de reprise… n'oublie rien. » → ce texte.

### 00.3 Ce qui a été fait le 17.12 après-midi (par session_016ocQJatBBaZirdExaWcnyL)

**Pose j : EN PROD.** Branche reprise/pose-1217-j @ **de7348af1b**, servie en prod : **index--VG0ykWA.js** (josan-cockpit.de, vérifié).
- Contenu : C24b ca34c4dcce (garde wache1) ; V2 K8 + K8b 24bcc854f2 (effacement des anciens Abläufe v1, app MA reliée aux Abläufe actuels) ; générés régénérés ; + correctif de test ci-dessous.
- Tests : UTC 69/69 (consigné par l'ancienne coordination, non rejoué) ; Berlin repris au fichier 20/69 de outils/listes/tests-j.txt → 50/50 verts ; banc Planspiel planspiel-1215-sicherheit 8/8 UTC (1 458 s) et 8/8 Berlin (1 445 s) ; build factice 139 assets, 0 hôte.
- Rouge trouvé et corrigé : src/modules/tagesbericht/__tests__/vertretung-pglite.test.js — la liste NACH ne contenait pas 20261217201900_alt_ablaeufe_weg.sql (le fichier MANQUAIT à listes/tests-j.txt, d'où l'oubli). Ajout sur la même ligne, après 201600 → 24/24 UTC et Berlin. Commit de7348af1b.
- Prod, dans l'ordre : clé **hotfix:alt_weg_1217 = an** (prod ; staging l'avait déjà) → migration **20261217201900** posée en prod par mig.mjs (avant : aktionen 109, vorgaenge 78, vorschlaege 275 ; sauvegardées dans alt_ablaeufe_weg_sicherung : 106 + 74 + 273 = 453 ; restent 3 / 4 / 2) → pose-cloud staging puis produktion → smoke.sql + smoke3.sql : 8/8 ok:true en prod ET en staging, 0 ok:false.
- Ce que la Chefin voit : plus d'anciens Abläufe dans l'app ; l'app MA rattache chaque demande à l'Ablauf actuel. NON vérifié à l'écran par la coordination (seulement tests, version servie, smoke). Si elle envoie une capture : hotfix prioritaire.

**Limite des assets levée (ordre 8).** Branche **reprise/sw-assets-1217 @ 5c0eafa262** (depuis pose-1217-j) : public/sw.js ligne 38, `MAX_ASSETS = 140` → `400` (même ligne, aucune ligne ajoutée). C'est la borne du cache hors ligne du service worker (au-delà, le SW jette des fichiers → démarrages froids) ; le contrôle du build (scripts/lib/chunk-plan.mjs) la lit dans sw.js, donc il suit. Build 139, `MAX_ASSETS = 400` dans dist/sw.js, 0 hôte. Tests : les 57 fichiers de test qui lisent sw.js/MAX_ASSETS verts UTC + Berlin (dont hotfix-1113-register-v5-rendu-browser 104/104, ~25 min par fuseau). **PAS en prod** : entre dans la pose k. Règle §1 « au plus 140 » devenue « au plus 400 ».

**État réel de la V2 établi** (§00.4) et questions de la maquette tranchées.

**Rappel programmé** : send_later trig_01DqZajqJSjw817zg2wa7uuM, vendredi 18.12.2026 14:00 Berlin (« relancer les fenêtres… préparer la pose k »).

**Leçons techniques (à ne pas refaire) :**
- outils/run-tests.sh fait `cd $WT` : la liste ET la sortie doivent être des chemins ABSOLUS, sinon tout est « No such file » et finit en 1 s.
- Le banc planspiel-1215-sicherheit dure ~24 min par fuseau ici : le délai 1 200 s de run-tests.sh le TUE (ligne vide après « :: »). Le lancer seul : `TZ=<tz> timeout 3600 npx vitest run <fichier> --maxWorkers=1`. Idem pour les tests « *-browser.test.js » longs.
- Ligne vide après « :: » = fichier d'aide (harnisch.mjs, *.md, _*.js) OU fichier tué : vérifier lequel avant de conclure.
- Une liste de pose doit TOUJOURS contenir vertretung-pglite (§2bis point 3) ; listes/tests-j.txt l'avait oubliée.
- Pousser sur reprise/plan-1217 peut être refusé (des états de fenêtres arrivent) : `git fetch origin reprise/plan-1217 && git merge --no-edit FETCH_HEAD`, puis repousser. Jamais de force-push.
- **ERREUR DU 17.12 CORRIGÉE LE 18.12 :** le contrôle `grep -v passed` laisse passer « n failed | m passed ». TOUJOURS contrôler avec `grep -E 'failed|skipped|:: *$'`. Conséquence : la pose j est partie en prod avec 1 rouge non vu (tagesbericht-erinnerung-buero-1217-pglite, 1/5) et des rouges hors de sa liste (jumeau-katalog-waisen-1217-pglite 4/5, jumeau-motor-ids-1217-pglite, motor-id-1217, hotfix-profil-1213-transversal-pglite) : la base prod est saine (1 376 lignes, prod = staging) ; correction confiée à V2 (branche c8-k7-trous-1217). Aussi rouge depuis avant la pose j : src/modules/dispoteam/__tests__/audit2-f2-kein-nacktes-lazy.test.jsx (1/6) → C24. sw-assets : 3 tests de la borne adaptés à 400 (3b4e648957), verts UTC+Berlin.
- **Pose k en préparation :** reprise/pose-1217-k @ c3fb1f790a = pose j + sw-assets (3b4e648957) + K7 (f70ebe0e98, PAS ENCORE VERT) + LOT 52 + LOT 53 (552e829f28, contient b51 ; migration NOUVELLE 20261217202200, ne JAMAIS rejouer 202000 après 202200). Manque : P1. Clés à allumer : hotfix:signal_trous_1217, planspiel:pupitre_1217.
- Les résultats de tests vivent dans le scratchpad et meurent avec la session : recopier le résumé (fichiers, n passed, sha) dans PLAN.md / ce fichier AVANT de dire « vert ».

### 00.4 OÙ EN EST LA V2 (vérifié dans le code de pose-1217-j et dans la base prod, 17.12 soir)

Référence : docs/v2-1216/COUVERTURE.md (chaque section du concept → un propriétaire), ADAPTATION.md, CONTRAT.md, MAQUETTE.md, rapports/R-A…T-D.md. Ordre prévu : vagues 1+2 = moteurs → maquette (R-D) → validation Chefin → écrans §10 → poses (REPRISE) → pilote ch. 17.

1. **Moteurs : FAITS, EN PROD, INVISIBLES.** src/modules/v2/{kern, l0, zeit, dossier, personal, ressourcen, propagation, ziel, resilienz, ausfuehrung, autonomie, gedaechtnis, szenario, recette} ; 13 clés AN en prod (concept:v2_ausfuehrung, dossier, gedaechtnis, l0, personal, propagation, resilienz, ressourcen, szenario, zeit, ziel _1216 + concept:ablaeufe_v2_1216, concept:signale_v2_1216). `git grep` : AUCUN fichier hors src/modules/v2 (hors tests) ne les importe → aucun écran ne les montre. Couverture section par section (une section = un test) : affirmée par les rapports, NON contrôlée par la coordination.
2. **Maquette L3 : FAITE (R-D, 16.12), docs/v2-1216/maquette/index.html**, 8 vues : Lage, Wochenplan, Planspiel·Stadt, Dossier « Zwei Baustellen, ein Mitarbeiter », Vergleich (P0/P1/P2), Krise A·B·C, Selbstständigkeit (Stopp par domaine). Aucune trace de validation par la Chefin. Ses 3 questions TRANCHÉES par la coordination (ordre « tranche ») :
   - (1) la phrase « 69 Std. noch zu klären » se met AU-DESSUS de l'ouverture actuelle de la Lage (les deux visibles) ;
   - (2) la couche « Verdikte auf den Baustellen » de la ville est ALLUMÉE par défaut ;
   - (3) le bouton Stopp par domaine : Geschäftsführung SEULE.
3. **Écrans §10 : PAS COMMENCÉS.** C'est le gros reste.
4. **Pilote / déploiement aux équipes (ch. 17.3–17.4) : pas commencé.**
5. Le plan 1217 (VERNETZUNG, AUTO-MAX, pupitre Planspiel) avance l'axe L7 (autonomie) mais n'est PAS les écrans V2.
6. Estimation donnée à la Chefin : 3 à 5 jours pour les 8 écrans V2 testés et posés après la relance de vendredi, ESTIMATION (rien commencé ; dépend des fenêtres).

### 00.5 Où chaque fenêtre s'est arrêtée (lu sur leurs branches, 17.12 soir)

| Fenêtre | Branche @ sha | Arrêt exact | À faire en reprenant |
|---|---|---|---|
| **B** | reprise/ablaeufe-katalog-1217 @ 3293bf48d9 (LOT 52 livré) ; AUTO-MAX : reprise/b51-auto-max-1217 @ 17d1cc9495 | LOT 52 (V9b ln/projekte, brouillon structuré, clé vernetzung:entwurf_objekt_1217 déjà AN en prod, code PAS en prod). LOT 53 annoncé, pas commencé. | LOT 53 : delta 20261217202200_auto_max_nachzug (après merge du lot 52 dans AUTO-MAX : `node scripts/vernetzung/auto-max-bauen.mjs --deckel`) ; NE PAS régénérer 202000 (posée). Puis C5 sur reprise/c8-c5-machbarkeit-1217 (pas créée). Détail : etat/B.md sur sa branche. |
| **V2** | reprise/c8-k7-trous-1217 @ a9769fce40 | K7 codé (0cc74fc73a : relais Teamleiter d4 sous hotfix:signal_trous_1217, sans ligne serveur) ; d1 ArbZG classé « gesperrt » (aa2c638c20) ; banc K7 (68 fichiers) INTERROMPU (mémoire, disque). 201800 NON utilisée. | Relancer le banc K7 UTC + Berlin, build, « K7 PRÊT ». K5 (201700) reste HORS pose (lohn dans 201600). |
| **C** | reprise/c24-garde-f-1217 @ b3a03a27ec | C24 : suite complète du dépôt lancée en 4 tranches, AUCUNE tranche finie (résultats perdus). C25 en prod. | Relancer C24 depuis le début (rien de consigné), UTC puis Berlin, corriger les rouges hors paie / hors App.jsx. |
| **P** | reprise/p1-pupitre-1217 @ 5dbcb29e1a | P1 (voir niveaux, plafonds, automatismes, clé planspiel:pupitre_1217) écrit en WIP ; purge des Modelle v1 : source filtrée (adapter.js, planspiel.gen.js régénéré par app-bauen.mjs) ; RESTE l'hôte (PlanspielTor.jsx / PlanspielBuehne : app.ohneAlt depuis altWeg1217.gen.json) ; banc sicherheit à relancer après la purge. | Finir la purge hôte, merger pose-1217-j, banc 8/8 UTC+Berlin (timeout 3600), captures 390/1280 clair/sombre, « P LOT 1 PRÊT ». Puis P2 (régler par Ablauf, domaine, « alles auf Maximum » sauf Lohn), P3 (régler le moteur). Seule la chefin règle. |

### 00.6 État de la prod (17.12 soir) — remplace §4 pour ce qui change
- **HOTFIX KW52 (18.12, 14:36Z) — EN PROD.** Semaine 21.12-27.12.26 écrite par `scripts/dispo/woche-ersetzen-tabellen.mjs --welt=prod --montag=21.12` (akteur 31a7c115…, administrateur) : 20 Kästen, 121 Schichten, 136 affectations, 0 matériel (la feuille n'en porte aucun). Deux fautes ajoutées à `dispo:import_namen.namenEntschieden` (prod ET staging, données, pas de code) : « Franck Manga Ndi » → Franck Manga (v7entnk), « Tchapda Lafortune » → Lafortune Thapda (q9555bd). Restés sans fiche (aucune correspondance) : « Muna Emmanuel », « Humphrey Tata ». Non portés (l'app n'a pas de champ) : « Engin Muhacir » seul en E131/F131 sous Kaiserlei sans Kasten ni heure ; les 3 remarques A20–A22 (absences Wafo lun+mar, Fahad lun, Marc Aurel 3 semaines) → à saisir par l'Einsatzleiter. Aucune cloche : « Plan an alle senden » reste à presser. Retour : `--welt=prod --wiederherstellen=2026-12-18T14-36-00-520Z --anwenden`. Staging refuse (nicht_planbar : données de qualification périmées en staging, 185 gesperrt) — sans effet sur la prod.
- **HOTFIX INVITATION (18.12, ~15:30Z) — EN PROD.** Cause : invitations envoyées par Microsoft (OF-3, clé auth:einladung_ms_1203 AN) avec le lien Supabase /verify ; le scanner Outlook l'ouvrait avant la personne → jeton usé → « Dieser Link ist abgelaufen ». Correctif `reprise/hotfix-einladung-1218` @ 2916135e6f (base pose j) : le lien mène à l'app `?token_hash=…&type=invite|recovery`, l'app échange le jeton (verifyOtp) seulement au clic « Passwort speichern » (src/lib/ankunft.js ankunftTokenHash, AuthGate.jsx 3 lignes modifiées, _patchStand réépinglé). App posée (index-DF0VzGNz.js), fonction admin-accounts déployée staging (v23) et prod (v33, verify_jwt false gardé), clé auth:einladung_tokenhash_1218 = an staging+prod. Auth mailer_otp_exp 3600 → 86400 (staging+prod). Tests UTC+Berlin : seuls rouges = 4 préexistants de pose j (design.schrift-einheitlich, anon-public-42501, audit2-f2, hotfix-profil-transversal). À FUSIONNER dans pose-1217-k.
- **18.12 ~16:10Z — ORDRES DE LA CHEFIN** : (1) « tous les rouges vus en production doivent être corrigés » (audit2-f2 → V2 stadtHost lazy ; design.schrift → V2 stil.js + C EntlastenFalte ; anon-public-42501 → C migration 20261218100000 ; hotfix-profil → corrigé ROUGES) ; (2) un moteur de proposition n'écarte un Mitarbeiter QUE s'il est gesperrt selon les réglages actuels de l'app (V2-RACCORD, lire mitarbeiter.planbar/gesperrte_funktionen). Contrôle des séries : `grep -E 'failed|skipped|:: *$'` (un « skipped » cachait 2 bancs chromium, harnais confié à V2-RECETTE).

- Front : reprise/pose-1217-j @ de7348af1b → index--VG0ykWA.js. (Avant : pose i f0f94a710b → index-Drs0fgTu.js.)
- Migrations ajoutées en prod aujourd'hui (soir) : **20261217201900** (staging l'avait). Aussi en prod : 202000 et 202100 (AUTO-MAX, posées par l'ancienne coordination avec la clé vernetzung:auto_max_1217 AN : stufe 32→2, 65→3, 71→4 ; catalogue 1 480→4, 3→5 ; paie intouchée).
- Clés _1217 AN en prod (vérifié) : concept:vernetzung ; fix:eine_abwesenheit, profile_alle, traeger_profil, unterkunft_lesen, vertretung_recht, vertretung_vorschlag ; hotfix:alt_weg, antraege_css, chiffres_c ; planspiel:autopilot_netz, soll_gesten ; sicherheit:eine_hand_beweis, f2b_nur_service, krank_datum, sperre_folgt ; vernetzung:admin_tuer, ausfuehrer, auto_max, autonomie_beleg, entwurf_objekt, ereignis, frist_einheit, ich, kette, leser, schutz_regler, luecken_* (10), wirkung_* (10, sans lohn) ; zwilling:einheitlich_ensemble. (+ les clés plus anciennes du §4.)
- Encore AUS : hotfix:signal_trous_1217 (K7), planspiel:pupitre_1217 (P1), vernetzung:wirkung_lohn_1217, perf:vendor_export_1216.
- Staging : aligné sur la prod pour alt_weg ; vérifier l'alignement complet des clés avant la pose k (copie du jsonb read_from de prod).

### 00.7 CE QUE TU FAIS, DANS L'ORDRE (points 1 et 2 FAITS le 18.12 à 14:03 — voir 00.9)

0. Avant 14:00 : rien sauf urgence de la Chefin (capture « hotfix » = prioritaire, même avant 14:00).
1. **Préparer** (avant de lancer les fenêtres) : `git fetch` ; relire etat/<X>.md sur chaque branche (§00.5) ; worktree du plan ; outils copiés dans ton scratchpad ; SUPABASE_ACCESS_TOKEN présent (ne jamais l'imprimer).
2. **Relancer 4 fenêtres** (max 4 ; create_session, source_url https://github.com/Wilyjames/josan-app, source_revision = leur branche, tags ["plan-1217"], modèle Opus, prompt COMPLET : règles §1, « pas d'agent, pas de workflow », état etat/<X>.md, commit + push + etat toutes les 10 min, timeout 3600 pour le banc) :
   - **B** : LOT 53 puis C5 (§00.5).
   - **V2** : finir K7 ; PUIS les **écrans V2 (§10 du concept)** d'après la maquette et les 3 réponses tranchées (§00.4) : d'abord la tranche 17.2 (« deux chantiers, un agent » sur Lage + Wochenplan + Dossier, sur copie, aucun message ni affectation), puis Vergleich, Krise, Selbstständigkeit, ville. Chaque écran derrière une clé AUS, captures 390/1280 clair/sombre (porte visuelle : « ultra premium »), App.jsx et fichiers épinglés intouchés (voie C22 : code dans un fichier voisin).
   - **C** : C24 depuis le début ; puis une **vérification de couverture V2** : COUVERTURE.md ligne par ligne → fichier → test, tableau des trous (à faire AVANT de déclarer la V2 complète).
   - **P** : finir P1, puis P2, P3.
3. **Pose k** dès que les lots sont prêts (worktree depuis pose-1217-j de7348af1b, branche reprise/pose-1217-k) : merger **reprise/sw-assets-1217** (5c0eafa262), reprise/b51-auto-max-1217 (code ; données déjà en prod), reprise/ablaeufe-katalog-1217 (LOT 52, puis 53), reprise/c8-k7-trous-1217 (K7), reprise/p1-pupitre-1217 (P1) ; générés par script ; build (≤ 400) ; tests UTC + Berlin (liste §2bis, AVEC vertretung-pglite, chemins absolus) ; banc Planspiel 8/8 deux fuseaux (timeout 3600) ; migration 202200 si LOT 53 (staging → smoke → prod) ; pose staging + produktion ; smoke 8/8 deux mondes ; clés hotfix:signal_trous_1217 et planspiel:pupitre_1217 AN dans les deux mondes ; PLAN.md + ce fichier ; rapport court à la Chefin.
4. **Poses l, m… : les écrans V2** au fil des livraisons, puis allumage de leurs clés (après porte visuelle).
5. **Fin de la V2** = toutes les lignes de COUVERTURE.md cochées avec test + écrans §10 en prod et allumés ; ensuite pilote ch. 17 (lecture parallèle, aucun acte automatique nouveau).
6. **Toutes les 10 min** pendant le travail : etat/COORD.md + ce fichier (python3 outils/refresh-reprise.py), commit + push ; fenêtre muette > 15 min → get_session/list_events puis relance.
7. **Décisions encore ouvertes pour la Chefin** (§7, à lui poser UNE fois, brièvement, ou trancher selon sa règle « tranche ») : Lexoffice / autopilot:geld_1214 ; purge des notifications ; dédoublonnage file:* ; ArbZG strict (d1 reste « gesperrt » tant que planung:arbzg_streng est verrouillée) ; Treffpunkt ; Notation (3 pas à 1, Art. 22 DSGVO) ; les 3 défauts de paie ; remplacement de dokument:nachfuehren_auf_kommando.

### 00.9 FENÊTRES RELANCÉES le 18.12.2026 à 14:03 (même compte que la coordination, modèle Opus, tags plan-1217)
- **18.12, 15:04Z — 3 fenêtres d'ÉTUDE (ordre de la Chefin, en plus des 10)** : ÉTUDE-V2-1 session_016ocQJYEnqN1HmfoL9ZZX69 (concept l.1–877, branche reprise/etude-v2-1-1218) ; ÉTUDE-V2-2 session_016ocQJZW8rT1gpNGC2xKunk (concept l.878–1800, reprise/etude-v2-2-1218) ; ÉTUDE-V2-3 session_016ocQJbax8dc99zSSvrYXnT (Planspiel = jumeau temps réel de toute l'app, reprise/etude-v2-3-1218). Lecture seule, aucune écriture de code. Référence prod : docs/plan-1217/etude-v2/PROD-STAND-1218.md. À leur retour : la coordination fond les 3 en UNE liste de ce qui reste et la donne à la Chefin.

| Fenêtre | Session | Branche de départ | Mission |
|---|---|---|---|
| B | session_016ocQJZoDkm3LW5tC9Qteu2 | reprise/ablaeufe-katalog-1217 | LOT 53 (delta 202200 auto-max), puis C5 (reprise/c8-c5-machbarkeit-1217) |
| V2 | session_016ocQJcMCAdqwkvxNXAmM1S | reprise/c8-k7-trous-1217 | finir K7 ; puis ÉCRANS V2 (§10) sur reprise/v2-ecrans-1217 depuis sw-assets-1217 : tranche 17.2 d'abord |
| C | session_016ocQJXmhffccMSMvcKJwi6 | reprise/c24-garde-f-1217 | C24 suite complète depuis 0 ; puis C26 vérification de couverture V2 (docs/plan-1217/C26-couverture-v2.md) |
| P | session_016ocQJbcY8Busuxhj93vzqZ | reprise/p1-pupitre-1217 | finir P1 (purge v1 hôte, banc), puis P2, P3 |

| V2-SELBST | session_016ocQJZ6TZzFfqxxtqqzf8L | reprise/v2-ecrans-1217 → reprise/v2-selbst-1217 | écran Selbstständigkeit + Stopp par domaine (GF seule), src/modules/v2/ansicht/selbst/** |
| V2-RACCORD | session_016ocQJZAfZzfrqrDHY3B5dx | reprise/v2-ecrans-1217 → reprise/v2-raccord-1217 | §16.7 raccordements réels, §16.8 recalcul, §4.4 registre de livraison, src/modules/v2/anschluss/** |
| V2-RECETTE | session_016ocQJarDNJwT9T71E5Qs6N | reprise/sw-assets-1217 → reprise/v2-recette-1217 | grille de recette R01–R60 (§18), 26 cas à rejouer, R34 |
| ROUGES | session_016ocQJaZeiNVPxK57X79wLu | reprise/pose-1217-k → reprise/rouges-1218 | corriger les 6 rouges hérités de la pose j (motor-id-1217, jumeau-motor-ids, katalog-waisen, erinnerung-buero, hotfix-profil-1213, audit2-f2) ; deltas si la base doit changer ; la pose k attend ce lot |
| V2-MZ | session_016ocQJbMfBHSM8ds3y5gbYd | reprise/pose-1217-k → reprise/v2-mz-1218 | §10.4 Mein digitaler Zwilling pour le bureau (trou T2 de C26), src/modules/v2/ansicht/mz/** |
| V2-TERRAIN | session_016ocQJYgVBEMd5JFNBmfmKA | reprise/pose-1217-k → reprise/v2-terrain-1218 | §10.5 terrain et téléphone (trou T3 de C26), src/modules/v2/ansicht/terrain/** |

**10 fenêtres en cours (18.12, 15:17).** Couverture C26 (docs/plan-1217/C26-couverture-v2.md, C @ b3d060a6f5) : TROUS T1 16.6 garde zeit.test:290 (→ ROUGES), T2 10.4 (→ V2-MZ), T3 10.5 (→ V2-TERRAIN), T4 17.3–17.4 déploiement/pilote (→ coordination + banc V1/V2, après la pose k). PARTIELS : 10.1/10.2/10.3/10.6/10.7 (→ V2 après Stadt), 12.3 + 15.3 (→ V2-RACCORD LOT 5), 16.1–16.2/16.7 convergence (→ LOT 6), 16.4 perf (→ LOT 7).
**Pose k (reprise/pose-1217-k @ c765798394)** contient : sw-assets 400, K7, LOTS 52/53 (202200), C5, écrans V2 (6), raccord LOTS 1-3, recette LOT 1, Selbst LOT 1 (20261218150000), LOT 54 paie reliée (202300). Attend : P (LOT 1-3) et ROUGES (7 corrections). Migrations à poser dans l'ordre : 202200 (clé auto_max déjà AN), 202300 puis clé vernetzung:wirkung_lohn_1217, 20261218150000. Clés à allumer après pose + porte visuelle : hotfix:signal_trous_1217, planspiel:pupitre_1217 (+ regeln, motor), concept:v2_ecran_* (6), concept:v2_selbst_faelle_1217, vernetzung:wirkung_lohn_1217, hotfix:chiffres_c5_1217 ; concept:v2_echte_daten_1217 quand le LOT 4 de V2-RACCORD est posé.

ORDRE DE LA CHEFIN (18.12, ~14:45) : « Tu n'as pas besoin de t'arrêter à 4 fenêtres. Tu peux lancer 10 fenêtres. » → MAXIMUM 10 FENÊTRES (remplace « 3 à 4 au maximum » du §0). 7 en cours ; les suivantes d'après le rapport C26 (trous du concept).

Elles rendent compte à la coordination session_016ocQJatBBaZirdExaWcnyL par send_message (« <X> LOT n PRÊT <branche> <sha> »). Si la coordination change de session : leur écrire le nouvel id. Les anciennes sessions 01XpNVG… sont mortes.
Prochaine étape coordination : pose k dès K7 + P1 (+ LOT 52/53) prêts, avec sw-assets-1217 (§00.7 point 3).

### 00.8 Façon de faire attendue par la Chefin (à respecter sans qu'elle le redise)

- Ne rien lui demander qu'on peut trancher ; trancher, faire, rendre compte. Exception : ce qu'elle a explicitement gardé (paie, décisions §7).
- Ne jamais recommencer un travail déjà fait et consigné ; reprendre au point d'arrêt.
- Toujours dire la vérité sur l'état : ce qui est en prod, ce qui est seulement codé, ce qui n'est pas vérifié. Ne pas estimer sans base : dire « estimation » et sur quoi elle repose.
- Lire ses documents (concept, couverture) avant de répondre sur le périmètre.
- Économiser l'usage : messages courts, pas de relecture inutile, le bon modèle à chaque étape (Opus pour code/fusions/rouges ; Sonnet 5.5 minimum pour le mécanique).
- Paie intouchable. App.jsx et AssistentFrage.jsx : aucune ligne ajoutée. Pas d'agent ni de workflow.


---

## 0. Qui, quoi, comment

- **La Chefin** est la propriétaire. Elle écrit en français, souvent avec des fautes de frappe. Réponds-lui en français.
  - Tout le texte de l'app est en ALLEMAND.
  - « Ne me demande rien : tranche. » Tu décides et tu rends compte.
  - « mets en prod dès que c'est vert et active tout. »
- **Toi** = la coordination. Tu ne codes presque pas toi-même. Ton travail :
  - répartir les lots ;
  - fusionner les lots dans une branche de pose ;
  - tester ;
  - poser en staging puis en prod ;
  - allumer les clés ;
  - tenir `docs/plan-1217/PLAN.md` à jour.
- **10 fenêtres (sessions cloud) au MAXIMUM** (ordre de la Chefin du 18.12 ; avant : 3 à 4).
  - Elles n'ont PAS le droit de lancer des agents ou sous-agents. Toi non plus : pas d'Agent, pas de Workflow.
  - Quand une fenêtre finit, donne-lui le lot suivant.
- **Jamais fermer (archiver) une fenêtre qui a du travail non poussé.** Vérifie que `git ls-remote` = le sha local.
- **Enregistrer l'état toutes les 10 minutes.**
  - Chaque fenêtre : `docs/plan-1217/etat/<nom>.md` sur sa branche.
  - Toi : ce fichier et PLAN.md, sur `reprise/plan-1217`.

## 1. Règles dures (toujours en vigueur)

- Travailler UNIQUEMENT sur ce dépôt.
- **Paie intouchable : aucun calcul de paie modifié.**
  - Seule la fenêtre B peut LIRE les fichiers de paie : lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js, lohnPruefung.js.
  - Exception : les Abläufe de la paie doivent être reliables et pouvoir tourner au niveau d'autonomie le plus haut, par leurs portes existantes.
- **App.jsx et AssistentFrage.jsx : aucune ligne ajoutée.**
- **Fichiers à nombre de lignes épinglé : jamais de ligne ajoutée.** Replie l'ajout sur une ligne existante. Gardes :
  - garde-epingles H4 : ZwillingModulBand.jsx 195, MeinZwilling.jsx 268, LeitstandPremium.jsx 236 ;
  - chiffres-einsatz ⑤ : planZwilling.js, NetzCockpit.jsx, ZwillingModulBand.jsx, etc. à l'octet de la base 68cdb3a561. La voie de C22 consiste à déplacer le code dans un fichier voisin, par exemple planZwillingStd.js.
- **Interface et textes :**
  - aucun nom réel, aucun secret ;
  - pas de `<select>` ;
  - pas de px sauf 1px ;
  - « Std. », jamais « h » ;
  - « nicht gemessen » au lieu de 0.
- **Git :**
  - jamais `git add -A` ni `git add .` ;
  - pas de stash, pas de --no-verify, pas de force-push, pas de PR ;
  - commits : `git -c user.name=REPRISE -c user.email=reprise@bus commit`, sans Co-Authored-By ;
  - commit + push après CHAQUE lot.
- **Ne jamais imprimer l'environnement ni les clés.**
- **Fichiers générés : jamais à la main, toujours par script.**
  - `node scripts/zwilling-fichen-index.mjs`
  - `node scripts/messung-schalter-manifest.mjs`
  - `node scripts/echtzeit-karte.mjs`
  - `node scripts/ablaeufe-1216/rassembler.mjs --check`
- **Clés :** toute nouveauté est livrée derrière une clé AUS. Clé AUS = app identique à l'octet.
- **Tests :** en TZ=UTC ET TZ=Europe/Berlin, un fichier à la fois, `--maxWorkers=1`.
- **Build :**
  - au plus 400 assets (`ls dist/assets | wc -l`, aujourd'hui 139). ORDRE DE LA CHEFIN 17.12 : « je n'ai jamais mis de limite, lève-la » → MAX_ASSETS de public/sw.js passé de 140 à 400, branche reprise/sw-assets-1217 @ 5c0eafa262 (à fusionner dans la pose k) ;
  - construit avec de fausses VITE_SUPABASE_* (variantes _PRODUKTION et _STAGING comprises) ;
  - 0 hôte prod ou staging dans dist.
- **Soll :** autorisation de les poser par script.

## 2. Outils

Les copies sont dans `docs/plan-1217/outils/`.
Copie-les dans ton scratchpad. Ils lisent `SUPABASE_ACCESS_TOKEN` depuis l'environnement.

**Supabase :** prod = uvtruhrykxkvjutbzkup ; staging = sbiwnyrmfroabvnbjslj.

- **Requêtes et migrations :**
  - `node q.mjs <ref> "<sql>"` : sortie coupée à 3000 caractères ;
  - `qfull.mjs` : la même, sans coupe ;
  - `node mig.mjs <ref> <fichier.sql> <version> <nom>` : applique la migration et l'enregistre.
- **Tests :** `WT=<chemin du worktree> bash run-tests.sh <TZ> <liste.txt> <sortie.txt>` écrit « FINI » à la fin.
  - Le banc Planspiel = `src/modules/planspiel1215/host/__tests__/planspiel-1215-sicherheit.test.js`.
  - Il dure environ 15 minutes par fuseau et doit donner 8/8.
- **Contrôles rapides :** `smoke.sql` et `smoke3.sql` appellent 8 RPC en tant que chefin. Lance `node q.mjs <ref> "$(cat smoke.sql)"` : tout doit être ok:true.
- **Conflits :** `gen-resolve.sh` et `resolve-commun.py` résolvent les conflits de fichiers générés.
  - Attention à la longue ligne de vertretung-pglite : NACH = union des migrations.
- **Build factice :**
  ```
  F=https://faux.supabase.co; VITE_SUPABASE_URL=$F VITE_SUPABASE_ANON_KEY=faux VITE_SUPABASE_URL_PRODUKTION=$F VITE_SUPABASE_ANON_KEY_PRODUKTION=faux VITE_SUPABASE_URL_STAGING=$F VITE_SUPABASE_ANON_KEY_STAGING=faux npx vite build; ls dist/assets | wc -l; grep -rl -e uvtruhrykxkvjutbzkup -e sbiwnyrmfroabvnbjslj dist | wc -l
  ```
  Dans un worktree, fais d'abord un lien node_modules vers celui du dépôt.
- **Poser l'app :** depuis le worktree de la pose, lance `rm -rf dist; bash scripts/pose/pose-cloud.sh staging && bash scripts/pose/pose-cloud.sh produktion`.
- **Clé en prod :**
  ```
  update public.app_config set value = value || jsonb_build_object('<clé>','an') where key='read_from'
  ```
  Les clés sont lues au démarrage de l'app : il faut recharger.
- **Staging :** garde ses clés alignées sur la prod :
  ```
  update ... set value = value || '<json prod>'::jsonb
  ```
- **Messages aux fenêtres :** `send_message` avec priority "next" (ou "now" si urgent).
  - Les fenêtres répondent « <X> LOT n PRÊT <sha> ».
  - Lis les notifications dès qu'elles arrivent.


## 2bis. TESTS : mode d'emploi détaillé (à suivre à la lettre)

### Préparer un worktree de pose
```
git fetch origin reprise/pose-1217-<dernière>
git worktree add -b reprise/pose-1217-<lettre> <scratchpad>/wt-x origin/reprise/pose-1217-<dernière>
ln -s /home/user/josan-app/node_modules <scratchpad>/wt-x/node_modules   # sinon vite et vitest sont introuvables
```
Si `/home/user/josan-app/node_modules` manque, lance `npm ci` dans le dépôt principal (le hook de session le fait d'habitude).

### Fusionner les lots
`git -c user.name=REPRISE -c user.email=reprise@bus merge --no-edit -q origin/<branche du lot>`

En cas de conflit :
- **Fichiers générés** (fichenIndex.json, schalterManifest.json, echtzeitKarte.js) : lance `bash docs/plan-1217/outils/gen-resolve.sh`. Il prend « theirs », régénère par script et refuse s'il reste un autre conflit.
- **ETAT-CIBLE, manifest-abweichungen, longue ligne NACH de vertretung-pglite** : `python3 outils/resolve-commun.py <etat|manifest|vertretung>`, sinon à la main par union.
- **Tests à épinglage** (chiffres-einsatz-1215.test.jsx…) : garder la version qui correspond au code réellement fusionné. Les fichiers épinglés sont à l'octet de la base 68cdb3a561, selon la voie C22.

### Contrôles avant les tests (obligatoires)
```
node scripts/zwilling-fichen-index.mjs; node scripts/messung-schalter-manifest.mjs; node scripts/echtzeit-karte.mjs
node scripts/ablaeufe-1216/rassembler.mjs --check   # si « pas à jour » : lancer sans --check, puis commit des fichiers régénérés
git status --short                                   # doit être vide, sinon commit des générés (fichier par fichier)
git diff --name-only <base prod> | grep -E 'supabase/migrations|App.jsx|AssistentFrage|/lohn'   # repérer migrations, fichiers interdits et paie
```
- App.jsx et AssistentFrage.jsx : aucune ligne ajoutée.
- Aucun fichier de paie modifié.

### Build factice (≤ 140 assets, 0 hôte)
```
rm -rf dist; F=https://faux.supabase.co; VITE_SUPABASE_URL=$F VITE_SUPABASE_ANON_KEY=faux VITE_SUPABASE_URL_PRODUKTION=$F VITE_SUPABASE_ANON_KEY_PRODUKTION=faux VITE_SUPABASE_URL_STAGING=$F VITE_SUPABASE_ANON_KEY_STAGING=faux npx vite build > ../build.log 2>&1; echo $?
ls dist/assets | wc -l            # ≤ 400 depuis reprise/sw-assets-1217 (avant : 140)
grep -rl -e uvtruhrykxkvjutbzkup -e sbiwnyrmfroabvnbjslj dist | wc -l   # = 0
```
Avant pose-cloud, fais `rm -rf dist` : le script recompile lui-même avec les vraies clés.

### Liste des fichiers de test d'une pose
1. Les fichiers de test touchés depuis la prod : `git diff --name-only <sha prod> | grep -E '\.test\.(js|jsx|mjs)$'`.
2. La liste de la pose précédente (`docs/plan-1217/outils/listes/tests-<lettre>.txt`).
3. Toujours :
   - `src/lib/vernetzung/__tests__/*.test.*` ;
   - `src/modules/planspiel1215/__tests__/planspiel-1215-garde/*.test.*` ;
   - `src/modules/signale1216/__tests__/*.test.*` ;
   - `src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx` ;
   - `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` ;
   - `src/modules/planspiel1215/lesen/__tests__/ablaeufe-v2-1216.test.js`.
4. Retirer les fichiers d'aide dont le nom commence par `_` : `grep -vE '/_[^/]*$'`. Puis `sort -u`.

### Lancer les tests
`WT=<chemin du worktree> bash docs/plan-1217/outils/run-tests.sh <TZ> <liste> <sortie>`
- Le script lance un fichier à la fois : `TZ=<TZ> npx vitest run <fichier> --maxWorkers=1`, avec un délai max de 1 200 s par fichier.
- Chaque ligne de sortie a la forme « fichier :: Tests n passed (n) ». La dernière ligne est « FINI ».
- Le faire en `TZ=UTC` PUIS en `TZ=Europe/Berlin`, en arrière-plan :
  ```
  (WT=wt-x bash run-tests.sh UTC l.txt r-utc.txt; WT=wt-x bash run-tests.sh Europe/Berlin l.txt r-ber.txt) &
  ```
- **Contrôle :** `grep -v passed r-utc.txt r-ber.txt` doit afficher seulement « FINI ». Une ligne vide après « :: » signale un fichier d'aide, ou un fichier tué par le délai ou par manque de mémoire : relance ce fichier seul.
- **Durée :** environ 10 s par fichier en moyenne ; 70 fichiers ≈ 15 à 25 min par fuseau. Ne pas lancer deux séries à la fois : c'est plus lent et la mémoire manque.

### Banc de sécurité du Planspiel
- Fichier : `src/modules/planspiel1215/host/__tests__/planspiel-1215-sicherheit.test.js` (liste `listes/bench.txt`).
- Environ 15 min par fuseau, résultat attendu 8/8 en UTC et à Berlin.
- Obligatoire si le Planspiel, la base (migrations) ou le build changent ; pas nécessaire pour un lot qui touche seulement src/lib/vernetzung.

### Migrations
- **Toujours dans cet ordre :** staging d'abord (sbiwnyrmfroabvnbjslj), vérification (comptes + smoke), PUIS prod (uvtruhrykxkvjutbzkup).
- **Commande :** `node mig.mjs <ref> supabase/migrations/<v>_<nom>.sql <v> <nom>`. Il applique la migration, puis l'enregistre dans supabase_migrations.schema_migrations.
- **Si une migration dépend d'une clé** (« clé AUS : n'écrit rien »), allume d'abord la clé dans app_config.read_from, PUIS joue la migration. C'est le cas de :
  - 201900 (hotfix:alt_weg_1217) ;
  - 202000 et 202100 (vernetzung:auto_max_1217).
- **Vérifier qu'une migration est posée :** `select version from supabase_migrations.schema_migrations where version in (...)`.
- **Ne jamais modifier une migration déjà posée en prod :** écrire un delta.

### Mise en prod
```
cd <worktree>; rm -rf dist; bash scripts/pose/pose-cloud.sh staging && bash scripts/pose/pose-cloud.sh produktion
```
- Le script compile une fois, pose le staging, écrit un témoin (valable 30 min), puis pose la prod depuis le même dist.
- La sortie se termine par « ✓ Production posee : index-XXXX.js ».
- La prod répond sur josan-cockpit.de. Le script compare le contenu des deux mondes après 45 s.

### Après la pose
1. Smoke : `node q.mjs <ref> "$(cat smoke.sql)"` et `smoke3.sql`. Il faut 8 × "ok":true, dans les deux mondes.
2. Allumer les clés :
   ```
   update public.app_config set value = value || jsonb_build_object('<k>','an') where key='read_from'
   ```
   Le faire dans les deux mondes.
3. Si un contrôle de staging dit « Ausgeschaltet », c'est qu'une clé est AUS sur staging. Aligne alors staging sur prod (copie le jsonb read_from de prod avec `value || '<json>'::jsonb`).
4. Mettre à jour PLAN.md et ce prompt, puis pousser.

## 2ter. Informations à ne pas oublier

- **Machine :** conteneur cloud.
  - Dépôt principal : /home/user/josan-app. Sa branche est reprise/v2-socle-1216 (ancienne) : ne pas y committer. Travailler dans les worktrees du scratchpad.
  - Le hook « untracked files » se plaint si un fichier traîne dans /home/user/josan-app : ne rien y laisser.
- **Accès Supabase :** variable d'environnement `SUPABASE_ACCESS_TOKEN`, lue par q.mjs et mig.mjs. Ne jamais l'imprimer.
- **Branches de travail :**
  - plan / prompt : reprise/plan-1217 ;
  - poses : reprise/pose-1217-<a…j> ;
  - fenêtres : voir §6.
  - Les états des fenêtres sont dans docs/plan-1217/etat/<X>.md, sur reprise/plan-1217 ET sur la branche de la fenêtre.
- **Rappel des 10 minutes :** `send_later` (delay_minutes 10). À chaque rappel :
  1. mettre à jour etat/COORD.md ;
  2. lancer `python3 outils/refresh-reprise.py <wt-plan> /home/user/josan-app "<note>"` ;
  3. commit et push ;
  4. si une fenêtre a un état de plus de 15 min, la relancer par send_message priority "now".
- **Messages aux fenêtres :** `send_message` (session_id). « now » interrompt la fenêtre, « next » entre dans son tour en cours. Les réponses arrivent en notifications : lire avec ReadNotifications.
  - Une fenêtre peut s'arrêter sans prévenir. Vérifie-la avec get_session et list_events ; si elle est idle, relance-la avec sa mission complète.
- **Créer une fenêtre :** `create_session` (source_url https://github.com/Wilyjames/josan-app, source_revision = la pose, tags ["plan-1217"], prompt complet avec les règles et « pas d'agent »).
  - Ne jamais dépasser 4 fenêtres.
  - Ne jamais archiver une fenêtre avant d'avoir vérifié que `git ls-remote` = son sha local.
- **Façon de parler à la Chefin :** français simple, sans jargon technique. Dire ce qui est en prod, ce qu'elle peut voir et où (écran ou onglet), ce qui vient, et ce qui a été tranché. Elle veut que tout fonctionne seul, au plus haut niveau d'autonomie, sauf la paie, et que tout se voie et se règle dans le Planspiel. Quand elle envoie une capture avec « hotfix », c'est prioritaire.
- **Fichiers de doc utiles :**
  - docs/plan-1217/PLAN.md, INVENTAIRE.md ;
  - les rapports des lots : C*.md, C8-*.md, K6-abdeckung.md, K8-alt-weg.md ;
  - docs/stand-1217/B.md ;
  - les fiches des clés : docs/schalter/*.md ;
  - le catalogue rassemblé : docs/ablaeufe-1216/CATALOGUE-RASSEMBLE.md ;
  - le résumé de l'autonomie par Ablauf : src/lib/vernetzung/autoMax.gen.json.
- **Tables clés :**
  - jumeau_katalog_1216 (catalogue, 1 376 lignes) ;
  - zwilling_ablauf_stufe (niveau par Ablauf, rempli par AUTO-MAX) ;
  - zwilling_autonomie (catalogue du Zwilling, 1 483 lignes) ;
  - signale_v2_plan (plan des signaux) ;
  - app_config key 'read_from' (clés) ;
  - netz_motor_* et tagesbericht_netz_vorschlaege (Netz-Motor ; les anciens ids v1 sont effacés par 201900) ;
  - sauvegardes : alt_ablaeufe_weg_sicherung, zwilling_auto_max_vorher, zwilling_auto_max_katalog_vorher.
- **Écrans où la Chefin voit l'autonomie aujourd'hui :**
  - Zwilling → Regler → onglet « Selbstständigkeit » ;
  - Leitstand ;
  - Netz-Cockpit (« Automatik heute ») ;
  - bientôt le Planspiel-pupitre (clé planspiel:pupitre_1217).
- **Limites connues :**
  - build à 139/140 ;
  - disque limité : effacer dist et les caches en cas de « no space » ;
  - mémoire limitée : une seule série de tests à la fois, --maxWorkers=1.
- **Erreurs passées à ne pas refaire :**
  - annoncer « sans effet » sans vérifier les références ;
  - perdre un import dans un merge (MeinZwilling) ;
  - construire une capacité sans l'allumer ni monter les niveaux ;
  - perdre une demande de la Chefin entre deux fenêtres : chaque demande va dans PLAN.md et dans ce prompt, §5bis et suivants.

## 3. Procédure d'une pose (à répéter)

1. Worktree depuis la dernière pose en prod. Branche `reprise/pose-1217-<lettre>`.
2. `git merge --no-edit` des branches des lots.
3. Régénère les fichiers générés et lance `--check`. `git status` doit être propre.
4. Build factice : ≤140 assets, 0 hôte.
5. Tests UTC + Berlin :
   - les fichiers de test touchés ;
   - vernetzung ;
   - gardes Planspiel ;
   - chiffres-einsatz ;
   - vertretung-pglite ;
   - le banc Planspiel si le Planspiel ou la base sont touchés.
6. Migrations sur staging, puis prod, dans l'ordre (mig.mjs).
7. Pose staging puis produktion.
8. Smoke prod 8/8.
9. Clés.
10. PLAN.md.
11. Rapport à la Chefin.

## 4. État de la prod (17.12, 13:30)

**Front prod :** `reprise/pose-1217-i` @ f0f94a710b → index-Drs0fgTu.js (h : a96a7dd067 → index-DJICA3ti). Historique : g 7a02de062f → index-BthBHL3s.

Historique des poses du 17.12 :
- 1217-a, b, c, d : voir PLAN.md ;
- hotfix MeinZwilling : 2a76e1a9ce ;
- e : 92570e91c6 → index-Bgbeuv5j ;
- f : f911167e91 → index-CUYYmkib ;
- g : 7a02de062f → index-BthBHL3s.

**Migrations posées en PROD et en staging (17.12) :**
- 20261216100900 ;
- 20261217120000–120700 ;
- 200000–200900 ;
- 201000 ;
- 201100 ;
- 201200 ;
- 201300 ;
- 201400 ;
- 201500 ;
- 410000–410200 ;
- 420000 ;
- 420100 ;
- 20261217100000 ;
- 200600 ;
- 20261116100000 : enregistrée seulement, jamais rejouée.

**Aussi en prod et en staging :** 20261217201600 (Tagesbericht : 13 profils du bureau + lohn).

**Staging seulement :** 20261217201900 (effacement des anciens Abläufe ; clé hotfix:alt_weg_1217 AN sur staging).

**Catalogue `public.jumeau_katalog_1216` :** prod = staging = code = 1 376 lignes. 162 lignes d'anciens Abläufe ont été effacées sur « Oui » de la Chefin. La sauvegarde est dans `docs/plan-1217/katalog-entfernt-1217.json`.

**Clés AN en prod :**
- zwilling:freigabe_vorab_1216 ;
- perf:zwilling_schnell, wochenplan_impakt, dokumente_archiv_hinten_1216 ;
- hotfix:wahre_worte, du_std, glossar_1216 ;
- concept:v2_* (11) ;
- fix:profile_sicht_1216, vertretung_vorschlag, traeger_profil, unterkunft_lesen, eine_abwesenheit, vertretung_recht, profile_alle_1217 ;
- concept:vernetzung_1217 ;
- vernetzung : leser, schutz_regler, kette, ausfuehrer, wirkung_verw, plan, terrain, res, komm, geld, ln, projekte, notation, netz (_1217) ; hotfix:antraege_css_1217 ;
- zwilling:einheitlich_ensemble_1217 ;
- hotfix:chiffres_c_1217 ;
- sicherheit : f2b_nur_service_1217, krank_datum_1217, eine_hand_beweis_1217, sperre_folgt_1217.

`jumeau_nr_filter_setzen(true)` a été fait.

**Encore AUS :**
- perf:vendor_export_1216, clé de build ;
- vernetzung:wirkung_lohn_1217 ;
- les clés des poses à venir : hotfix:alt_weg_1217 (prod), vernetzung:auto_max_1217, hotfix:signal_trous_1217, planspiel:pupitre_1217.

Les clés wirkung s'allument quand le domaine a passé V6.reprise et que la pose est en prod.
- netz : reste à 1, voulu ; voir B lot 42.
- ereignis, luecken, frist et beleg : à allumer quand B a fini V6.reprise ; vérifie avec B.

## 5. Poses (mis à jour 14:15)

### Pose i : EN PROD
`reprise/pose-1217-i` @ f0f94a710b → index-Drs0fgTu.js.

**Contenu :**
- B 47 V9a, 48 V9c, 49 V9b-res ;
- V2 K6.

**Clés AN :**
- admin_tuer_1217, ich_1217, entwurf_objekt_1217 ;
- frist_einheit_1217, autonomie_beleg_1217, ereignis_1217 ;
- luecken_* (10) ;
- wirkung_* (10, sauf lohn).

### Pose j : EN PROD (17.12, ~16:10 Berlin)
`reprise/pose-1217-j` @ de7348af1b → index--VG0ykWA.js. Tests : UTC 69/69, Berlin 50/50 (repris), banc Planspiel 8/8 UTC et Berlin (~24 min chacun : délai ≥ 3000 s), vertretung-pglite corrigé (NACH + 201900).
Clé hotfix:alt_weg_1217 AN en prod ; 201900 posée (453 lignes sauvegardées puis effacées ; reste netz_motor_aktionen 3, vorgaenge 4, vorschlaege 2). Smoke 8/8 prod et staging.
**Prochaine étape : pose k** (voir ci-dessous). Les nouvelles fenêtres B, V2, C, P ne partent que vendredi 18.12 à 14:00 (§5quater). Attention : le banc Planspiel dépasse 1200 s, lancer avec timeout 3600.

### (ancien) Pose j : EN COURS (tests)
`reprise/pose-1217-j` @ 091d4d69da, poussée, worktree wt-f.

**Contenu :**
- C24b ca34c4dcce (garde wache1) ;
- V2 K8 et K8b 24bcc854f2 : effacement des anciens Abläufe et app MA rattachée aux Abläufe actuels ;
- générés régénérés par script.

**Migration 20261217201900_alt_ablaeufe_weg :**
- **Ordre à respecter :** allumer hotfix:alt_weg_1217, PUIS jouer la migration.
- **Staging :** déjà faite (clé AN). 194 lignes sauvegardées dans alt_ablaeufe_weg_sicherung puis effacées ; smoke OK.
- **Prod :** environ 460 lignes (vorschlaege 275, vorgaenge 78, aktionen 108).

**Tests :** 69 fichiers en UTC, puis Berlin, puis le banc Planspiel UTC. Rapports resj-utc, resj-ber et resj-bench-utc dans le scratchpad. Build 139, 0 hôte.

**Mise en prod, dès que tout est vert :**
1. Allumer hotfix:alt_weg_1217 en prod.
2. Appliquer 201900 en prod.
3. Pose staging puis produktion.
4. Smoke 8/8.

### Pose k (prochaine)
- B LOT 51b : auto-max, migrations 202000 (Abläufe) et 202100 (catalogue zwilling_autonomie, Projekte et lignes de la Leitung compris, paie exclue), clé vernetzung:auto_max_1217. L'ordre est : clé, puis migrations. B y ajoute LOT 50 et --deckel.
- V2 K7 : cloche relais Teamleiter, clé hotfix:signal_trous_1217.
- P1 : Planspiel « voir », clé planspiel:pupitre_1217, avec la purge des Modelle v1 de planspiel.gen.js.

## 5bis. ORDRE DE LA CHEFIN (17.12, 13:20) — but du jumeau

« Tout doit se faire selon l'autonomie la plus élevée, sauf la paie. On doit le voir sur le Planspiel. Sur le Planspiel, on doit pouvoir régler tout le système, tout le moteur également. C'est ça le but du jumeau numérique. »

- **B LOT 51 AUTO-MAX :** migration de données 20261217202000_auto_max.
  - Chaque pas des 10 domaines est mis à son plafond.
  - Les pas de paie gardent leur niveau.
  - L'inverse remet exactement l'état d'avant.
  - D'abord staging, puis prod.
- **Fenêtre P (nouvelle, 4e) :** session_01XpNVG35q54gBfvnmnzjyof, branche reprise/p1-pupitre-1217, depuis pose-1217-i.
  - Le Planspiel devient le pupitre du jumeau, sous la clé planspiel:pupitre_1217.
  - Lots : P1 voir les niveaux, plafonds et automatismes en direct ; P2 régler par Ablauf, par domaine et « alles auf Maximum » sauf Lohn ; P3 régler le moteur.
  - Seule la chefin règle. État dans etat/P.md.


## 5ter. ORDRE DE LA CHEFIN (17.12, 13:45) — anciens Abläufe

« Les anciens Abläufe périmés, qui n'étaient pas fonctionnels » doivent être complètement effacés. Le catalogue serveur est déjà propre (1 376 lignes), mais elle en voit encore dans l'app.

**V2 LOT K8** : branche reprise/c8-k8-alt-weg-1217, migration 20261217201900_alt_ablaeufe_weg (sauvegarde + inverse), clé hotfix:alt_weg_1217.
1. Inventaire de tout ce que l'app affiche comme Ablauf, dans les listes du code et dans les données.
2. Chaque entrée encore reliée à un Ablauf actuel est rattachée à son nom actuel ; ce qui est périmé est effacé.
3. Paie : rien n'est effacé.

**Données prod à traiter :**
- tagesbericht_netz_vorschlaege : 275 lignes, 19 ids hors catalogue ;
- netz_motor_vorgaenge : 72 « offen » ;
- netz_motor_aktionen : 108.

## 5quater. ORDRE DE LA CHEFIN (17.12, ~14:30) — reprise par une nouvelle coordination

- L'ancienne coordination (session_01XpNVG6GcYKFZtTFzbKcbPz) et les fenêtres B, V2, C, P n'ont plus d'usage : elles ne répondent plus (autre compte, injoignables).
- Nouvelle coordination : session_016ocQJatBBaZirdExaWcnyL.
- « Continue exactement là où elles se sont arrêtées ; ne reprends pas les tests à 0. »
  - Pose j : UTC 69/69 vert (consigné), Berlin repris au fichier 20/69 de listes/tests-j.txt, + vertretung-pglite (manquait à la liste) en UTC et Berlin, + banc Planspiel UTC et Berlin.
- « Mets en prod ce qui était en staging dès que tous les tests passent » : pose j → clé hotfix:alt_weg_1217 AN en prod, 201900 en prod, pose staging + produktion, smoke.
- **AUCUNE nouvelle fenêtre avant vendredi 18.12.2026, 14:00 (Berlin).** Ensuite : relancer B, V2, C, P depuis leurs branches et etat/<X>.md.

## 5quinquies. ÉTAT RÉEL DE LA V2 (vérifié le 17.12 ~17:00, demandé par la Chefin)

Concept : docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md (20 ch., lots L0–L7). Couverture : docs/v2-1216/COUVERTURE.md (vague 1+2 = moteurs, vague 3 = maquette → validation Chefin → écrans §10 → prod).
1. Moteurs (ch. 01–09, 11–16, 18–19) : écrits, intégrés (C9), EN PROD, 13 clés concept:v2_* AN. MAIS aucun fichier hors src/modules/v2 ne les importe (vérifié par git grep sur pose-1217-j) : la Chefin n'en voit RIEN à l'écran.
2. Maquette L3 (R-D) : docs/v2-1216/maquette/index.html, 8 écrans, 3 questions ouvertes. Aucune trace de validation.
   Tranché par la coordination (ordre « tranche ») : (1) phrase « 69 Std. noch zu klären » AU-DESSUS de la Lage actuelle ; (2) couche des verdicts dans la ville allumée par défaut ; (3) Stopp par domaine : Geschäftsführung seule.
3. Écrans §10 : PAS COMMENCÉS. 4. Déploiement/pilote ch. 17 : pas commencé.
5. Limite levée (ordre de la Chefin) : MAX_ASSETS 400, branche reprise/sw-assets-1217, entre dans la pose k.
Couverture section par section (test par section) : NON vérifiée par la coordination.

## 6. Fenêtres actives (4 : B, V2, C, P)

| Fenêtre | Session | Branche | Travail |
|---|---|---|---|
| **B** · Abläufe / VERNETZUNG | session_01XpNVG7BeRo2QuZReuKmFeA | reprise/ablaeufe-katalog-1217 | V9a, V9c et V9b-res faits ; LOT 50 V9b komm/ln/projekte ; puis C5 |
| **V2** · catalogue / signaux | session_01XpNVG3HeiMc1dW5hEqgvrH | reprise/c8-k7-trous-1217 (K7, depuis K6 2fbee8c452) | K6 : contrôle signaux ↔ Abläufe |
| **C** · gardes / rattrapage | session_01XpNVG2n4ECKESytF7zjCRs | reprise/c25-hotfix-antraege-css-1217 | C25 EN PROD ; C24a ETAT-CIBLE puis C24 |

**B : V6.reprise, domaine par domaine.**
- Faits : verw 36, plan.r1 37, plan.r2 38, terrain 39, res 40, komm 41, netz 42, geld 43, ln 44, projekte 45, notation 46. V6.reprise est TERMINÉE.
- Les pas IDENTITAET de projekte montent avec V9c.
- notation : Notenvorschlag, Schuld et Bewertung löschen restent à 1 (Art. 22 DSGVO).
- Reste :
  - projekte, notation ;
  - V9a : sortir callAdmin et le Vorführmodus dans un module sous une clé AUS → Zugänge aktiv/Rollen au niveau 4, einladen/löschen au niveau 3 ;
  - V9b : brouillon structuré JSON validé par la porte → les pas « objet » montent à 3 ou 4 ;
  - V9c : porte de lecture de l'identité de session (ich) ;
  - puis C5, sur reprise/c8-c5-machbarkeit-1217.
- Recadrage :
  - plafond d'une étape = ce que le code permet ;
  - niveau 1 seulement pour une impossibilité technique (état App.jsx) ou une raison légale (Art. 9, signature, fait physique) ;
  - sinon exécuteur jusqu'au niveau 4 avec Rückgängig, ou plafond 3 avec Ja (argent, messages, relances, paie par sa porte).
- Décisions E tranchées :
  - demo.reset reste à 1 ;
  - rg.annehmen passe à 3 quand une porte serveur existera ;
  - dc.wiederherstellen passe à 3 ;
  - st.arbzg : plafond 4, niveau réglé inchangé.
- Nouvelles migrations : à partir de 20261217202000.

**V2 :**
- Faits : K1 4379f8086a, K2 fb15653fe1, K3 4c5eb7ce01, K4 + lohn 3e2ba4e058.
- K4 : Tagesbericht = 14 profils du bureau (teamleiter, master, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, verwaltung, material, lnb, projektmanager, qm, lohn). AUCUN Mitarbeiter, décision de la Chefin.
- K6 : chaque signal doit mener à un Ablauf existant, et chaque Ablauf déclenchable doit avoir son signal. Migration 201800 si besoin. (201700 n'a pas servi : lohn est dans 201600.)

**C :**
- Faits : C16–C23 (C23 2ec5962336).
- C25 : hotfix CSS de la feuille MA « Anträge & Belege » (src/modules/ma-einreichen/MaC2EinreichenBlatt.jsx, MaC2Einreichen.jsx, ma-c2-host.css).
  - Tuile Krankmeldung qui déborde : le destinataire tient sur une ligne.
  - Grille 2×2 sous environ 700 de large, sans césure forcée, tuiles de même hauteur.
  - En-tête d'un seul fond, pleine largeur.
  - Clé hotfix:antraege_css_1217, livrée AUS.
  - Captures Playwright à 390 et 650 de large.
- C24 : tous les tests du dépôt (11 142 fichiers) en UTC puis Berlin ; corriger les rouges hors paie et hors App.jsx.

**Archivées :** toutes les autres (A Planspiel, V2 T-A…T-D, DISSECTION, AUDIT, FIX-*). Ne pas les rouvrir sauf besoin.

## 7. Décisions laissées à la Chefin (à lui reposer en une fois, brièvement)

- Lexoffice / autopilot:geld_1214.
- Purge des notifications.
- Dédoublonnage des fichiers (file:*).
- ArbZG strict.
- Treffpunkt.
- Notation.
- Les 3 défauts de paie.
- Remplacement de dokument:nachfuehren_auf_kommando.

## 8. Ce que veut la Chefin (objectifs)

- Tous les Abläufe reliés (VERNETZUNG), paie comprise.
  - Les 5 niveaux d'autonomie sont réglables et enchaînables dans le jumeau.
  - Le jumeau détecte un événement et lance l'Ablauf correspondant selon le niveau réglé.
  - « Quand on paramètre, ça doit fonctionner, même la paie. »
- Signaux et Abläufe découpés selon le code et les profils, sans perte de fonction.
- Planspiel fidèle à ce qui se passe réellement dans l'app, animé, premium : noir comme l'Entwurf, animation au centre.
- Tous les Soll posés selon le contexte, par script.
- V2 complète en prod.
- App plus rapide.
- Tous les défauts du jumeau corrigés.
- Hotfix CSS quand elle envoie une capture : traiter en priorité.

## 9. Historique détaillé

- `docs/plan-1217/PLAN.md` : toutes les poses, migrations, clés et décisions depuis le début du plan 1217.
- `docs/plan-1217/INVENTAIRE.md` : l'inventaire.
- Les rapports des lots : `docs/plan-1217/C*.md`, `docs/stand-1217/B.md`, `docs/plan-1217/C8-*.md`.
- Commence par lire, dans l'ordre :
  1. ce fichier ;
  2. PLAN.md ;
  3. les `docs/plan-1217/etat/*.md` des 3 branches (`git fetch` puis `git show origin/<branche>:docs/plan-1217/etat/<X>.md`).

## 10. Premières actions de la reprise (PÉRIMÉ : suivre §00.7)

1. `git fetch`. Pour chaque branche du §6, lis `etat/<X>.md`.
2. `list_sessions` : les 3 fenêtres tournent-elles ? Si une est morte, relance-la avec send_message, ou recrée-la avec son état. Max 4.
3. Finis la pose h (§5), puis la suivante avec les lots arrivés.
4. Envoie un court rapport en français à la Chefin.

## ANNEXE — ÉTATS DES FENÊTRES (recopiés le 17.12.2026 14:14, toutes les 10 min, ordre de la Chefin)

Copie intégrale de `docs/plan-1217/etat/<X>.md`. Pour chaque fenêtre, c'est la branche la plus récente qui porte ce fichier.

### Fenêtre B — origin/reprise/plan-1217 @ 4ba73091e6 (état du 17.12 14:07)

# État de la fenêtre B (SESSION B, colonne B) — mis à jour toutes les 10 min

**Mise à jour** : 17.12.2026, 13:07 UTC.
**Branches** :
- `reprise/ablaeufe-katalog-1217` : B1 à LOT 50, puis le WIP du LOT 52 ;
- `reprise/b51-auto-max-1217` : LOT 51 et 51b, partie de pose-1217-i ;
- `reprise/plan-1217` : seulement ce fichier.
**Mise en prod** : je n'ai aucun accès. Ce que je sais vient de la coordination : verw était déjà AN en prod ; les lots 45 et 46 sont dans pose-1217-h ; pose-1217-i contient les lots jusqu'au 49. Le reste dépend de ses poses.

#### PASSÉ (tous les lots, 17.12.2026)
| Lot | sha | branche | contenu (une ligne) | migration | clé |
|---|---|---|---|---|---|
| B1 | 4591c1f11b | ablaeufe-katalog | D2 fini (fristUmziehen, d2-alt-zuordnung, D2.md) | — | — |
| B2 | 845810acf7 | ablaeufe-katalog | D-LOHN fini (67 Abläufe, lots 01/03/05/06, vorschuss tranché) | — | — |
| B3 | af80c068cc | ablaeufe-katalog | catalogue unique D1–D5 + LOHN (700 Abläufe, 67 anciens ids) | — | — |
| B4 | 817e659728 | ablaeufe-katalog | spécification VERNETZUNG (53 lots chiffrés) | — | — |
| V1 | fc2b2ee7d8 | ablaeufe-katalog | lecteur unique du niveau (stufeFuer + vernetzung_stufe) | 20261217120000 | concept:vernetzung_1217 |
| V2 | 15c149b2ec | ablaeufe-katalog | les quatre lecteurs passent par le lecteur unique | 20261217120100 | vernetzung:leser_1217 |
| V3 | 913441c5a1 | ablaeufe-katalog | chaque Schutz devient un Regler | 20261217120200 | vernetzung:schutz_regler_1217 |
| V4 | 879a6f47af | ablaeufe-katalog | héritage le long des chaînes, zwilling_ablauf_stufe | 20261217120300 | vernetzung:kette_1217 |
| V5 | 452d7877d7 | ablaeufe-katalog | exécuteurs communs des niveaux 2, 3, 4 (ordres) | 20261217120400 | vernetzung:ausfuehrer_1217 |
| V6 + verw.1a (LOT 10) | f5d8f548b8 | ablaeufe-katalog | lanceur commun, Abweichungen | 20261217120500 | vernetzung:wirkung_verw_1217 |
| 11 | b7ccb3a1ea | ablaeufe-katalog | verw.1b Audit-Mappe, Nachfassen QM | — | wirkung_verw |
| 12 | 19cf6355e8 | ablaeufe-katalog | verw.1c Arbeitsunfall | — | wirkung_verw |
| 13 | 11a3e95a63 | ablaeufe-katalog | verw.1d Dateien (12 Abläufe) | — | wirkung_verw |
| 14 | d7bc2b3279 | ablaeufe-katalog | verw.1e Datencenter (3) | — | wirkung_verw |
| 15 | 3f9c35a607 | ablaeufe-katalog | verw.2a registre du Datencenter | — | wirkung_verw |
| 16 | 44146fb901 | ablaeufe-katalog | verw.2b–2c Papierkorb … Demo, Stammdaten (18) | — | wirkung_verw |
| 17 | e4503d6516 | ablaeufe-katalog | verw.3a Dokumente, Nachweise (8) | — | wirkung_verw |
| 18 | 872259a620 | ablaeufe-katalog | verw.3b Urlaub, Schulung, Kosten, Medizinisch, PSA (9) | — | wirkung_verw |
| 19 | fa988238f0 | ablaeufe-katalog | verw.3c, banc de couverture : verw complet | — | wirkung_verw |
| 20–24 | 4eb7942577, 1c721bc2b7, f89f715269, 1227a51798, e1d2da2da4 | ablaeufe-katalog | plan.1 à plan.6 (131 Abläufe) | — | vernetzung:wirkung_plan_1217 |
| 25 | 9d70902457 | ablaeufe-katalog | terrain (45) | — | vernetzung:wirkung_terrain_1217 |
| 26 | f0cf238a9c | ablaeufe-katalog | res (65) | — | vernetzung:wirkung_res_1217 |
| 27 | 7209b19ad1 | ablaeufe-katalog | komm (52) | — | vernetzung:wirkung_komm_1217 |
| 28 | 5fba3f2fe8 | ablaeufe-katalog | netz.1 et geld | — | wirkung_netz, wirkung_geld |
| 29 | aa24229f43 | ablaeufe-katalog | ln, projekte, notation | — | wirkung_ln, wirkung_projekte, wirkung_notation |
| 30 | a979211a9c | ablaeufe-katalog | netz.2–3 (71 Regler classés) | — | — |
| 31 | 8bcb158eea | ablaeufe-katalog | frist.einheit | — | vernetzung:frist_einheit_1217 |
| 32 | ac4739eb01 | ablaeufe-katalog | autonomieMelden (le clic qui navigue) | — | vernetzung:autonomie_beleg_1217 |
| 33 | eacdaf0eaf | ablaeufe-katalog | V7 : le signal de fin lance les suites | 20261217120600 | vernetzung:ereignis_1217 |
| 34 | 706bf92adb | ablaeufe-katalog | V8 socle, plafond « kreis » | 20261217120700 | vernetzung:luecken_<dom>_1217 (×10) |
| 35 | dc31df1db4 | ablaeufe-katalog | Melder V7 importé statiquement | — | — |
| 36 | e3b04e168d | ablaeufe-katalog | V6.reprise verw | — | — |
| 37 | 8a4c6e2958 | ablaeufe-katalog | V6.reprise plan.r1 | — | — |
| merge | 0f69f66580 | ablaeufe-katalog | pose-1217-f @ f911167e91 | — | — |
| 38 | 5038b955b5 | ablaeufe-katalog | V6.reprise plan.r2 (App.jsx, befehle) | — | — |
| 39 | c035709f90 | ablaeufe-katalog | V6.reprise terrain | — | — |
| 40 | 86635566cd | ablaeufe-katalog | V6.reprise res | — | — |
| 41 | 7a02de062f | ablaeufe-katalog | V6.reprise komm | — | — |
| 42 | 561f75fb1f | ablaeufe-katalog | V6.reprise netz (raisons structurelles) | — | — |
| 43 | 054dc90cf2 | ablaeufe-katalog | V6.reprise geld | — | — |
| 44 | 58db2633ad | ablaeufe-katalog | V6.reprise ln (paie intouchée) | — | — |
| 45 | 70ba1b4c53 | ablaeufe-katalog | V6.reprise projekte | — | — |
| 46 | d36d872554 | ablaeufe-katalog | V6.reprise notation (Art. 22 DSGVO) | — | — |
| 47 | 71e8a14e54 | ablaeufe-katalog | V9a admin-accounts hors de la fenêtre | — | vernetzung:admin_tuer_1217 |
| 48 | 9a4e6eacde | ablaeufe-katalog | V9c porte ich (identité de session) | — | vernetzung:ich_1217 |
| 49 | de07d39b0b | ablaeufe-katalog | V9b brouillon structuré, res | — | vernetzung:entwurf_objekt_1217 |
| 50 | ef72c8b123 | ablaeufe-katalog | V9b komm | — | entwurf_objekt |
| 51 | 104db61896 | b51-auto-max | AUTO-MAX : Abläufe hors paie au plafond du code, trigger qui rabat | 20261217202000 | vernetzung:auto_max_1217 |
| 51b | 3d3cfdd538 (+17d1cc9495) | b51-auto-max | merge du LOT 50 (c61294aaa6), --deckel, catalogue du Zwilling à la grenze | 20261217202100 | auto_max |
Les détails et les chiffres de chaque lot sont dans `docs/stand-1217/B.md`. Toutes les clés sont AUS par défaut. Toutes les migrations sont ÉCRITES ; c'est la coordination qui les applique.

#### PRÉSENT
- **LOT 52** (V9b ln et projekte) sur `reprise/ablaeufe-katalog-1217`, WIP **4340aac734** poussé. Aucun fichier non commité, à part ce fichier.
  - Fait :
    - les entrées ln et projekte dans `src/lib/vernetzung/wirkung/objektTuer.js` ; ln.js et projekte.js enregistrent par-dessus sous OBJEKT_SCHALTER ; lint OK ;
    - ln : akzeptieren ↔ Akzeptanz zurücknehmen et l'inverse, Datei löschen ↔ wiederherstellen et l'inverse, Erlös zuordnen ↔ entfernen (4) ; entkoppeln, boxNeuZuordnen (3) ; sakraAnschreiben, unterschriftAnfordern, lnArtWaehlen et reSetzen restent à 2 (porte non trouvée hors de la vue) ;
    - projekte : Dossier speichern ×4 (neu 4 ↔ loeschen, existant 3, au nom de la session) ; Nachweis (3) ; Schicht aus Plan, Positionen, Wochenplan, Serie, Lager melden (2, ZUSTAND).
  - Étape exacte : étendre `src/lib/vernetzung/__tests__/wirkung-v9b-objekt.test.js` (mocks des quatre repositories ; ln et projekte dans `laden`).

#### FUTUR (dans l'ordre)
1. Finir le LOT 52 :
   - banc ;
   - fiche `vernetzung-entwurf-objekt-1217.md` ;
   - vernetzung en UTC et en Berlin ;
   - build factice ;
   - B.md ;
   - commit, push, « B LOT 52 PRÊT ».
2. LOT 51b est livré. Décisions de la coordination :
   - poser `vernetzung:auto_max_1217`, PUIS 202000, PUIS 202100 ; retour : inverse de 202100, puis inverse de 202000 ;
   - la décision du 17.12 remplace « Projekte garde son niveau » et « lignes de la Leitung gardées » ;
   - un plafond 1 reste « Standard » ;
   - après chaque pose qui ajoute des gestes (LOT 52 compris) : merger le lot dans la branche AUTO-MAX, puis `node scripts/vernetzung/auto-max-bauen.mjs --deckel`, puis régénérer et rejouer 202000.
3. **C5**, sur `reprise/c8-c5-machbarkeit-1217`, sous la clé `hotfix:chiffres_c5_1217` (AUS) :
   - `src/lib/zwilling/machbarkeit.js` importe lib/lohn.js et lib/woche.js ;
   - corriger le défaut C5 de docs/plan-1217 (FIX-CHIFFRES) ;
   - aucun calcul de paie modifié ; lohn* et woche.js intouchés.
4. Recadrage V6.reprise (Chefin), appliqué partout :
   - plafond = ce que le code permet ;
   - plafond 1 seulement pour une raison technique (état dans App.jsx) ou légale (Art. 9, Art. 22, signature, fait constaté sur place) ;
   - 4 avec Rückgängig, 3 sans ; messages : brouillon au 2, envoi au 4 ;
   - la paie passe par ses portes existantes.
5. Décisions E :
   - demo.reset reste à 1 ;
   - rg.annehmen passe à 3 quand une porte serveur existera ;
   - dc.wiederherstellen à 3 ;
   - st.arbzg plafond 4, niveau réglé inchangé.
   Autres décisions :
   - nouvelles migrations à partir de 20261217202000 ;
   - ne pas toucher tagesbericht_erinnerung.
6. Constats hors lot, à la coordination :
   - T12 : 13 gardes de migrations d'autres lots manquent à ETAT-CIBLE ;
   - `wache1-jede-tabelle-sagt-ihre-klasse` est déjà rouge dans pose-i (forme de 200600) ;
   - `/scratchpad.log` reste à la racine (signalé, pas supprimé).

#### Règles de travail
- Commits : `git -c user.name=REPRISE -c user.email=reprise@bus commit`, chemins explicites.
- Build factice seulement.
- Tests avec `NODE_OPTIONS=--max-old-space-size=4096`.
- Aucun sous-agent.
- Toutes les 10 min : (1) WIP poussé sur la branche ; (2) ce fichier sur `reprise/plan-1217` (worktree séparé, ce seul fichier).


### Fenêtre V2 — origin/reprise/plan-1217 @ 4ba73091e6 (état du 17.12 14:13)

# État V2 (session C8/C9 « V2 ») — 17.12.2026, mise à jour 14:12 Berlin (13:12 UTC)

#### PASSÉ (tous les lots de la session V2, 17.12.2026 ; migrations ÉCRITES par V2, posées par la coordination)
| n° | sha | branche | contenu | migrations | clés | en prod ? |
|---|---|---|---|---|---|---|
| C9.1–C9.4 | 1135828f5d … 72469c9e16 | reprise/c9-v2-1217 | V2 intégrée (socle, T-A et T-B vague 2 rejouées, T-C, T-D, R-A–R-D) ; 4 rouges « keine Lohn » verts sans lire la paie ; rapport C9.md | celles des lots V2 rejoués | 4 fiches V2 | selon poses de la coordination |
| C7 l.1–6 | fed99be77e … 2ab9ddb486 | reprise/c9-v2-1217 | FIX-PROFILS : G2, suppléance B1/B2, Träger G4, G7 hébergement, une seule absence | 200000–200500 | fix:vertretung_vorschlag_1217, fix:traeger_profil_1217, fix:unterkunft_lesen_1217, fix:eine_abwesenheit…, fix:vertretung_recht_1217 | posées (poses e/f) |
| C8 l.1 | 68131129c0 | reprise/c9-v2-1217 | FIX-CHIFFRES lot 11 (TempoKarte goulot, C3/C4/C6–C12) | — | hotfix:chiffres_c_1217 | client |
| C8 l.2 | 26b91f884b | idem | rouge « 400100 suppose netz_motor_ausfuehren » : 40 → 1 | 200400–200600 (classes) | — | posées |
| C8 l.3 | 2ec247ce1a | idem | 34 filtres serveur « [1-8] » | 200700 | concept:jumeau_ablaeufe_1216 | posée |
| C8 l.4 | 985197e46a | idem | 8 ids > 40 caractères → id moteur (motorId1217.js) | — | concept:jumeau_ablaeufe_1216 | client |
| C8 l.5/5b | 64df19cf26, 650eb3cc89 | idem | ids longs → id moteur dans les données ; commentaire 400200 | 200800, 200900 | — | posées |
| C8 l.6a/6b | f048af8407, bb715b5cca | idem | garde droles verte ; Mein Zwilling relu (import perdu) | — | — | hotfix posé |
| C8 rapport | d346e47ce4 | idem | docs/plan-1217/C8.md (43 rouges vs pose 94828dd43d) | — | — | — |
| pose-d | 12190faef4 | reprise/c8-pose-d-1217 | 535 Abläufe / 18 ids longs : 400000 régénérée, alignement prod, 200800 à 18 paires, suivi C14 | 201000, 201100 | — | posées (pose e) |
| rouges pose | ab20e390a7 | reprise/c8-rouges-pose-1217 | 5 bancs catalogue 535 ; plan des signaux sur pas du code ; classes de 8 tables Vernetzung | 201200, 201300 | — | posées (pose e) |
| K1 | 4379f8086a | reprise/c8-katalog-waisen-1217 | orphelins du catalogue prod : 12 renvois rattachés, 66 lignes retirées (accord Chefin) | 201400 | — | posée |
| K2 | fb15653fe1 | reprise/c8-k2-verteilung-1217 | ln_freigabe_ohne_empfaenger → Chefin ; tagesbericht_erinnerung → pas d2#1 | 201500 | — | posée (pose f) |
| K3 | 4c5eb7ce01 | reprise/c8-chiffres-ohne-paie-1217 | chiffres-einsatz ne lit plus AbwesenheitenView.jsx | — | — | pose f |
| K4 | 6193d517d4, 31347b9f20, 3e2ba4e058 | reprise/c8-k4-tb-buero-1217 | relance du Tagesbericht : 13 profils bureau + Lohn (14), catalogue teamleiter + 12 auch | 201600 | — | posée (pose g/h, staging vérifié) |
| K5 | a7c8dfa663 | reprise/c8-k5-tb-lohn-1217 | variante Lohn par delta 201700 — NON fusionnée (décision COORD) | 201700 (hors pose) | — | non |
| K6 | 451553c4ff → 2fbee8c452 | reprise/c8-k6h-signale-katalog-1217 (sur pose-h 728f6f5f0b ; l'ancienne k6 est à ignorer) | signaux ↔ catalogue : 0 écart, abdeckung --check | — | — | pose i |
| K7 (code) | 0cc74fc73a | reprise/c8-k7-trous-1217 | signal assistent_relais → d4_smart_relais_antwort#1, sans ligne serveur | — | hotfix:signal_trous_1217 | non (en cours) |
| K8 | 5300499f36, 9073508d9e | reprise/c8-k8-alt-weg-1217 | anciens Modelle v1 effacés : sauvegarde jsonb + effacement complet (décidé compris) + porte ; filtre des Vorschläge | 201900 | hotfix:alt_weg_1217 | pose j (écrite) |
| K8b | 24bcc854f2 | reprise/c8-k8-alt-weg-1217 | MA-App : 12 sortes reliées à l'Ablauf actuel (bussgeld : aucun) | — | hotfix:alt_weg_1217 | pose j |

#### PRÉSENT
- **K7** (reprise/c8-k7-trous-1217) : le code (0cc74fc73a) est poussé ; d1 ArbZG est classé « gesperrt » (aa2c638c20, WIP).
- Étape exacte (13:12 UTC) : banc K7 (68 fichiers, --maxWorkers=1 après un manque de mémoire) EN COURS en UTC ; ensuite Berlin,
  build ≤ 140, commit final, « V2 LOT K7 PRÊT ». Aide à P : attente de la forme de sortie de P (pupitre.js).

#### FUTUR (dans l'ordre)
1. Finir K7 : banc UTC + Berlin (relancer avec --maxWorkers=1 si la mémoire manque), build, rapport « V2 LOT K7 PRÊT ».
   Décisions : d1 « gesperrt », sans signal, sans 201800, tant que planung:arbzg_streng reste verrouillée ; d4 sans ligne serveur.
2. Aide à P (session_01XpNVG35q54gBfvnmnzjyof, reprise/p1-pupitre-1217) : un lecteur pur « ce qui tourne seul » par Ablauf (niveau
   réglé, plafond, dernier départ auto, en attente de Ja, Rückgängig possible), lu par les RPC existants (zwilling_auftraege_lesen…),
   dans src/lib/vernetzung (proposé : selbstLage1217.js), pas paie. P a commencé src/modules/planspiel1215/lesen/pupitre.js : il faut
   aligner la forme avec P, puis filtrer les ids v1 (istAltAblauf).
3. K8 : rien à refaire. Décisions : effacement COMPLET, 201900 tel quel (NON au delta) ; monatsabschluss_lohn visible côté serveur ;
   les ids D1.xxx de la Vernetzung sont actuels (pas touchés) ; planspiel.gen.js est confié à P ; 202000 et 202100 sont pris par B.
4. États toutes les 10 min : ① WIP commit + push de la branche courante ; ② V2.md sur reprise/plan-1217 (worktree séparé, ce seul
   fichier, pull --no-rebase, push HEAD:reprise/plan-1217).

#### DÉTAIL (état précédent)

Écrit pour qu'une session neuve reprenne sans lire la fenêtre. Règles : celles de la reprise (paie intouchable et non lue :
lohn*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js ; App.jsx et
AssistentFrage.jsx sans ligne ajoutée ; texte de l'app en allemand ; pas de <select>, px seulement 1px ; générés par script
seulement ; migrations ÉCRITES seulement ; pas de DELETE en prod sauf décision ; commit avec chemins explicites ; push + ls-remote ;
pas de stash/--no-verify/force-push/PR ; bancs UTC + Berlin, vitest --maxWorkers=2 ; build ≤ 140 avec fausses VITE_SUPABASE_*).

#### Branches poussées (ls-remote = local pour toutes, vérifié 12:26 UTC)
| branche | sha | contenu |
|---|---|---|
| reprise/c9-v2-1217 | d346e47ce4 | lots C8 5/5b/6 + rapport docs/plan-1217/C8.md |
| reprise/c8-pose-d-1217 | 12190faef4 | pose-d : 18 ids longs, 201000 alignement, 201100 |
| reprise/c8-rouges-pose-1217 | ab20e390a7 | 5 bancs rouges (catalogue 534), 201200 plan, 201300 classes |
| reprise/c8-katalog-waisen-1217 | 4379f8086a | **K1** : 201400 orphelins du catalogue (66 lignes) |
| reprise/c8-k2-verteilung-1217 | fb15653fe1 | **K2** : 201500 (tagesbericht_erinnerung → pas d2_…#1 ; ln_freigabe → Chefin) |
| reprise/c8-chiffres-ohne-paie-1217 | 4c5eb7ce01 | **K3** : chiffres-einsatz ne lit plus AbwesenheitenView.jsx |
| reprise/c8-k4-tb-buero-1217 | 3e2ba4e058 | **K4** (31347b9f20 : 13 profils bureau, 201600) + commit Lohn **dans 201600** (3e2ba4e058) |
| reprise/c8-k5-tb-lohn-1217 | 9bccc1724d (a7c8dfa663 + état) | **K5** depuis 31347b9f20 : Lohn par delta **201700** (13 → 14), 201600 à 13 |
| reprise/c8-k6-signale-katalog-1217 | 788825034c | K6 sur K5 — **à ignorer** |
| reprise/c8-k6h-signale-katalog-1217 | 2fbee8c452 (K6 451553c4ff + état) | **K6** sur pose-1217-h 728f6f5f0b : signaux ↔ catalogue, 0 écart ; 2 trous qui demandent du code |
| reprise/c8-k7-trous-1217 | 0846a8f8a3 (code K7 0cc74fc73a + état) | **K7 codé** : d4 relais sous hotfix:signal_trous_1217 ; d1 ArbZG bloqué (paie) |
| reprise/c8-k8-alt-weg-1217 | 24bcc854f2 (K8 9073508d9e + K8b) — K8 dans la pose j ; COORD : NON au delta, 201900 tel quel ; 202000/202100 pris par B | **K8 + K8b PRÊTS** : anciens Modelle v1 effacés (201900) ; MA-App ré-étiquetée (clé hotfix:alt_weg_1217) |

### Lohn — TRANCHÉ par la coordination (11:56 UTC)
- pose-1217-h (728f6f5f0b) contient 3e2ba4e058 : 201600 à 14 profils (les 13 + lohn), posée sur staging (vérifié par la
  coordination). **K5 (a7c8dfa663, 201700) n'est PAS fusionnée** et reste hors pose. Lohn reste sans ligne au catalogue
  serveur (règle paie de katalog-sql maintenue).
- K6 refait sur pose-1217-h : **reprise/c8-k6h-signale-katalog-1217** (cherry-pick, sans K5). L'ancienne branche
  reprise/c8-k6-signale-katalog-1217 (bâtie sur K5) est à ignorer.

#### Migrations (toutes ÉCRITES ; état de pose d'après la coordination)
| migration | quoi | staging | prod |
|---|---|---|---|
| 20261217201000 jumeau_katalog_angleich | upsert catalogue (FIGÉE) | oui | oui (pose 1217-d) |
| 20261217201100 jumeau_nr_filter_c14 | | oui | oui |
| 20261217201200 signale_v2_plan_ablauf | 12 renvois du plan | ? | pose 1217-e en prod |
| 20261217201300 tabellen_klassen_vernetzung | classes 8 tables | ? | pose 1217-e |
| 20261217201400 jumeau_katalog_waisen | K1 : rattache 12 renvois, retire 66 lignes orphelines | oui | non |
| 20261217201500 signale_v2_verteilung | K2 | oui | non |
| 20261217201600 tagesbericht_erinnerung_buero | K4+lohn (3e2ba4e058) : profile 14, catalogue 6 lignes → teamleiter + 12 auch | oui (14, vérifié) | non |
| 20261217201700 tagesbericht_erinnerung_vierzehn | K5 : profile 13 → 14 — HORS POSE (non fusionnée) | non | non |
Toutes dans la liste NACH de src/modules/tagesbericht/__tests__/vertretung-pglite.test.js sur leurs branches.

#### Décisions reçues
- Chefin : seuls les profils du bureau donnent les Tagesberichte (aucun Mitarbeiter) ; Lohn relancé aussi (utilisateur : « il doit »).
- ln_freigabe_ohne_empfaenger → chefin (pas projekte_ablauf_ln_versand_einrichten#4) ; tagesbericht_erinnerung → pas d2_tagesbericht_tagesbericht_schreiben#1.
- Retrait des orphelins du catalogue autorisé (Chefin) ; woche.js laissé tel quel dans chiffres-einsatz.

#### Travail en cours
- **K6 FAIT et reçu** (2fbee8c452, reprise/c8-k6h-signale-katalog-1217, sur pose-1217-h 728f6f5f0b) : entre dans la pose i.
- **K7 EN COURS** (ordre COORD 12:17 UTC : « OUI, câble-les », clé hotfix:signal_trous_1217, migration 20261217201800) sur
  reprise/c8-k7-trous-1217 (worktree scratchpad/k7, depuis 2fbee8c452). Étape exacte : **d4 codé et commité 0cc74fc73a** ; bancs ciblés verts (signalPlan+abdeckung+anbindung+jumeau-fonctions 74/74, 13 fichiers katalogTor/fichenIndex/signale 217/217, UTC+Berlin) ; banc large (signale1216+planspiel1215+lib/zwilling) en cours ; build pas encore fait ; d1 en attente de décision.
  Constats :
  · d1_app_arbzg_ausnahme — émetteur IMPOSSIBLE sans enfreindre la règle paie : toute voie vers la porte ArbZG importe
    src/lib/woche.js (arbzgSchreiben.js:25, data/repositories/planung.js:28, assistent/arbzgZelle.js → arbzgSchreiben) ;
    serveur : la porte (20261112402110 arbzg_tag_pruefen) lève une exception → la transaction, cloche comprise, est annulée ;
    et la porte planung:arbzg_streng est VERROUILLÉE par la propriétaire (20261213110700, arbzg_regelung_setzen refuse « an ») :
    l'Einsatzleitung ne peut pas être bloquée aujourd'hui. → ARRÊT sur d1, signalé à la coordination ; proposition : classer
    d1 « gesperrt » (pas de signal tant que la clé est verrouillée).
  · d4_smart_relais_antwort — la cloche EXISTE déjà (src/lib/assistent/staffelstab.js:158, typ assistent_relais, an
    dispo:<profil compétent>, prioritaet wichtig) ; K6 l'avait classée « luecke » à tort. Plan : signal assistent_relais dans
    signalPlan.js (pas d4_smart_relais_antwort#1, an traeger, sofort), actif seulement sous hotfix:signal_trous_1217 (filtre
    dans kanalFuer / signaleFuerProfil / empfaengerFuerRegel / planspielPlan(karte)) ; fiche docs/schalter/hotfix-signal-trous-1217.md
    + index par script ; abdeckung-1217.json : d4 retiré (cité), banc mis à jour. PAS de ligne serveur : une ligne à profile '{}'
    ferait tomber, sous signale_v2, les questions relayées à dispo:master (règle « master seulement pour ses décisions ») →
    201800 non écrite pour d4.
- Fichiers non commités : aucun.
- **K7 EN FIN** (13:04 UTC, branche reprise/c8-k7-trous-1217, code 0cc74fc73a poussé) : décision COORD d1 ArbZG = « gesperrt » (sans signal, sans
  201800) — commité en WIP aa2c638c20 : scripts/signale-1216/abdeckung-1217.json (classe gesperrt + d1), docs/plan-1217/K6-abdeckung.md (régénéré,
  --check OK), src/modules/signale1216/__tests__/abdeckung-1217.test.js (luecke = [], d1 gesperrt), docs/schalter/hotfix-signal-trous-1217.md.
  Étape exacte : banc K7 (68 fichiers : non-pglite de signale1216/planspiel1215/lib-zwilling + pglite qui lisent signalPlan/katalogTor)
  EN COURS en UTC (un processus tué par manque de mémoire → à relancer avec moins de workers si besoin) ; puis Berlin, build, commit, push,
  « V2 LOT K7 PRÊT ». Le banc large complet (82 pglite) a été arrêté : plus d'1 h par fuseau, sans lien avec un changement purement client.
- **K8b PRÊT** (12:55 UTC, décision COORD : ré-étiqueter la MA-App) : zwillingMa/kette.js (rupture « étape sans destinataire ») lit sous la clé
  l'Ablauf ACTUEL qui reprend chaque demande (12 sortes, table dans K8-alt-weg.md, générée MA_ZU → altWeg1217.gen.json ma_zu) ; bussgeld :
  aucun Ablauf au catalogue, la rupture le dit sans ancien id ; quellen.js NON touché (importe woche.js). Bancs 9 fichiers 209/209 UTC+Berlin ;
  build 139, 0 hôte. Décisions COORD reçues : d1 ArbZG « gesperrt » (K7) ; planspiel.gen.js → P ; ids D1.xxx Vernetzung actuels, pas touchés ;
  monatsabschluss_lohn visible côté serveur.
- **K8 PRÊT** (12:51 UTC) : rapport docs/plan-1217/K8-alt-weg.md (tableau où/id/décision/raison) ; générateur scripts/alt-weg-1217/alt-weg.mjs
  (--check) → src/lib/altWeg1217.gen.json + 20261217201900 + inverse (sauvegarde jsonb alt_ablaeufe_weg_sicherung, effacement des 52 ids
  v1 hors catalogue dans les 3 tables, porte BEFORE INSERT ; monatsabschluss_lohn jamais effacé) ; client src/lib/altWeg1217.js + filtre
  des Vorschläge ; fiche docs/schalter/hotfix-alt-weg-1217.md. Bancs : alt-weg pglite + feld-merge-klassen 9/9, 54 fichiers (Vorschläge)
  1185/1185, UTC+Berlin ; build 139 assets, 0 hôte. Ouvert : MA-App (zwillingMa/kette.js) ré-étiquetage à valider ; Planspiel gen ;
  monatsabschluss_lohn visible dans les lectures serveur ; agrégats prod des ids hors catalogue non-v1.
- Fichiers non commités : aucun.
- K7 reste à faire : banc large (signale1216 + planspiel1215 + lib/zwilling) INTERROMPU par disque plein (worktrees anciens
  retirés depuis : kw ce k2 k4 k5 k6 k6h, tous poussés) → à relancer ; build ≤ 140 ; puis « V2 LOT K7 PRÊT ».
- **K8 EN COURS** (12:41 UTC ; ordre COORD priorité 1 Chefin : « les anciens Abläufe périmés … complètement effacés ») :
  branche reprise/c8-k8-alt-weg-1217 (worktree scratchpad/k8, depuis origin/reprise/pose-1217-i f0f94a710b), clé
  hotfix:alt_weg_1217, migration 20261217201900_alt_ablaeufe_weg (sauvegarde jsonb + inverse). Étape (12:44 UTC) : générateur
  scripts/alt-weg-1217/alt-weg.mjs (--check) → src/lib/altWeg1217.gen.json + 201900 + inverse ÉCRITS ; helper src/lib/altWeg1217.js ;
  filtre des Vorschläge (netzVorschlaege.js lesen) ; RESTE : banc pglite 201900, bancs clé AUS/AN, autres écrans (Regler, Planspiel,
  Assistent, MA-App), rapport tableau docs/plan-1217/K8-alt-weg.md, build.
  Constats : 3 générations d'Abläufe — ① 48/53 « Modelle » v1 (src/lib/zwilling/katalogModelle.gen.json, -1204.gen.json ;
  katalog.js, drahtVorschlaege.js, anker.js, gruppe-zwilling.js, planspiel.gen.js, zwillingLernenKomplett.js EXTRA_ABLAEUFE) :
  les 53 ids sont TOUS hors du catalogue actuel (525 ids, katalog-sql zeilen()) ; ② v2-1207 (profilVerteilungV2.json, déjà
  mis en correspondance par entsprechung1216.gen.json) ; ③ V2-1216 actuel (ablaeufeV2_1216.gen.json, 534). Tables serveur à
  ablauf_id : tagesbericht_netz_vorschlaege, netz_motor_vorgaenge, netz_motor_aktionen (+ 20 autres à classer). Demandé à la
  coordination : agrégats prod par id (3 tables) et colonnes.
- Fichiers non commités : aucun.

#### Outils / repères
- Générateurs : scripts/ablaeufe-1216/rassembler.mjs (gen.json), scripts/adapt-jumeau-1216/katalog-sql.mjs (400000, --check),
  katalog-waisen-sql.mjs (201400, --check), scripts/signale-1216/migration-schreiben.mjs (300000, --check),
  docs/ablaeufe-1216/dissection/d2-zusammenfuehren.mjs + d2-md.mjs (corrections : d2-korrekturen.json ; remettre
  perimetre-d2.txt après coup : dérive hors sujet).
- État prod reconstruit : katalog-waisen-sql.mjs prodZustand() (1 442 lignes / 534 Abläufe avant K1).
- Bancs clés : src/lib/zwilling/__tests__/jumeau-katalog-waisen-1217-pglite, src/modules/signale1216/__tests__/{signalPlan-1216,
  signale-v2-verteilung-1217-pglite, tagesbericht-erinnerung-buero-1217-pglite, tagesbericht-erinnerung-vierzehn-1217-pglite}.
- Build : scratchpad bau.sh (fausses VITE_SUPABASE_*), dernier 139 assets, 0 hôte.

#### Blocages
- K7/d1 : émetteur ArbZG impossible (import transitif de woche.js, porte serveur transactionnelle, clé verrouillée) — décision attendue.


### Fenêtre C — origin/reprise/plan-1217 @ 4ba73091e6 (état du 17.12 14:07)

# État session C — plan 1217 (reprise sans lire la fenêtre)

Dépôt josan-app. Coordination : session_01XpNVG6GcYKFZtTFzbKcbPz (« @parent »).
Règles :
- 1 lot = 1 branche `reprise/c<n>-<nom>-1217`. Commit avec `git -c user.name=REPRISE -c user.email=reprise@bus commit`, chemins explicites seulement. Puis push, vérification `ls-remote` = local, et message « C LOT n PRÊT <branche> <sha> » avec les résultats UTC et Berlin et le build.
- Interdits :
  - sous-agent, autre session ;
  - paie lue, touchée ou importée (lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js) ;
  - ligne ajoutée à App.jsx, à AssistentFrage.jsx ou à un fichier épinglé : modifier sur place, ou créer un fichier ;
  - stash, --no-verify, force-push, PR.
- Toute nouveauté passe sous une clé AUS. Une migration est seulement ÉCRITE, jamais appliquée. Build ≤ 140 assets avec de fausses variables VITE_SUPABASE_* (y compris _PRODUKTION et _STAGING). Vitest avec --maxWorkers ≤ 2.
- État publié toutes les 10 min : sur la branche courante ET sur reprise/plan-1217 (docs/plan-1217/etat/C.md seul).

#### PASSÉ — tous les lots de C (« PROD » = contenu dans la pose en prod reprise/pose-1217-i f0f94a710b)
| Lot | Branche | SHA | Contenu | Migrations (écrites) | Clés (livrées AUS) | Prod |
|---|---|---|---|---|---|---|
| C1 | reprise/c1-migrations-l-1217 | 546fbaa6cd | 4 migrations déjà en prod remises dans le dépôt (rejeu de reprise/l-1215), listes de bancs | 20261214120800, 120900, 121000, 121100 | — | PROD |
| C2 | reprise/c2-tel-premium-1217 | ef08af7b43 | TEL-PREMIUM T1 (--tp-linie-stark) et T2 (.mx-sh-h small) rejoués | — | — | PROD |
| C2b | reprise/c2b-freigabe-1217 | 94f0495807 | freigabe_vorab : la session MA se lit au profil (compte de bureau avec fiche n'est plus refusé) | — | — | PROD |
| C3 | reprise/c3-fix-vitesse-1217 | b329aa4cc5 | FIX-VITESSE rejoué (points 3, 7, 8, 6) | 20261216100900 | perf:vendor_export_1216, perf:zwilling_schnell_1216, perf:wochenplan_impakt_1216, perf:dokumente_archiv_hinten_1216 | PROD |
| C4 | reprise/c4-wahre-worte-1217 | 68ca6ae63c | FIX-COHÉRENCE : mots vrais, « du », « Std. », glossaire | — | hotfix:wahre_worte_1216, hotfix:du_std_1216, hotfix:glossar_1216, hotfix:menue_zwilling_1216 | PROD |
| C5 | reprise/c5-projektierung-kv-1217 | ee57453635 | 20261116100000 : contenu déjà en prod, à inscrire au registre ; requête de vérification en lecture seule | (20261116100000 : décision seulement) | — | PROD |
| C6 | reprise/c6-fix-serveur-1217 | 89c92d9b32 | FIX-SERVEUR lot 5 fusionné, précalcul par tic remesuré, fix regler-messung | 20261217100000 | (banc lié à fix:profile_sicht_1216) | PROD |
| C7–C9 | reprise/c9-v2-1217 et c8-* | — | lots de la session V2, pas de C | — | — | — |
| C10 | reprise/c10-audit-preuves-1217 | 39a4742993 | audits 1–4 : preuves de lecture intégrale, rapports versés | — | — | PROD |
| C11 | reprise/c11-constats-c10-1217 | 2f0e0c833e | les 3 constats de C10 (1 faux retiré, garde grenze, filtre lohn de messung-vitesse) | — | — | PROD |
| C12 / C12b | reprise/c12-rouges-1217 | 8b71121bf6 | agenten-responsive (.lzu-teil), pose-generalprobe (exception nommée netz_echt_alles_lohnwort), rechte-matrix ① | — | (hotfix:lager_zuordnen_1215, existante) | PROD |
| C13 | reprise/c13-audit2-lecture-1217 | d9837ac8f6 | audit 2 : 81 fichiers restants lus, registre de 837 fichiers | — | — | PROD |
| C14 | reprise/c14-securite-1217 | 1e5606e920 | sécurité : 3 constats de l'audit 2 | 20261217410000, 410100, 410200 | sicherheit:f2b_nur_service_1217, sicherheit:krank_datum_1217, sicherheit:eine_hand_beweis_1217 (allumées en prod) | PROD |
| C15 | — | — | pas de lot C | — | — | — |
| C16 + C18 | reprise/c16-rouges-1217 | 70a16a40c5 | rouges et bancs sautés de la pose (vertretung 24/24, a16c) | — | — | PROD |
| C17 | reprise/c17-manifest-1217 | 4614e658fd | m02 : référence de prod remise à jour, vergleich 0, betriebsakte ①② | — | — | PROD |
| C19 | reprise/c19-sperre-1217 | c37e2d6370 | konto_gueltig_sperre suit toute table nouvelle (event trigger), acte ③ | 20261217420000 | sicherheit:sperre_folgt_1217 (allumée en prod) | PROD |
| C20 | reprise/c20-rechte-rouges-1217 | f5476b71b8 | revoke d'anon sur signale_v2_*, gardes t2k et planspiel | 20261217420100 | — | PROD |
| C21 | reprise/c21-h4-1217 | f58652686a | H4 ④ : le Planspiel n'atteint plus src/supabase.js | — | — | PROD |
| C22 | reprise/c22-gardes-1217 | cef7795ff9 | gardes 1215 et q9 : fichiers rendus à l'octet, lignes repliées, polices au jeton | — | — | PROD |
| C23 | reprise/c23-gardes-1217 | 2ec5962336 | chiffres-einsatz ⑤ (_paieCode), b6bis, design.klassen | — | — | PROD |
| C25 | reprise/c25-hotfix-antraege-css-1217 | 19ae0bb022 | hotfix CSS Anträge & Belege (tuiles égales, titres sans césure, en-tête pleine largeur) | — | hotfix:antraege_css_1217 (allumée en prod, pose h) | PROD |
| C24a | reprise/c24-garde-f-1217 | 8456f7bac7 | merge pose-1217-h ; ETAT-CIBLE +13 gardes (prod "an") → t12 vert | — | — | non (à poser) |
| C24b | reprise/c24-garde-f-1217 | ca34c4dcce | merge pose-1217-i ; le lecteur _katalog lit la forme de 200600 (migration non modifiée), +13 tables dans SPAETER_KLASSIERT → wache1 vert | — | — | non (à poser) |
Chaque lot a sa note dans docs/plan-1217/C<n>.md (C24 : C24.md).

#### PRÉSENT — C24 (branche reprise/c24-garde-f-1217, base pose-1217-i)
- Suite complète lancée sur ca34c4dcce : `scratchpad/c24/run.sh` lance les 4 tranches `--shard=i/4` avec `--maxWorkers=2` et le reporter JSON, à la suite, d'abord en UTC puis en Berlin (en parallèle, les runs se disputent les fichiers temporaires).
- Rouges trouvés et corrigés : t12-etat-cible (24a), wache1-jede-tabelle-sagt-ihre-klasse (24b). Les suites précédentes ont été arrêtées pour les merges h et i.
- Fichiers non commités : voir l'en-tête automatique ci-dessous.
- Non commités (non suivis) : aucun

### Avancement des tranches C24 (automatique)
```
aucune tranche terminée (tranche UTC 1/4 en cours)
```

#### FUTUR — dans l'ordre
1. Laisser finir les 4 tranches UTC puis les 4 tranches Berlin (sur une session neuve : recréer run.sh comme décrit, sur la tête de reprise/c24-garde-f-1217).
2. Lister les tests en échec du JSON. Rejouer chaque rouge SEUL : gewohnheit-ruhig et hotfix-wochenplan « manifeste » sont des courses connues.
3. Corriger par paquets les rouges hors paie et hors App.jsx (la cause, pas le test, sauf autorisation de la coordination), commit et push par paquet.
4. Envoyer « C LOT 24 PRÊT <sha> » avec les résultats UTC et Berlin, le build et le tableau des rouges restants (paie, App.jsx, non résolus).
5. Ensuite : ordres suivants de la coordination. Blocages : aucun.

_Mis à jour : 2026-12-17T13:07:29Z UTC — 14:07 Berlin — branche 


### Fenêtre P — origin/reprise/plan-1217 @ 4ba73091e6 (état du 17.12 14:14)

# État P (fenêtre P, pupitre Planspiel 1217) — 17.12.2026, 14:55 UTC

Branche : reprise/p1-pupitre-1217, depuis reprise/pose-1217-i (f0f94a710b). Sha branche reprise/p1-pupitre-1217 : 5f66e03b43 (ls-remote = local).

#### Mission
Le Planspiel (src/modules/planspiel1215/**) devient le PUPITRE du jumeau, clé neuve `planspiel:pupitre_1217` (AUS par défaut).
P1 VOIR · P2 RÉGLER par Ablauf / domaine / « Alles auf Maximum » (Lohn: manuell), borné au plafond, chefin seule · P3 RÉGLER le moteur.

#### PASSÉ
- 08f59e707a : branche + état ; ad057753ad, 2fd513e992 : états.
- Lu : PlanspielTor.jsx (non épinglé), gardes H4 (_regeln.js : .rpc limité au relevé 6346443653, lecteurs purs, UI, épinglés,
  AUS-octet), gestes existants (autonomie/selbst/netz/soll/fristen), gestenBruecke A3, appDaten.jsx, quellen*.js ;
  src/lib/vernetzung (stufe.js lecteur unique, leser.js clés V2–V8, gesten.js plafonds gesteDeckel, ausfuehren.js ordres
  zwilling_auftraege, lauf.js, ketten/ereignisse/luecken .gen, wirkung/* 10 domaines), KettenRegler.jsx
  (zwilling_ablauf_stufe_setzen / zwilling_kette_stufe_setzen : chefin, Grund 3–300, refuse la paie, NE borne PAS au plafond),
  migrations 120300/120400, KATALOG.json (700 Abläufe), état de B (LOT 36–49 plafonds par domaine).
- Décisions : panneau « Steuerpult des Zwillings » SOUS la ville (onglet Planspiel), SON morceau par import() (clé AUS : rien
  téléchargé) ; relevé généré scripts/pupitre-1217/bauen.mjs → lesen/pupitre.gen.json ; lecteur pur lesen/pupitre.js ;
  lectures par `tor` / AUFTRAG_PORTEN / steuerungRepository (RPC existants, servant déjà KettenRegler et appDaten).
- Écrit (commit WIP P1) : host/PlanspielTor.jsx (PultPlatz), host/schalter.js (PUPITRE_SCHALTER, pupitreAn),
  host/pupitre/{Pupitre.jsx, pupitreDaten.js, __tests__/pupitre-1217.test.jsx}, lesen/{pupitre.js, pupitre.gen.json,
  __tests__/pupitre.test.js}, scripts/pupitre-1217/bauen.mjs, docs/schalter/planspiel-pupitre-1217.md, fichenIndex.json et
  schalterManifest.json (régénérés par leurs scripts).
- Vérifié : bancs pupitre 11+8 verts ; gardes planspiel-1215-garde 8 fichiers verts UTC et Berlin ; build factice 140 assets,
  0 hôte réel ; morceau spaet (chargé clé AUS) inchangé en taille ; générateur --check à jour ; echtzeit-karte et rassembler --check OK.

#### PRÉSENT (15:20 UTC)
P1 : écran corrigé après captures (Stufe réglée + « wirkt als Stufe n » quand le code plafonne ; pastilles en span) ; scène
navigateur host/pupitre/__tests__/browser/pupitre.{html,jsx} (données inventées) pour les captures 1440×900 et 390, clé AN/AUS
(images hors dépôt, décrites dans le message LOT 1). Banc planspiel-1215-sicherheit en cours (UTC puis Berlin, long).
Purge des 53 Modelle v1 : plan envoyé à la coordination (filtre dans les sources de la ville docs/planspiel-1215/adapter.js et
stadt/schicht-netz.js, lu sur window.PL_APP.ohneAlt posé par l'hôte sous planspiel:pupitre_1217, régénération par
scripts/planspiel-1215/app-bauen.mjs) ; DÉPEND de reprise/c8-k8-alt-weg-1217 (src/lib/altWeg1217.gen.json) : fusion demandée.

#### FUTUR
1. P1 fin : sicherheit 8/8 UTC+Berlin, captures, message. « Purge des Modelle v1 de planspiel.gen.js » : demandée par la
   coordination, périmètre à préciser (planspiel.gen.js est GÉNÉRÉ depuis la maquette V23 : purge par son générateur, pas à la main).
2. P2 : par Ablauf, boutons 0..plafond (≤ 4 ; Stufe 5 non construite ; au-dessus : Schloss), Grund obligatoire, porte
   zwilling_ablauf_stufe_setzen (module de ports voisin de KettenRegler, hors planspiel1215) ; par domaine et « Alles auf
   Maximum » = maximumPlan() (paie exclue, « Lohn: manuell ») appliqué Ablauf par Ablauf, arrêt au premier refus serveur,
   relecture ensuite ; boutons seulement si darf (serveur) et profil chefin ; Selbstständigkeit du Bereich par le geste selbst.
3. P3 : moteur — Netz-Motor (geste netz : simulation puis anwenden), Fristen (geste fristen), Soll/Ziele (geste soll),
   Daueraufträge et Kanäle des signaux : portes existantes à identifier (smart_dauerauftrag_setzen, netz_motor_einstellungen).


### Coordination — note du 17.12.2026 14:14

- B LOT 52 livré (3293bf48d9), pas encore en prod : il entre dans la pose k. Pose j : Berlin en cours (19/69), puis prod.

### Coordination : passé, présent, futur (etat/COORD.md)

# État de la COORDINATION (session_01XpNVG6GcYKFZtTFzbKcbPz) : passé, présent, futur

#### PASSÉ (tout ce qui a été fait)

### Avant le plan 1217 (reprise d'un autre compte, 15–16.12)

La Chefin m'a fait reprendre toutes les fenêtres de l'autre compte (« Prend toutes les fenêtres de l'autre compte et continue ici »). Le prompt REPRISE de l'autre coordinatrice a été suivi.

**Missions héritées :**
- O1–O4, O9–O12 ;
- TEL-PREMIUM ;
- V2 vague 1 ;
- Planspiel (noir premium comme l'Entwurf, animation au centre, fidèle au code) ;
- signaux et Abläufe redécoupés selon le code et les profils ;
- adaptation du jumeau aux nouveaux Abläufe et signaux sans perte de fonction ;
- FIX-VITESSE, FIX-COHÉRENCE (mots vrais, « du », « Std. », glossaire), FIX-PROFILS, FIX-CHIFFRES, FIX-SERVEUR ;
- AUDIT 1–4 ;
- DISSECTION 2/4/5 (lecture ligne par ligne des Abläufe, y compris la paie : D-LOHN).

**Fenêtres de cette période, toutes ARCHIVÉES aujourd'hui :**
- A Planspiel ;
- V2 T-A, T-B, T-C, T-D ;
- DISSECTION-2/2bis/4/4bis/5/5bis ;
- ADAPT-JUMEAU-1/2 ;
- PLANSPIEL-DESIGN ;
- PLANSPIEL-KORREKTUR ;
- ABL ;
- SIGNALE ;
- AUDIT-1..4 ;
- FIX-* ;
- FIX-VITESSE-2.

Leur travail a été soit poussé, soit repris. Sur ordre de la Chefin, toute fenêtre fermée sans avoir poussé a d'abord été rouverte pour pousser.

**Règle venue des incidents de limite d'usage :** au plus 3–4 fenêtres, sans agents ni sous-agents. L'état est enregistré.

**Poses 1216 :** a, b, c, d, e (branche pose-1216-e). Voir l'historique git et docs/stand-1216.

### Plan 1217 (17.12) : plan détaillé et inventaire dans PLAN.md et INVENTAIRE.md

- **Poses 1217-a, b, c, d :** voir PLAN.md.
  - Migrations : 20261216100900, 20261217120000–120700, 200000–200900, 201000, 201100, 410000–410200, 20261217100000, 200600.
  - 20261116100000 : enregistrée seulement.
  - `konto_gueltig_sperre_nachziehen()` lancé ; `jumeau_nr_filter_setzen(true)` (36 fonctions).
- **Hotfix MeinZwilling :** 2a76e1a9ce. Import `signaleAn` perdu lors du merge 14128992a7 (ReferenceError pour tout le monde).
- **Corrections de la coordination :**
  - lauf.js : import statique de wirkung (141 → 140 assets) ;
  - ZwillingModulBand replié à 195 lignes ;
  - résolutions de merges ;
  - NACH vertretung.
- **Catalogue :**
  - 162 lignes de 82 anciens Abläufe non référencés effacées en staging et en prod sur « Oui » de la Chefin. Sauvegarde : katalog-entfernt-1217.json.
  - Erreur reconnue : l'annonce « 226 lignes sans effet » était fausse, 9 étaient référencées.
  - V2 K1 a ensuite relié et nettoyé : prod = code = 1 376 lignes.
- **Pose e (92570e91c6 → index-Bgbeuv5j) :**
  - C16–C21, V2 c8-rouges, B lot 35 ;
  - migrations 201200, 201300, 420000, 420100 ;
  - clé sicherheit:sperre_folgt_1217.
- **Pose f (f911167e91 → index-CUYYmkib) :**
  - C22, C23, V2 K1, K2, K3 ;
  - migrations 201400, 201500 ;
  - test chiffres-einsatz ⑤ aligné sur C22.
- **Pose g (7a02de062f → index-BthBHL3s) :**
  - B lots 36–41 (V6.reprise verw, plan r1/r2, terrain, res, komm) ;
  - clés wirkung verw, plan, terrain, res, komm ;
  - clés de staging alignées sur la prod.
- **Pose h (a96a7dd067 → index-DJICA3ti) :**
  - B 42–46 (netz, geld, ln, projekte, notation : V6.reprise finie) ;
  - V2 K4 + lohn (Tagesbericht = 13 profils du bureau + lohn, aucun Mitarbeiter ; migration 201600) ;
  - C25 hotfix CSS « Anträge & Belege » ;
  - clés wirkung geld, ln, projekte, notation, netz et hotfix:antraege_css_1217.
- **Clés allumées ensuite sur l'avis de B :** frist_einheit, autonomie_beleg, ereignis, luecken_* (10). Migrations 120500–120700 vérifiées.
- **Pose i (f0f94a710b → index-Drs0fgTu) :**
  - B 47 V9a, 48 V9c, 49 V9b-res ;
  - V2 K6 ;
  - clés admin_tuer, ich, entwurf_objekt.
- **Prompt de reprise :** créé, avec les outils sauvegardés dans docs/plan-1217/outils. États des fenêtres toutes les 10 minutes.

### Décisions de la Chefin aujourd'hui (verbatim ou presque)

- « Tagesbericht : seuls les profils du bureau, pas les Mitarbeiter. » Lohn compris.
- « Hotfix CSS » (Anträge & Belege).
- « Synchronise-toi avec toutes les fenêtres. »
- « Prompt de reprise très urgent ; états toutes les 10 minutes ; tout le passé, le présent et le futur de toutes les fenêtres dans le prompt. »
- « Tout doit se faire selon l'autonomie la plus élevée, sauf la paie ; on doit le voir sur le Planspiel ; sur le Planspiel on doit pouvoir régler tout le système, tout le moteur. »
- Elle se plaint, à raison, que cela était demandé depuis longtemps. Erreur reconnue : j'avais construit la capacité sans monter les niveaux, et la partie « régler depuis le Planspiel » avait été perdue.
- « Les anciens Abläufe périmés, non fonctionnels, doivent être complètement effacés. »
- « Mets en prod dès que tous les tests sont passés. »

### Décisions de la coordination (tranchées)

- **B, décisions E :**
  - demo.reset reste à 1 ;
  - rg.annehmen passe à 3 quand une porte serveur existera ;
  - dc.wiederherstellen passe à 3 ;
  - st.arbzg : plafond 4, niveau inchangé.
- **B, V9 :** V9a callAdmin passe dans un module ; V9b brouillon structuré ; V9c identité de session.
- **B, LOT 51 :**
  - clé vernetzung:auto_max_1217 ;
  - le catalogue zwilling_autonomie monte aussi au plafond (202100), Projekte et lignes de la Leitung compris, paie exclue ;
  - un plafond 1 reste « Standard ».
- **V2 :**
  - K5/201700 non fusionné (lohn est dans 201600) ;
  - d1 ArbZG « gesperrt » ;
  - d4 : signal assistent_relais sous hotfix:signal_trous_1217 ;
  - K8 : effacement complet, sans delta ;
  - K8b : 12 demandes MA rattachées aux Abläufe actuels.
- **Choix d'outillage :**
  - le test chiffres-einsatz garde les fichiers épinglés à l'octet, selon la voie C22 ;
  - nom de clé en ASCII : hotfix:antraege_css_1217.

#### PRÉSENT (14:10)

- **Prod :** pose i.
- **AUTO-MAX EN PROD :**
  - clé vernetzung:auto_max_1217, puis migrations 202000 et 202100 (b51 @ 17d1cc9495), en staging puis en prod ;
  - stufe : 32 à 2, 65 à 3, 71 à 4 ;
  - catalogue : 1 480 à 4, 3 à 5 ;
  - paie intouchée ; smoke 8/8.
- **Pose j :** tests UTC 69/69 verts, Berlin en cours.
  - 201900 et sa clé sont sur staging ; en prod, il reste clé puis migration.
- **B LOT 52 LIVRÉ, PAS ENCORE EN PROD :** 3293bf48d9 sur reprise/ablaeufe-katalog-1217.
  - V9b ln/projekte sous la clé entwurf_objekt_1217 (déjà AN) : 17 pas (9 à 4, 3 à 3, 5 à 2) ; aucune migration ; vernetzung 281/281.
  - Il entre dans la pose k.
  - B écrit le delta 20261217202200_auto_max_nachzug (LOT 53) pour monter au nouveau plafond. 202000 ne doit pas être régénérée : elle est déjà posée.
- **Fenêtres :** B (LOT 53 delta auto-max, puis C5), V2 (K7, bancs), C (C24, suite complète), P (P1 : banc de sécurité, captures, filtre v1 après merge de pose-j).

#### FUTUR (dans l'ordre)

1. **Pose j en prod :** clé hotfix:alt_weg_1217 AN, 201900, pose, smoke.
2. **Pose k :**
   - code de b51 (données déjà en prod) ;
   - B LOT 52 3293bf48d9 ;
   - B LOT 53 (delta 202200, d'abord staging) ;
   - V2 K7 ;
   - P1.
3. **Ensuite :**
   - P2 (régler par Ablauf, par domaine, et « alles auf Maximum » sauf Lohn) et P3 (régler le moteur) ;
   - B : V9b ln/projekte, puis C5 ;
   - C24 : rouges du dépôt entier ;
   - V2 : aider P avec un lecteur « ce qui tourne seul ».
4. **À reposer à la Chefin, en une fois :**
   - Lexoffice / autopilot:geld_1214 ;
   - purge des notifications ;
   - dédoublonnage des fichiers ;
   - ArbZG strict ;
   - Treffpunkt ;
   - Notation ;
   - les 3 défauts de paie ;
   - remplacement de dokument:nachfuehren_auf_kommando.


### PLAN.md intégral : toutes les poses, migrations, clés et décisions

# PLAN DE TRAVAIL — à partir du 17.12.2026

Base : `docs/plan-1217/INVENTAIRE.md`. Ce plan s'applique tel quel. Toute modification y est écrite et poussée avant d'agir.

#### Règles d'organisation (ordre de la Chefin)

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

#### COORDINATION (moi) — dans cet ordre

| # | Tâche | Condition |
|---|---|---|
| K1 | Fusionner Planspiel **05e4f300d8 (VERT)** dans la pose `reprise/pose-1216-e`, régénérer par script, build (≤ 140, 0 hôte prod), puis **staging, puis prod** | tout de suite |
| K2 | Appliquer les migrations (staging, puis prod) et allumer les clés, une étape à la fois, en vérifiant chacune : kette_historie (clé puis 110000) → chiffres → eine_quelle → automatik_alle (110100) → frist_eine (110200) → heute_fenster, fenster_soll, ma_mindestens, prognose_klar → freigabe_vorab → SIGNALE (300000, clé, `signale_v2_cron_anwenden()`) → ADAPT (400000/400100/400200, clés ablaeufe_v2 et jumeau_ablaeufe) | après K1 |
| K3 | Reposer les Soll des maillons devenus mesurables (règle de l'app, garde serveur) | après 110000 |
| K4 | Extraire de l'historique des fenêtres fermées les fichiers écrits par FIX-VITESSE, FIX-COHÉRENCE, V2 T-A et V2 T-B, et les pousser bruts sur `reprise/recup-historique-1217` (dossier par fenêtre, ordre chronologique). C'est la matière que C rejouera. | en parallèle de K1–K3 |
| K5 | À chaque « LOT PRÊT » vert : fusion dans la pose, build, staging, prod, et mise à jour de ce plan (colonne « Fait ») | en continu |

Pas touchés sans la Chefin (§8 de l'inventaire) : purge des notifications, `file:*`, Lexoffice, ArbZG, Treffpunkt, Notation.

---

#### SESSION A — PLANSPIEL (finir et mettre en prod)

Branche : `reprise/planspiel-korrektur-1216` (départ f9a1588ada).

| Lot | Contenu | Fini quand |
|---|---|---|
| A1 | Bancs complets sur f718fbcc24 : Planspiel UTC+Berlin, sécurité 8/8 dans les deux fuseaux, O11 « tournée » rejoué seul | « VERT <sha> » → K5 |
| A2 | Soll dans la ville : bestätigen / ersetzen / zurück et « Alle abgeleiteten Sollwerte bestätigen », par le vrai setter `zwilling_soll_setzen` (garde serveur), banc PGlite | VERT |
| A3 | Autopilot par domaine (`autopilot_stufen_lesen` et son setter) et Netz 0–3 réglables depuis la ville, banc | VERT |
| A4 | Banc de fidélité PGlite « N faits → N animations, 0 sans fait » | VERT |
| A5 | Seulement après B4 : la ville lit les envois de signaux et la file du Kompass (miroir en lecture seule, clé AUS), ponts réels | VERT |

#### SESSION B — CATALOGUE DES ABLÄUFE puis VERNETZUNG (relier tout, 5 niveaux qui marchent)

Branche : `reprise/ablaeufe-katalog-1217`, partie de D2 3e0fdcfe03, avec D4 ea146178c4 et D5/D-LOHN 9408934cd1 fusionnés. Seule session qui lit la paie, sans la modifier.

| Lot | Contenu | Fini quand |
|---|---|---|
| B1 | Finir D2 : banc rouge `fristUmziehen` → `fristenPflegen`, `d2-alt-zuordnung.json`, `stufen_befunde` dans la référence, D2.md régénéré | banc D2 10/10 |
| B2 | Finir D-LOHN dans `docs/ablaeufe-1216/dissection/lohn/` : fusion `zusammenfuehren.mjs` ; contrôle ligne contre contenu des lots 01, 03, 05 et 06 ; enchaînement avec D5 ; banc ; trancher `vorschuss` avec preuve | banc vert |
| B3 | **Catalogue unique** D1 + D2 + D3 + D4 + D5 + LOHN : un seul fichier, doublons fusionnés, chaque Ablauf avec son événement, ses pas, son signal de fin et sa suite. Ce fichier contient aussi la table « ancien id → nouveau ou périmé » et la liste exacte des anciens Abläufe à **effacer complètement** | banc de cohérence vert |
| B4 | **Spécification VERNETZUNG**, en lots codables. Elle couvre :<br>① un seul point de lecture du niveau, par Ablauf, par pas et par chaîne, qui remplace les 4 endroits actuels ;<br>② l'héritage le long d'une chaîne ;<br>③ chaque Schutz devient un Regler, avec la valeur d'aujourd'hui par défaut (paie 0, garde-fou 1) ;<br>④ pour chaque « Regler ohne Wirkung », le branchement qui le fait agir ;<br>⑤ pour chaque trou, l'événement qui lance la suite ;<br>⑥ un banc par niveau (1–5) qui prouve l'effet réel ;<br>⑦ l'effacement des anciens Abläufe périmés | document + liste de lots chiffrée |
| B4b | **Relire D1 en entier** : la preuve D1 ne tient plus sur le code actuel (82 fichiers absents, 11 261 lignes : abwesenheit, bestaetigung, durchfuehrung, ma-* ; App.jsx 3050–3131 et 6746–14248). Compléter D1, réinjecter dans KATALOG.json et VERNETZUNG | après V2, avant les lots V6/V8 qui touchent ces domaines |
| B5+ | Mise en œuvre VERNETZUNG, lot par lot selon B4, chaque lot sous clé AUS avec son banc ; d'abord hors paie, puis paie (seulement le branchement des déclencheurs, calculs intouchés) | chaque lot VERT → K5 |

#### SESSION C — RATTRAPAGE (ce qui a été perdu ou oublié)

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

#### Ordre de démarrage

1. Maintenant : K1, puis K2 et K3 (moi). K4 tourne en parallèle.
2. Sessions **A** (A1) et **B** (B1) tout de suite, puis **C** (C1). Trois en tout.
3. Quand une session finit sa colonne, elle continue sur la ligne suivante de **sa** colonne.
4. Quand A a fini A4, elle attend B4 pour A5, ou prend la suite de la colonne C si C est en retard.

#### Suivi

Ce fichier est mis à jour par la coordination à chaque lot (colonne « Fait » ajoutée ligne par ligne, SHA vérifié).

#### Fait (mis à jour 17.12, 01:20 Berlin)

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

#### Pose 1217-e — EN PROD (17.12, 11:40)
- Front : reprise/pose-1216-e @ 92570e91c6 → index-Bgbeuv5j.js (staging + produktion).
- Tests : 52 fichiers UTC + Berlin verts ; banc Planspiel 8/8 UTC + 8/8 Berlin.
- Migrations prod : 20261217201200, 201300, 420000, 420100. Event trigger c19 = 1 ; anon sans execute sur signale_v2_an.
- Clé prod AN : sicherheit:sperre_folgt_1217. Smoke (smoke.sql, smoke3.sql) : 8/8 ok.
- Pose 1217-f ouverte : reprise/pose-1217-f @ 4ba4e0e177 (C22+C23 2ec5962336, V2 K1+K2 fb15653fe1, K3 4c5eb7ce01). Migrations à poser : 201400, 201500.
- Décision Chefin : Tagesbericht = profils du bureau seulement (pas les Mitarbeiter) → lot V2 K4 (201600).

#### Pose 1217-f — EN PROD (17.12, 12:35)
- Front : reprise/pose-1217-f @ f911167e91 → index-CUYYmkib.js. C22+C23, V2 K1+K2+K3.
- Tests : 59 fichiers UTC + Berlin verts ; banc Planspiel 8/8 UTC + Berlin. Build 139, 0 hôte prod.
- chiffres-einsatz ⑤ : version C23 (fichiers épinglés à l'octet ; C22 a déplacé Std./wahrerSatz/schnell dans planZwillingStd.js, netzCockpit.js, zwillingStand.js) + garde paie K3.
- Migrations prod : 20261217201400, 201500. Catalogue prod = code (1 376 lignes). Smoke 8/8.
- Pose 1217-g ouverte : reprise/pose-1217-g (B lots 36–40 : V6.reprise verw, plan.r1, plan.r2, terrain, res, komm ; aucune migration).
- Décisions E de B tranchées : demo.reset 1 ; rg.annehmen 3 dès porte serveur ; dc.wiederherstellen 3 ; st.arbzg plafond 4, niveau réglé inchangé.
- En cours : C25 hotfix CSS « Anträge & Belege » (clé hotfix:antraege_css_1217) ; V2 K4 (Tagesbericht bureau seulement) ; C24 (tous les tests) en pause.

#### Pose 1217-g — EN PROD (17.12, 13:15)
- Front : reprise/pose-1217-g @ 7a02de062f → index-BthBHL3s.js (B lots 36–41, aucune migration). 51 tests UTC + Berlin verts, build 139, 0 hôte.
- Clés prod + staging AN : vernetzung:wirkung_plan_1217, wirkung_terrain_1217, wirkung_res_1217, wirkung_komm_1217 (verw déjà AN). Smoke 8/8.
- Staging : clés alignées sur la prod (value || prod) — « Ausgeschaltet » sur staging venait d'une clé Leitstand restée AUS là seulement.
- Décisions : Lohnbuchhaltung relancée pour son Tagesbericht (V2 K5, 201700) ; B V9a callAdmin en module, V9b brouillon structuré, V9c porte identité — après netz/geld/ln/projekte/notation, avant C5.
- Prochaine pose h : V2 K4 31347b9f20 (201600) + K5 + C25 (hotfix CSS Anträge) + B suivants.

#### Pose 1217-h — EN PROD (17.12, 13:40)
- Front : reprise/pose-1217-h @ a96a7dd067 → index-DJICA3ti.js. B lots 42–46 (V6.reprise finie, 10 domaines), V2 K4+lohn 3e2ba4e058 (K5/201700 non fusionné), C25 19ae0bb022.
- Tests : 71 + 23 UTC, 92 Berlin, tous verts ; build 139, 0 hôte.
- Migration prod : 20261217201600 (tagesbericht_erinnerung = 14 profils bureau + lohn ; aucun Mitarbeiter).
- Clés prod + staging AN : hotfix:antraege_css_1217, vernetzung:wirkung_geld/ln/projekte/notation/netz_1217. Smoke 8/8 dans les deux mondes.

#### Pose 1217-i — EN PROD (17.12)
- Front : reprise/pose-1217-i @ f0f94a710b → index-Drs0fgTu.js. B 47 V9a, 48 V9c, 49 V9b-res ; V2 K6 (abdeckung). 60 tests UTC + Berlin verts ; build 139, 0 hôte. Aucune migration.
- Clés prod + staging AN : vernetzung:admin_tuer_1217, ich_1217, entwurf_objekt_1217 ; aussi frist_einheit, autonomie_beleg, ereignis, luecken_* (10). Smoke 8/8.
- Ordres Chefin : AUTO-MAX sauf paie (B LOT 51) ; Planspiel = pupitre (fenêtre P) ; anciens Abläufe effacés partout (V2 K8).

#### AUTO-MAX en PROD (17.12, ~14:15) — ordre de la Chefin « tout au plus haut sauf la paie »
- Clé vernetzung:auto_max_1217 AN (prod + staging), puis migrations B LOT 51b (reprise/b51-auto-max-1217 @ 17d1cc9495) : 20261217202000_auto_max et 202100_auto_max_katalog, posées en staging puis en prod.
- Résultat prod : zwilling_ablauf_stufe 168 Abläufe (32 à 2, 65 à 3, 71 à 4) ; zwilling_autonomie 1 483 lignes (1 480 à 4, 3 à 5). Avant, les deux tables étaient VIDES (tout en « Standard »).
- Paie intouchée (11 Abläufe, ancres lohn exclues). Retour : inverse 202100 PUIS inverse 202000. Smoke 8/8.
- Le code de b51 (générateur, bancs) entre dans la pose k.

