# ÉTAT D'A — PHOTO FINALE 12:08Z (12.11) — PASSÉ A → M2

> Ordre du propriétaire (relayé par M2 à 12:05Z) : « A enregistre l'état exact et passe la main à M2 ». C'est la DERNIÈRE photo d'A. Après elle, M2 continue exactement d'ici.
> L'état vivant de chaque fenêtre à 12:00Z est dans ETAT-FINAL-1200Z.md (session, ce qu'elle fait, branche, tête). Le §F ci-dessous dit qui a déjà PASSÉ.

## F. PASSAGE DES FENÊTRES A (bus, état à 12:08Z)
| fenêtre A | PASSÉ | tête | jumelle M2 |
|---|---|---|---|
| A.chef-train | PASSÉ @35505011a9 (+ complément : 3e oubli H-MAT-VERLUST VerlustMelden, attribution t35) | a/train34-1112 @35505011a9 (FIGÉ) | celle que M2 désigne |
| A.mig | PASSÉ @b62a48cf87 | a/mig-1111 | M2.mig-a a la main ; prochaine étape : 431220 |
| A.chef-lib | PASSÉ @08b82cb0fb (fiche 12:05Z ; sipo425-lib @9752122de7, OUI lib) | — | celle que M2 désigne |
| A.u-app1 | PASSÉ @c1979c3b8d | a/t36-1112 @c1979c3b8d | celle que M2 désigne |
| A.u-app3 | PASSÉ @4794af4a19 | a/u-app3-1111 | M2.u-app3-a |
| A.chef-uniques | PAS ENCORE VU sur le bus à 12:08Z | — | jetons App.jsx, styles.js et roles.js : à reprendre par M2 |
| A.chef-train.t34 | sous A.chef-train : suite entière du 34 en cours (lot-01 400/400, 17 lots restants, environ 1 h) | a/train34-1112 | — |
| A.chef-train.t35 | sous A.chef-train : union v2 et hasinval prêts ; w460 bloqué ; SMART au banc | — | — |

## Q. Questions ouvertes au propriétaire à 12:08Z
- AUCUNE question en attente. Toutes les réponses sont dans DECISIONS.md : T51 E1–E17 (E13 : libellés 25 % FIXES) ; T47 FZ sans retrait de pause ; perte de matériel déclarable aussi par le MA ; IA de Josan gardée.
- Il reste au propriétaire UN geste, sur son PC : compiler l'exe 1.0.1 et l'APK v3 avec l'icône finale « JC Aurore » (prod @5c0d490e0d). Avant, desktop/LOGO-1112-AUF-DEM-PC.md doit être aligné sur cette icône (M2).

## P. Prod à 12:08Z
- coord/train-ecrans-5 @5c0d490e0d (hotfix icône JC Aurore de M2, 11:40Z), bundle index-_OnAG91x. Interrupteurs : prod/READ_FROM.md (aucun changement depuis 07:25Z ; material.ma_nicht_erhalten=ein). Le 34 n'est pas posé.

---
(Ci-dessous : la photo complète de 10:20Z et ses ajouts ; elle reste valable pour le détail.)

# ÉTAT DU COORDINATEUR EN CHEF (M2 depuis 10:11Z, passation d'A et de M3) — 2026-11-12T10:17Z

