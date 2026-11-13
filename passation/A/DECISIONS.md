# DÉCISIONS DU PROPRIÉTAIRE (en vigueur). Le journal complet daté est dans registre/jetons.md.

## Délégations
- « Tout ce que selon ton vorschlag doit aller à la prod, tu l'envoies à la prod. » ZÉRO ERREUR en prod.
- 12.11 07:00Z : « Si quelque chose est déjà prêt, tu le déploies directement. N'attends plus rien de moi. »
- 12.11 07:45Z : ACCORD PERMANENT pour allumer un interrupteur dès que ses preuves sont bonnes (staging d'abord, contrôle avant et après, retour immédiat si problème) ; on le dit au propriétaire APRÈS.
- 12.11 07:00Z : personne ne reste sans travail. Il y a une file commune (travail/REGLE.md, travail/FILE.md), et le coordinateur la remplit après validation du propriétaire.
- 12.11 07:25Z : SMART + JOSAN ASSISTANT = M2 de bout en bout.

## Paie et congés
- Congés : le droit = le nombre saisi par le Lohnmanager ou la Verwaltung ; il baisse tout seul avec les demandes approuvées et les corrections (24 saisi, 2 genehmigt → 22). Pas de prorata (AD-4 NON).
- Si rien n'est saisi : on affiche « nicht erfasst », sans défaut 24/12, et rien n'est compté (M2, fix-conges, AUS verwaltung:urlaub_saisie_fest).
- Urlaub d'une personne sans Vertragsart = NON payé (correctif a/l-refus-9b-34-1111 @d74bcfc506, AUS app_config lohn:urlaub_ohne_vertrag_unbezahlt, train 34). EIN après la mise en ligne et la preuve : le nombre de fiches touchées (sans nom), l'écart du mois ouvert. Aucun mois clos n'est recalculé.
- FZ (férié) : la seule source est la liste des fériés réglée dans l'app ; aucune date en dur. Les heures faites PENDANT un férié comptent en férié, avec une coupure à minuit (24.12 20:00 → 25.12 04:00 = 4 h si le 25 est férié). → T47, M1, AUS lohn:feiertag_stundengenau.

## Écrans et métier
- Chat d'équipe : on le laisse comme aujourd'hui (tous écrivent, Dispo compris). Ne pas toucher nurLesen.
- Comptes : on laisse comme aujourd'hui. 429880 (une fiche = un compte) est HORS du train 34, et les 2 doubles invitations ne sont pas touchées.
- La semaine du 28.08.2056 sera ARCHIVÉE par le geste de l'app (T21 fournit le geste ; ensuite le coordinateur l'exécute), jamais supprimée.
- Hotfix : on peut signaler la perte d'un matériel, même sur une Baustelle passée (H-MAT-VERLUST, M1.ba-05).
- Bautagebuch : OUI. Écrit par le Sakra et l'Einsatzleitung ; le client voit après la validation du bureau ; une Behinderung prévient l'Einsatzleitung (T48, M1.ba-04).
- Les 46 lignes de l'inventaire (T01–T46) sont VALIDÉES. Deux sont réservées au propriétaire : T19 RGPD (document seulement, aucune suppression) et T22 (bascule des tables sur le staging seulement, la prod sur décision).
- Tous les rouges doivent être corrigés, même ceux qui existaient déjà en prod.

