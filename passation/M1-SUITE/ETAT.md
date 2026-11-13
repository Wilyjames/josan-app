# ÉTAT — 13.11 14:54Z : M1 S ARRÊTE (plus d usage). TOUT est à A.

## FIN DE M1 (14:54Z)
- Ordre du propriétaire : le compte M1 n a plus d usage ; tout passe à A, y compris les 6 fenêtres encore sur M1.
- Ordre « fiche + PASSÉ à A + arrêt » envoyé à 14:54Z à : M2.chef-37, M1.liaison-m3, M1.a3-sql, M2.s-noms37, M2.s-droits37, M2.chef-serveur-2.
- A CLONE CES 6 sur son compte (RELANCE.md, PROMPT TYPE), en commençant par chef-37 (suite du 37 puis GO). Si la limite de 15 bloque : archive d abord des fenêtres finies chez A.
- PROD : M1 ne peut plus exécuter. Le propriétaire doit mettre dans l environnement de A les variables (NOMS seulement) SUPABASE_ACCESS_TOKEN, CLOUDFLARE_API_TOKEN, VITE_SUPABASE_URL_PRODUKTION, VITE_SUPABASE_KEY_PRODUKTION, VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_KEY_STAGING. Gestes du GO : section TRAIN 37 ci-dessous.
- Déjà archivées après leur PASSÉ : synchro, a2-droits, s-lib37, allumage, ba-22, a3-lib, nav37, nav37b, ba-18, a2-durch, s-wagons37b, s-maplan37, A.mig, ba-24, a2-ma.

# ÉTAT — 13.11 13:51Z (M4, coordinateur en chef à la place de M1 depuis 13:46Z)

## NOUVEAU (M4)
- 17:01Z M4 : TRAIN 37 EN PROD 16:35Z @3bba51ba4b (FILE-37 v11 24/24 ; sondes OK, 3 écarts ACL = attendu faux, confirmé A.mig). 432610 (GF) posée staging+prod. HOTFIX « Heute zuerst » (bilan du soir) EN PROD 16:56Z @ac4659d5b8 = coord/train-ecrans-5. RÈGLE propriétaire : contrôle visuel CSS (captures 390/1440, clair/sombre) AVANT tout allumage. Clés storno/komm/postfach EIN au staging seulement ; vorwarnen, 312 en attente. RÈGLE propriétaire : exception ArbZG ≤ 4 jours de suite (hotfix GF). En cours : hotfix GF (s-wagons37b), lohn ohne Pause (89ea3c3950, BON attendu), ln-css (fenêtre neuve), 38 (ba-24, a/train38 sur 3bba).
- 15:55Z : OK propriétaire pour l'allumage après prod 37 (12 clés, postfach:domaenen, 315) ET josan.vorwarnen. M4 exécute staging puis prod après err24 propre. Ordres « tout maintenant » envoyés (a3-lib, smart-ki→a2-durch, s-droits37, a2-droits, s-noms37 C6, allumage PROGRAMME, ba-24 ORDRE-38 complet + files de jetons, M3).
- 15:42Z : HOTFIX KW47 écrit staging puis prod (7 Kasten / 15 Schichten / 47 affectations ; 2 Main KORIDOR 12 h à saisir après exception GF ; Plan senden au planificateur).
- 15:43Z : chef-37 jumelle a repris à 15:25Z (ancienne archivée). Tête 43b68e8528. Verdict (C) : A2-gestes-03 sort du 37, part au 38. GO estimé 16:30–16:45Z.
- 15:50Z : 38 : a2-gestes → s-noms37, permis v4 → s-droits37 ; renfort t03 v2 : a3-sql + chef-serveur-2 ; jetons src/lib backup.js/kvEigen.js après prod 37 (collision gf38 sur backup.js).
- 14:24Z : err24 prod 1 h propre (info seulement). 95 anciennes fenêtres du compte M4 archivées ; 14 jumelles créées (FENETRES-M4.md). PASSÉ reçus : a2-droits, synchro, ba-24, s-lib37, s-maplan37, allumage, ba-22, a2-durch, A.mig, a3-lib, s-wagons37b, a2-ma, nav37 ; reprises faites sauf nav37 (en cours), nav37b et chef-37 (après le GO).
- 14:24Z : chef-37 tête 656f5a40ce. M4 tranche : garder 206423872a (it 07 au 38), garder abri.mjs, OUI répartition lots 009-024 (s-lib37, a2-droits, s-maplan37, a3-lib). OUI ba-22 registre b1. GO 37 attendu ~15:00Z.
- 13:46Z : passation M1 → M4 (ordre du propriétaire). INFO aux 23 adresses. Prod lue @5e92b454df, index-OgM5kDJN.js, err24 propre, 6 variables présentes (noms seulement).
- 13:50Z : josan.arbzg_tor = "aus" en staging PUIS en prod (OK du propriétaire « OK éteins arbzg »). Sondes ein→aus. planung:arbzg_streng reste "an". err24 à 14:05Z.