> Photo propre, refaite à neuf. Les photos de 08:16Z à 09:55Z sont au bas d'HISTORIQUE.md.
> Après cette heure : lis le bus (inbox/A, cc/A, registre/jetons.md) et les fiches fenetres/*.md (mises à jour avant 10:45Z sur ordre du propriétaire).

## 1. PROD (ce qui tourne chez les utilisateurs)
- Branche de prod `coord/train-ecrans-5` @ **41e9dfc9f7** (déployée 09:10Z). Bundle `index-_OnAG91x` (le même que la 33b : les 3 derniers commits ne touchent que public/ et desktop/).
  - 33a @bcf6e6d236 (07:20Z) → 33b @ed6b4c7ad0 (08:05Z, BA06-B2 ①) → logo v1 @bc5303fb60 → logo v2 @0ff68935e1 → logo partout @41e9dfc9f7.
- Les 3 URL répondent 200 : josan-cockpit.de, www.josan-cockpit.de, josan-app-staging.josan-cockpit.workers.dev. Journaux propres (seulement « Invalid Refresh Token », usage réel).
- Migrations : toutes celles du 33/33a sont posées (staging + prod). Le 34 n'est PAS encore posé.
- Interrupteurs : voir prod/READ_FROM.md (lu à 08:49Z). Allumés aujourd'hui : material.ma_nicht_erhalten=ein (07:25Z). Déjà « an » : lohn:buero_korrektur_uhr, suche:antraege_nur_antr.
- Ordre imposé : 429930 avant ou avec AUS-06 (429500) (READ_FROM.md, bas du fichier).

## 2. LOGO (hotfix du propriétaire, ce matin)
- FAIT (web/PWA) : le train du logo Josan-Bahnbetrieb, BLANC sur dégradé bleu (#3A9BF0 → #0B4FA8), remplit 90 % de l'icône. Le propriétaire a choisi la variante « A 90 % » après avoir refusé une version or (« trop nul ») puis une version où le train était trop petit.
  - public/ : icon-192/512/180, icon-maskable-512, favicon.png/.svg, badge-96.png (sw.js l.287 badge → /badge-96.png, ce qui supprime le carré blanc Android), icon-monochrome-512.png (manifeste, purpose monochrome).
  - Banc garde : agenten-axe-r24-a3 ⑮ (chaque fichier du noyau < 200 Ko). Les PNG sont quantifiés en 256 couleurs (512 = 34 Ko).
  - Sources du rendu (dans le scratchpad d'A, perdues si A s'éteint) : le masque du train vient de docs/handbuch/installation/logo-farbe.png ; les PNG sont dans le dépôt, il suffit de partir d'eux.
- À FAIRE, SUR LE PC WINDOWS DU PROPRIÉTAIRE SEULEMENT (csc.exe + clé de signature TWA) : **desktop/LOGO-1112-AUF-DEM-PC.md**.
  1. exe 1.0.1 : `bauen.ps1` SANS -IconNeu. ico et kachel sont déjà refaits, VERSION est déjà montée. NE JAMAIS compiler l'exe ailleurs : il se remplace tout seul sur chaque PC, donc un exe cassé casse tout le parc.
  2. APK versionCode 3 : twa-manifest monochromeIconUrl → `bubblewrap update` → `build-twa-gradle.sh` → `bauen.ps1 -AndroidVersion 3`. Empreinte du signataire = assetlinks.json.
  - Le propriétaire a été invité à brancher son PC (Claude Desktop ou `claude remote-control`). Rien de branché à 10:20Z (list_computer_folders vide). Après ses commandes : commit, push, `deploy:beide`, curl.

## 3. EN COURS (qui tient, ce qu'on attend)
1. **TRAIN 34** — A.chef-train (t34), a/train34-1112 (tête @66ec1e2404 à 10:00Z, voir sa fiche pour la tête finale). 28 migrations (FILE-34 d'A.mig, dernière : 418401 H-MAT-VERLUST). Acte c-eventlog 78→82 vert. CSS M3 montée (H-CSS-POSTFACH @bb1434959b + W9a sombre @fee73911f7). A.mig : « le 34 est clos » (10:10Z).
   - Reste avant FIGÉ : rouge W7 × css-styles (M3, 10:30Z) ; T12 (M2.t-serveur, 10:15Z) ; fusion du manifeste m02 d'A.mig, puis gate-sweep ERZEUGEN ; c-stat-08 (Chromium hors garde) mis sous garde par M3, sinon css-styles sort.
   - Au GO (hash) : procédure « Mise en prod » + pose des 28 migrations dans l'ordre FILE-34 (staging, sonde, prod, sonde). Ensuite :
     - EIN lohn:urlaub_ohne_vertrag_unbezahlt après la preuve (nombre de fiches sans Vertragsart, sans nom ; delta du mois ouvert) ;
     - archiver la semaine 2056 avec le geste de 402100 (interrupteur planung:woche_archivieren="an", contrôle docs/a-mig-34/releve-semaines-lointaines.sql), staging d'abord.
2. **TRAIN 35** (en préparation, A.chef-train/t35). En tête : les 5 migrations M2 (429900, 429940, 429941, 429950, 429960 ; preuve A.mig @fe0fd77ef4).
   - Puis : T14 431130, T06 418450, T01 418460, T20 402120, T40 402140, T04 418410, T11 418440, T08 418510, ba-09 418520, T38 431100-120, T48 418470, T49 418500, T41 402150, T37b 402180, conf2 418430 (R2 BLOQUANT : correction et preuve avant montage), SMART ×6 (tête d'union pas finale), has-invalidation, wagon c, W8/W9a, kennzahlen, off-l-03, Anträge « eigene » 431180, 431170 (ext. T21).
   - Acte c-eventlog 82→85. trg_00_pruefer_schreibsperre lit app_config à chaque écriture de app_state : mesurer le coût.
   - 429960 reste AUS tant que App.jsx:2433 n'est pas corrigé.
3. **ZÉRO ROUGE** : FINI (a/zero-rouge-1112 @33f0f6ea57, docs/ZERO-ROUGE-1112.md). 7279/7280 fichiers, 23 rouges classés, aucun n'accuse l'app. Vague navigateur 165/165 (162 verts ; 3 rouges BANC team.kopf.umschalten → A.u-app1). Porteurs pour le 35 : A.chef-lib (ZEITBAENKE ×7, r1-nachzug, dokumente-je-tuer, r35-akte/schreibmatrix-dispomsgs).
4. **T51 Nachtrag-Tracker** : M1 fait TOUT, sous le contrôle d'A. SPEC relue, OUI (m1/t51-nachtrag-1112 @ea03bb8384). W6, W2 et W1 sont lancés, puis W3 → W4 → W5. Tout passe par read_from["projekte:nachtrag_tracker"], sans migration.
   - Les 17 écarts E1–E17 ont été posés au propriétaire à 09:56Z. Sans réponse, on suit les recos de M1 (côté tableur dans le doute).
   - FAUTES d'hôte (App.jsx:10282, 11942, tuile GF) → A.chef-uniques.
5. **komm:antraege_ansicht** : la valeur est « eigene » (M2.reste-partiel, m2/antraege-eigene-1112 @2cf793d2a1, 431180). Suite : preuves (22 Team navigateur, chef-preuves ; 21 profils, chef-profils-2), puis train 35, puis EIN « eigene ».
   - La liste courte des autres reste dans l'appareil (428510, comme aujourd'hui) ; le propriétaire en est informé.
6. **T36** (sortir Stammdaten d'App.jsx, A.u-app1 a/t36-1112) : décision (c), rechtUmschalten et rechteStandard restent à App.jsx:18377/18380 (le drehbuch n'est jamais touché).
7. **T37/T37b** ArbZG : 3 correctifs avant EIN (402180, A.t37b, chef A.chef-lib).
8. **M2.chef-profils-2** : 21 branches refaites propres (-1112). FEU VERT pour reprendre, sous conditions. Les -1111 ne sont JAMAIS prises.
9. **Smart + Josan Assistant** : M2 de bout en bout (plan m2/plan-smart-1112).
10. **Passation** : ordre du propriétaire à 10:15Z, « prépare la passation now à M2 pour toutes les fenêtres ». Toutes les fenêtres A mettent à jour leur fiche avant 10:45Z. Prise de relais au SIGNAL du propriétaire.

## 4. J'ATTENDS
- A.chef-train : le FIGÉ du 34 avec le hash et le GO.
- Les fiches fenetres/*.md à jour (10:45Z).
- Le propriétaire : E1–E17 (T51) ; son PC pour l'exe et l'APK ; le signal de passation.
- A.mig : la relecture de la tête finale de l'union SMART.

## Nouveautés 10:17Z — PASSATION PRISE PAR M2 (ordre du propriétaire, 10:11Z)
- M2 = coordinateur en chef, et il reprend M3. Annuaire A mis à jour, registre écrit, INFO envoyé à tous. Environnement : SUPABASE_ACCESS_TOKEN, CLOUDFLARE_API_TOKEN et les 4 VITE_SUPABASE_* sont présents (noms seulement).
- Prod contrôlée en lecture seule : @41e9dfc9f7, index-_OnAG91x sur les 3 URL. err24 1 h : 1 erreur « permission denied for table notifications » (10:09:06Z, unique en 24 h), confiée à M2.chef-serveur-2 (cause + banc + correctif AUS). Aucune trace HeadlessChrome/playwright dans les journaux prod et staging sur 2 h.
- A.chef-uniques : déclaration navigateur sans piège (09:25–10:10Z, + u-app3 vague 170 de 10:01 à 10:11Z). Comptée, dernier avertissement. CHROME_PATH corrigé : headless-shell, PAS /opt/pw-browsers/chromium.
- SMART 35 : tête FINALE m2/smart-union-1112 @35113683e6 (18 têtes, 6 migrations OUI d'A.mig ; R1 : smart.bilanz_lesen_recht s'allume avant ou avec AUS-06). Envoyée à A.chef-uniques, qui bâtit a/chef-uniques-smart35-1112.
- T12 ETAT-CIBLE du 34 : m2/t12-etat-cible-34-1112 @28c140689f, rendu à 09:54Z, avant l'échéance.
- Anträge « eigene » (431180, @e67feea443) : preuves en cours (chef-preuves : 22 bancs Team ; chef-profils-2 : 21 profils).
- Reprise M3 confiée aux fenêtres M2 :
  - W10-glocke → smart-f4 ;
  - W9-contraste → smart-f3 ;
  - W11-chat-sticky → smart-f2 ;
  - vitesse W1 (verlauf_seite ×2) → t-serveur ;
  - suivi M3 (UEBERGABE-AUTO, FILE, has-invalidation) → josan-f5.
  - W2 Lohn est en attente d'arbitrage.
- Ouvert : DEMANDE build vitesse (…itcr). Réponse : aucun build SERVI ; seules les tailles du bundle sont permises.

## Nouveautés 10:25Z
- Prod inchangée @41e9dfc9f7. Train 34 : tête a/train34-1112 (voir la ligne ls-remote dans la fiche A.chef-train) ; FIGÉ pas encore donné.
- Fiches à jour (ordre du propriétaire) : A.chef-lib et ses 10 fenêtres, A.mig (FILE-34 finale avec md5, commandes de pose, sonde docs/a-mig-34/sondes-34.sql), A.chef-uniques, A.u-app1, A.u-app3, A.t24. Attendues avant 10:45Z : A.chef-train, t34, t35.
- Incident navigateur 10:11Z (A.chef-uniques, sans lanceur-piège ; u-app3 a joué 57 fichiers) : la prod est contrôlée, aucun dégât. C'est sa 1re infraction (voir HISTORIQUE).
- Le dossier de passation complet est envoyé à M2 (bus …6kuv, @8cf5bfb8e0). M2 doit répondre « PASSATION LUE ».

## Photo 10:58Z (M2, chef)
- Prod : coord/train-ecrans-5 @41e9dfc9f7, bundle index-_OnAG91x.js sur les 3 URL. err24 1 h : 2 × « permission denied for table notifications » (connu, correctif chez chef-serveur-2 → A.chef-lib, garde étendue à tout /rest/v1/ décidée), 1 POST rpc/dokument_version_archivieren à lire (chef-serveur-2).
- ICÔNE : le propriétaire a refusé la série 1 (dont C) et la série 2. Série 3 « vision du cockpit » proposée. RIEN en prod sans le SIGNAL du propriétaire (ordre 10:5xZ). Aucun commit icône.
- Relance après interruption (ordre du propriétaire) : 8 fenêtres M2 relancées par message, 4 « au travail » prévenues ; fenêtres A (chef-train, chef-lib, chef-uniques, mig, u-app1, u-app3) relancées par le bus (DEMANDE relance-1112).
- Décisions : W1 variante verlauf_seite_brut OUI (t-serveur @08c6845194) ; « 0 signature » = 0 ligne Co-Authored-By/Claude-Session (ssh du conteneur accepté) ; smart-f3 corrige src/styles/** sur sa branche après re-mesure ; chef-preuves : file contraste → off-c-01 EIN → glocke → 6 harnais ; smart-f2 → audit-admin (M3) ; t-urgent → audit-buero + audit-dispo (M3).

## Photo 11:27Z (M2, chef)
- Prod @41e9dfc9f7, err24 30 min : 0 erreur.
- Express demandé à A.chef-train (…gzy0) : rafale notifications m2/ist-glocke-sammeln-1112 @595c0f0859 (interrupteur zeitbefund:ist_glocke_rueckwirkend_sammeln, AUS neutre). Sans GO à 11:27Z.
- Hotfix Sipo⇒425 (ordre du propriétaire) : m2/hotfix-sipo-425-1112 (t-serveur) ; interrupteur funktion.sipo_425 ; paie prouvée intacte ; ajouts : affichage « automatisch (Sipo) », pas de violet dans tous les tableaux. Express demandé dès la tête finale + PATCH lib (A.chef-lib …y1pu).
- 431220 (archivage documents, timeout 57014 ; 305 appels moy. 4,3 s) : chef-serveur-2, interrupteur dokumente:archiv_ohne_warten ; OUI A.mig requis.
- Garde /rest/v1/ (voie a, app_config exclu) : PATCH prêt @53343547f7, part après 431220.
- ICÔNE : aucune décision finale ; le propriétaire veut du SÉRIEUX (pas ludique). Rien en prod sans son signal.
- Libres : smart-f4, t-urgent (attend A.mig 431130). fautes-app → tl-l-02 (frische).

## Photo 14:02Z (M2)
PROD : coord/train-ecrans-5 @ed7fbec01e (index-DLftt0Ln.js). err24 1 h : seul le 42501 « notifications » connu reste (correctif m2/rest-ohne-sitzung-ed7-1112 @89f7e4a078, au 35).
INTERRUPTEURS EIN depuis l'express : zeitbefund:ist_glocke_rueckwirkend_sammeln=an (13:07Z ; push vérifié, 6/6 envoyées). kasten_kraftstoff_betrag=ein (déjà, staging + prod).
EN ATTENTE : Sipo (preuve 21 profils, chef-profils-2) ; lot A 7 clés (sondes et surveillance @6aab147327) ; paire Kraftstoff maske (fiche @62f5545a98, décision (b)).
TRAIN 34 : PRÉ-GO @c502a3e5b3, OUI A.mig ; suite entière en cours ; GO définitif → AskUserQuestion → pose.
TRAIN 35 (file de chef-train-a) : smart union + verw-c, 420400 v2 OUI, garde /rest/v1/ @89f7e4a078, kopfzahl, 441 menu, m3t2, off-l-03 p2, p046, ba-14, ba-16, T51, conf2, ext03. NE PARTENT PAS : FuelSec/KraftstoffView (réserve), wm-tage-leiste (défaut inexistant), T18 (attend OUI A.mig v3 + question main/planificateur), T25 (v3 avec confirmation).
DÉCISIONS DU PROPRIÉTAIRE 13:50–14:10Z : ln-02 OUI, ln-07 OUI, pd-05 retirer, pd-08a garder, T25 confirmation, G20 ajout (DECISIONS.md).
NOMS : outil noms-ersetzen (m2/noms-1112), OUI étape 1 sous 3 conditions, dernier wagon du 35.
PROCHAINE MI-SYNCHRO : 14:27Z.

## Photo 15:05Z (M2)
PROD : coord/train-ecrans-5 @ed7fbec01e. err24 1 h : 0 erreur de l'app (lignes = syntaxe de ma sonde, info auth).
EIN EN PROD AUJOURD'HUI, validés (sonde +5 min, err24 +15 min) : zeitbefund:ist_glocke_rueckwirkend_sammeln (13:07Z) ; funktion.sipo_425 (14:20:42Z) ; lot A 14:32:41Z (sakra:schreiben_fest, kraftstoff:server_eingang, dispo:nachricht_grenze, stammdaten.adresse_nur_recht, material:uebergabe_tuer, app_state:stempel).
PROCHAIN EIN : kraftstoff:geld_einsatzleitung_maske (kasten déjà ein) après le rejeu de chef-profils-2 ; puis question au propriétaire.
AUS EN ATTENTE : chat:tabellen_schutz (M1.t-chat), e42_40 (réserve propriétaire).
TRAIN 34 : suite reprise au lot-09 (infraction spawn k4 = faute d'outil ; journaux 0) ; GO définitif à venir.
TRAIN 35 sur c502a3e5b3 : file chez chef-train-a (T25 @a789292b53, cloche 431240, 431150, ma-l-03, off-l-04, smart union/G124/G567/G8/G3, W10/nz0r, P052-4, P067-6, PR-gf-l-04, S2, ba-14, ba-16, T51, conf2, ext03, r1-nachzug, souris-160, 441, css-403-405 @8ed3af3cb1, gs0-d1, noms en dernier).
HORS 35 : T18 Worker (401800 v3 + 401810, export par table en cours) ; T40 en pause (voie B) ; FuelSec/KraftstoffView en réserve.
FILTRE NAVIGATEUR OFFICIEL : m2/filtre-nav-1112 @f020af9521 (transitif, sous-processus) — obligatoire partout.
DÉCISIONS DU PROPRIÉTAIRE 13:50–14:30Z : voir DECISIONS.md (ln-02, ln-07, pd-05, pd-08a, T25 confirmation, G20 ajout, T18 voie C, fzteam lecture équipe, Vorschuss sans plafond, géocodage inchangé, motif carburant obligatoire).
RAPPEL PROPRIÉTAIRE : aucune restauration dans l'app avant le 35.

## Photo 16:04Z (M2)
- PROD = coord/train-ecrans-5 @c502a3e5b3 (TRAIN 34 posé : 28 migrations staging 15:52–15:54Z, prod 15:55–15:57Z, sondes 7/7 ; deploy:beide 15:58Z, index-FuXCvkrX.js ; anon 401). err24 à 16:14Z (trig_013vpRWjP1rS43TKZE1Vx878).
- Paire maske EIN en prod 15:50Z (sonde +5 min OK) ; err24 à 16:06Z (trig_01Yata6GMxaYP2fcm94zSXUk).
- Permis (décision du propriétaire 15:49Z : classe et validité seules) : étage 1 @132839665b (431500 provisoire, 5 profils dispo), non posé ; étage 2 GO (le numéro sort du KV vers la table ; chef-serveur-2 + chef-lib-a ; EL perd aussi les coûts).
- FILE-35 (A.mig @99719d0594) : candidats C tranchés (418630 G20 et 431250 fzteam SORTENT). r1-nachzug = chef-lib-a @993605ec98. Sceau mort ba-01 signé.
- TROU DU PIÈGE (proxys npm/yarn/global-agent) : règle obligatoire diffusée à toutes les fenêtres ; correctif de lanceur-sur.sh chez t-urgent.
- À décider par le propriétaire : G20 oracle différé ((a) recommandé) ; Q5–Q8 smart ; Audit-Mappe ; Kette.
- Plan_woche : 0 semaine de démo en prod (11 semaines lues).

## Photo 16:59Z (M2)
- PROD = c502a3e5b3 ; err24 1 h propre ; 0 HeadlessChrome depuis 07:39Z. Paire maske EIN.
- HOTFIX propriétaire : LN (chef-lib-a @92499c14d7, écran 07 « Vorbereitet | Papier » + 📎, AUS ln:vorbereitet_nur_auf_wunsch ; preuves mobile et 21 profils en cours ; phase 2 « chantier sans jour au plan » en express après le 35) ; dark mode (reste @cad3b5b0d6, qui contient lnpostfach @7957bc058b, + en ligne @5376b30437).
- Lenteur prod : dokumente RPC, moyenne 2,5 s, max 7,95 s → fautes-serveur (calcul unique de wurzeln).
- Décisions du propriétaire : Q5–Q8, G20 (a), Verlauf paie caché à TL et QM (smart-f4), M3 réactivé.
- Gel du 35 : 18:30Z ; arrivée verte des hotfix : 18:00Z.

## PHOTO 17:58Z (M2)
- PROD = coord/train-ecrans-5 @c502a3e5b3 (train 34). err24 1 h : 3 × 500 dokumente_ketten_der_ids (iPhone, 17:22–17:26Z ; corrigé par 431340, express) ; 1 × 401 app_config en anon à 17:32Z (refus voulu) ; aucune autre.
- Train 35 : FILE finale V-B (47, e0a1fa7c…, sondes f0d111f9…). Gel ~19:45Z, GO ~21:15Z. Phase 1 + C montées (tête e27e31ef9c), phase 2 en cours (t34-a + t-urgent en lecture seule). Dark-reste @2b26e91edc, ba-14 @436f6ed79e, nw2 @7d652a5883, zero-nav montés. Hotfix LN @92499c14d7 + preuve @c2742d1187 : attend le N mobile AN (limite 19:00Z).
- Express : 431340 ketten (@b068147008) + 431350 verlauf-lohn (@023dc8aaf7, OUI A.mig). Question à A.mig : 431340 AVANT le 35, sur c502 ?
- 36 : Plansperre 429900/429950 + 429860 ; permis 431500 @6a8573109e (relecture A.mig) ; dumps-raus + noms v3 (fautes-app) ; decor-colonnes/privileges ; rechte-rt @f43b9a23ed ; km-kopfzahl @1979869ee6 ; fzteam @e88cab1776 ; T48 ; p015 union ; verw-c ; koepfe P1 ; bouton KI ; Q6 ; ln-ordre (M3).
- M3 : rien depuis 16:59Z ; synchro demandée (…y7cx), contrôle à 18:31Z.

## Photo 19:56Z (M2)
- PROD = coord/train-ecrans-5 @c502a3e5b3 (train 34) + 431340 posée 19:45Z (ketten-500, interrupteur dokumente:ketten_filter_vorher « ein »). err24 1 h : 2 × 500 ketten_der_ids à 19:30Z (AVANT la pose) ; 1 × 500 dokument_version_archivieren 19:04Z (431220 AUS ; allumage à décider après 20:01Z). Aucune erreur depuis 19:46Z.
- Propriétaire : 431340 avant le 35 = OUI ; droits EL retirés = VOULUS.
- TRAIN 35 : FILE = VC40 (a/mig-1111 @166806b351, 622d1d76, app_state 94, sonde 23905178). ETAT-CIBLE @115ad4c46d ; manifeste 1cc52b7f59 ; wagon ketten-500 @b068147008. Sortis au 36 : t01, t04, t06, t48, T38+R16. Limite 20:00Z pour 6 rouges neufs ; gel ~20:20Z ; GO ~21:50Z.
- Express après le 35 : 431350 (sondes-express-431350-94, 22f11d4f).
- Fenêtres actives : chef-serveur-2, fautes-app, t-urgent, chef-train-a, t34-a, chef-uniques-a, mig-a. Archivées aujourd'hui : voir FENETRES.md.
- M3 : silencieux depuis ~18:00Z ; SYNC …87cw et …fn7d non lues ; zone LN libérée pour ln-ordre (36).
