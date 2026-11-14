# Décisions du propriétaire pour le programme (14.11)
- 06:59Z — D-1 (plan 3) : « oui on peut modifier » un message envoyé. La règle KOMM-12 du 10.11 reste ; l'ancien « Bearbeiten NON » du 08.11 est levé.
- 06:59Z — D-2 (plan 3) : les Schichten P0 de la KW47 sont marquées par les profils Einsatzleitung, Geschäftsführung, Admin.
- 06:59Z — D-3 (plans 1 et 3) : oui, afficher « abwesend » aussi pour les congés.
- 07:01Z — Teamleiter et paie : LECTURE SEULE (ferme aussi la décision 6 du plan paie).
- 07:01Z — Comptes de test : archiver À LA FIN DE LA CAMPAGNE (pas avant).
- 07:01Z — « 4) oui » : le QM voit la Diagnose ; modération de « Alle Mitarbeiter » (compris comme oui aux deux, dit au propriétaire).
- 07:01Z — Blob aus (zeile-c/d) et Leerstand : explication demandée, PAS ENCORE TRANCHÉ.
- 07:01Z — ABANDONNÉS À RÉINTÉGRER (ordre du propriétaire) : (a) droit LN-Postfach séparé ; (b) backfill « lignes vides seulement », réécrit sur la version de prod ; (c) correction « Duplizieren » (h3-appjsx-dup) ; (d) l-perf (absent du 39). Entrent au programme ; démarrage avec le programme validé.
- 07:03Z — « on suit ton Vorschlag / ta proposition » : Blob aus = OUI, EN DERNIER (après le train 43, un domaine à la fois, petit domaine sans paie d'abord, comparaison bloc/lignes avant). Leerstand = REPRENDRE (maison vide = 100 % Leerstand en Gemeinkosten, décisions manuelles gardées).

## QCM du propriétaire (07:17Z, réponses à l'écran)
- 1 B5 : OUI, réduction à la main par le Lohnmanager (l'app ne réduit jamais seule). P36 reste au train 41.
- 2 Lohn A–G : « les décisions du Lohn s'appliquent ab September » ; « aucun mois n'est clos donc les corrections peuvent s'appliquer ». → recalcul à partir de septembre. À VÉRIFIER avant allumage : état réel des verrous de mois en prod (lecture seule).
- 3.1 FZ 125 %/100 % : garder les deux pour l'instant, l'écran montre l'écart.
- 3.2 Stichtage : modifiables par le Lohnmanager seul, confirmation + Verlauf.
- 3.3 Défauts contraires à la loi : afficher avec avertissement, paie inchangée.
- 3.4 Mindestlohn, Midijob, Pfändungsfreigrenze : ajouter, alerte seule.
- 3.5 Bundesland : un Land pour l'entreprise (Hessen par défaut).
- 3.6 Pausen : une table, avertissement sans blocage.
- 3.7 Minijob-Grenze : « le Lohnmanager doit pouvoir avoir ce réglage, l'activer, mais au préalable il doit comprendre ce que c'est ; TOUS les réglages doivent être bien expliqués ». → réglage daté à l'écran, activé par le Lohnmanager ; texte d'explication obligatoire pour CHAQUE réglage de Lohn-Einstellungen.
- 4.1 arrondi CSV/DATEV : garder l'actuel. 4.2 Feiertag/Urlaub futurs : comptent une fois le jour passé. 4.3 arrondi Büro : garder l'actuel.
- 4.4 Krank chantier : garder aujourd'hui + avertissement. 4.5 heures d'octobre : revue par le Lohnmanager dans l'app.
- 5 Lit dans un mois clos : retrait accepté + cloche Verwaltung.
- 6 Loyer au jour : à partir du 01.12.2026.
- 7 IA Josan : allumée ; « c'est l'Admin qui peut couper » (pas la GF).

## QCM n°2 du propriétaire (07:29Z) — décisions de la passation du 10.11
- Mietmaterial, vue Buchhaltung pour la Lohnbuchhaltung : NON confirmé.
- Personalbuch, montants : « Lohnbuchhaltung, Geschäftsführung, et ça doit remonter aux statistiques ». → droit de lecture des montants pour ces deux profils (ajout, serveur aussi) + les montants du Personalbuch alimentent la Statistik. NOUVEL ITEM (train 42).
- Fuites F1–F4 (lot J) : « selon ton Vorschlag » → proposition M4 : fermer les quatre, dans l'ordre proposé par le lot J, staging d'abord, écran contrôlé avant (train 43).
- Salarié sans fonction : NON PLANIFIABLE (remplace « = Helfer avec exemption » tranché le 11.11). Change qui est planifiable : à livrer derrière un interrupteur, compter d'abord les personnes sans fonction, avis à la Dispo. NOUVEL ITEM (train 42, allumage 43).
- Chat de groupe, membre ré-ajouté : voit TOUT l'historique.
- Mietmaterial : suivi simple du remboursement de la Kaution : OUI. Fin de Baustelle = clôture du projet. NOUVEAUX ITEMS (train 42).
- Dokumentation, tables Verwaltung : masquer le médical (droit santé).
- RESTE À POSER : statistiques D1, D3–D6 (texte d'origine pas encore retrouvé).
- 07:38Z — Statistiques D1, D3–D6 (texte d'origine introuvable dans le dépôt) : « tu les tranches selon ton Vorschlag ». RÈGLE DU PROPRIÉTAIRE : « TOUS les coûts (Kosten) dans l'app doivent remonter chez le Statistiker ». → NOUVEL ITEM (train 42) : inventaire de toutes les sources de coûts de l'app (Lohn, Büro, Kraftstoff, Fuhrpark/Reparatur/Bußgeld/Leasing, Material et Mietmaterial + Kaution, Unterkunft + Leerstand, PSA/Verwaltung, Personalbuch, Schulung, Nachträge, Gemeinkosten, coûts « ohne Baustelle ») et preuve, source par source, qu'elle arrive dans la Statistik ; ce qui manque est branché. Toute question Statistik ouverte est tranchée par M4 dans le sens : le coût est compté et visible du Statistiker.

## 14.11 09:49Z — allumage des interrupteurs du train 38
Proposition de M4 : « dès que les captures sont propres, j'allume les 10 autres interrupteurs un par un, staging d'abord ». Réponse du propriétaire : « tu tranches selon ton vorschlag ».
Donc : les 10 interrupteurs du 38 (hors fuhrpark:fahrzeug_notiz_eng, 403 sous EIN, à corriger d'abord) s'allument AVANT le train 43, un par un, staging puis prod, chacun seulement si : captures locales AUS/EIN 390/1440 clair/sombre sans défaut ; prérequis de la table d'allumage remplis (ex. fuhrpark:fuehrerschein_tl_el attend A8/A9 en prod) ; contrôle de la prod après chaque allumage (err24). Cette phrase vaut accord du propriétaire pour ces UPDATE de read_from en prod.

## 14.11 ~10:25Z — circulation de l'information (ordre du propriétaire, pour économiser l'usage)
Verbatim : « pour economiser l usage les fenetres elle meme ne communique q uexclusivement entre elle qu a travers le coordinateur...c est le coordinateur qui recoit l info et partage aux fenetres de son compte correspondant ».
Règle appliquée :
- Une fenêtre n'écrit JAMAIS directement à une autre fenêtre (ni de son compte, ni d'un autre compte). Elle écrit seulement à son coordinateur.
- Coordinateurs : M3 pour les fenêtres M3 ; M5 pour les fenêtres M5 ; pour les fenêtres M4, CTRL est le point d'entrée unique (il traite, et remonte à M4 seulement ce qui demande une décision).
- Entre comptes : seulement de coordinateur à coordinateur (M3 ↔ M4 ↔ M5). Le coordinateur qui reçoit redistribue aux fenêtres de son compte concernées.
- Un message bus adressé directement à une fenêtre d'un autre compte n'est plus envoyé ; s'il arrive, la fenêtre ne le traite pas et le renvoie à son coordinateur.
- Les messages restent courts : un seul message regroupé par sujet, pas d'accusé de réception séparé quand une réponse suit dans les 20 min.
Précision du propriétaire (10:27Z) : « tout passe par le coordinateur du compte qui recois l info et repartage a ses fenetre tout en disant le nexte schritee ». Donc chaque message qu'un coordinateur redistribue à une fenêtre se termine par « PROCHAINE ÉTAPE : … » (ce que la fenêtre fait ensuite, et pour quand).
Précision du propriétaire (10:29Z) : « il le fait chaque 12 min..et c est la seule syncronisation entre le coordinateur et ses fenetres ». Donc : UNE synchronisation toutes les 12 min entre un coordinateur et ses fenêtres, et rien d'autre entre les deux. Les fenêtres déposent leurs infos (RENDU, BLOQUÉ, questions) au coordinateur ; il les lit et répond à toutes en une passe, toutes les 12 min, avec « PROCHAINE ÉTAPE ». Seule exception retenue par M4 : un incident en prod (erreurs, sécurité) est signalé tout de suite.
Précision du propriétaire (10:30Z) : « et la synchronisation entre tout les coordinateur c est chaque 10 min ». Donc : M3, M4 et M5 se synchronisent toutes les 10 min (bus), en un message groupé chacun : ce qui est fini, ce qui bloque, ce qu'il faut à l'autre compte, PROCHAINE ÉTAPE. Rythmes : coordinateurs entre eux = 10 min ; coordinateur ↔ ses fenêtres = 12 min.
Précision du propriétaire (10:31Z) : « mais exeption pour le travail de ctrl qui est a part ». Donc CTRL n'est PAS soumis aux règles de circulation et de rythme : son travail de contrôle reste à part (vérifier que M4 suit le programme à la lettre, réintégrer ce qui est recalé, vérifier toutes les fenêtres et les autres comptes, se synchroniser avec elles toutes les 10 min, envoyer ses rapports à M4). Il peut interroger directement n'importe quelle fenêtre des 3 comptes pour ce contrôle. La coordination opérationnelle des fenêtres M4 (consignes, réponses, PROCHAINE ÉTAPE, toutes les 12 min) revient à M4, coordinateur du compte.
Validation du propriétaire (10:32Z) : il valide le schéma de 10:29Z (« ceci est excellent »). Donc : coordinateurs entre eux (M3, M4, M5) toutes les 10 min ; coordinateur ↔ fenêtres toutes les 12 min ; côté M4, CTRL fait la passe de 12 min avec les fenêtres M4, et M4 fait la synchro de 10 min avec M3 et M5. L'exception « travail de CTRL à part » = son contrôle (programme, réintégrations, interrogation directe des fenêtres des 3 comptes) n'est pas soumis aux règles de circulation. La correction de 10:31Z (M4 fait lui-même la passe de 12 min) est annulée.
Précision du propriétaire (10:33Z) : « ctrl prend l info de tes synchronisation pour partager le boulot dans tes fenetres ». M4 écrit chaque synchro des coordinateurs dans travail/M4/SYNC-COORD.md ; CTRL la lit à chaque passe de 12 min et répartit le travail aux fenêtres M4.
Décision du propriétaire (10:36Z) : « dans tout le compte pour toutes les fenetres de tt les compte programme le bon model selon ton vorschlag ». Règle des modèles (proposition M4, validée) :
- Opus 5.5 : décisions, prod, paie, SQL, droits — coordinateurs M3/M4/M5, CTRL, A.mig, a2-droits ; M3 paie (rech, app37, lohnein, paiea39, lu) ; M5 : fenêtres argent/coûts (C5) et droits.
- Opus 5 : code d'écrans et de modules ordinaires (les autres fenêtres qui écrivent du code).
- Sonnet 5.5 : travail purement mécanique (captures d'écran, rejeux de bancs sans code).
Limite technique : un coordinateur ne peut pas changer le modèle d'une fenêtre déjà ouverte. Le changement se fait par /model dans la fenêtre (propriétaire), ou à la création d'une nouvelle fenêtre (paramètre modèle). Toute fenêtre créée à partir de maintenant reçoit le modèle de cette règle.
Ordre du propriétaire (10:52Z) : paralléliser au maximum la formation des trains (80 % du travail existe). → ORGANISATION-PARALLELE.md : départ immédiat sur le candidat e0744362ca (règle « pas de code avant le gel » levée), branches en escalier 40/41/42 par fenêtre, 2 assembleuses continues (ASM-40, ASM-41-42), fichiers à jeton livrés en « lignes » appliquées par l'assembleuse, SQL 40–42 préparé et testé ensemble, captures continues, prod toujours un train après l'autre.

## 14.11 ~11:05Z — TRAVAIL AUTONOME (le propriétaire se déplace)
Verbatim : « Le travail doit se faire automatiquement. Aucun travail ne doit s'arrêter à cause d'une décision que je dois prendre. S'il y a une décision à prendre, vous regardez mon vote loud, sinon vous décidez selon votre recommandation. […] S'il y a une décision à prendre, tu tranches automatiquement et c'est valable pour les autres comptes. […] tout doit être tranché par les coordonnateurs des comptes. Et ils doivent te faire signe et ils doivent trancher selon ta vision des choses ou selon le plan. »
Application (M4) :
1. Aucune attente du propriétaire. Pour toute décision : (a) une décision écrite du propriétaire existe (ce fichier, le programme validé) → on l'applique ; (b) sinon le PLAN décide ; (c) sinon le coordinateur du compte tranche selon la recommandation de M4, puis l'écrit dans sa synchro (« DÉCIDÉ : … ») pour que M4 le voie. Une décision qui touche plusieurs comptes est tranchée par M4.
2. Cette phrase vaut accord du propriétaire pour les UPDATE app_config en prod PRÉVUS PAR LE PROGRAMME VALIDÉ (allumages du 38 et du 43), toujours un par un, staging → prod, avec les 3 conditions de CTRL et err24 après chacun. Elle ne vaut PAS pour un allumage hors programme.
3. Poses : chaque train part en staging puis en prod dès que ses portes sont vertes (bancs, captures, contrôle CTRL), sans attendre le propriétaire.
4. Restent INTERDITS quoi qu'il arrive (aucune « recommandation » ne les lève) : DELETE en prod, refus du propriétaire (vidéo, AD-4, 030100, T45, R1 ancien, kvs:lohnsaetze, Q4), ArbZG allumé, correction de paie par SQL, secret dans un commit, force-push, PR, toucher main, retirer un droit sans interrupteur AUS.
5. GF-25 (texte de l'ordre du 24.10 introuvable) : n'attend plus. M5 le code selon sa meilleure lecture du plan (PLAN-4), DERRIÈRE un interrupteur AUS, et l'écrit dans DECISIONS (« GF-25 : lecture retenue … ») ; le propriétaire pourra corriger avant l'allumage.
6. Les boucles tournent seules : M4 (synchro 10 min), CTRL (passe 12 min), coordinateurs M3 et M5 (synchro 10 min, programmée par eux-mêmes avec send_later). Aucun ne s'arrête faute de réponse.

## 14.11 ~11:06Z — RÈGLE DES TRAINS (ordre du propriétaire, reçu par CTRL, travail/M4/controle/REGLE-TRAINS.md)
Verbatim : « Rien ne part dans un autre train. S'il y a un conflit, le conflit doit être solutionné immédiatement par une fenêtre. Rien n'a le droit d'aller dans un autre train ou d'être déplacé dans un autre train parce qu'il fait conflit. Le déplacement hors programme d'un train pour l'autre doit être fait en cas de force extrêmement majeure. Mais sinon, le plan doit être scrupuleusement respecté, quelles qu'en soient les conditions. »
Remises en ordre par M4 (11:08Z) :
- P029-3 reste au 41 dans P2 E5 (SOCLE) ; ma mention « en tête du 42 » est ANNULÉE.
- A5 (433010), A7 (432980), B15 (432970) REVIENNENT au 41 (programme). Le conflit de dépendance (433050 / 432990 d'E7 au 40 lisaient la reconnaissance de session de 433010) est RÉSOLU au 40 par A.mig : 433050 et 432990 ne doivent dépendre d'aucun objet du 41 (garde propre, ou absence tolérée), dry-run cumulé à l'appui.
- GF-04 REVIENT au 41 (TRAIN-41.txt l.119). Il quitte la tête de la file du 40. Au 41, ordre des lignes : J1 d'abord, GF-04 ensuite, E5 en dernier.
- J5 (40) : son contenu était déjà présent AVANT la fusion de m3/tutorial-13-39-1113 (la fusion n'a rien apporté). Rien n'a donc été avancé : J5 reste un item du 40, livré au 40 comme CONTRÔLE (les 13 chapitres vérifiés sur le candidat 40). Aucun retrait de code.
- Correctifs des allumages 38 (n°1 geste MA, fahrzeug_notiz 403, n°7 défaut 390, n°5 cron) : ce sont des corrections d'un train DÉJÀ EN PROD (38). Ils sont faits TOUT DE SUITE et entrent dans le gel 39 comme petites corrections. Le gel les attend (petits, déjà en cours) ; les allumages 38 suivent la pose du 39.
Demande du propriétaire (11:11Z) : « comment optimiser davantage l'organisation de tous les agents pour avoir 0 erreur, de ce compte et des autres comptes ? » → travail/M4/plan/ZERO-ERREUR.md, applicable tout de suite aux 3 comptes (mode autonome).
Validation du propriétaire (11:20Z) : « je suis d'accord avec ce programme » — ZERO-ERREUR.md (8 règles) VALIDÉ par le propriétaire ; il s'applique aux 3 comptes.

## 14.11 11:46Z — décisions M4 en mode autonome (le propriétaire peut les corriger)
- ACTES DE GEL 39 :
  (1) c-eventlog 102 → 103 : le 103e déclencheur est trg_12 de D4 (432930), un item du 39. L'acte de registre (M5 B, m5/t39-rouges-1114) est VALIDÉ.
  (2) befunde-01 ③ : gate-sweep.json est régénéré après D25. Le registre prend les 4 portes neuves du 39 : VALIDÉ, ce sont des portes légitimes du 39.
  (3) kontrollen ① et ⑦ : le passage au vert demanderait de réécrire les drehbuch datés 2026-11-26 et 11-27, ce qui est INTERDIT (artefacts figés). Ils sont déclarés « rouge de gel connu » au 39, avec l'assertion intacte, et fermés par DIAG B12 au 41 (régénération par scripts/v10/lauf4/kontrollen.mjs, item du programme). Aucun item ne change de train.
- GF-25 (lecture de M5) : le Teamleiter ne décide aucun Antrag ; Urlaub, Gespräch et Sonstiges vont à la GF ou à l'Admin (team-app.html:1864, INTERACTIONS-MAQUETTES.md:259). Clé antraege:gespraech_teamleiter AUS.
- P54 (b), plancher légal des congés Teilzeit (BUrlG § 3) : le nombre de jours travaillés par semaine n'existe pas dans les données. RECOMMANDATION APPLIQUÉE : un champ optionnel « Arbeitstage pro Woche » dans le Vertrag du MA (donnée du contrat, sans migration SQL), saisi par la Verwaltung ou le Lohn. Le plancher = 4 × ce nombre. Si le champ est vide, aucun plancher n'est calculé et une indication « Arbeitstage/Woche fehlt » s'affiche. Le tout derrière une clé AUS (lohn:urlaub_mindest_teilzeit). Le propriétaire peut changer la source du chiffre avant l'allumage.
- Porte-rendu ⑦ : une clé purement client (lue seulement par l'app) n'entre PAS dans ETAT-CIBLE.json (réservé aux gardes lues par une migration) ; elle doit avoir sa fiche docs/schalter. La porte l'accepte ainsi.
- kvEigen.js : un seul écrivain = a2-droits (P04 au 40). La ligne l.38 de UK-01 (ba-18, M5) est envoyée en lignes, et a2-droits l'applique au train d'UK-01.

## 12:03Z — décisions M4 (mode autonome)
- E71 (DIAG, B12) : DÉCIDÉ selon DIAG et CTRL. Rien n'entre dans le joueur. B12 s'arrête à 2/2. CONSÉQUENCE ACCEPTÉE, nommée : les rouges « acteur ≠ journal » (dont kontrollen ① et ⑦) restent des rouges DÉCLARÉS, avec leur cause écrite, jusqu'après 43. Ils ne sont pas fermés au 41. Les 5 libellés-personnes que B12 1/2 et 2/2 ont mis dans les données seront remplacés après 43, par la même décision que les 27 noms (des pseudonymes de forme humaine) : TROUS. Rien n'est retiré maintenant.
- L5 (RAPPELS, 42) « Letzte Erinnerung » : (b), sans colonne, clé AUS.
- A18 (ablage.js, src/lib, écrit par a2-droits) : s-lib37 est archivée. Les quatre yeux sont faits par SOCLE.
- t12 (ETAT-CIBLE 153/154) : il est porté par M5 B. B n'est pas COMPLET tant que 154/154 n'est pas vert.

## 12:05Z — décisions M4 (suite)
- P100 G4 : la « décision écrite » (audit des notifications l.348, « pas de correctif ») vient d'un audit. Elle n'est PAS dans les décisions du propriétaire. Le PLAN prime : G4 au 42, derrière une clé AUS.
- L5 : la décision (b) de 12:03Z est RETIRÉE. CTRL a établi que m-R1 est couvert et que le reste relève de R1 ancien, refusé par le propriétaire. L5 = la lecture seule (faite, voir L5-RESULTAT.md). Pas de 3e étage, pas de texte « Letzte Erinnerung ».
- A11Y P99-D :
  - (a) toast ≥1440 : ancré au bord droit de la colonne de contenu, pas de la fenêtre. À 320 : pleine largeur moins 16 px de chaque côté, au-dessus de la barre du bas. Derrière la clé du lot, contrôle nav37 avant allumage.
  - (b) seuil 430 → 620 pour les 3 pièces solidaires seulement (.mobbar, --mobbar-raum, .content). Le reste du bloc @media(max-width:430px) ne bouge pas.
  - (c) on retire la place de 72 px quand il n'y a pas d'image. Rien ne change quand l'image existe. .wis-kopf : mesure nav37 avant d'écrire.
- Captures n°7 et fahrzeug_notiz_eng prouvées : allumage APRÈS la pose du 39, une à la fois, avec le verrou.
- 12:07Z · n484 paquet-02 (S2 VERLAUF-DOPPELZAEHLUNG-ARCHIV-01) : le porteur est VERLAUF (lot-n484-paquet, verlauf.js). Au gel, la vidange par paquets ne tourne toujours pas (verlauf.js l.653 saute la tranche). « 50 pour 50 » ne prouve donc rien. VERLAUF re-mesure paquet-02 APRÈS son correctif paquet-01, sur sa branche. Si l'écart est clos, il l'écrit avec la preuve. Sinon le banc reste rouge et déclaré. Aucun banc retiré.
- 12:07Z · E72 : d'accord avec CTRL (DATENCENTER seul porteur des lignes App.jsx 1350/1379/2962).
- 12:12Z · E75 (1) P3 P101 part 1 « retrait d'un message abusif par la direction » : le PLAN prime (le verdict du lot t2-droits ne vient pas du propriétaire). Conditions :
  - derrière une clé AUS ;
  - le « retrait » est un MASQUAGE marqué (colonne/état + auteur du retrait + horodatage, inscrit au journal), JAMAIS un DELETE de la ligne ;
  - réservé à la direction (Geschäftsführung / Inhaber) ;
  - SQL par A.mig, client par RAPPELS, quatre yeux droits par a2-droits.
  Parts 2-3 = P2 A21 (serveur A.mig 433740) ; client gruppen.js par RAPPELS.
- 12:12Z · E75 (2) P2 A22 (homonymes), part client :
  - NK (erfasstVonMaId, clés conf/conf2 par maId) → la fenêtre M3 du module (M3 la désigne : lnp3 si NK est dans son couloir) ;
  - src/lib/fehlerKlartext.js (traduction de 23505) → a2-droits ;
  - lohn.js:1093 (homonymes) reste à RAPPELS P100 m-S3b : un comportement = un écrivain. A22 ne le touche pas.
- 12:12Z · E75 (3) acte de registre c-eventlog au 42 (trg_15_a21_teamchat_garde, trg_17_lohneinstellungen_garde) : fait par ASM-41-42 dans le candidat 42, en ajout pur, avec relecture d'A.mig. Aucune assertion retirée.
- 12:15Z · SOCLE E3 / E4 : la décision du propriétaire de 07:03Z (« Blob aus = OUI, EN DERNIER, après le 43, un domaine à la fois ») porte sur l'ALLUMAGE de read_from["<domaine>:blob"] = aus. Le programme du 42, validé ensuite (08:55Z), porte le CODE. Les deux tiennent sans déplacement :
  - E3 (mécanisme ZEILE-C + liste de validation kv_blob_aus_hindernis) est codé au 42, INERTE. Aucune clé <domaine>:blob n'est posée par le train.
  - Les allumages « blob = aus » s'inscrivent dans un bloc « APRÈS 43 » d'ALLUMAGES : un domaine à la fois, petit domaine sans paie d'abord, comparaison bloc/lignes avant chacun.
  - E4 (copie serveur AZK-Einstellungen en lignes + inscription au KERN) n'est pas un « blob aus ». Il reste au 42, comme prévu.
  - SOCLE code E3 et E4 au 42.
- 12:15Z · A.mig A16 (433610) : VALIDÉ sous condition. Un banc prouve que sous AN, schreiben.ln et schreiben.material ne touchent QUE leurs colonnes (la garde de colonnes refuse le reste). Quatre yeux droits par a2-droits. Sans ce banc, l'exception REST n'entre pas.
- 12:30Z · GEL kontrollen ① ③ ⑦ + kontrollen-motif ④ ⑤ : ce sont des artefacts du gel. DIAG les régénère sur m4/t39-kontrollen-1114, partie du gel (bb2bd27e98) : seulement les fichiers de jour, les numéros de ligne cités et le motif. Ce qui verdit sur le gel seul est fusionné au gel. Ce qui ne verdit qu'avec du code du 41 reste déclaré au 39 et se ferme au 41. M5 B+ est ANNULÉ (doublon).
- 12:30Z · E52 inscrit dans registre/TRAIN-40.txt (outil de H10).
- 12:30Z · Teamleiter : les 6 droits d'écriture encore en prod (schreiben.lohn, lohn_abzuege, lohn_export, buero, abschluss, lohn.vertragsstunden_pflegen) contredisent la décision du propriétaire de 07:01Z (« LECTURE SEULE »). Retrait = geste G dans ALLUMAGES-43, AVEC l'allumage de lohn:teamleiter_lesen (pas de droit retiré sans clé), captures Teamleiter avant et après, par l'écran des droits, jamais en SQL. A11 : 3 droits de lecture sous AN, lohn.betraege_lesen exclu : validé.
- 12:30Z · PERF C1 : KraftstoffLeitstand HORS de HUELLE_DAZU jusqu'à la mesure H9 (42), puis décision sur un chiffre.
- 12:30Z · w2-datenschicht P04 (carte echtzeitKarte.js périmée, rouge au gel, vert en prod) : la régénération de echtzeitKarte.js est interdite dans un lot (règle dure). Rouge DÉCLARÉ. Question posée au propriétaire : « puis-je régénérer echtzeitKarte.js une fois, au gel 39, par son générateur ? ». Conséquence tant que c'est rouge : quelques clés relancent toutes les requêtes (au plus une fois par 15 s), aucune faute de donnée.
- 12:30Z · VERLAUF W1-37 (sous AUS, une ligne dont domaene_roh diffère est perdue pour le lecteur « plan ») : sous AUS, le comportement reste celui de la prod. Le remède est EIN (H1, verlauf_seite_brut), dont l'allumage est programmé. Pas de deuxième correctif.

## 12:35Z — ordre du propriétaire
- « M3 n'est plus dispo jusqu'à 16.30 … envoie toutes ses fenêtres à M5 ». De 12:35Z à 16:30Z, M5 porte tous les couloirs et items de M3, dans leur train. Cadre : travail/M4/plan/REPRISE-M3-PAR-M5.md. Les synchros des coordinateurs se font à deux (M4, M5).
- 12:38Z · Gel, FAKTEN des 3 portes neuves du 39 (écrites par DIAG à partir du code, lignes citées) : relecture par SOCLE pour les trois (abwesenheitTor.ausDurchfuehrungErledigen, gfLeitlinienRepository.speichern, lnManagementRepository.tankbelegDateiWiederherstellen). SOCLE ne les écrit pas. a2-droits reste sur rollen.
- 12:38Z · A.mig 433615 (42, ferme le trou d'A16 : LN écrivait schichten.belegt, roh et sid) : OUI. C'est le même item A16, au même train. Conditions : relecture d'a2-droits ; un banc prouve que LN et Material ne touchent plus que leurs colonnes, et qu'il échoue sans 433615 ; elle s'ordonne juste après 433610 dans ORDRE-SQL.
- 12:39Z · PERF H7 (PLAN-2 l.138 le nomme) : OUI pour les 5 fichiers, aux conditions suivantes. Banc rouge d'abord, fiches docs/schalter pour les 2 clés AUS. src/lib/rechte.js et lib/eigene-unterweisungen.js : quatre yeux d'a2-droits. verwaltung/repository.js l.531 : ce fichier a déjà un écrivain au 41 (P43, couloir lu, repris par M5). PERF n'y écrit pas : il dépose sa ligne (ancienne exacte / nouvelle) dans travail/M4/lignes/T4x/H7.txt, et l'assembleuse l'applique (E54).
- 12:39Z · Témoin gs0-d3 ② (« Fuhrpark-Manager ») : c'est le porteur de l'item qui ferme le défaut qui le retourne (VERLAUF, si F4 le ferme), comme plan-b l'a fait pour ①. On retourne le témoin, on ne retire aucune assertion, et on le prouve sur le 41.
- 12:46Z · anciens-39/a1-stamm-konten-404 (window.__start manquant, absent de la prod) : c'est un banc NAVIGATEUR (famille E66). Il ne se joue pas dans un vitest ordinaire et ne porte pas le gel. nav37 le joue avec son lanceur sur le gel. S'il est rouge là, nav37 le signale avec sa cause.
- 12:49Z · FZ-06 : le plan (PLAN-4 l.191, TRAIN-40 l.55) met le comportement derrière `fuhrpark:bussgeld_abzug` AUS. Il n'entre PAS sans clé. « zeitpunkt avant ts » doit être lu sous cette clé (AUS = comportement de la prod). La reprise M5 corrige sa branche fz06 en avant, avec un banc AUS + AN.
- 12:50Z · A11 / P47 v2 : on garde la v2 telle quelle (une seule clé, lohn:teamleiter_lesen ; AUS = aujourd'hui). Pas de semis ansicht.* en plus dans A11, qui est déjà relu.
- 12:50Z · A14 433270 (rechte_setzen l.64-66 : un CASE sur le nom du rôle pour un LIBELLÉ d'affichage, pas une autorisation) : entrée « kein_recht » dans scripts/rechte/rollen-inventar-bestand.json, avec le motif « libellé, pas une autorisation ». A.mig l'ajoute dans sa branche SQL (même commit que la ligne de registre). a2-droits relit. La migration n'est pas réécrite. P101 part 1 : hat_recht('sonder.vollzugriff'), aucun droit neuf (d'accord avec le renvoi de CTRL).
- 12:55Z · luecke-g21 (DATENCENTER @3541c7fc51) : ACCEPTÉ. La mutation de CTRL le prouve : toute insertion qui touche G21 (appel ou import du PDF) fait rougir la garde (M1, M2). Une ligne sans rapport ne la fait pas rougir (M3) : ce n'est pas la propriété de G21, et c'est ce qui faisait mentir l'ancien nombre quand BA06-B4 a fait un ajout voulu. La garde protège exactement G21.
- 12:58Z · banc-spielen:3033 (témoin « sende/sendeAlle sans destinataire » vide, parce que le correctif D1 est au socle) et GATE-SWEEP-0.md (D2 ③ encore décrit ouvert) : porteur DIAG, APRÈS ses FAKTEN et kontrollen du gel. On met le témoin à jour, on ne retire aucune assertion, et on le prouve sur le 41.
- 12:58Z · Identité git des fenêtres : chaque fenêtre committe avec -c user.name=<FENÊTRE> -c user.email=<FENÊTRE>@bus. On ne réécrit rien (SOCLE compris).
- 12:58Z · GF-11 client (rechteKatalog.js, rechte-saat.mjs) : ce sont des fichiers de droits. M1.a3-sql (M5) ne les écrit pas dans sa branche. Il dépose ses lignes (lignes/T41/GF-11.txt) ; a2-droits les applique et les relit. Le module GF-11 reste à C6 (M5). FZ-03 = doublon d'A8 433210 : couvert.
- 12:58Z · d7-schreib-zeile (« azkeinstellungen bleibt BLOB ») avec 433680 (E4) : l'acte se fait au RENDU E3/E4 par SOCLE, dans le même commit, sous la clé d'E4 (AUS = BLOB comme aujourd'hui, AN = lignes). Aucune assertion retirée. M4 valide sur le détail.
- 13:02Z · coque MA à 390 (nav37) : 6 onglets, pas d'onglet « Profil » (on y va par ≡ > avatar). La référence est la prod (86cba9abef) : si la prod a la même coque, c'est l'énoncé qui est périmé. On le corrige (PERF le tient) et on ne change pas l'app. Sinon, c'est un rouge à porter par l'item qui a changé la coque.
- 13:06Z · P85 (k4-qcm-nb1 ③ : 1 assertion de la source remplacée par s-droits37, parce que la Pünktlichkeit ne compte plus dans la note, décision 20) : ACCEPTÉ si la décision 20 est écrite (propriétaire ou plan) ET si la nouvelle assertion vérifie la nouvelle règle (la Pünktlichkeit n'entre PAS dans la note), donc qu'elle n'est pas plus faible. CTRL vérifie les deux avant la fusion. Sinon, on revient à l'assertion d'origine.
- 13:06Z · rueckweg-im-passage ×3 (rouge neuf au gel, vert sur cad00277cf et en prod) : ajouté à la branche kontrollen de DIAG, même racine probable (gate-sweep de M5 B).
- 13:08Z · OUBLI du 38 : migration 20261113432590_m1_unterkunft_probleme_fall.sql (t03 v2, M1.ba-18 @5beb0fe3f2). Elle était inscrite au train 38, mais elle n'a jamais été posée. Le 38 est en prod, et elle ne peut entrer qu'au premier train qui la consomme : le 40 (UK-01, ligne kvEigen.js l.38). Ce n'est PAS un déplacement du plan : c'est un oubli réintégré. A.mig l'intègre dans t40-sql sous son numéro, en POSE HORS ORDRE DÉCLARÉE (même règle que NUMEROS.md l.133), avec manifeste et registre dans le même commit (E60). La ligne kvEigen (a2-droits) et l'entrée w4-kv-eigen-adapter entrent au même train. Quatre yeux : a2-droits (droits), CTRL (ordre).
- 13:08Z · F9 (41, backup.js) : le banc du comportement neuf est OBLIGATOIRE avant la fusion (VERLAUF) : le compte N des Bereiche, la cloche « Protokolle gelöscht · N », et une cloche qui échoue ne défait pas l'effacement.
- (recopie 13:09Z) DÉCISION 20 DU PROPRIÉTAIRE, 05.09.2026 (S65, Pünktlichkeit), jusqu'ici écrite seulement dans le code (src/modules/notation/logic.js l.33-53, hooks.js l.11) : la Pünktlichkeit n'entre plus dans la note automatique. C'est une proposition, puis une décision humaine. AUTO_QUELLEN = bestaetigungs_quote, ln_verspaetung, tankbeleg_fehlt, dokument_verspaetung. P85 (k4-qcm-nb1 ③) est accepté sur cette base.
- 13:10Z · A22 : OUI à 433735 (A.mig, 42 : greffe de wkarte_sicht sous ma:homonym_kein_namensrueckfall, qui lit « <tag>_<maId> »). Même item A22, même train, même clé que 433730. Sans elle, allumer 433730 vide la part des homonymes. Conditions : banc à deux homonymes, rouge d'abord ; quatre yeux d'a2-droits. Client (plan-b, repris par M5 M1.allumage) : écrit « <tag>_<maId> » pour toute NOUVELLE entrée, lit encore les anciennes « <tag>_<nom> », derrière la même clé AUS. NK : rien en SQL (erfasstVonMaId est déjà lu).
- 13:15Z · Recalages de nombres dus aux 3 FAKTEN neuves (gs0-d2 :130, NOTIFICATION 300 → 303 ; m4-rejeu-des-presumes REMESURE_05_11, chaîne ketteVermerken 562 → 565 avec la maille GFLEITLINIEN_28_11) : OUI. DIAG les pose dans SA branche kontrollen, même commit, avec la raison écrite. Aucune assertion retirée.
- 13:15Z · ba04-8 (P03c, train 39) : au gel, la porte abwesenheitTor.ausDurchfuehrungErledigen et krankAusDurchfuehrungZuruecknehmen (abwesenheit/ausDurchfuehrung.js) existent, mais personne ne les appelle. « ↩ Feststellung zurücknehmen » (durchfuehrung) fait setze(z,"offen") sans retirer la Krankmeldung. L'item du 39 est INCOMPLET. Règle des trains : il se termine AU 39, il ne part pas au 40.
  - Porteur : M5 (M1.a2-ma, couloir abwesenheit), branche de gel m5/t39-ba048-1114, partie de @2e374e8ba3.
  - Le travail : appeler krankAusDurchfuehrungZuruecknehmen quand un constat « nicht durchgeführt — krank » est remis à « offen ». C'est un effet sur la paie (Lohnfortzahlung) : derrière une clé client AUS `abwesenheit:krank_df_zuruecknehmen` (fiche docs/schalter). AUS = la prod d'aujourd'hui.
  - Banc AUS + AN, rouge d'abord. Quatre yeux paie : M5.paiea39-r.
- 13:15Z · Journal des 2 portes Tankbeleg en domaene « app » au lieu de « ln » (verlauf.js:427) : ce sont des portes neuves du 39, corrigées AU 39. VERLAUF, branche m4/t39-verlauf-1114, partie de @2e374e8ba3 : 1 ligne, avec un banc qui exige « ln ». Aucune assertion retirée.
- 13:17Z · Doublon de clé du 40 (planung.js l.643, venu de F6) : la clé `plan.woche_archivieren`/"ein" double la clé canonique `planung:woche_archivieren`/"an". Le défaut est entré au 40 et se corrige AU 40, par le porteur de F6 (VERLAUF), en 3 points sur la même ligne : ré-exporter depuis planWocheArchiv.js, lire par schalterAn, retirer la mention de 429970. Banc : allumer la clé canonique allume la part de F6. F3 (42) reprend ensuite la ligne du 40 telle quelle. L'assembleuse ne corrige pas le fond.
- 13:17Z · P49, remarques de paiea39-r pour A.mig :
  - R1 : exception master, comme 20261106150400 l.106 (même précédent), avec un banc de restauration ;
  - R2 : simplification permise, sans changer le résultat ;
  - le RÜCKWEG ne contient AUCUN DELETE (règle dure) : retour par UPDATE inverse ou par note « pas de retour automatique ».
- 13:17Z · 433660 (E3, l.338, kv_blob_aus_zurueck : « delete from kv_blob_aus where domaene = d ») : NON au DELETE. La règle dure « jamais de DELETE en prod » ne connaît pas d'exception technique. La migration n'est pas posée, A.mig la change :
  - la marque reçoit une colonne aufgehoben_am (timestamptz, null par défaut) ;
  - kv_blob_aus_zurueck fait un UPDATE (aufgehoben_am = now(), auteur, log_event) ;
  - tous les lecteurs de kv_blob_aus ne comptent que « aufgehoben_am is null » ;
  - un remarquage est un nouvel INSERT, ou un UPDATE qui remet null, au choix d'A.mig, avec un banc.
  Banc : retour sans DELETE, aucune autre table touchée, le lecteur ignore la marque levée. Quatre yeux : a2-droits. Même règle pour tout RÜCKWEG (cf. P49).
- 13:17Z · PERF t40 ⑦ : OUI. Le t40 n'apporte aucun comportement d'app : kit SQL H10 en lecture seule et jamais joué en prod, scripts de banc E52, porte.
- 13:19Z · Balayage DELETE des migrations neuves (CTRL, E81) :
  - 432970 (41, E7 K26, table technique neuve e7_432970_zusatz) : refaite SANS DELETE, même traitement qu'433660 (marque + UPDATE, lecteurs « is null », banc, quatre yeux a2-droits). Elle n'entre pas avant.
  - 433010 (rechte_setzen, DELETE dans role_permissions) et 433130 (s2_aufbewahrung_purgen) : LAISSÉES. Ce n'est pas un DELETE neuf : c'est un corps déjà en prod, recopié À L'IDENTIQUE (20261028030000 ; 20261103180320, rétention légale S2), sans changement de comportement. Condition : CTRL prouve par diff que le corps est identique à celui de la prod. Toute différence = refus.
  - Règle générale : une migration neuve n'AJOUTE aucun DELETE. Un DELETE déjà en prod dans une fonction reprise à l'identique n'est pas un geste neuf.
- 13:23Z · PRÉCISION de ma règle de 13:19Z (ma formule « une seule différence = refus » était trop large) : ce qui compte, ce sont les DELETE. 433010 et 433130 sont ACCEPTÉES. Leurs DELETE sont identiques à la prod, aucune ligne de la prod n'est retirée, et leurs ajouts n'ont aucun DELETE (433010 : +9 lignes, garde ma:schutz_kontoart avec 42501, sous sa clé ; 433130 : +13 lignes, un INSERT du maillon d'audit « purge »). Chaque ajout est tenu par le banc de son item. Règle générale inchangée : aucune migration n'AJOUTE de DELETE.
- 13:25Z · P57-C9 (41) : akteNoetig.js importe rechteProfil, qui n'existe pas, et le build casse. De plus, verwaltung/akteNoetig.js est un fichier NEUF de PERF H7 (OUI de 12:39Z) : un seul écrivain. C9 ne crée pas akteNoetig.js. Il utilise celui de PERF, ou il envoie ses lignes à PERF. Il corrige son import. Retiré du 41 jusqu'au RENDU propre.
- 13:25Z · RAPPELS mn8 : (b), couvert depuis le 29.10 (K3-FIX-BEISEITE, nichtErinnerbar), À CONDITION qu'un banc joué sur la prod 86cba9abef le prouve (PREUVE-P2C.md:87). Sans ce banc : (a).
- 13:25Z · G4 (ui:bereich_pastille_ziel) : les appelants MaterialVerfolgung.jsx:830, MaterialModulKopf.jsx:46 (C7) et FahrgemeinschaftBereich.jsx:288 (C6b) sont portés par M5, sous la même clé AUS. RAPPELS garde la porte et la clé.
- 13:25Z · Porte VERLAUF ⑦ :
  - verlauf.ein_lesen : fiche docs/schalter par VERLAUF (+ ETAT-CIBLE seulement si une migration la lit) ;
  - lohn.abschluss_journal_nur_anfuegen : fiche + ETAT-CIBLE par A.mig (elle vient de la SQL) ;
  - plan.woche_archivieren : elle disparaît avec la correction de F6 (clé canonique planung:woche_archivieren).
- 13:28Z · akteNoetig.js (41) : un seul écrivain, PERF (H7, PLAN-2 l.138 ; sa demande de 12:39Z listait akteNoetig.js « neuf » et 3 lignes en fin de rechte.js). PERF livre akteNoetig.js ET l'export rechteProfil de rechte.js (quatre yeux a2-droits) dans H7. C9 (P57, M5) RETIRE sa copie venue de la vieille branche K3 (fix/k3-ma-dokumente, jamais en prod) et n'importe que le fichier de PERF. Ordre de fusion au 41 : H7, puis C9.
- 13:29Z · src/lib/geld.js : aucun autre écrivain aux trains 40–42 (PORTEURS et PLAN vérifiés). Règle src/lib : KS-12 (M5, chef-serveur-2) l'écrit LUI-MÊME dans sa branche du 41, inscrit dans PORTEURS comme écrivain unique, avec les quatre yeux d'a2-droits. Les lignes déposées dans lignes/T41/KS-12.txt ne servent plus.
- 13:30Z · Domaene Tankbeleg : ce n'est PAS un défaut. ln/managementRepository.js a son propre logEreignis avec domaene « ln » (l.69-70), et la note de DIAG était un faux positif. Le banc témoin de VERLAUF (@055d0426d1, 3/3) entre au gel : il tient le domaine contre une régression.
- 13:30Z · Constats de SOCLE hors de son item (d7-schreib-zeile) :
  - (a) le cas (d) avale toute erreur par .catch(()=>[{r:{grund:"aus"}}]) et ne distingue pas AUS d'AN ;
  - (b) antraege et sonstige_antraege répondent « aus » sous EIN ;
  - (c) du code mort l.373 et l.441.
  SOCLE mesure d'abord (b) : si c'est le défaut d'un item 40–42, son porteur le corrige DANS son train. Sinon, (a), (b) et (c) vont dans TROUS (D7-BANC), après 43, porteur SOCLE.

## 13:35Z — réponses du propriétaire (mot pour mot : « 1 . Oui laisse comme ca . 2 -oui tu peux »)
- 1. teamleiter → sonder.verdienst_je_person (allumé par l'écran des droits le 30.10) : VOULU, « laisse comme ça ». On ne le retire pas. Il ne fait PAS partie du geste G n°54 (les 6 droits d'écriture restent prévus au 43). Cela précise la décision du 27.10 pour ce seul droit de LECTURE.
- 2. echtzeitKarte.js : « oui tu peux ». UNE SEULE régénération au gel 39, par son générateur (node scripts/echtzeit-karte.mjs), pour remettre au vert w2-datenschicht P04. La règle « echtzeitKarte.js n'entre jamais dans un lot » reste valable pour tout le reste.
- 13:54Z · GF-04 (41, M5.a2-durch @38f5802b12) : DÉCIDÉ OUI à sa proposition. On retire roles.js l.223 (aucun droit neuf dans le DISPO_ALLOW de chefin). gfaufgaben, gfkontrolle et gfsteuerung deviennent des onglets de gfcockpit (même vue, même droit), sous gf:profil_v2 AUS. Pourquoi : TRAIN-41 l.119 parle déjà de « gfsteuerung » DU GF-Cockpit ; aucun droit sans libellé ; aucune migration pour w4-rechte-einheit ; les 13 rouges disparaissent sans toucher une assertion. Le dessin gf38 L6 change seulement là : le menu GF (gfNav / gfNavAlle) mène aux onglets de gfcockpit. Les lignes de roles.js restent des REMPLACEMENTS (déposées dans lignes/T41/GF-04.txt, ordre J1 → GF-04 → E5).
- 13:54Z · G4 (42, ui:bereich_pastille_ziel AUS) : DÉCIDÉ forme (b), comptes séparés, et la porte choisit. Forme : zahlReiter = { [bereichId]: [ { seg, n }, … ] }, liste ORDONNÉE. Pastille = somme des n. Le clic ouvre le premier seg de la liste qui a n > 0. Material planung : [ {seg:"woche", n:knapp}, {seg:"ar", n:pruef} ]. FG : [ {seg:<onglet des places>, n} ]. s-droits37 adapte son appelant FG (m5/t42-c6b-1114) à cette forme. RAPPELS garde la porte et la clé, et l'écrit à cette forme.
- 13:54Z · A22 : décision de M5 confirmée. PORTEURS-40-43 n'a aucun autre écrivain de src/modules/bestaetigung/repository.js aux trains 41 et 42 ; allumage l'écrit seul.
- 13:54Z · audit-schirm-rendu ⑨ (41) : on prend la correction de a2-ma sur m5/t41-lz-1114-r @9df54b5a8d (et 42-r @349db7980c). m5/t41-rech-schirm-1114 @77956ae7c8 = témoin, jamais fusionné.