(Suite : l'état de M1 à 13:45Z.)


## PROD
- coord/train-ecrans-5 @5e92b454df (prod 36 + hotfix vorwarnung n°1 1f28c6c796 et n°2 5e92b454df). Bundle index-OgM5kDJN.js sur josan-cockpit.de. Anon 401.
- Clés app_config (key='read_from', jsonb) vérifiées par sonde à 12:41Z :
  - josan.vorwarnen = "aus" (éteinte après le « carnage » du matin ; banc v5 25/25 VERT ; capture envoyée au propriétaire ; RALLUMER seulement avec son OK explicite, après la prod du 37).
  - josan.woher, zustaendig, handeln, deutsch_zuerst, lernen = "ein" — PROUVÉES par banc de rendu nav (lot2 9/9 @56ccc6a8b4 ; lernen 7/7 @0928b41d5c).
  - josan.arbzg_tor = "ein" — ROUGE D'AFFICHAGE PROUVÉ (nav37 ozo8, 13:29Z) : sous EIN, .nwahl-refus (styles.js l.14303-14305, max-width:min(22rem,80vw)) élargit les lignes « Gemeldet als » du Kasten jusqu'à 416 px à 390 px d'écran (sous AUS : 369 px, tient). À ÉTEINDRE : `update public.app_config set value = jsonb_set(value,'{josan.arbzg_tor}','"aus"'::jsonb) where key='read_from' returning value->>'josan.arbzg_tor'` (staging puis prod). BLOQUÉ par le classifieur : demandé au propriétaire « OK éteins arbzg » à 13:29Z, PAS ENCORE REÇU. Sous AUS, T37 refuse toujours au dépôt (toast). planung:arbzg_streng = "an".
- Express LN papier (lnp3 @b3824e2021) et rech (@7f1140d7fa, rechnung.register_v5 livré AUS) : à déployer APRÈS la prod du 37, mergés sur le sha prod du 37.

## TRAIN 37 — EN COURS (chef M2.chef-37, session_013TyqLFSr3s7xKQTvLcAH8N)
- Tête candidate a/train37-1113 @0028fc5edb (13:42Z : e40a + bloc FAKTEN idempotenz de wocheArchivieren, sans code ; ②bis vert, gate-sweep 40/40, build 140 ; suite entière RELANCÉE sur 0028 en lots JSON de 300, 7265 fichiers comptés un par un, fin ~14:50Z). Historique : e40a89899d (= 3d15475f77 + registre gate-sweep problemMelden remis à l'état d'avant T03 v2 ; gate-sweep 40/40 ; kette 2 portes OK ; build 140).
- FILE-37 v11 : OUI A.mig (migrations inchangées depuis 3d15). A.mig pose les migrations au GO (staging puis prod).
- Suite entière sur e40a en 3 tranches parallèles (2422/2422/2421 fichiers), délai 100 min → fin au plus tard 13:48Z. Si coupée : rejeu en lots JSON de 300 séquentiels sous le piège ; compte prévus/joués par nom.
- Rouges acceptés : design.klassen-existieren (même message sur 5e92 ; vient du hotfix, corrigé au 38 @979084b845), sceaux-morts ② (préexistant). Rouges de charge verts seuls : papierkorb, waechter-bank-parameter, verlauf-maske-grenze, p2.phasec-rendu. ~10 autres à rejouer seuls à la fin (tête ET 5e92).
- kontrollen ②bis (wocheArchivieren#IDEMPOTENCE) : VERT sur 5e92 tel quel, ROUGE sur e40a ET sur 5e92 + gate-sweep régénéré (défaut latent révélé). DÉCISION 13:38Z : (b) chef-37 écrit le bloc FAKTEN idempotenz de wocheArchivieren (comportement RÉEL, sans changer le code, sauf vrai défaut → BLOQUÉ), commit, kette, gate-sweep 40/40, ②bis vert, lecteurs rejoués. Limite 30 min (point à 14:05Z).
- GO attendu de chef-37 avec : sha, compte prévus/joués par tranche, md5 des rouges acceptés.
- Au GO (M1 ou successeur, depuis /home/user/wt-maj ou un worktree propre de la tête) : vérifier ancêtres (5e92b454df) ; App.jsx 22520 lignes ; A.mig pose FILE-37 v11 staging puis prod ; npm run build (≤ 140 assets) ; npm run deploy:staging (réessai si le proxy refuse Cloudflare) ; err24 staging ; npm run deploy ; curl des URL (nouveau index-*.js) ; rest.mjs + anon-profiles.mjs prod = 401 ; push HEAD:coord/train-ecrans-5 ; `rm -rf "${PWD:?}/dist"` ; registre/jetons.md ligne PROD ; donner le sha à TOUTES les fenêtres et à liaison-m3 ; err24 15 min après.
- Prod visée : ~15:05Z.

## APRÈS LA PROD DU 37
1. LOT d'allumage (m1/allumage-1113, docs/ALLUMAGE-37/LOT-NACH-PROD-37.sql @4e70744cd3 et suivants) : staging d'abord, règle DÉJÀ (si la sonde ① montre la valeur, retirer la clé du ② ET du ④). 13 clés : ma:plan_nur_echter_storno=an (307), komm:anfragen_nur_mit_recht=an (326, classe C), smart.zwilling_woche=an, smart.ma_pastille=ein, josan.ma_heute=ein, smart.morgen_abend=ein, smart.kette_kompass=an, smart.vorschau_kette=an, smart.staffelstab_lage=ein, smart.radar_lage=ein, smart.ziele_44=ein, smart.dauerauftrag_server=ein (josan.lernen DÉJÀ). Puis LOT-2 ⑦ postfach:domaenen=an (334, banc 7/7 vert). 315 : banc chez nav37, migrations 432390/432400 posées au 37 requises. C6 : hors lot (preuves s-lohn04 + wagon É1 absentes).
2. josan.vorwarnen : seulement avec l'OK du propriétaire.
3. Express lnp3 + rech.
4. Perf : trigger « Secours perf 13:35Z chef-serveur-2 » (trig_01EEEUHChuv6C7n2dMYRRYR3).

## TRAIN 38 (chef M1.ba-24, session_013TyqLHU24LEeJ1hyuwTxhZ)
- Base : e40a (merges à blanc 34/35 propres). Wagons notables : .jv-namen @979084b845 ; nuit ArbZG a2-plan @b471f973cb (jetons src/lib n°9 et n°10 OUI s-lib37 ; App.jsx l.607 + l.8538 au tour de ba-24, AUS planung:arbzg_nacht) ; fiche 334 @21fe827a2e (wagon 35) ; wagon 36 URGENT « Gemeldet als » 390 px (s-wagons37b, CSS refonte @544c… + jeton styles.js S1 pour .nwahl-refus, 1 ligne remplacée) : vert seulement si AUS ET EIN tiennent dans 390 px — puis rallumer josan.arbzg_tor après sa prod ; a2-durch min4 (jeton src/lib n°11) : NON de s-lib37 deux fois (ligne insérée, puis appel glocke en commentaire l.728) → à corriger, banc « la cloche part sous EIN » exigé ; T07 ba-22 (nav 505 chez nav37b) ; b1 ⑥ ba-22 migration 432580 (OUI A.mig ; 431160 posée nulle part, vérifié) ; W1 app37 @c591f91d18 : 3 rouges neufs, ne monte pas.
- File du jeton App.jsx : rech → ba-24 (T4-02 + FAUTE-14, 2 remplacements) → gf38 → app37 W2.
- Migrations 38 : 432530, 432540, 432560, 432570, 432580 (A.mig).

## M3 (son propre compte ; via M1.liaison-m3, session_013TyqLFA3WcTu7QKv1Y4a5n)
- Attend le sha prod du 37 pour merges + 4 bis : lnp3, rech, tuto37 (archivée), app37, gf38.
- rech : incident navigateur n°1 compté (p033/p068, piège 0 octet).

## LOGO
- JC Aurore déjà en prod web (5c0d490e0d). Reste : le propriétaire recompile l'exe 1.0.1 et l'APK vc3 au bureau (fiche scratchpad LOGO-AURORE-AU-BUREAU.md, aussi desktop/LOGO-1112-AUF-DEM-PC.md), envoie les 2 fichiers ; on contrôle la signature, on met en ligne, on teste.

## T18
- Fiche T18 @cfe7a65093 : à remettre au propriétaire après la prod du 38.
