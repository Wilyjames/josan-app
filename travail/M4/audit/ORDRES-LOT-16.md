# ORDRES — LOT 16 (branches orphelines de preuves)

branches lues 14 / 14 ; lignes 257 ; EN PROD 173 ; PAS EN PROD 84

Prod = origin/coord/train-ecrans-5 (@86cba9abef). « 150600 » = supabase/migrations/20261106150600_hotfix_schicht_woche_bestaetigen_nur_gesendet.sql (présente en prod).

| source (branche:fichier:ligne) | date | qui | ce qui était demandé, une phrase simple | statut | preuve |
|---|---|---|---|---|---|
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:7 | 2026-11-06 | audit | Lot client du hotfix « Schicht visible seulement après Plan senden » ACCEPTÉ | EN PROD | src/modules/einsatzsteuerung/planSenden.js:106 (schichtFreigegeben), :221 (zelleSichtbar) ; tête 44bf4ae53 ancêtre de la prod |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:9 | 2026-11-06 | audit | Faire « Plan senden » pour la semaine en cours avant ou avec le déploiement (10 Schichten sinon invisibles) | PAS EN PROD | geste d'exploitation, aucune trace dans le dépôt (jamais écrit) |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:12 | 2026-11-06 | audit | Aucun appareil MA avec `v2:write_to=tables` avant la pose de 150600, sinon poser 150600 avec le client | EN PROD | 150600 présente dans supabase/migrations de la prod |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:41 | 2026-11-06 | audit | M1 : ne plus cacher la Schicht d'un homme quand seule la case d'un collègue ou le matériel change | EN PROD | src/lib/planKopie.js:1-23 (juge par personne et copie) ; migration 20261107138000_hotfix_plansenden_kopie_richter.sql |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:50 | 2026-11-06 | audit | M1 bis : une écriture du MA lui-même ne doit pas cacher sa propre Schicht | EN PROD | src/lib/schichtStand.js:48 (planAm, tampon ma/plan) |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:54 | 2026-11-06 | audit | M2 : le RPC `woche_bestaetigen` ne doit pas confirmer côté serveur une Schicht cachée au client | EN PROD | 150600:215 et :251-269 (juge schicht_sicht_fuer_ma) |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:67 | 2026-11-06 | audit | m1 : la cloche « Schicht erfasst » ne part que si le plan a été envoyé | EN PROD | src/modules/durchfuehrung/repository.js:463 ; planSenden.js:99 (glockeFuerMaGesendet) |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:74 | 2026-11-06 | audit | m2 : en mode update, « Wochenplan bestätigen » ne doit pas emporter un ancien « pendeln » | EN PROD | src/modules/bestaetigung/wochenplanBestaetigen.js:34-40 |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:79 | 2026-11-06 | audit | m3 : couvrir par un banc le filtre `ausser` (absence accordée) | EN PROD | src/modules/bestaetigung/__tests__/hotfix-0611-nur-das-update.test.js:11 ; wochenplanBestaetigen.js:30 |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:82 | 2026-11-06 | audit | m4 : la règle Wortlaut 558 doit avoir une preuve au code | EN PROD | src/modules/bestaetigung/logic.js:234 |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:85 | 2026-11-06 | audit | m5 : le masquage est côté client seulement ; un client API lit encore `state:wa` et les semaines brutes | PAS EN PROD | jamais écrit (aucune projection serveur des semaines non envoyées trouvée) |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:88 | 2026-11-06 | audit | m6 : corriger le TABLEAU (2 conflits avec ma-erreichbarkeit, pas 1) | EN PROD | docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/HOTFIX-SCHICHT.md:21 |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:111 | 2026-11-06 | audit | Dire à qui fait des démos que l'employé démo ne voit rien sans `state:wa` | PAS EN PROD | jamais écrit |
| preuves-hotfix-schicht:PREUVE-HOTFIX.md:114 | 2026-11-06 | audit | Recette d'union de hooks.js avec ma-erreichbarkeit (et regex du banc `name`→`wer`) au même train | PAS EN PROD | origin/coord/hotfix-schicht-mi5-t25b, origin/coord/ma-erreichbarkeit (non fusionnées ; prod hooks.js:116 garde `name`) |
| preuves-hotfix-schicht:PREUVE-RPC.md:15 | 2026-11-06 | audit | Lot RPC du hotfix (migration 150600) ACCEPTÉ | EN PROD | 150600 en prod ; 303c0f97f ancêtre de la prod |
| preuves-hotfix-schicht:PREUVE-RPC.md:71 | 2026-11-06 | audit | R-M1 : un UPDATE direct de `zuweisungen.status` par le MA doit aussi être refusé (déclencheur) | EN PROD | 150600:379 (trigger trg_05_status_richter before update of status) |
| preuves-hotfix-schicht:PREUVE-RPC.md:86 | 2026-11-06 | audit | R-m1 : quand le KV porte la clé d'envoi, le KV fait foi, pas la table | EN PROD | 150600:107-116 |
| preuves-hotfix-schicht:PREUVE-RPC.md:91 | 2026-11-06 | audit | R-m2 : mesurer en prod la part des valeurs `state:wa` qui ne sont pas un horodatage ISO | PAS EN PROD | jamais écrit |
| preuves-hotfix-schicht:PREUVE-RPC.md:94 | 2026-11-06 | audit | R-m3 : traiter l'espace insécable (NBSP) comme JS dans la normalisation du nom | EN PROD | 150600:103-104 (classe d'espaces Unicode) |
| preuves-hotfix-schicht:PREUVE-RPC.md:96 | 2026-11-06 | audit | R-m4 : banc pour « semaine plan:week absente → refus » (mutant S12) | EN PROD | src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-relecture-pglite.test.js:220 |
| preuves-hotfix-schicht:PREUVE-RPC.md:98 | 2026-11-06 | audit | R-m5 : le rejeu d'une requête déjà faite doit rendre `bereits_verarbeitet` (juge après l'idempotence) | EN PROD | 150600:340 |
| preuves-hotfix-schicht:PREUVE-RPC.md:102 | 2026-11-06 | audit | R-m6 : lire `state:wa` et `plan:week` une seule fois par appel de `woche_bestaetigen` (cache) | PAS EN PROD | jamais écrit |
| preuves-hotfix-schicht:PREUVE-RPC.md:112 | 2026-11-06 | audit | Bloquer refus et « pendeln » sur une semaine jamais envoyée, les laisser ouverts après envoi | EN PROD | 150600:251-269 |
| preuves-hotfix-schicht:PREUVE-CONTRE-CLIENT.md:6 | 2026-11-06 | audit | Delta client 3d9565d99 ACCEPTÉ avec mineurs | EN PROD | 3d9565d99 ancêtre de la prod |
| preuves-hotfix-schicht:PREUVE-CONTRE-CLIENT.md:43 | 2026-11-06 | audit | R7' : détecter le mode update aussi par une Schicht ajoutée (semaine déjà confirmée) | EN PROD | src/modules/bestaetigung/wochenplanBestaetigen.js:39-40 |
| preuves-hotfix-schicht:PREUVE-CONTRE-CLIENT.md:49 | 2026-11-06 | audit | Mettre à jour `union-hooks.diff` (plus de `faelligOhne`) | EN PROD | docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/HOTFIX-SCHICHT/union-hooks.diff:12 (aucun `faelligOhne`) |
| preuves-hotfix-schicht:PREUVE-CONTRE-CLIENT.md:54 | 2026-11-06 | audit | Le juge SQL doit lire la date `plan` quand le tampon vient du MA | EN PROD | 150600:139 |
| preuves-hotfix-schicht:PREUVE-CONTRE-K1.md:5 | 2026-11-06 | audit | RPC cb6f608ac ACCEPTÉ (carte des clés régénérée, banc M8) | EN PROD | cb6f608ac ancêtre de la prod |
| preuves-hotfix-schicht:PREUVE-CONTRE-K1.md:8 | 2026-11-06 | audit | Refusion mi-5 e4fd7ea27 ACCEPTÉE (envoi jugé par cellule) | PAS EN PROD | origin/coord/hotfix-schicht-mi5, origin/coord/hotfix-schicht-mi5-t25b (e4fd7ea27 non ancêtre ; `waZelleGesendet` absent de la prod) |
| preuves-hotfix-schicht:PREUVE-CONTRE-K1.md:22 | 2026-11-06 | audit | Mettre `state:wa_ohne` dans BACKUP_KEYS (correctif 077e2e1c5 « au train ») | PAS EN PROD | origin/coord/ma-erreichbarkeit-t25b, origin/coord/hotfix-schicht-mi5-t25b (077e2e1c5 non ancêtre) |
| preuves-hotfix-schicht:PREUVE-CONTRE-K1.md:29 | 2026-11-06 | coordinateur | m-3 reporté « à la prochaine migration » | PAS EN PROD | jamais écrit (voir ligne m-3 ci-dessous) |
| preuves-hotfix-schicht:PREUVE-CONTRE-K1.md:31 | 2026-11-06 | coordinateur | m-2 (juge passé deux fois) : aucun geste | EN PROD | état voulu : 150600:379 inchangé |
| preuves-hotfix-schicht:PREUVE-CONTRE-MI5.md:9 | 2026-11-06 | audit | Refusion mi-5 9780c8c1d ACCEPTÉE avec mineurs | PAS EN PROD | origin/coord/hotfix-schicht-mi5 (9780c8c1d non ancêtre) |
| preuves-hotfix-schicht:PREUVE-CONTRE-MI5.md:30 | 2026-11-06 | audit | PS-01 (droits KV conf2) hors lot, à traiter à part | EN PROD | supabase/migrations/20261107180000_ps01_conf2_inhalt_richter.sql |
| preuves-hotfix-schicht:PREUVE-CONTRE-MI5.md:38 | 2026-11-06 | audit | K1 : régénérer la carte des clés (`echtzeit-karte.mjs`) | EN PROD | src/lib/echtzeitKarte.js:156 (durchfuehrung et zeitbefund pour state:wa) |
| preuves-hotfix-schicht:PREUVE-CONTRE-MI5.md:40 | 2026-11-06 | audit | m-3 : juge SQL sur la clé de la cellule du source_key et lecture de `state:wa_ohne` (parité avec mi-5) | PAS EN PROD | jamais écrit (20261107138000 et 20261111430000 cherchent encore `<tag>_<nom de fiche>`) |
| preuves-hotfix-schicht:PREUVE-CONTRE-RPC.md:7 | 2026-11-06 | audit | Complément RPC 6afe3fdfb ACCEPTÉ (150600 peut être posée) | EN PROD | 6afe3fdfb ancêtre de la prod ; 150600 en prod |
| preuves-hotfix-schicht:PREUVE-CONTRE-RPC.md:49 | 2026-11-06 | audit | m-1 : banc pour « clé KV présente mais vide → nie_gesendet » (mutant M8) | EN PROD | src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-relecture-pglite.test.js:191 |
| preuves-hygiene:PREUVE-HYGIENE.md:51 | 2026-11-06 | audit | Base hygiène (4 migrations) ACCEPTÉE | EN PROD | migrations 20261106150300, 150310, 150320 en prod ; coord/hygiene-base ancêtre |
| preuves-hygiene:PREUVE-HYGIENE.md:42 | 2026-11-06 | audit | MAJEUR : `kv_auch_im_bucket` doit comparer la taille avant de marquer une clé candidate à la purge | EN PROD | supabase/migrations/20261106150320_hygiene_h9_speicher_befunde_markieren.sql:127 |
| preuves-hygiene:PREUVE-HYGIENE.md:43 | 2026-11-06 | audit | Garder la première échéance d'une table sans date (ne pas glisser de 90 jours) | EN PROD | supabase/migrations/20261106150300_hygiene_h6_aufbewahrung_register.sql:112-113 |
| preuves-hygiene:PREUVE-HYGIENE.md:44 | 2026-11-06 | audit | Couvrir par banc les mutants m12 (search_path) et m16 | EN PROD | src/__tests__/hygiene-base/h6-aufbewahrung-register-pglite.test.js:109 |
| preuves-hygiene:PREUVE-HYGIENE.md:45 | 2026-11-06 | audit | Ne pas poser par `db push --include-all` sans `--dry-run` vérifié | PAS EN PROD | origin/coord/hygiene-pose (kit de pose, non fusionné) |
| preuves-hygiene:PREUVE-HYGIENE.md:46 | 2026-11-06 | audit | Mettre à jour les relevés de cron (11 tâches actives) | PAS EN PROD | jamais écrit |
| preuves-hygiene:PREUVE-HYGIENE.md:83 | 2026-11-06 | audit | Kit : empreinte qui ne crie pas « a BOUGÉ » sous trafic normal | PAS EN PROD | origin/coord/hygiene-pose (scripts/v10/hygiene-base/pose/pose-hygiene.mjs) |
| preuves-hygiene:PREUVE-HYGIENE.md:84 | 2026-11-06 | audit | Kit : fichier et inscription en une seule requête | PAS EN PROD | origin/coord/hygiene-pose |
| preuves-hygiene:PREUVE-HYGIENE.md:85 | 2026-11-06 | audit | Kit : la garde de la prod doit vérifier que `--zweimal` a été joué au staging | PAS EN PROD | origin/coord/hygiene-pose |
| preuves-hygiene:PREUVE-HYGIENE.md:86 | 2026-11-06 | audit | Notice : dire qu'un rejeu du kit après les gestes 2/3 échoue par construction | PAS EN PROD | origin/coord/hygiene-pose |
| preuves-hygiene:PREUVE-HYGIENE.md:120 | 2026-11-06 | audit | 150330 (compteur du journal sans table de transition) ACCEPTÉ | EN PROD | supabase/migrations/20261106150330_hygiene_c_eventlog_stand_ohne_transition.sql |
| preuves-hygiene:PREUVE-HYGIENE.md:137 | 2026-11-06 | audit | A-a : Plan senden ne doit pas doubler la même Mitteilung | EN PROD | src/modules/einsatzsteuerung/planSenden.js:440 (msgsOhneGleicheWiederholung) |
| preuves-hygiene:PREUVE-HYGIENE.md:143 | 2026-11-06 | audit | Résoudre au train le conflit planSenden.js avec ma-erreichbarkeit (garder les deux) | PAS EN PROD | origin/coord/ma-erreichbarkeit (non fusionnée) |
| preuves-hygiene:PREUVE-HYGIENE.md:144 | 2026-11-06 | audit | Banc pour les mutants c8 et c9 de 150330 | EN PROD | src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js:162, :172 |
| preuves-hygiene:PREUVE-HYGIENE.md:145 | 2026-11-06 | audit | `lock_timeout = 5s` avant 150330 dans le kit | PAS EN PROD | origin/coord/hygiene-pose (pose-hygiene.mjs:52) |
| preuves-hygiene:PREUVE-HYGIENE.md:146 | 2026-11-06 | audit | Retirer `src/lib/planMitteilung.js` (code mort de coord/lenteur) | PAS EN PROD | jamais fait : src/lib/planMitteilung.js toujours en prod, importé seulement par un test |
| preuves-hygiene:PREUVE-HYGIENE.md:167 | 2026-11-06 | audit | Kit v2 : cas négatifs pour les survivants v10, v9, v11, v14 et liste des versions posées en cas d'erreur | PAS EN PROD | origin/coord/hygiene-pose |
| preuves-hygiene:PREUVE-HYGIENE.md:172 | 2026-11-06 | audit | Kit d3b78d05b ACCEPTÉ staging et prod | PAS EN PROD | origin/coord/hygiene-pose (non fusionné dans la prod) |
| preuves-ist-maid:PREUVE-T2.md:17 | 2026-11-06 | audit | Lot A ist-maid (maId de la case Ist) ACCEPTÉ | EN PROD | src/modules/zeitbefund/istMaId.js:78, :118 ; src/legacy/App.jsx:2050 |
| preuves-ist-maid:PREUVE-IST-MAID.md:26 | 2026-11-06 | audit | P1/M1 : une substitution posée après la saisie doit suivre la cellule | EN PROD | src/modules/zeitbefund/istMaId.js:78 (istKarteMitMaId) |
| preuves-ist-maid:PREUVE-IST-MAID.md:29 | 2026-11-06 | audit | P2/M2 : useDemo ne doit pas recopier le maId d'une ancienne planification | EN PROD | src/legacy/App.jsx:2993 (durchTor:false) |
| preuves-ist-maid:PREUVE-IST-MAID.md:32 | 2026-11-06 | audit | P3/m3 : même nettoyage des espaces Unicode côté SQL et JS | EN PROD | src/lib/reparatur/r7IstMaId.js ; scripts/reparatur/r7-ist-maid.mjs (coord/ist-maid-r7 ancêtre) |
| preuves-ist-maid:PREUVE-T2.md:65 | 2026-11-06 | audit | A-1 : banc « semaine absente avec maId nommé ET ancien maId » | EN PROD | src/modules/zeitbefund/__tests__/ist-maid-schreiber.test.js:140 |
| preuves-ist-maid:PREUVE-T2.md:66 | 2026-11-06 | audit | A-2 : relire la fiche avant d'écrire un maId nommé par l'appelant (risque latent) | PAS EN PROD | jamais écrit (seulement noté : docs/IST-MAID/R7-NOTE-DE-JEU.md:109) |
| preuves-ist-maid:PREUVE-T2.md:67 | 2026-11-06 | audit | A-3 : vérifier `show lc_ctype` en prod avant P1 (accents dans lower()) | PAS EN PROD | jamais fait (geste seulement noté : docs/IST-MAID/R7-NOTE-DE-JEU.md:29) |
| preuves-ist-maid:PREUVE-T2.md:18 | 2026-11-06 | audit | Lot B R7 (outil de réparation) ACCEPTÉ, verrou fermé, mB2 et mB11 couverts | EN PROD | scripts/reparatur/r7-ist-maid.mjs ; src/__tests__/reparatur-r7-ist-maid-pglite.test.js:125, :281 |
| preuves-ist-maid:PREUVE-T2.md:96 | 2026-11-06 | audit | B-1 : le retour arrière ne retire que les cases égales à leur valeur d'avant R7 | EN PROD | scripts/reparatur/r7-ist-maid.mjs:33-34 |
| preuves-ist-maid:PREUVE-T2.md:100 | 2026-11-06 | audit | B-2 : note de jeu à jour (§5) et refus du drapeau `--testkonto-erlaubt` en prod par le code | EN PROD | scripts/reparatur/r7-ist-maid.mjs:96 ; docs/IST-MAID/R7-NOTE-DE-JEU.md:24 |
| preuves-ist-maid:PREUVE-T2.md:19 | 2026-11-06 | audit | Lot C okt-umschluesseln ACCEPTÉ (n5-1, n5-2) | EN PROD | scripts/dispo/woche-ersetzen.mjs ; coord/okt-umschluesseln ancêtre de la prod |
| preuves-k12:PREUVE-k12-T3.md:3 | 2026-11-07 | audit | Lot K12 (motifs « warum offen » sur le registre, gardes ㉒ et seiten-abdeckung) accepté en contre-relecture | PAS EN PROD | origin/coord/l4-k12-t24 (2351187d4 non ancêtre ; `warumOffen`/`summeWarum` absents de la prod) |
| preuves-k12:PREUVE-k12-T1.md:30 | 2026-11-07 | audit | MAJEUR : la garde ㉒ doit rougir une cellule PASS/FAIL sans preuve | PAS EN PROD | origin/coord/l4-k12-t24 (prod src/__tests__/gate-sweep.test.js:1797, ancienne garde) |
| preuves-k12:PREUVE-k12-T1.md:31 | 2026-11-07 | audit | MAJEUR : seiten-abdeckung doit rougir si le fichier suivi diffère de la dérivation | PAS EN PROD | origin/coord/l4-k12-t24 (prod src/__tests__/seiten-abdeckung.test.js:1414 écrit un artefact et reste vert) |
| preuves-k12:PREUVE-k12-T1.md:32 | 2026-11-07 | audit | Mineur : corriger le titre de ㉒ (« la cellule reste rouge ») | PAS EN PROD | origin/coord/l4-k12-t24 (prod gate-sweep.test.js:1797 garde l'ancien titre) |
| preuves-k12:PREUVE-k12-T3.md:19 | 2026-11-07 | coordinateur | Pas de garde d'égalité sur gate-sweep.json ; au train, toute course de preuves installée exige ERZEUGEN=1 | PAS EN PROD | origin/coord/l4-k12-t24 (consigne de train, non fusionnée) |
| preuves-k2:PREUVE-K2-T1.md:7 | 2026-11-07 | audit | Familles 1 à 14 et adaptateur checkinBuchen du banc LAUF 4 (déjà dans la base) | EN PROD | scripts/v10/lauf4/banc/aufrufer.mjs:1666 |
| preuves-k2:PREUVE-K2-T1.md:24 | 2026-11-07 | audit | Ajouter un témoin pour « le geste porte sa clef » (mutant M5) avant le rejeu | PAS EN PROD | origin/coord/l4-k2-t24 (témoin ⑥ de 4137a62ef absent de src/__tests__/lauf4/banc-spielen.test.js en prod) |
| preuves-k2:PREUVE-K2-T1.md:25 | 2026-11-07 | audit | TABLEAU/K2.md : remplacer les repères « § » ambigus par des titres | PAS EN PROD | origin/coord/l4-k2-t24 (4137a62ef non ancêtre) |
| preuves-k2:PREUVE-K2-T2.md:16 | 2026-11-07 | audit | Lot K2 ACCEPTÉ, aucun reste | PAS EN PROD | origin/coord/l4-k2-t24 |
| preuves-k3-fn:PREUVE.md:7 | 2026-11-06 | audit | k3/fn-rappels (bouton « Erinnerungen senden ») ACCEPTÉ | EN PROD | src/modules/todo/components/ErinnerungenSenden.jsx ; k3/fn-rappels ancêtre |
| preuves-k3-fn:PREUVE.md:8 | 2026-11-06 | audit | k3/fn-kette REJETÉ : à reprendre (voir M1, M2) | EN PROD | k3/fn-kette-fix ancêtre de la prod ; corrections ci-dessous |
| preuves-k3-fn:PREUVE.md:9 | 2026-11-06 | audit | k3/fn-datencenter ACCEPTÉ | EN PROD | src/modules/statistik/components/BefundRueckwege.jsx ; src/modules/datencenter/components/DatencenterSituationen.jsx |
| preuves-k3-fn:PREUVE.md:10 | 2026-11-06 | audit | k3/fn-retours (Sammel-Rücknahme) ACCEPTÉ | EN PROD | src/modules/lohn/components/SammelRuecknahmeKnopf.jsx:32 |
| preuves-k3-fn:PREUVE.md:91 | 2026-11-06 | audit | M1 : un refus de la garde « Kette abbrechen » ne doit pas être silencieux (jamais d'exception) | EN PROD | src/modules/ketten/steuerung.js:53 (sicher/catch) ; src/modules/ketten/components/ErsatzKetteHost.jsx:197 |
| preuves-k3-fn:PREUVE.md:95 | 2026-11-06 | audit | M2 : même droit (`kette`) pour l'écran, la porte et le serveur ; la porte refuse elle-même | EN PROD | src/modules/ketten/steuerung.js:25 ; src/lib/ketten/repository.js:1097-1099 |
| preuves-k3-fn:PREUVE.md:101 | 2026-11-06 | audit | H1 : l'hôte doit passer `vorschau.vorschau` pour peindre les étapes | EN PROD | src/modules/ketten/components/ErsatzKetteHost.jsx:166 |
| preuves-k3-fn:PREUVE.md:104 | 2026-11-06 | audit | Rappels : afficher le compte `neu` (rien à envoyer après l'envoi du jour) | EN PROD | src/modules/todo/components/ErinnerungenSenden.jsx:62-72 |
| preuves-k3-fn:PREUVE.md:105 | 2026-11-06 | audit | Rappels : refus du serveur traduit par `tt()` | EN PROD | src/modules/todo/components/ErinnerungenSenden.jsx:48 |
| preuves-k3-fn:PREUVE.md:106 | 2026-11-06 | audit | Rappels : sérialiser la porte (deux clics simultanés) | EN PROD | src/modules/todo/repository.js:225 |
| preuves-k3-fn:PREUVE.md:107 | 2026-11-06 | audit | Kette : garder la boîte et le motif après un refus du serveur | EN PROD | src/modules/ketten/components/KetteSteuerung.jsx:53 (`if (ok !== false)`) |
| preuves-k3-fn:PREUVE.md:108 | 2026-11-06 | audit | Datencenter : griser les boutons de retour sur un mois clos | EN PROD | src/modules/statistik/components/BefundRueckwege.jsx:19 |
| preuves-k3-fn:PREUVE.md:109 | 2026-11-06 | audit | Datencenter : `planErledigt` ne survit pas à la fermeture du plan (sans effet) | PAS EN PROD | jamais écrit (src/modules/datencenter/components/DatencenterSituationen.jsx:59 reste un état local) |
| preuves-k3-fn:PREUVE.md:110 | 2026-11-06 | audit | Corriger les 4 erreurs ESLint neuves | EN PROD | src/modules/lohn/components/SammelRuecknahmeKnopf.jsx:30 (plus d'affectation inutile) ; BefundRueckwege.jsx:15 (un seul export) |
| preuves-k3-fn:PREUVE.md:111 | 2026-11-06 | audit | Résoudre le conflit audit-schirm-rendu (garder les deux côtés) | EN PROD | les 4 branches fn-* sont ancêtres de la prod |
| preuves-k3-mineurs:PREUVE.md:6 | 2026-11-06 | audit | k3/mineurs REJETÉ : à reprendre (B-1, M-1, m-1) | EN PROD | origin/k3/mineurs ancêtre de la prod ; corrections ci-dessous |
| preuves-k3-mineurs:PREUVE.md:31 | 2026-11-06 | audit | B-1 : le banc s3-kette-ersatz-vorbereiten doit passer `drole` à `abbrechen` | EN PROD | src/lib/ketten/__tests__/s3-kette-ersatz-vorbereiten.test.js:509, :516 |
| preuves-k3-mineurs:PREUVE.md:36 | 2026-11-06 | audit | M-1 : garder les deux assertions de l'hôte (refus rend false, exception dite par un catch) | EN PROD | src/modules/ketten/__tests__/fn-kette-abbrechen-wiederholen.test.js:373-375 |
| preuves-k3-mineurs:PREUVE.md:44 | 2026-11-06 | audit | m-1 : une lecture des Befunde en échec doit afficher une erreur, pas « aucun Befund » | EN PROD | src/modules/statistik/components/Wirtschaft.jsx:671-674 (qB.isError) |
| preuves-k3-t2:PREUVE.md:10 | 2026-11-06 | audit | k3/k1676-libelle, fn-kette, fn-datencenter, fn-rappels ACCEPTÉS | EN PROD | origin/k3/k1676-libelle et les fn-* sont ancêtres de la prod |
| preuves-k3-t2:PREUVE.md:13 | 2026-11-06 | audit | k3/fn-assistent REJETÉ : à reprendre (B1, M1, M2) | EN PROD | origin/k3/fn-assistent ancêtre de la prod ; corrections ci-dessous |
| preuves-k3-t2:PREUVE.md:15 | 2026-11-06 | audit | k3/fn-retours REJETÉ : à reprendre (M3) | EN PROD | origin/k3/fn-retours ancêtre ; corrections ci-dessous |
| preuves-k3-t2:PREUVE.md:93 | 2026-11-06 | audit | B1 : retirer les `(dd)=>` inutilisés de App.jsx (lint du train) | EN PROD | src/legacy/App.jsx:5973 et :6167 (appel assistentCtxFuer sans `dd`) |
| preuves-k3-t2:PREUVE.md:96 | 2026-11-06 | audit | M1 : l'assistant ne doit pas lire des heures inconnues comme 0 (même contexte que PlanungsPanel) | EN PROD | src/legacy/App.jsx:5973 (assistentCtxFuer) ; src/lib/assistent/__tests__/fn-assistent-ein-kontext-zwei-wege.test.js |
| preuves-k3-t2:PREUVE.md:97 | 2026-11-06 | audit | M2 : banc pour la garde de droit `plan` de la simulation | EN PROD | src/lib/assistent/__tests__/fn-assistent-tour3.test.js:41 ; src/lib/assistent/fachfragen.js:279 |
| preuves-k3-t2:PREUVE.md:98 | 2026-11-06 | audit | M3 : refuser un retrait de plus de 24 mois au lieu de tronquer | EN PROD | src/modules/abwesenheit/repository.js:273-291 (MAX_MONATE, zuLang) |
| preuves-k3-t2:PREUVE.md:101 | 2026-11-06 | audit | Kette : refus d'abbrechen avec son propre texte ; profil vide refusé même en session | EN PROD | src/lib/ketten/repository.js:1091-1099 (KETTE_ABBRECHEN_VERBOTEN) |
| preuves-k3-t2:PREUVE.md:101 | 2026-11-06 | audit | Kette : prouver « la boîte reste ouverte » par un rendu, pas par une regex | EN PROD | src/modules/ketten/__tests__/fn-kette-boite-ouverte-rendu.test.jsx |
| preuves-k3-t2:PREUVE.md:102 | 2026-11-06 | audit | Datencenter : clé localStorage des « zurückgestellt » propre à chaque profil | EN PROD | src/modules/datencenter/zurueckstellung.js:18-21 |
| preuves-k3-t2:PREUVE.md:102 | 2026-11-06 | audit | Datencenter : raison du bouton gris visible au toucher (pas seulement `title`) | EN PROD | src/modules/statistik/components/BefundRueckwege.jsx:32 |
| preuves-k3-t2:PREUVE.md:102 | 2026-11-06 | audit | Datencenter : ne pas traiter un mois inconnu comme ouvert pendant le chargement | EN PROD | src/modules/statistik/components/Wirtschaft.jsx:743 (monatLaedt) |
| preuves-k3-t2:PREUVE.md:103 | 2026-11-06 | audit | Rappels : doublon possible entre deux onglets simultanés, limite acceptée | EN PROD | état accepté : src/modules/todo/repository.js:225 |
| preuves-k3-t2:PREUVE.md:104 | 2026-11-06 | audit | Retours : le juge fehler71 doit voir l'alias `AbwesenheitWaechter.Zurueckziehen` | EN PROD | src/modules/abwesenheit/__tests__/fehler71-erfassen-hat-seinen-rueckweg-in-entscheiden.test.js:312-315 |
| preuves-k3-t2:PREUVE.md:104 | 2026-11-06 | audit | Retours : écrire la seule ligne du retrait (pas la liste entière) | EN PROD | src/modules/abwesenheit/components/MaAntragZurueckziehen.jsx:48 (zeilenSchreiber) |
| preuves-k3-t2:PREUVE.md:104 | 2026-11-06 | audit | Retours : motif d'exception traduit par tt() dans SammelRuecknahmeKnopf | EN PROD | src/modules/lohn/components/SammelRuecknahmeKnopf.jsx:69 |
| preuves-k3-t2:PREUVE.md:104 | 2026-11-06 | audit | Retours : le Verlauf `antrag_zurueckgezogen` ne doit plus dire `typ: krank` | EN PROD | src/modules/abwesenheit/repository.js:242 (typ « Abwesenheit ») |
| preuves-k3-t3:PREUVE.md:11 | 2026-11-06 | audit | k3/fn-datencenter (Ziel zuordnen) ACCEPTÉ | EN PROD | src/modules/datencenter/zielWahl.js ; branche ancêtre |
| preuves-k3-t3:PREUVE.md:12 | 2026-11-06 | audit | k3/ecrans-2 (contraste sombre) REJETÉ : à reprendre (M3) | EN PROD | origin/k3/ecrans-2 ancêtre ; src/legacy/App.jsx:915 (kvFarbe) |
| preuves-k3-t3:PREUVE.md:13 | 2026-11-06 | audit | k3/rouges ACCEPTÉ | EN PROD | origin/k3/rouges ancêtre de la prod |
| preuves-k3-t3:PREUVE.md:14 | 2026-11-06 | audit | k3/fin-telefon ACCEPTÉ | EN PROD | src/__tests__/k3-fin-telefon.test.js |
| preuves-k3-t3:PREUVE.md:15 | 2026-11-06 | audit | k3/fn-retours REJETÉ : à reprendre (M1) | EN PROD | src/modules/abwesenheit/repository.js:255-261 |
| preuves-k3-t3:PREUVE.md:16 | 2026-11-06 | audit | k3/wiedervorlage-geteilt ACCEPTÉ | EN PROD | supabase/migrations/20261106150000_datencenter_zurueckstellungen.sql |
| preuves-k3-t3:PREUVE.md:17 | 2026-11-06 | audit | k3/fn-assistent REJETÉ : à reprendre (M2) | EN PROD | src/legacy/App.jsx:5973 (distanzMatrix passée) |
| preuves-k3-t3:PREUVE.md:52 | 2026-11-06 | audit | Le train doit résoudre par l'union le conflit DatencenterAuffaelligkeiten (fn-datencenter × wiedervorlage) | EN PROD | les deux branches sont ancêtres de la prod |
| preuves-k3-t3:PREUVE.md:178 | 2026-11-06 | audit | M1 : un retrait par le MA ne doit pas écraser une décision Dispo prise entre-temps | EN PROD | src/modules/abwesenheit/repository.js:261 (contrôle de la ligne fraîche) |
| preuves-k3-t3:PREUVE.md:182 | 2026-11-06 | audit | M2 : l'assistant doit recevoir la même matrice des distances que PlanEdit, avec un banc | EN PROD | src/legacy/App.jsx:5973 ; src/lib/assistent/__tests__/fn-assistent-ein-kontext-zwei-wege.test.js:145 |
| preuves-k3-t3:PREUVE.md:187 | 2026-11-06 | audit | M3 : « bestätigt » et « nichts zu reparieren » lisibles en sombre, et un banc qui calcule le contraste | EN PROD | src/legacy/App.jsx:11540 (kvFarbe) ; src/__tests__/k3-ecrans-2-kontrast.test.js:43 |
| preuves-k3-t3:PREUVE.md:194 | 2026-11-06 | audit | Datencenter : bouton « Ziel zuordnen » de la fiche gardé par le droit | EN PROD | src/modules/datencenter/components/DatencenterView.jsx:868 |
| preuves-k3-t3:PREUVE.md:195 | 2026-11-06 | audit | Datencenter : signaler une Baustelle d'un mois clos | EN PROD | src/modules/datencenter/zielWahl.js:32-35 |
| preuves-k3-t3:PREUVE.md:201 | 2026-11-06 | audit | ecrans-2 : repli quand le navigateur ne connaît pas `light-dark()` | EN PROD | src/legacy/App.jsx:915 (CSS.supports) |
| preuves-k3-t3:PREUVE.md:203 | 2026-11-06 | audit | fin-telefon : regex du banc responsive-shell qui accepte l'ancienne ET la nouvelle forme | PAS EN PROD | jamais corrigé (agenten-responsive-shell.test.jsx, disjonction toujours là) |
| preuves-k3-t3:PREUVE.md:204 | 2026-11-06 | audit | rouges : l'instrument flex-zeilen ne doit pas accepter un plancher `min(100%,0px)` | PAS EN PROD | jamais écrit (scripts/v10/gardes/flex-zeilen-sweep.mjs sans contrôle) |
| preuves-k3-t3:PREUVE.md:206 | 2026-11-06 | audit | wiedervorlage : banc pour le `search_path` de la fonction SECURITY DEFINER (MS5) | EN PROD | src/__tests__/k3-wiedervorlage-geteilt-pglite.test.js:128 |
| preuves-k3-t3:PREUVE.md:207 | 2026-11-06 | audit | wiedervorlage : `fakt` porte des ids pseudonymes lisibles par tout porteur de `ansicht.datencenter` | PAS EN PROD | jamais écrit |
| preuves-k3-t3:PREUVE.md:209 | 2026-11-06 | audit | fn-retours : le juge fehler71 doit voir `?.zurueckziehen(` (MRd) | EN PROD | src/modules/abwesenheit/__tests__/fehler71-erfassen-hat-seinen-rueckweg-in-entscheiden.test.js:75 |
| preuves-k3-t3:PREUVE.md:210 | 2026-11-06 | audit | fn-assistent : banc pour la garde « plan » avant toute lecture (MA2) | EN PROD | src/lib/assistent/__tests__/fn-assistent-tour3.test.js:68-73 |
| preuves-k3-t3:PREUVE.md:214 | 2026-11-06 | audit | Juger la suite entière sous charge au train | PAS EN PROD | jamais écrit (aucune trace de passe « suite entière » liée) |
| preuves-k3-t4:PREUVE-T4.md:13 | 2026-11-06 | audit | k3/fn-retours d2e51fb4e ACCEPTÉ (M1 tenu, MRd tué) | EN PROD | d2e51fb4e ancêtre ; src/modules/abwesenheit/repository.js:255-261 |
| preuves-k3-t4:PREUVE-T4.md:14 | 2026-11-06 | audit | k3/fn-assistent ef686c07f ACCEPTÉ (même matrice des distances) | EN PROD | src/legacy/App.jsx:5973 et :6167 (`distMenueQ.isSuccess?distMenueQ.data:null`) |
| preuves-k3-t4:PREUVE-T4.md:15 | 2026-11-06 | audit | k3/ecrans-2 cdf307e96 ACCEPTÉ (contraste sombre, banc de ratio) | EN PROD | cdf307e96 ancêtre ; src/__tests__/k3-ecrans-2-kontrast.test.js:95-100 |
| preuves-k3-t4:PREUVE-T4.md:16 | 2026-11-06 | audit | k3/mineurs 1fbe50314 ACCEPTÉ | EN PROD | a581c5c06 (suite) ancêtre de la prod |
| preuves-k3-t4:PREUVE-T4.md:17 | 2026-11-06 | audit | k3/fn-datencenter-t4 134fcf7db REJETÉ : à reprendre (M4) | EN PROD | e87c2877a (reprise) ancêtre de la prod |
| preuves-k3-t4:PREUVE-T4.md:18 | 2026-11-06 | audit | k3/wiedervorlage-t4 ACCEPTÉ (search_path banqué, clé par profil) | EN PROD | 6bd016a3b ancêtre ; src/modules/datencenter/zurueckstellung.js:18-21 |
| preuves-k3-t4:PREUVE-T4.md:41 | 2026-11-06 | audit | Union au train du conflit audit-schirm-rendu (fn-rappels × fn-retours) | EN PROD | les deux branches sont ancêtres de la prod |
| preuves-k3-t4:PREUVE-T4.md:164 | 2026-11-06 | audit | M4 : `kastenMonate` doit lire le mois en jour de Berlin, pas en UTC | EN PROD | src/modules/datencenter/zielWahl.js:23-28 (berlinTag) |
| preuves-k3-t4:PREUVE-T4.md:171 | 2026-11-06 | audit | Banc qui évalue le câblage `monatZu` de la vue (MD6, MD7) | EN PROD | src/modules/datencenter/__tests__/k3-t4-datencenter-mineurs.test.jsx:91 |
| preuves-k3-t4:PREUVE-T4.md:178 | 2026-11-06 | audit | fn-retours : sur un refus non nommé, la porte ne doit pas rendre `antrag: neu` (storniert) alors que rien n'est écrit | PAS EN PROD | jamais écrit (src/modules/abwesenheit/repository.js:244 rend toujours `antrag: neu`) |
| preuves-k3-t4:PREUVE-T4.md:179 | 2026-11-06 | audit | fn-retours : en démo, l'écriture n'a pas de contrôle de version (R5b) | PAS EN PROD | jamais écrit |
| preuves-k3-t4:PREUVE-T4.md:181 | 2026-11-06 | audit | fn-assistent : second cas MA2 dégénéré dans le banc | EN PROD | src/lib/assistent/__tests__/fn-assistent-tour3.test.js:84 (cas refait, d3ab434b6 ancêtre) |
| preuves-k3-t4:PREUVE-T4.md:182 | 2026-11-06 | audit | fn-assistent : si la matrice ne se lit pas, tout l'assistant dit « nicht gemessen » (écart conservateur) | PAS EN PROD | jamais écrit (état laissé tel quel) |
| preuves-k3-t4:PREUVE-T4.md:184 | 2026-11-06 | audit | ecrans-2 : le garde « plus de texte brut » doit voir aussi `{fontWeight:800,color:C.green}` | PAS EN PROD | jamais écrit (src/__tests__/k3-ecrans-2-kontrast.test.js:104 ne cherche que `style={{color:C.`) |
| preuves-k3-t4:PREUVE-T4.md:185 | 2026-11-06 | audit | ecrans-2 : le banc calcule sur #1B222D, pas sur le fond plus clair `.sec-h` | PAS EN PROD | jamais écrit (src/__tests__/k3-ecrans-2-kontrast.test.js:26) |
| preuves-k3-t4:PREUVE-T4.md:187 | 2026-11-06 | audit | mineurs : prouver M-1 par un comportement, pas par du texte | PAS EN PROD | jamais écrit (fn-kette-abbrechen-wiederholen.test.js:375 reste une regex de source) |
| preuves-k3-t4:PREUVE-T4.md:188 | 2026-11-06 | audit | mineurs : une relecture en échec ne doit pas masquer la liste en cache | EN PROD | src/modules/statistik/components/Wirtschaft.jsx:671 ; k3-mineurs-befund-grund-und-laedt.test.jsx:107 |
| preuves-k3-t4:PREUVE-T4.md:190 | 2026-11-06 | audit | wiedervorlage : reprendre l'ancienne clé locale sans profil (reports qui réapparaissent) | EN PROD | src/modules/datencenter/zurueckstellung.js:42 (`__altUebernommen`) |
| preuves-k3-t4:PREUVE-T4.md:191 | 2026-11-06 | audit | wiedervorlage : la clé suit le profil, pas la personne (deux personnes du même profil partagent) — conforme à la consigne | EN PROD | état voulu : src/modules/datencenter/zurueckstellung.js:21 |
| preuves-k3-t4:PREUVE-T4b.md:11 | 2026-11-06 | audit | fn-datencenter-t4 e87c2877a ACCEPTÉ (M4 levé) | EN PROD | e87c2877a ancêtre de la prod |
| preuves-k3-t4:PREUVE-T4b.md:13 | 2026-11-06 | audit | mineurs a581c5c06 ACCEPTÉ (avertissement « veraltet » sur cache) | EN PROD | a581c5c06 ancêtre ; Wirtschaft.jsx:671 |
| preuves-k3-t4:PREUVE-T4b.md:14 | 2026-11-06 | audit | fn-assistent d3ab434b6 ACCEPTÉ | EN PROD | d3ab434b6 ancêtre de la prod |
| preuves-k3-t4:PREUVE-T4b.md:121 | 2026-11-06 | audit | MM3 : banc « pas d'avertissement veraltet sans cache » (`not.toContain`) | PAS EN PROD | jamais écrit (aucun `not.toContain` sur wirtschaft.befunde.veraltet) |
| preuves-k3-t4:PREUVE-T4b.md:122 | 2026-11-06 | audit | MM4 : banc qui vérifie `tt()` sur le nouveau texte | PAS EN PROD | jamais écrit |
| preuves-k3-t4:PREUVE-T4b.md:123 | 2026-11-06 | audit | `berlinTag` suppose un appareil à Berlin ou plus à l'ouest (non classé défaut) | PAS EN PROD | jamais écrit (convention gardée) |
| preuves-k3-t4:PREUVE-T4b.md:127 | 2026-11-06 | audit | Jouer la suite entière (seuls les bancs ciblés ont été joués) | PAS EN PROD | jamais écrit |
| preuves-k4:PREUVE-k4-T1.md:14 | 2026-11-08 | audit | M-1 : une fiche sans `audit` doit aller dans `kontrollFaktenFehlen`, sans faux contrôle « ok » | EN PROD | scripts/v10/lauf4/kontrollen.mjs:1129 |
| preuves-k4:PREUVE-k4-T1.md:18 | 2026-11-08 | audit | M-2 : retirer le roster mort `TOUS_LES_MITARBEITER` et l'import du monde de test | EN PROD | scripts/v10/lauf4/kontrollen.mjs (aucun `TOUS_LES_MITARBEITER`) |
| preuves-k4:PREUVE-k4-T1.md:26 | 2026-11-08 | audit | Épingler par un essai le `nach` de PSA et le `ref.maId` de la cloche | EN PROD | src/__tests__/lauf4/kontrollen.test.js:423 (essai ⑨) |
| preuves-k4:PREUVE-k4-T2.md:13 | 2026-11-08 | audit | Suite possible : remplacer la phrase « les quinze Mitarbeiter… » de dokumentAblaufMelden par le vrai roster | PAS EN PROD | jamais écrit (scripts/v10/lauf4/kontrollen.mjs:2464 la porte encore) |
| preuves-k4:PREUVE-k4-T2.md:34 | 2026-11-08 | audit | Essai avec une fiche sans `audit` pour épingler le mutant M5 | PAS EN PROD | jamais écrit |
| preuves-k4:PREUVE-k4-T2.md:43 | 2026-11-08 | coordinateur | Conflit FAKTEN avec t25 résolu par l'union des deux côtés, puis régénération | EN PROD | scripts/v10/lauf4/kontrollen.mjs:2114 (bloc `monat` et rang /18 ensemble) |
| preuves-k4:PREUVE-k4-T3.md:19 | 2026-11-08 | coordinateur | Le train pose D-IDEM ㉕ (réponse retirée ≠ doublon) avec K4 ou avant, jamais K4 seul | EN PROD | src/modules/einsatzsteuerung/repository.js:189 (`!x.zurueckgezogen`) |
| preuves-k4:PREUVE-k4-T3.md:35 | 2026-11-08 | audit | Essai qui relit chaque `quelle` d'idempotenz et refuse un `verhalten` vide | PAS EN PROD | jamais écrit |
| preuves-k4:PREUVE-k4-T4.md:4 | 2026-11-08 | audit | K4 025135734 ACCEPTÉ : `quelle` de todoRepository.aufgabeErinnerungenSenden 146 → 143 | PAS EN PROD | origin/coord/l4-k4-t24 (025135734 non ancêtre ; prod kontrollen.mjs:2424 cite encore todo/repository.js:146) |
| preuves-k4:PREUVE-k4-T4.md:9 | 2026-11-08 | audit | Vider la file du lot : fiche DOUBLE CLICK de durchfuehrungRepository.setzen | EN PROD | scripts/v10/lauf4/kontrollen.mjs:2099 |
| preuves-k4:PREUVE-ma-cablage-T1.md:1 | 2026-11-08 | audit | Hotfix MA L1 (Tank) ACCEPTÉ ; L2 (check-in) REJETÉ : à reprendre | EN PROD | origin/claude/ma-cablage ancêtre de la prod ; corrections ci-dessous |
| preuves-k4:PREUVE-ma-cablage-T1.md:30 | 2026-11-08 | audit | MAJEUR : une seule fonction de clé du check-in, et un banc (clé, statusMelden, rien en nurLesen) | EN PROD | src/modules/antraege/logic.js:980 (checkinRef) |
| preuves-k4:PREUVE-ma-cablage-T1.md:40 | 2026-11-08 | audit | A et B doivent trancher quelle maquette « Für dich » fait foi avant de câbler | PAS EN PROD | jamais écrit (aucune décision trouvée dans le dépôt) |
| preuves-k4:PREUVE-ma-cablage-T1.md:43 | 2026-11-08 | audit | Banc pour le seuil « dringend » (7 jours) du Tank | EN PROD | src/modules/kraftstoff/__tests__/ma-cablage-tank-held.test.jsx:33-34 |
| preuves-k4:PREUVE-ma-cablage-T1.md:44 | 2026-11-08 | audit | Dire à l'utilisateur quand `statusMelden` échoue après le check-in | EN PROD | src/modules/maHeute/checkin.js (toast « warn », relu en T2) |
| preuves-k4:PREUVE-ma-cablage-T2.md:1 | 2026-11-08 | audit | Hotfix MA tête d21b475b0 ACCEPTÉ | EN PROD | d21b475b0 ancêtre de la prod |
| preuves-k4:PREUVE-ma-cablage-T2.md:48 | 2026-11-08 | audit | Sans Schicht, ne pas afficher deux titres « Für dich » dans Heute | PAS EN PROD | jamais corrigé : src/modules/smart/components/LageMitarbeiter.jsx:165 (« Für dich ») et :215 (FuerDichPlatz) |
| preuves-k4:PREUVE-ma-cablage-T2.md:49 | 2026-11-08 | audit | Vérifier sur un vrai téléphone le blocage « Lädt … » après un saut d'horloge | PAS EN PROD | jamais écrit |
| preuves-k4:PREUVE-ma-cablage-2-T1.md:5 | 2026-11-08 | audit | MAJEUR : « Nichts mit Frist heute » seulement si rien n'a d'échéance aujourd'hui, avec banc | EN PROD | src/modules/maHeute/components/HeuteKarten.jsx:138-147 ; src/modules/maHeute/__tests__/ma2-heute-frei-frist.test.jsx |
| preuves-k4:PREUVE-ma-cablage-2-T1.md:36 | 2026-11-08 | audit | Banc pour la fermeture du panneau « Alles zur Schicht » par Échap, par le fond, et avant Dokumente | PAS EN PROD | jamais écrit (aucun banc Escape sur ce panneau) |
| preuves-k4:PREUVE-ma-cablage-2-T1.md:37 | 2026-11-08 | audit | Panneau : mettre le focus dans le dialog et le rendre au bouton à la fermeture | PAS EN PROD | jamais écrit (src/modules/maHeute/components/HeuteKarten.jsx:107 gère Échap, aucun focus) |
| preuves-k4:PREUVE-ma-v19-T1.md:12 | 2026-11-08 | audit | MAJEUR paie : la phrase des pauses doit dire la règle de `pauseMinFor` à la date de la Schicht | EN PROD | src/modules/zeitbefund/maIstHinweis.js:14, :23 |
| preuves-k4:PREUVE-ma-v19-T1.md:31 | 2026-11-08 | audit | Retirer l'affirmation fausse sur les traductions | EN PROD | relu fermé en T3 ; d162ffdef ancêtre de la prod |
| preuves-k4:PREUVE-ma-v19-T1.md:32 | 2026-11-08 | audit | Tolérance 0 : la voie paie ne doit plus changer 0 en 15 | EN PROD | src/legacy/App.jsx:2573 (0 respecté) |
| preuves-k4:PREUVE-ma-v19-T2.md:27 | 2026-11-08 | audit | Banc qui vérifie que chaque règle v21 commence par `.maapp`, observateur seulement si l'app MA est montée | EN PROD | src/lib/maLangeTexte.js ; eaf61ec98 (2d-bis) ancêtre de la prod |
| preuves-k4:PREUVE-ma-v19-T2.md:29 | 2026-11-08 | audit | Césure allemande même quand l'app MA est en polonais ou roumain (accepté pour l'instant) | PAS EN PROD | jamais écrit |
| preuves-k4:PREUVE-ma-v19-T3.md:36 | 2026-11-08 | audit | Épingler le libellé « mehr als 6 Std. → 30 Min. » dans le banc | PAS EN PROD | jamais écrit (aucun test ne contient « mehr als 6 Std ») |
| preuves-k4:PREUVE-ma-v19-T3.md:37 | 2026-11-08 | audit | Détecter un seuil « > » à toute minute, pas seulement à l'heure pleine | PAS EN PROD | jamais écrit (src/modules/zeitbefund/maIstHinweis.js:35 `m % 60 === 1`) |
| preuves-k4:PREUVE-ma-v19-T4.md:25 | 2026-11-08 | audit | `MA_MOBIL_QUERY` exporté mais utilisé nulle part | PAS EN PROD | jamais corrigé (src/styles/maV22.js:22, seul un test le lit) |
| preuves-k4:PREUVE-ma-v19-T4.md:26 | 2026-11-08 | audit | Aligner les seuils téléphone (620 px dans le code, 720 px chez le design) dans un sous-lot sous jeton | PAS EN PROD | jamais écrit (src/lib/maSchlank.js:80 = 620 ; src/styles/maV22.js:22 = 720) |
| preuves-k4:PREUVE-ma-v19-T4.md:28 | 2026-11-08 | audit | Mesurer un écran MA avec de longues données réelles | PAS EN PROD | jamais écrit |
| preuves-k4:PREUVE-ma-v22-k4-T1.md:1 | 2026-11-08 | audit | k4-1 « Für dich » (MaFuerDich) ACCEPTÉ | EN PROD | src/modules/anforderungen/components/MaFuerDich.jsx ; 99f0b4447 ancêtre |
| preuves-k4:PREUVE-ma-v22-k4-T1.md:43 | 2026-11-08 | audit | Banc qui tient « Senden » et les cases désactivés en nurLesen | EN PROD | src/modules/dispoteam/__tests__/komm-schirm-nourri.test.jsx:69 ; src/modules/maHeute/__tests__/ma2-heute-frei-frist.test.jsx:137 |
| preuves-k4:PREUVE-ma-v22-k4-T1.md:44 | 2026-11-08 | audit | Banc de mesure : un élément coupé fait échouer, mesure Checkliste ouverte | EN PROD | scripts/v10/ma-fuer-dich-messen.mjs:50-54 |
| preuves-k4:PREUVE-ma-v22-k4-T2.md:1 | 2026-11-08 | audit | k4-2 Team MA « Für dich » ACCEPTÉ | EN PROD | d65d40218 ancêtre de la prod |
| preuves-k4:PREUVE-ma-v22-k4-T2.md:52 | 2026-11-08 | audit | `kontrollen` ① : le générateur K4 dérive sur la prod, à confier à une tête K4 | PAS EN PROD | origin/coord/l4-k4-t24 (dernier commit non fusionné) |
| preuves-k4:1b-verdict.md:3 | 2026-11-08 | audit | MA-design 1b : porte pixels non franchie (10,4 à 10,9 %), à reprendre | PAS EN PROD | jamais prouvé (aucune mesure sous le seuil trouvée pour 1b) |
| preuves-k4:1b-verdict.md:35 | 2026-11-08 | audit | m1 : ne retirer la ligne « Unterweisung » que si la carte Aushänge a sa liste | EN PROD | src/modules/ma-design/MaHeute.jsx:180, :466 |
| preuves-k4:1b-verdict.md:40 | 2026-11-08 | audit | Chat en « läuft » : pas de saut de ligne (seulement en « vor ») | PAS EN PROD | jamais corrigé (src/modules/ma-design/MaHeute.jsx:135 coupe encore quand phase ≠ nach) |
| preuves-k4:1b-verdict.md:44 | 2026-11-08 | audit | Style du héros (marge avant Fahrgemeinschaft, « Vor Ort seit » vert, halo) comme l'image | PAS EN PROD | jamais prouvé |
| preuves-k4:1b-verdict.md:51 | 2026-11-08 | audit | En-tête et barre : « Nicht stören » en frei, avatar, hauteur et ombre de la barre | PAS EN PROD | jamais prouvé |
| preuves-k4:1b-verdict.md:56 | 2026-11-08 | audit | Seeds Heute et « Für dich » (documents BS, compteurs, libellés, Tankbeleg, FG, LN) comme l'image | PAS EN PROD | jamais prouvé |
| preuves-k4:b1r-verdict.md:3 | 2026-11-08 | audit | B1-r Team REJETÉ (M1 à M4), jeton App.jsx refusé en l'état | EN PROD | e1e4eda742 et suites ancêtres ; corrections ci-dessous |
| preuves-k4:b1r-verdict.md:14 | 2026-11-08 | audit | M1 : pas de feuille CSS brute du prototype team.html | EN PROD | src/modules/maTeamB1/team-b1.css (team-maquette.css absent de la prod) |
| preuves-k4:b1r-verdict.md:16 | 2026-11-08 | audit | M2 : couleurs Team ramenées aux jetons MA (pas de hex inventés) | EN PROD | src/modules/maTeamB1/team-b1.css (0 hex) ; team-tokens.css absent |
| preuves-k4:b1r-verdict.md:18 | 2026-11-08 | audit | M3 : en Nur-Ansicht, ne pas lire « Für dich » ni les Gruppen du compte connecté | EN PROD | src/modules/maTeamB1/useTeamMaChats.js:30, :72 |
| preuves-k4:b1r-verdict.md:20 | 2026-11-08 | audit | M4 : brancher onDisposition, la quittance viewAs et le vrai compte de Mitteilungen | EN PROD | src/modules/maTeamB1/__tests__/team-dispo-quittung-mitteilungen.test.jsx:44 |
| preuves-k4:b1r-verdict.md:24 | 2026-11-08 | audit | Les 14 lignes et une mesure sur la coque entière contre team.png | PAS EN PROD | jamais prouvé (b1r9 encore rouge, aucune mesure verte trouvée) |
| preuves-k4:b1r7-verdict.md:21 | 2026-11-08 | audit | Réserve sous la liste Team comme l'image | EN PROD | relu levé en b1r9 (page +31 px) ; 93e6861387 ancêtre |
| preuves-k4:b1r8-verdict.md:32 | 2026-11-08 | audit | Bureau : tête, onglets à 14 px, arête de colonne continue, filigrane | EN PROD | relu levé en b1r9 ; 93e6861387 ancêtre |
| preuves-k4:b1r8-verdict.md:34 | 2026-11-08 | audit | Couleurs A1 (fond, pilule inactive, Einschalten, pastille, heure) | PAS EN PROD | jamais prouvé |
| preuves-k4:b1r8-verdict.md:37 | 2026-11-08 | audit | Compteurs d'onglets à 1,93:1 en sombre (contraste) | PAS EN PROD | jamais prouvé |
| preuves-k4:b1r9-verdict.md:27 | 2026-11-08 | audit | Bureau : colonne liste Team à environ 419 px CSS | EN PROD | src/modules/maTeamB1/__tests__/team-bureau.test.jsx:61 (`--mx-team-liste-b:clamp(421px,…)`) |
| preuves-k4:b1r9-verdict.md:28 | 2026-11-08 | audit | Téléphone : pilule « Mitteilungen 20 » coupée au bord droit | PAS EN PROD | jamais prouvé |
| preuves-k4:b1r9-verdict.md:29 | 2026-11-08 | audit | Typographie du héros et des lignes Team ; icône « Archiviert » pleine | PAS EN PROD | jamais prouvé |
| preuves-k4:b1r9-verdict.md:30 | 2026-11-08 | audit | Avatars : jetons de teinte par Abteilung | EN PROD | src/modules/ma-design/__tests__/team-abteilung-jetons.test.js:43 |
| preuves-k4:b2r-verdict.md:3 | 2026-11-08 | audit | B2 (MaNav) ACCEPTÉ ; au train, B2 après claude/ma-design | EN PROD | cf24edc4bc et 5b66e3a595 ancêtres de la prod |
| preuves-k4:b2r-verdict.md:18 | 2026-11-08 | audit | Mineur A1 : fond navy de `.mx-side` plus clair que l'image | PAS EN PROD | jamais prouvé |
| preuves-k4:c1-verdict.md:3 | 2026-11-08 | audit | MA-C1 Profil ACCEPTÉ | EN PROD | src/modules/ma-profil/ProfilMaquette.jsx ; 59b2488ac8 ancêtre |
| preuves-k4:c1-verdict.md:24 | 2026-11-08 | audit | m1 : banc pour les gardes savePassword, updMe, unterkunftProblemMelden | EN PROD | src/modules/ma-profil/__tests__/profil-maquette.test.jsx:262-286 |
| preuves-k4:c1-verdict.md:25 | 2026-11-08 | audit | m2 : DatumFeld sans texte doublé à 390 | EN PROD | classe `mx-prof-dat` (relu levé en c1c, a33d2d075d ancêtre) |
| preuves-k4:c1-verdict.md:26 | 2026-11-08 | audit | m3 : retirer `mx-sd-warn sm` (un `.sm` nu) | EN PROD | src/modules/ma-profil/ProfilMaquette.jsx (plus de `mx-sd-warn sm`) |
| preuves-k4:c1-verdict.md:27 | 2026-11-08 | audit | m4 : chaînes du Profil par `tt()` | EN PROD | src/modules/ma-profil/ProfilMaquette.jsx:496, :748 |
| preuves-k4:c1-verdict.md:28 | 2026-11-08 | audit | m5 : MeineUnterschriften dans la colonne, carte FG non coupée | EN PROD | relu levé en c1c ; a33d2d075d ancêtre |
| preuves-k4:c1-verdict.md:30 | 2026-11-08 | audit | m5 : titre « Passwort ändern » en capitales comme les autres | PAS EN PROD | jamais prouvé |
| preuves-k4:c1c-verdict.md:26 | 2026-11-08 | audit | n3 : même initiales pour la même personne dans l'en-tête et le Profil | PAS EN PROD | jamais prouvé |
| preuves-k4:c1c2-verdict.md:8 | 2026-11-08 | audit | Réparer le harnais coque-profil à 1440 (`.mx-avb` invisible) | PAS EN PROD | jamais écrit |
| preuves-k4:c1c2-verdict.md:15 | 2026-11-08 | audit | Porte Profil : il faut une image de référence signée, sinon ne jamais compter « porte franchie » | PAS EN PROD | jamais écrit |
| preuves-k4:c1c2-verdict.md:19 | 2026-11-08 | audit | C1 : plus de styles en ligne ni de px bruts dans ProfilMaquette.jsx | EN PROD | src/modules/ma-profil/ProfilMaquette.jsx (0 `style={{`) |
| preuves-k4:c1c2-verdict.md:28 | 2026-11-08 | audit | C2 : les 24 styles en ligne de ma-einreichen passent en classes | EN PROD | src/modules/ma-einreichen/MaC2*.jsx (0 `style={{`) |
| preuves-k4:coq8728-verdict.md:16 | 2026-11-08 | audit | B3 : envelopper le semis dans `paletteSaatWarten` (bandeau au chargement) | EN PROD | src/modules/maB3/seedPalette.maB3.js:6, :35 |
| preuves-k4:coq8728-verdict.md:20 | 2026-11-08 | audit | Heute frei sur l'arbre : « 1 mit Frist heute » au lieu de « 2 » (semis à vérifier) | PAS EN PROD | jamais prouvé |
| preuves-k4:coq8728-verdict.md:21 | 2026-11-08 | audit | Heute läuft au-dessus de 5 % : remesurer après le bandeau | PAS EN PROD | jamais prouvé |
| preuves-k4:e5e4-verdict.md:8 | 2026-11-08 | audit | Nur-Ansicht : une action impossible doit être ABSENTE, pas grisée avec un motif (boutons de Heute) | EN PROD | src/modules/ma-design/MaHeute.jsx (plus de « In dieser Ansicht nicht verfügbar ») |
| preuves-k4:e5e4-verdict.md:10 | 2026-11-08 | audit | Même règle pour MaAbweichungMelden (bouton grisé en nurLesen) | PAS EN PROD | jamais corrigé (src/modules/audit/components/MaAbweichungMelden.jsx:170 `disabled={nurLesen}`) |
| preuves-k4:e5e4-verdict.md:11 | 2026-11-08 | audit | Rendre des chiffres en thème sombre sur l'arbre final | PAS EN PROD | jamais écrit |
| preuves-k4-gesendet:PREUVE-K4-GESENDET.md:10 | 2026-11-08 | audit | M1 : « Gesendet » doit reconnaître les statuts « abgezogen » et « entfallen » (9 statuts au banc) | EN PROD | src/modules/chat/gesendetAnsicht.js:8 (ANTRAG_TIMELINE_WORT) |
| preuves-k4-gesendet:PREUVE-K4-GESENDET.md:15 | 2026-11-08 | audit | m2 : « rueckfrage » affiché « Rückfrage », pas « In Bearbeitung » | EN PROD | src/modules/chat/gesendetAnsicht.js:8 |
| preuves-k4-gesendet:PREUVE-K4-GESENDET.md:8 | 2026-11-08 | coordinateur | Poser k4 avant k6 (lignes App.jsx voisines), k6 rebasé | EN PROD | origin/coord/ma-v22-k4 et origin/coord/ma-v22-k6 ancêtres ; src/legacy/App.jsx:21431-21432 |
| preuves-k4-gesendet:PREUVE-K4-GESENDET-R2.md:3 | 2026-11-08 | audit | Gesendet ACCEPTÉ | EN PROD | 51a77dea89 ancêtre de la prod |
| preuves-k4-gesendet:PREUVE-K4-GESENDET-R2.md:8 | 2026-11-08 | audit | Statut final : l'étape du milieu s'allume même sans Prüfung (accepté comme « étape franchie ») | EN PROD | état accepté : src/modules/chat/gesendetAnsicht.js |
| preuves-k4-gesendet:PREUVE-K4-TAUSCH.md:15 | 2026-11-08 | audit | M1 Tausch : un seul appel au double tap, boutons gelés pendant l'envoi | EN PROD | src/modules/anforderungen/components/MaFuerDich.jsx:53, :80-81 |
| preuves-k4-gesendet:PREUVE-K4-TAUSCH.md:20 | 2026-11-08 | audit | m2 Tausch : afficher le jour pour d de 7 à 13 (semaine suivante) | EN PROD | src/modules/anforderungen/tauschAnsicht.js:8 (`TAGE[s.d % 7]` + « (KW+1) ») |
| preuves-k4-gesendet:PREUVE-K4-TAUSCH.md:21 | 2026-11-08 | audit | Transmettre un motif de refus du Tausch | EN PROD | src/modules/anforderungen/tauschRepository.js:81 ; MaFuerDich.jsx:80 |
| preuves-k4-gesendet:PREUVE-K4-TAUSCH-R2.md:13 | 2026-11-08 | audit | M2 : libérer la garde après une erreur (finally), banc « échec puis réessai = 2 appels » | EN PROD | src/modules/anforderungen/components/MaFuerDich.jsx:87 |
| preuves-k4-gesendet:PREUVE-K4-TAUSCH-R4.md:3 | 2026-11-08 | audit | UI Tausch ACCEPTÉE | EN PROD | 1d6df2129e ancêtre de la prod ; migration 20261108200000_ma_tausch_an_kollegen.sql |
| preuves-k4-gesendet:PREUVE-K4-VIEWAS.md:14 | 2026-11-08 | audit | En Nur-Ansicht, dire « nicht sichtbar » au lieu d'un « Für dich » vide | EN PROD | src/modules/anforderungen/components/MaFuerDich.jsx:11 (MA_ANSICHT_SPERRWORT) |
| preuves-k5-250500:PREUVE-250500.md:25 | 2026-11-08 | audit | Banc 250500 : limites 3/7/14 jours, périmètre du retrait, repli createdAt, mutants R3 R4 R6 rouges | EN PROD | src/__tests__/ma-heute-srv/ks-beleg-mahnung-server-pglite.test.js:194, :213 |
| preuves-k5-250500:PREUVE-250500.md:31 | 2026-11-08 | coordinateur | 250500 non posée tant que le banc n'est pas complet | EN PROD | supabase/migrations/20261108250500_waechter_ks_beleg_mahnung.sql (posée après banc complet) |
| preuves-k5-250500:PREUVE-250500-R2.md:3 | 2026-11-08 | audit | 250500 ACCEPTÉE | EN PROD | supabase/migrations/20261108250500_waechter_ks_beleg_mahnung.sql |
| preuves-k5-250500:PREUVE-250500-R2.md:13 | 2026-11-08 | audit | Cas « destinataire retiré de glocke_empfaenger → sa ligne seule est retirée » (R8) | EN PROD | src/__tests__/ma-heute-srv/ks-beleg-mahnung-server-pglite.test.js:29 (⑧) |
| preuves-k5-250500:PREUVE-250500-R2.md:14 | 2026-11-08 | coordinateur | Passation (aktiv, uebernommen = ks-beleg-mahnung) : geste de Deploy séparé après contrôle en staging | PAS EN PROD | jamais écrit (aucune migration ne pose `uebernommen` ; 20261108250200_waechter_uhr_nichts_uebernommen.sql) |
| preuves-k5-250800:PREUVE-250800.md:15 | 2026-11-08 | audit | U6 : banc qui prouve que le tick redéfini par 250800 pose encore la relance Tank | EN PROD | src/__tests__/ma-heute-srv/uk-bedarf-server-pglite.test.js (⑦, 11 cas) |
| preuves-k5-250800:PREUVE-250800.md:18 | 2026-11-08 | audit | U4, U5, U7 : retrait limité à sa famille, apparié par destinataire, limite de semaine exacte | EN PROD | src/__tests__/ma-heute-srv/uk-bedarf-server-pglite.test.js |
| preuves-k5-250800:PREUVE-250800.md:22 | 2026-11-08 | audit | Une clé présente mais illisible doit faire sortir AVANT le retrait (pas de retrait en masse) | EN PROD | supabase/migrations/20261108250800_waechter_uk_bedarf.sql:354, :364, :373 |
| preuves-k5-250800:PREUVE-250800.md:28 | 2026-11-08 | coordinateur | 250800 non posée avant ces corrections | EN PROD | supabase/migrations/20261108250800_waechter_uk_bedarf.sql (version corrigée en prod) |
| preuves-k5-250800:PREUVE-250800-R2.md:11 | 2026-11-08 | audit | J3 : cas « state:unterkunft_regeln illisible » au banc | EN PROD | src/__tests__/ma-heute-srv/uk-bedarf-server-pglite.test.js:33 |
| preuves-k5-250800:PREUVE-250800-R2.md:14 | 2026-11-08 | coordinateur | Ordre de pose 250600, 250500, 250800 ; passation famille par famille après staging | PAS EN PROD | migrations posées (20261108250600, 250500, 250800) mais passation jamais écrite (aucune migration ne pose `uebernommen`) |