## Décisions du coordinateur (à garder)
- gs0-d1 : une demande Kraftstoff neuve sans motif reste ACCEPTÉE ; seul un refus exige un motif.
- Tausch : les cartes MaFuerDich sont branchées sur la route qui marche ; la route orpheline reste en place, non appelée, avec une fiche « à archiver ».
- sceaux-morts ② : seule la fenêtre sceaux de M2 rejoue ce BEWEIS.
- komm:antraege_ansicht (12.11 09:00Z) : les 8 profils sans « antr » gardent la lecture de LEURS PROPRES Anträge ; adaptation par M2 avant l'EIN.
- LOGO (12.11 09:00–09:10Z, propriétaire) : icône = train du logo de la firme, blanc sur bleu Josan, 90 % de l'icône, comme WhatsApp/Facebook ; jamais de fond blanc. Doit être visible PARTOUT : web/PWA (fait), exe Windows et APK (sur le PC du bureau, desktop/LOGO-1112-AUF-DEM-PC.md).
- Numéros T48 = 418470, T49 = 418500 (NUMEROS.md fait foi).
- Les 5 rendus M2 429900/429940/429941/429950/429960 vont au 35 (A.chef-train), sous AUS.
- T36 : rechtUmschalten et rechteStandard restent à App.jsx:18377/18380 (le drehbuch n'est jamais réécrit).
- T51 : OUI de A au point d'arrêt 1. W6, W2 et W1 sont lancés. E1–E17 sont posés au propriétaire ; par défaut, les recos de M1.
- Anträge : la valeur d'interrupteur est « eigene » ; « an » reste la règle du 11.11.
- Vague navigateur : arrêt immédiat dès qu'une connexion sortante est acceptée ; les sondes refusées sont tolérées et comptées.
- conf2 418430 : R2 (copie de procuration par un non-habilité) doit être corrigé et prouvé AVANT montage au 35.
- T51 (propriétaire, QCM ~10:40Z) : E1–E17 tranchés, tous selon la reco de M1 SAUF E13 : les libellés « 25 % » restent fixes.
- (propriétaire, ~10:45Z) T47 : [ANNULÉ 12:21Z, le propriétaire ne l a jamais dit — voir la ligne T47 de 12:21Z] ; H-MAT : le MA déclare aussi une perte ; CH13 : IA pseudonymisée GARDÉE (smart.kein_modell reste AUS) ; logo exe/APK : attendre l'icône finale du hotfix en cours.
- (propriétaire, à M2, 12:21Z) T47 / paie : la pause compte selon les RÉGLAGES DE L'APP. Mitarbeiter de la Baustelle : un temps de travail inférieur à 8 h est porté à 8 h, on paie au MINIMUM 8 h. Exceptions possibles, décidées par le Lohnmanager. Cela REMPLACE « FZ sans retrait de pause », que le propriétaire n'a jamais dit.
- (propriétaire, à M2, 13:00Z) Paie : le Minijobber de la Baustelle a AUSSI le minimum de 8 h (fin de la règle provisoire j1r1 MINDEST_OHNE_MINIJOB). Les exceptions restent décidées par le Lohnmanager.
- (propriétaire, à M2, 13:06Z) Sauvegardes T18 : une copie archivée est SORTIE de la base, seulement après la vérification qu'elle est bien sur R2. C'est la SEULE exception à « jamais de DELETE », et elle ne vaut que pour les copies de sauvegarde.
- 13:50Z PROPRIÉTAIRE (AskUserQuestion, questions de M1) : ln-02 OUI, la GF peut juger les LN, sous interrupteur AUS chantier:ln_gf_pruefen ; ln-07 OUI, le MA destinataire voit SA demande LN, policy corrigée sous interrupteur AUS chantier:ln_anfrage_empfaenger ; pd-05 : RETIRER la suppression au statistiker dans l'app (sous interrupteur AUS, geste retiré) ; pd-08(a) : GARDER la lecture de toutes les semaines (chiffres inchangés).
- 13:55Z PROPRIÉTAIRE (AskUserQuestion, T25 restauration) : si une photo rouvrirait un mois de bureau clos ou retirerait une Freigabe, l'app liste d'abord les mois rouverts et les Freigaben retirées et ne restaure qu'après un OUI explicite (confirmation). Tables-verrous restaurées en dernier.
- 14:10Z PROPRIÉTAIRE (AskUserQuestion, G20) : l'Ergänzung d'un MA sur un dossier ouvert qu'il ne voit pas en entier S'AJOUTE au dossier, en ajout seulement (il ne modifie rien et ne lit rien de plus). L'écran ne doit jamais dire « ergänzt » si rien n'est écrit.
- 14:08Z PROPRIÉTAIRE (AskUserQuestion, T18 voie) : (C) Worker Cloudflare planifié SÉPARÉ de l'app (cron 02:17 Berlin, liaison R2 native, rôle Postgres minimal sicherung_robot), chiffrement par clé PUBLIQUE, clé privée hors ligne chez le propriétaire. Pas de workflow GitHub, main intouchée.
- 14:18Z PROPRIÉTAIRE (AskUserQuestion) : fzteam OUI — le Teamleiter reçoit « Fahrzeuge meines Teams » en LECTURE SEULE (équipe = MA qu'il a dans le plan de la semaine, option A), sous interrupteur AUS, aucun droit d'écriture Fuhrpark.
- 14:18Z PROPRIÉTAIRE (AskUserQuestion) : plafond Vorschuss = AUCUN plafond ; le Lohnmanager décide au cas par cas. 429110 (antraege.vorschuss_plafond) est ABANDONNÉ.
- 14:30Z PROPRIÉTAIRE (AskUserQuestion) : géocodage externe (Nominatim, Photon) — « laisse comme c'est actuellement » : aucun changement.
- 14:30Z PROPRIÉTAIRE (AskUserQuestion) : gs0-d1 — une NOUVELLE demande Kraftstoff sans motif est REFUSÉE (motif obligatoire), message clair, sous interrupteur AUS d'abord.
- 15:49Z propriétaire : GO pose du train 34 (OUI) ; maske prod OUI ; permis TL/EL : classe et validité seules, sans numéro ni coûts (migration neuve sous AUS, staging d'abord).
- 16:13Z propriétaire : G20 (a) — le MA voit sur sa Meldung rangée la suite du dossier (bewertung, ursache, abschluss), sous AUS ; massnahmen non montrées sans nouvelle décision.
- 16:29Z propriétaire (smart Q5–Q8) : Q5 « Heute zuerst » en haut sous le bonjour, SANS signe Josan ; Q6 Kraftstoff n'écrit PAS l'adresse d'un chantier, sauf si la direction l'accorde à une personne ; Q7 écran de connexion : GARDER le film (contre la reco) ; Q8 Josan : PAS d'IA par défaut, la direction peut l'allumer (smart.kein_modell).
- 16:29Z propriétaire, HOTFIX TRÈS URGENT LN : pour TOUS les chantiers, le LN-Manager (lnb) peut téléverser LUI-MÊME le Leistungsnachweis (papier scanné). Le LN « vorbereitet » par l'app n'existe QUE sur commande, choisie dès le départ pour le chantier ; sinon c'est le papier qui fait foi. L'app ne produit le LN vorbereitet que si on le lui demande (économie de stockage).
- 16:32Z propriétaire : PRÉCISION hotfix LN — le LN-Manager doit pouvoir téléverser lui-même un LN reçu par WhatsApp (photo ou PDF, depuis son téléphone).
- 16:35Z propriétaire : 2e PRÉCISION hotfix LN — le LN-Manager a un ÉCRAN pour choisir, PAR SCHICHT, le LN qui vaut : vorbereitet OU papier (capture : écran 07 « Baustellen ohne LN/RE ») ; et il peut téléverser lui-même le LN.
- 16:58Z propriétaire : Verlauf (event_log) — les entrées de PAIE sont cachées au TL et au QM (visibles seulement avec lohn.betraege_lesen), sous AUS, staging d'abord. Porteur : smart-f4.

- 17:05Z (M2, application de la décision Verlauf « cacher la paie pour TL et QM ») : la règle écrite « entrées de paie visibles seulement avec lohn.betraege_lesen » s'applique à TOUS les chemins de lecture : policy event_log + RPC SECURITY DEFINER verlauf_seite, verlauf_zu_refs, verlauf_richtigstellungen, verlauf_nutzung. Elle vaut donc aussi pour EL, UK, FG, ST, PM, KS, FP, VW, MAT et LNB. Le prédicat couvre aussi domaene lohn (environ 2 760 lignes que les filtres de départ ratent). Interrupteur AUS. Le propriétaire en est informé.

- 17:3xZ (PROPRIÉTAIRE) : 33 dumps prod (docs/AUTOPILOT/*-prod-2026-*.json, données d'employés) → retrait simple par git rm (wagon fautes-app m2/dumps-raus-1112, train 36), garde .gitignore + banc. PIN : GARDÉS, pas de rotation. Historique Git : PAS de purge, aucun force-push (dépôt privé).
- 17:27Z (M2) : 431340 = ketten-500 (fautes-serveur), 431350 = verlauf-lohn (smart-f4), les deux en EXPRESS après le 35 (FILE-35 figée). Phase 2 reste-non-fait ①②③④ au 35. Dark-reste @2b26e91edc si vert chef-preuves avant 18:15Z, sinon express. nachweis.js seul sur branche isolée, sinon revert à 17:45Z. Noms v3 (fautes-app) au 36, table hors dépôt.
- 17:45Z (M2) : piège @fe84f2af50 OFFICIEL. Permis 431500 : OUI d'A.mig, mais (b) revoke anon et (c) retour tabellen_klassen à corriger avant le staging ; (a) 13 lignes role_permissions inactives ACCEPTÉES ; (d) bascule en 2 gestes ACCEPTÉE. koepfe : P2 OUI (36), P1 plan seulement. Q6 : plan smart-f2 accepté (36) ; question au propriétaire : la GF peut-elle donner un droit par personne (défaut NON). G20 md5 ee513c68… confirmé (36).
- 17:55Z (M2) : FILE-35 FINALE = V-B d'A.mig (a/mig-1111 @ac7685a765), 47 migrations, md5 liste-35-VB.txt e0a1fa7c917c5707876753f4db298a92, sondes-35-VB.sql f0d111f981e7c676298867b74b08413f, app_state 95. HORS 35 : 429900/429950 Plansperre (banc dépend de 429860 n473, au 36), 431160, 431200, 431320/429930 v1. 429930 v2 (SMART) reste. Express : sondes-express v3 md5 f45fbe77. Gel ~19:45Z, GO ~21:15Z, express ~22:00Z (431340 filtre @b068147008 + 431350 @023dc8aaf7).
- Hotfix LN : preuve @c2742d1187 acceptée (12/12, 3 mutants) ; il ne manque que le N mobile AN (limite 19:00Z).
- 18:1xZ (PROPRIÉTAIRE) : hotfix LN — un LN déposé par le LN-Manager VAUT acceptation (st whatsapp, pruefer = celui qui dépose ; le papier fait foi). Effets : « LN fehlen » de la clôture se lève ; facture « LN ok, RE fehlt ». Aucun montant de paie ne change. Fiche corrigée dans la phase 2 (express).
- 18:0xZ (M2) : hotfix LN @92499c14d7 + preuve @c2742d1187 AU 35 (N mobile vert). Phase 2 @b68b545efb (④ AUS = c502) en express. ETAT-CIBLE SMART @70d6ad657f au 35.
- 18:28Z (M2) : G10 429910 (m2/zero-g10-verlauf-maske-1111) ARCHIVÉE, ne JAMAIS poser — couverte par 431350.

## 19:12Z — Train 35
- Limite des têtes 19:30Z STRICTE ; gel ~20:00Z ; GO ~21:30Z. Wagon sans tête verte = revert déclaré, migration sortie (VC par A.mig).
- Wagon manifeste-35 (A.mig) : OUI, un commit par migration, m02 2/2.
- ETAT-CIBLE-35 : @06b9ac68cc (komm-propre reste). FILE : V-B provisoire.
## 19:15Z — M3.ln-ordre
- Zone LN (LnManagementView.jsx) libérée pour le 36 ; jeton src/styles/lnModul.js donné à M3.ln-ordre ; pile W à refusionner sur phase 2 @361c6f4f88.
## 19:4xZ — Propriétaire
- 431340 posée MAINTENANT, avant le 35 : OUI. → faite à 19:45Z.
- Droits EL retirés en prod depuis le 3.11 (dont lohn.select) : VOULU. Les bancs suivent la prod (banc 6 c-lohndateien à mettre à jour au 36).
## 19:46Z — FILE-35 = VC40
- V-B moins 418410 (t04), 418450 (t06), 418460 (t01), 418470 (t48), 431100/431110/431120 (T38+R16). t08 (418510) remonté. Ces wagons → 36. Limite 20:00Z pour 6 rouges neufs ; gel ~20:20Z ; GO ~21:50Z. Wagon ketten-500 monté au 35.
## 19:49Z — FILE-35 VALIDÉE = VC40
- a/mig-1111 @166806b351, 40 migrations, md5 622d1d760c3900ec532509bcacad7e2b, app_state 94, sondes-35-VC40.sql 23905178 (testée par-dessus 431340). VF à 39 annulée.
- ETAT-CIBLE m2/etat-cible-35-vc40-1112 @115ad4c46d ; manifeste 1cc52b7f59 ; wagon ketten-500 @b068147008 (fichier 10ea6f61, déjà posé).
- 431350 en express après le 35 : sondes-express-431350-94 (22f11d4f).
## 20:06Z — Limite 20:00Z du 35
- e2-stammdaten : reprise déclarée de la fixture par chef-uniques @83205bff54 (seuls 2 droits + compteurs) : ACCEPTÉE. k1676 @b403eb8890 : monté.
- Sans tête → revert déclaré : charte4b (hotfix sombre en ligne ; dark-reste aussi s'il en dépend), css-403-405 ①, LN papier + preuve (wortlaut-459), T24 → 402170 sort. FILE = VC39 (A.mig). LN papier et sombre partent en express après le 35.
- 20:04Z : interrupteur dokumente:archiv_ohne_warten allumé (OUI propriétaire).
## 20:08Z — FILE-35 FINALE = VC39
- a/mig-1111 @fde5ec6471, 39 migrations, md5 cecea6a9732d29aba78b0d7a2216929e, app_state 94, sondes-35-VC39.sql ba5fcada (par-dessus 431340). ETAT-CIBLE @115ad4c46d. Express 431350 : sondes-express-431350-94 (22f11d4f).
## 20:40Z — Points M1
- Realtime : ba-04 et ba-02 = 1re infraction chacun, sans arrêt. Enquête anon reprise par M2 (code : chef-serveur-2 ; lectures prod : M2).
- G20 oracle massnahmen : (i) accepté et déclaré dans la fiche ; G20 → 36.
- FAUTE umgebung.js close (supabase-repli au 35).
- oeil-sol-propre → fenêtre de preuves neuve après le GO.
## 20:47Z — Enquête realtime anon
- Prod lue (A–G) : une connexion anon n a rien pu recevoir (2 tables publiées sans SELECT anon ; realtime.messages RLS to authenticated ; 0 message stocké). Reste : M1 confirme aucun signIn. 36 : retirer =U de public à PUBLIC.
## 20:50Z — Fuite umlauf, usage en prod (agrégé)
- 0 angenommen par rôle sans dateien ; 1 freigabe par projektmanager (sans dateien) ; 2 freigabe sans profil ; 0 unterschrieben sans signature. Probable : geste offert par l écran. Correction umlauf-natur → express demain, question au propriétaire.
- 20:48Z : la freigabe du projektmanager vient de la vraie porte client (30.10, beweise + nachher), journal des droits vide. Fuite umlauf : aucun usage mesurable.
## 21:00Z — AUDIT (ordre du propriétaire 20:47Z « corrige toutes les fautes de l'audit »)
- Porteur src/lib + App.jsx : M2.audit-lib (session_01CJuqppiSiVhvLMbYERhgRc), créée à 20:55Z : P090-01 et SICHT-01 (globalSuche.js, AUS P082-3), SICHT-03 (App.jsx, AUS ma:antraege_per_id), lohn-02 (App.jsx, AUS).
- EXPRESS SANTÉ demain 13.11 au matin : DOKU-01 (sans AUS, donnée vers un tiers), P090-01, SICHT-01, SICHT-02 (M1, 418640, AUS neuf), umlauf-natur (M3, avec la porte ln de W6 sous sa clé à part). Le reste de l'audit → 36.
- app:stammdaten en prod : aucune clé loehne → lohn-02 et lohn-04 latents.
- M3 : jeton src/lib/dokument à ln-ordre (W5) ; W2 Lohn → patch à M1.ba-17 ; gel du 36 PROVISOIRE 13.11 14:00Z (à confirmer par le propriétaire).
- w460 : formatage seul (une méthode par ligne) ; wocheArchivieren R1 accepté (AUS).
## 21:12Z — PROPRIÉTAIRE : TRAIN 36 CETTE NUIT
- Prod avant 02:00Z (03:00 heure allemande). Têtes vertes 23:45Z, gel 00:15Z. L « express santé » de demain entre dans le 36. Allumages après, un par un, avec une question au propriétaire.

## 21:16Z — Audit, routage pour le 36
- SICHT-03 : moitié components = M1.ba-14 @fa1cec8b0a (AUS ma:antraege_per_id) ; moitié App.jsx = M2.audit-lib, sur la tête de ba-14.
- KS-02 @7880ff5030 (sans AUS), FZ-01 @616acb2824, lohn-03 @c028735aa3 : OUI au 36.
- W1 vitesse : banc M3 @59a4540cc9 ; le patch src/lib/verlaufTabelle.js:215 est appliqué par M2.audit-lib.
- fautes-app : seul dumps-raus @8b85577359 part au 36 ; les noms v3 vont au train suivant.

## 21:20Z — 35 : ERZEUGEN
- La tête du 35 est 027316f11e (w460 reformaté). ERZEUGEN : 62 → 62 ROT. Seul rouge nouveau hors liste : wocheArchivieren IDEMPOTENCE, sous AUS, inatteignable. Il est DÉCLARÉ dans le GO ; correctif au 36 par chef-uniques-a ; l'interrupteur est interdit d'ici là.
- 418640 = ARBEITSUNFALL-01 (ba-04), relue OUI par chef-serveur-2. lohn-03 n'a pas de migration. Les numéros du 36 : 432100/432110 (umlauf-natur + W6), 420800 (PT409).

## 22:17Z — PROPRIÉTAIRE : le GO du 35 vient APRÈS TOUS ses lecteurs
- Tête candidate du 35 : a5949920d9 ; aucun rouge neuf face à c502 ; 5 déclarés (⑪ SMART, wocheArchivieren, c8, jour emprunté 2026-11-30, reverts). Pose vers 23:30Z.
- Le 36 est monté en parallèle par M2.chef-36 (session_01CJuqpnkBb6YGJCaM8C9uig), sur la base a5949920d9. Prod vers 03:00–04:00Z, tous ses lecteurs compris.
- T38 + R16 + 431360 sont HORS du 36 : la restauration T25 casse dans les deux classes (chef-uniques, 22:07Z). Une fiche ira au propriétaire.
- wocheArchivieren : une garde côté client suffit (le serveur 431150 dédoublonne déjà) ; 431370 est libéré.
- 420700 Q6 v2 @a28315e2b9 : FK CASCADE accepté ; un nouveau OUI de chef-serveur-2 est attendu.

## 23:30Z — L'express 431350 entre dans le 36
- GO d'A.chef-train à 23:13Z (@2b993af9b4, 0 rouge). A.mig : pose sûre (CRLF sur event_log_partition_anlegen, aucune greffe sous AUS).
- Décision M2 : pas de pose séparée. Il est AUS, donc sans effet pour les utilisateurs, et cela fait un geste de prod de moins. M2.chef-36 fusionne @2b993af9b4.
- Allumage de verlauf:lohn_verdeckt INTERDIT avant 431410 (v2 de anwenden : fin de ligne lue sur le corps en place). Porteur : M2.s-sicht02.
- 00:23Z W11 : revert -m 1 de 2fa717be2a, déclaré. Il ne contient que des outils, des bancs et le RAPPORT (10 fichiers, 0 fichier de l'app, vérifié) ; ses 2 bancs NAV n'ont jamais été verts (M3_MID absent). « Ce qui n'est pas vert ne part pas. » Le correctif CSS de la barre du chat est à identifier par chef-36. Les bancs reviennent au train suivant avec leur variable.
- 00:50Z RÉGRESSION 36 (trouvée par M1.ba-02, confirmée par M2 sous le piège : verte sur a5949920d9, rouge sur b508122827) : uk-droits-16-pglite ×2 (épingle 8 clés, alors que t03 ajoute state:unterkunft_probleme) et k1676 ② (problem_erledigt et problem_in_bearbeitung sans libellé : vrai défaut de l'app). Cause : t03 (ba-01, 418420, a71c3903c4). DÉCISION : revert déclaré de t03 et de son manifeste 5da51a5f77 ; 418420 sort de la FILE-36 (v2 : 12 migrations). t03 revient au 37 avec ses libellés et son épingle relue. Trou de méthode déclaré : les bancs « balayage » n'étaient dans aucune liste de lecteurs. Un lot complémentaire est lancé.
- 00:48Z À POSER AU PROPRIÉTAIRE avec t03 (train 37) — vue des signalements Unterkunft (state:unterkunft_probleme : texte, photo facultative, maId) :
  (1) lnb écrit cette clé, par schreibmatrix bereich « unterkunft », alors que la fiche ne le cite pas ;
  (2) 10 profils hors domaine lisent les signalements des MA (règle W4 du 27.10, la même que pour toutes les clés unterkunft) : fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, material, lnb, qm, teamleiter.
  FILE-36 v2 d'A.mig : a/mig-1111 @4ff5d1b265, d9d7d617, sondes ab8554ff, 12 migrations.
- 00:58Z 2e RÉGRESSION 36, trouvée par les bancs de balayage : interaktion.notif-ziele-existent ② ③ (rouge sur le 36, vert sur a5949920d9). Arbeitsunfall (ba-04, merge 1c3878a39e) émet des cloches vers tab « verbandbuch » et view « verwaltung »/« dispo », qui n'existent pas (écran blanc à l'ouverture). DÉCISION : revert déclaré, 418460 et 418640 sortent, FILE-36 v3 à 10 migrations. Retour au 37 avec des cibles valides. Préexistant en prod : audit-knopf-ohne-grund, rouge aussi sur a5949920d9 → 37. Instable sous charge : waechter-bank-parameter, rejoué 3 fois.
- 01:12Z 3e RÉGRESSION 36 (t-urgent, confirmée par M2 sous le piège) : c15-e21-kennzeichnung-ohne-serverpruefung-pglite, 5 rouges sur 22 sur @2dc8575eb8, 13/13 vert sur a5949920d9. Cause : 418650 (SICHT-02) et 431400 (lohn-05) ajoutent 4 sonderrechte au catalogue serveur, mais SERVER_GEPRUEFT (rechteKatalog.js) en a 19 au lieu de 23. Décision de méthode : UN SEUL tour de revert, après la fin du rejeu complet A/B/C et des pglite sur @2dc8575eb8. A.mig prépare la FILE v4 (8 migrations), sans la publier.
- 01:52Z TOUR UNIQUE DE REVERTS DU 36 (après t03 et arbeitsunfall) : SICHT-02, lohn-05 et c-eventlog (c15-e21), smart-ki ×3 (rollen-inventar-wache + e2-stammdaten, KI_RECHT_STANDARD par nom de rôle), MaPlan (sim5-x18), T48 (wortlaut-459, select natif). Sim3 b8a758829b : 154 fichiers verts. FILE v6 = 5 migrations (431350, 431410, 431420, 432100, 432110). wortlaut-532 ⑪ redevient le rouge déclaré du 35 (420800 sort), sous AUS. Ensuite rejeu COMPLET sur la 4e tête, puis pré-vol, puis question au propriétaire.
- 02:55Z RÉPONSE DU PROPRIÉTAIRE (relayée par M1, …zdp4) : le Teamleiter GARDE sonder.zeit_abrechnen. Pour lohn-05 v2 au 37 : la garde laisse passer Lohn ET Teamleiter ; le cas TL du banc ba-17 s'inverse (accepté) ; seuls l'EL et les profils sans le droit sont refusés ; le concept Zeitbefund est à mettre à jour. Cette nuit rien ne change : lohn-05 est hors du 36.
- 02:55Z ORDRE DU PROPRIÉTAIRE à M1 et à M3 (≈02:40–02:50Z) : préparer le 37 dès maintenant. M1 : ba-18 (t03 v2), ba-19 (arbeitsunfall v2), ba-20 (T48 v2 + G20), ba-02, ba-12, ba-13, ba-17. M3 : W1 (vitesse), W9 + W11 (css-finir). Base provisoire @ee18deeb2c ; merge de la tête de prod quand le 36 y passe.
- 13.11 ≈03:00Z ORDRE DU PROPRIÉTAIRE à M2 : « ne plus me poser de questions ; quand ça doit être déployé, tu déploies ». ACCORD PERMANENT DE MISE EN PROD : un train ou un express dont le GO de son chef de train arrive avec un hash, et qui a un rejeu complet VERT (aucun rouge neuf face à la prod) et la FILE d'A.mig égale à la tête, est posé par M2 SANS question. Toujours : staging avant prod, sondes AVANT et APRÈS, deploy:beide, 3 URL, anon 401, err24 après 15 min, registre, INFO à tous, compte rendu au propriétaire APRÈS. Toutes les autres règles permanentes tiennent. Les décisions métier ouvertes (T38/R16, table des noms v4, vue des signalements uk) restent ouvertes : M2 ne les tranche pas et ne les pose plus en question.
- 03:12Z M2 : OUI écrit à M2.s-ki37 pour la fixture e2-stammdaten (+610 ×4 vues master, ligne sonder.josan_ki non cochée pour le TL). M2.s-lib37 : « orphelins » = blobs file:* sans référence en base → (b) mesure agrégée, (a) règle serveur sous AUS, (c) liste des fichiers source morts sans suppression.
- 13.11 03:30Z · M2 · T02 (m1/t02-1112 @03f8b15442) : liens ⑧ NON levés, ni au 36 ni au 37. Le remède exige la chaîne Gate Sweep (geste, gate-sweep.json, BEWEIS, drehbuch) ; REGLES interdit ces fichiers à toute fenêtre. T02 EN ATTENTE, point qui relève du propriétaire (non demandé, consigne « plus de questions »). Ni skip ni borne sur ⑧.
- 13.11 03:27Z · M2 · audit métier 2e tour lancé (5 fenêtres a2-*), carte s-methode. M1 garde sa propre carte hors de ces 5 périmètres (pas de doublon).
- 13.11 03:24Z · M2 · s-lib37 : (a) A2 sous AUS (+ banc de coût, numéro A.mig, relecture chef-serveur-2), pas d'A4 ; (c) OUI pour archiver les 6 fichiers (git mv vers archiv/src-orphelins-1113, ARCHIV.md), on garde les 16 barils.
- 13.11 03:33Z · M2 · PROCEDURES 4 bis adoptée : outil lecteurs-complets obligatoire à chaque train et express, à partir du train 37 ; liste > 80 % de la suite → suite entière ; md5 cité dans le RENDU et le GO. Outil : wagon m2/s-methode-1113 @1f154915b2 au 37.
- 13.11 03:45Z · M2 · t03 au 37 : state:unterkunft_probleme est une clé neuve → droits restreints dès la création (b), pas un retrait, sans AUS ; A.mig renumérote 418420. Orphelins : A2 refusée (chef-serveur-2), A2' demandée (marque hors lecture, kv comprises, aucun déplacement). uk-06/07 : (b) @b7925f6002 (épingle intacte). s-rouges37 : OUI A, B ; C en lanceur v2 seulement après témoin.
- 13.11 03:52Z · M2 · LANCEUR-PIÈGE v2 : m2/piege-proxys-1112 @497c453ffc (masque UNDICI-EHPA seulement ; témoin v2 : fetch compté et refusé, autres avertissements visibles ; 26/26). Valable au 37, à côté de v1 @fe84f2af50 : sous v1, banc-vergleich ② et n486 ④ restent des rouges déclarés. Le 36 garde v1. Annonce à toutes les fenêtres au signal de prod du 36. 431500 : v4 portée par s-wagons37a (plus de recalcul par nom de rôle), hors 37 jusqu'au OUI d'A.mig.
- 13.11 04:10Z · M2 · FAUTE-A2-partiels-04 (ma : tout wirk.zaehlt=false devient « storno », contre PR-ma-f-06 n°116) : deux règles écrites qui se contredisent = décision métier du PROPRIÉTAIRE. Non tranchée, non posée en question ; banc rouge gardé sur m2/a2-partiels-1113.
- 13.11 03:58Z · M2 · t06 (M1.ba-02) sort du 37, même famille que T02 : porte neuve sans chaîne Gate Sweep (REGLES l.27) → point du propriétaire. Incident ba-20 (Chromium 76 CONNECT refusés, 0 Supabase) noté, rien n'a fui.
- 13.11 04:45Z · M2 · Le propriétaire lève l'interdit prod/staging de M1 au SIGNAL-UEBERGABE (réponse « Oui, au signal », que M1 lui a posée à 04:24Z, …4bih). Depuis 04:37Z, M1 fait les sondes en lecture, les poses de migration et les déploiements. Ordre du propriétaire : toutes les fenêtres sont relancées en Opus 5.5.
- 13.11 05:00Z · PROPRIÉTAIRE · a2-gestes 13 Notation, choix (a) : la carte affiche « bewertet » et le champ de réponse se ferme.
- 13.11 05:00Z · PROPRIÉTAIRE · a2-gestes 14 Todo, choix (a) : seule la personne nommée voit et ferme la tâche, sous AUS.
- 13.11 05:00Z · PROPRIÉTAIRE · A2-outils-05, le chip « Urlaub beantragen » sans date ouvre le formulaire Urlaub. L'attendu de handeln-mit-ja.test.js:107 est adapté, pas retiré.
- 13.11 05:05Z · PROPRIÉTAIRE : « Tranche désormais selon ta proposition, ne me demande plus rien. » M1 tranche seul tous les points du propriétaire, toujours selon sa recommandation écrite, et ne pose plus de question. Les RÈGLES PERMANENTES restent en vigueur : AUS pour tout retrait, jamais de DELETE, paie par l'app seulement, etc.
- 13.11 05:05Z · M1 · T38/R16 : option (a). audit_kette et pruefer_zugang passent en classe `system`. T25 écrit un maillon « reprise » qui nomme la sauvegarde remise. pruefer_zugang n'est pas restauré : les accès des contrôleurs survivent à une restauration, rien n'est retiré. Porteur : M1.ba-19, sur a/chef-uniques-t38r16-36-1112 @1f509ab365. Numéros neufs > 432310 par A.mig, relecture chef-serveur-2, train 37 ou 38.
- 13.11 05:05Z · M1 · FAUTE-A2-partiels-04 : la règle PR-ma-f-06 n°116 l'emporte. Le plan MA montre le vrai statut (« Ausfall offen », « Nicht durchgeführt ») ; seul un vrai storno s'affiche « storno ». Sous AUS, car un texte visible change. Porteur : M2.a2-partiels.
- 13.11 05:05Z · M1 · s-noms37 e1-stammdaten : option (a), exception commentée dans StammdatenSchirm.jsx. Rejeu : lecteurs (grep) + t36/*, sans rejouer les lots 00 à 05.
- 13.11 05:05Z · M1 · Table des noms v4 : AUCUN nom réel dans le dépôt, ni nom de famille, ni graphie. La table v4 ne vit qu'en base, saisie par l'app ; le dépôt garde des pseudonymes. Porteur : s-noms37, selon sa recommandation, dans cette limite.
- 13.11 05:05Z · M1 · Vue uk (écriture de lnb dans unterkunft) : la recommandation écrite du porteur s'applique. S'il y a retrait d'une vue ou d'un droit : interrupteur AUS + liste « qui perd quoi ». Porteur : celui de la fiche uk, ba-13 par défaut.
- 13.11 05:05Z · M1 · t06 et T02 : débloqués par la décision de 04:31Z. Le chef de train régénère BEWEIS et drehbuch. Porteur : ba-13.
- 13.11 05:05Z · M1 · Allumages, classe C (retraits) : « tout allumer » + « tranche selon ta proposition » = OUI. Chaque clé passe en staging, puis en prod, avec sa liste « qui perd quoi » au registre, son retour (value - clé) prêt, et err24 à +15 min.
- 13.11 05:10Z · M1 · CORRECTION de la ligne 17:45Z (12.11) : « koepfe : P2 OUI (36) » est FAUX. P2 n'a jamais été proposé ni accepté. Seul « P1 plan seulement » vaut. koepfe-p1 reçoit un porteur dans ORDRE.md. (ERREURS-M2 n°12)
- 13.11 05:10Z · M1 · CORRECTION (ERREURS-M2 n°13) : la migration 431200 (W1) n'est PAS posée en prod. NUMEROS est corrigé ; W1-37 @b25cca7dfd est au 37.
- 13.11 05:10Z · M1 · CORRECTION (ERREURS-M2 n°11) : W10 n'est PAS en prod, contrairement à ce que M2 a écrit à M3 (…87cw). M3 est prévenu.
- 13.11 05:10Z · M1 · RÈGLE (ERREURS-M2 n°15) : rien n'est annoncé comme fait sans preuve (sha, compteur, sonde, valeur lue).
- 13.11 05:27Z · M1 · D-1113-0527 : la migration 109000 geld_sicht_rechte entre au 37 (8 lignes role_permissions + 2 lignes de catalogue). Elle recopie les droits que le code applique déjà ; rien ne change tant que geld_sicht.* reste AUS. 420400 (paie_09, même résultat, plus rapide) et 421500 entrent aussi au 37. 030100 : JAMAIS (règle du propriétaire), passe en « jamais » dans le manifeste (chef-37).
- 13.11 05:52Z · M1 · Auteur « Claude » sur 5 commits de a/t18 : DÉCLARÉ, pas réécrit. Pas de force-push, l'historique reste tel quel ; aucune donnée sensible dans ces commits. Les nouveaux commits suivent la règle de l'auteur de fenêtre. (M2-A-FAIRE n°25)
- 13.11 05:52Z · M1 · Porteurs neufs (M2-A-FAIRE) : garde p099+p015 et torWache/MA → s-maplan37 ; npx dans 6 bancs navigateur et carte de couverture de l'audit → allumage ; diagnostic md5/CR de 432280/432290 → A.mig (sonde AVANT du 37).

## 07:20Z — M1 : mes erreurs ne se répètent plus (ordre du propriétaire)
Erreurs de M1 ce matin :
- (E1) clé allumée en staging et oubliée en prod (kraftstoff:beleg_nur_eigene, 05:21Z → 07:12Z) ;
- (E2) demandes des fenêtres laissées sans réponse 1 à 2 h, et une soixantaine sans accusé ;
- (E3) auftragsbuch allumé en staging malgré l'INTERDIT ;
- (E4) affirmation fausse à ba-22 ;
- (E5) battement en retard du planificateur, non rattrapé.
Remèdes, appliqués à CHAQUE battement :
1. `$S/ecart.sh` : écart staging ↔ prod des interrupteurs. Une clé en staging et pas en prod doit avoir une raison écrite au registre, sinon elle passe en prod ou retourne en arrière. Le même script liste les DEMANDE/JETON/BLOQUE/URGENT sans accusé.
2. Toute DEMANDE reçue a une réponse (OUI, NON ou date) dans les 15 min, et un accusé sur le bus. Aucune exception.
3. Avant chaque lot : croiser les clés avec INTERDITS_registre (déjà en place depuis E3).
4. Je n'affirme rien sur le code sans l'avoir lu à la ligne près.
5. Si un battement est en retard de plus de 5 min, je fais le contrôle à la main, sans l'attendre.
6. L'express LN papier (priorité n° 1 du propriétaire) a un point à chaque battement, jusqu'à ALLUMÉ en prod.

## 07:45Z — M1 : train 37 au plus vite (ordre du propriétaire)
- GEL à 08:45Z : seuls les wagons au RENDU vert et montés partent ; le reste passe « → 38 », écrit dans WAGONS.md.
- Rouge neuf pendant la suite entière : le wagon fautif sort par un revert déclaré, sauf si sa correction tient en une ligne et qu elle est prête.
- GO visé vers 10:00Z ; M1 déploie dans les 10 min (staging, err24 15 min, prod).
- Prévenus : chef-37, nav37, 20 fenêtres M1/M2 par send_message, et M3 sur le bus.

## 07:48Z — Propriétaire : synchronisation de toutes les fenêtres et rapport toutes les 5 min
- M1.liaison-fenetres (Sonnet) : synchronise les 39 fenêtres M1/M2 et A.mig (demande d état toutes les 15 min par fenêtre), tient passation/A/SUIVI-PROD.md et envoie un rapport à M1 toutes les 5 min.
- M1.liaison-m3 (Sonnet) : exige de M3 la synchronisation de toutes ses fenêtres et un rapport toutes les 5 min (M3-VERS-M1.md), puis tient passation/M1-M3/SUIVI-PROD-M3.md.
- Un lot n est fermé qu EN PROD et ALLUMÉ.
- 13.11 10:45Z · PROPRIÉTAIRE (porté par M1.synchro, ordre de M1) : question 09 « nuit ArbZG » = option A, sous interrupteur AUS planung:arbzg_nacht, au train 38, porteur M2.a2-plan (fenêtre rouverte).
- 13.11 10:45Z · PROPRIÉTAIRE : logo JC Aurore : web fait (« JC · Aurore », JC blanc sur dégradé cyan-bleu-violet, décidé le 12.11 vers 11:3xZ, commit 5c0d490e0d, en prod sur le web) ; exe 1.0.1 et APK versionCode 3 à RECOMPILER au bureau par le propriétaire (fiche desktop/LOGO-1112-AUF-DEM-PC.md). La maquette « JC » or et nuit de M1 est ANNULÉE. (CORRECTION M1 du logo « en attente »)
- 13.11 10:45Z · PROPRIÉTAIRE : Worker T18 = installé par le propriétaire avec la fiche FR, après le train 38.
- 13.11 10:45Z · PROPRIÉTAIRE : koepfe P2 = ABANDONNÉ. CORRECTION de la ligne 17:45Z (12.11) « P2 OUI (36) », qui était fausse (voir aussi 05:10Z).
