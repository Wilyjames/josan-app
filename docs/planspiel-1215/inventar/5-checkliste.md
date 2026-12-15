# Checkliste — l'image unique du Digitaler Zwilling (ville + chemin de fer)

Établie le 15.12.2026, en lecture seule, à partir de :
- **K** = `z/KONZEPT-ZWILLING-1213.md` (ch. 1–17 + annexe) ;
- **PE** = `z/PLANSPIEL-KONZEPT-1215-EXISTANT.md` (§0–§15) — **c'est la spec de l'image retenue** ;
- **PJ** = `z/PLANSPIEL-KONZEPT-1215.md` (version « Jetzt », plus large ; ce qui n'y est que là = **pointillé**) ;
- **R** = `z/REGELN-UND-WERKZEUGE-1213.md` ; **S** = `z/SMART-INVENTAR-1213.md` ; **A** = `z/AUFTRAG-Z1-1213.md` ;
- **N** = `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md` ; **V** = `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md` ;
- en complément pour les mots de l'UI : **C** = `src/COORD.md` (§1, §5, §6, §11) et **AR** = `src/A-REPRISE.md`.

Légende des marques :
- **[OK]** = existe, dessiné en trait plein ;
- **[P]** = n'existe pas encore / retiré par la propriétaire → **dessiné en pointillé (gris), place réservée, dit clairement** (PE §8, §15) ;
- **[G]** = paie / argent : **visible, grisé, jamais simulé, jamais un lien vers la paie** (PE §5, §12 ; C §1) ;
- **[!]** = garde-fou ou alarme directe.

Comment s'en servir : chaque ligne numérotée = une case à cocher sur le dessin. Le banc « rien ne manque » de PE §13.4 doit pouvoir passer sur l'image.

---

## PARTIE 1 — LES ÉLÉMENTS À MONTRER (avec nombres et source)

### 1.A Le cadre de l'image (PE §1, §2, §4 ; K ch. 15)

| # | Élément | Nombre | Source |
|---|---|---|---|
| E001 | L'image est un **onglet de Zwilling-Steuerung** nommé « Planspiel » | 1 | PE §1 |
| E002 | Trois **vues** du même schéma : **Ausnahmen** (= Leitstand), **Mein Teil** (= Mein Zwilling), **Regler** (= Stellschrauben) | 3 | PE §1 |
| E003 | Trois **plans** superposés d'un même graphe : **A « Die Stunde »**, **B « Die Organisation »**, **C « Die Dinge »** | 3 | PE §2 |
| E004 | **Bascule « Netz / Abhängigkeiten »** : plan C pour le terrain, plan B pour les dépendances | 1 | PE §11 |
| E005 | Une **vue « Abläufe »** (le même schéma filtré sur les Abläufe) | 1 | PE §5 |
| E006 | Les **4 tuiles en tête** : écart de la Kette ; goulot ; points rouges et orange ; ce que le Zwilling a fait seul aujourd'hui (d'après la trace) | 4 | PE §11 ; K ch. 15 (maquette Leitstand : « quatre tuiles d'état ») |
| E007 | **Le canal d'alarme direct** (Arbeitsunfall, risque de sécurité) **toujours en tête, chez la Geschäftsführung** [!] | 1 | PE §4 ; K ch. 12 |
| E008 | **Curseur de temps** (rejoue une semaine passée / montre la prévision) — dans PE limité au rejeu « Durchspielen » des 4 dernières semaines | 1 | K ch. 15 ; PE §6 |
| E009 | **Mode Übungswelt** (exercice : même schéma, rien ne peut être retenu) | 1 | PE §6 |
| E010 | Colonnes **« heute » / « simuliert »** en surimpression sur les éléments touchés | 2 | PE §6 |
| E011 | Une **couche « 1017 Schalter »** (ce qui est allumé, et où) | 1017 | PE §9, §13.4 |
| E012 | Une **couche « points du concept »** (chaque point à sa place, codé ou non) | 1 | PE §9 |
| E013 | **Une moteur du jumeau** au moins rattaché à chaque élément (registre « élément → moteur ») | — | PE §13.4, §14 B |
| E014 | **Journal des décisions** = Verlauf + Entscheidungscenter | 1 | PE §11 |
| E015 | **Comparaison de plans** = onglet Vergleich existant | 1 | PE §6, §11 |
| E016 | **Ressources partagées** : une personne comptée une seule fois par jour (corrections 1 à 3) | — | PE §11 |
| E017 | Version téléphone (390) et bureau (1440), clair et sombre | 2×2 | PE §13.8, §14 C |

### 1.B Ch. 2 — Le Regelkreis (plan A, au-dessus de la chaîne)

| # | Élément | Ce qu'il porte dans l'app | Source |
|---|---|---|---|
| E020 | **Soll** (Sollwert) | objectif chiffré, fixé sur la page Regler, par boucle | K ch. 2 ; PE §2 A |
| E021 | **Σ** (comparateur) | Soll − Ist | K ch. 2 ; PE §2 A |
| E022 | **Ist** | réalité mesurée sans saisie, calculée depuis les modules | K ch. 2 |
| E023 | **Écart / Abweichung** | Soll − Ist, avec tendance et prévision, en **vert / orange / rouge** | K ch. 2 |
| E024 | **Régulateur** | le Zwilling (classe les écarts, calcule les options) | K ch. 2 |
| E025 | **Actionneurs** | les **1535** décisions/actions du catalogue | K ch. 2 |
| E026 | **Entreprise** (la « Strecke ») | Josan GmbH | K ch. 2 (schéma) |
| E027 | **Perturbations / Störungen** — *complément, bleu pointillé* | Krankmeldung, changement de Sperrpause, panne, Nachweis qui expire | K ch. 2 ; PJ §2 A |
| E028 | **Anticipation / Vorsteuerung** — *complément, bleu pointillé* | ce que les autopilots (Planung, Ressourcen, Geld) et le moteur Netz ont déjà lancé ; ex. une Krankmeldung déclenche le remplacement avant que la Schicht soit à découvert | K ch. 2 ; PE §2 A, §3 |
| E029 | **Observateur / Beobachter** — *complément, bleu pointillé* | estime l'état réel quand la mesure arrive tard ; ex. consommation d'une enveloppe LV estimée dès le plan confirmé, sans attendre les LN ; valeur dite « geschätzt » | K ch. 2 ; PE §2 A, §3 |
| E030 | Chaque élément du Regelkreis **relié à la brique réelle qui le porte** | 7 | PE §2 A |
| E031 | **4 règles de régulation** affichables : (1) pas d'objectif sans mesure fraîche (refusé à la saisie) ; (2) pas d'objectif sans levier ; (3) le temps mort est mesuré (Schicht, LN, Rücklauf) ; (4) le goulot commande (ex. Sakra qualifiés protégés en premier) | 4 | K ch. 2 |
| E032 | **Temps mort** de chaque boucle (délai événement → mesure) | 1 par boucle | K ch. 2 ; PJ §3 [P dans PE si non mesuré] |

### 1.C Ch. 3 — La boucle générale : la chaîne de l'heure (plan A, colonne vertébrale = la voie ferrée)

| # | Élément | Nombre | Source |
|---|---|---|---|
| E040 | **Régulateur général** qui envoie le **Soll général** dans la chaîne | 1 | K ch. 3 (schéma) |
| E041 | **Le Soll général en une phrase** : « Chaque heure commandée est planifiée, confirmée, effectuée, prouvée et validée, dans l'enveloppe du contrat et avec toutes ses conditions en règle. » | 1 | K ch. 3 |
| E042 | **La Kette der Stunde** = la frise D1 avec ses flèches, en prod sous `hotfix:kette_kopf_1215` | 7 maillons | PE §2 A |
| E043 | Maillon **1. Beauftragt** — heures du Soll LV par projet et fonction — **Projektmanager** — module Projekte | 1 | K ch. 3 ; PE §2 |
| E044 | Maillon **2. Geplant** — heures posées dans le Wochenplan — **Einsatzleitung** — Einsatzsteuerung | 1 | idem |
| E045 | Maillon **3. Bestätigt** — Schichten confirmées par l'employé — **Einsatzleitung** — Bestätigung | 1 | idem |
| E046 | Maillon **4. Durchgeführt** — Schichten constatées — **Einsatzleitung, Sakra** — Durchführung | 1 | idem |
| E047 | Maillon **5. Nachgewiesen** — LN signé, libéré, envoyé, Rücklauf contrôlé — **LN-Management** — LN | 1 | idem |
| E048 | Maillon **6. Freigegeben** — Ist-Zeit libérée, mois clos — **Lohnbuchhaltung** — Zeitbefund, Abschluss — **tuile paie désactivée, jamais un lien vers la paie** [G] | 1 | idem ; C §1 |
| E049 | Maillon **7. Bilanz** — consommation LV, Wirtschaftlichkeit — **Projektmanager, Statistiker** — Projekte, Statistik | 1 | idem |
| E050 | **Sur chaque flèche entre maillons** : la perte telle que la Kette la calcule (heures + cause) | 6 flèches | PE §2 A |
| E051 | **Un maillon « nicht gemessen » reste gris** | — | PE §2 A |
| E052 | **Le retour du Bilan vers le maillon 1** (le bilan referme la boucle : Soll tient-il ? Nachtrag ? correction des semaines suivantes) | 1 flèche retour | K ch. 3 |
| E053 | **Ist et écart remontent au régulateur** | 1 flèche retour | K ch. 3 (schéma) |
| E054 | **Le goulot** marqué sur la chaîne (« „Bestätigt" bremst die Kette am stärksten ») | 1 | PE §3 ; K ch. 3, 15 |
| E055 | **Sous la chaîne, les 8 conditions** qui l'alimentent par en dessous : | 8 | K ch. 3 ; PE §2 A |
| E055.1 | Person in Regel — **Verwaltung** — ex. Nachweis expire lundi → heures planifiées bloquées dès lundi | | |
| E055.2 | Eingewiesen — **QM** — Einweisung manquante → Schicht non tenable | | |
| E055.3 | Fahrzeug & Fahrer — **Fuhrpark** — TÜV expiré → Schichten desservies à risque | | |
| E055.4 | Fahrt — **Fahrgemeinschaft** — groupe sans conducteur après changement de plan | | |
| E055.5 | Unterkunft — **Unterkunft** — Schicht éloignée sans décision Unterkunft/Tankgeld | | |
| E055.6 | Material — **Materialwirtschaft** — Bereitstellung non confirmée avant la Schicht | | |
| E055.7 | Kraftstoff — **Kraftstoff** — Tankgeld-Anfrage bloquée pour un trajet planifié | | |
| E055.8 | System — **Administrator** — compte ou droit manquant : ni confirmer ni signer | | |
| E056 | Chaque condition **garde son unité** (Tankbelege, droits, qualité des données…) ; traduite en heures seulement là où un moteur le fait déjà | 8 | PE §2 A ; K ch. 3 note |
| E057 | **Conditions de gestion** hors heures : Tankbelege envoyés à Lexoffice, droits, qualité des données | 3 | K ch. 3 note |
| E058 | Écart général = somme des pertes par maillon, **descente d'un clic** : écart général → maillon → projet → profil → action | 5 niveaux | K ch. 3 [P pour l'addition exacte : PE §15] |
| E059 | **Une seule liste de priorités** : 3 actions du jour par profil, triées par heures débloquées | 3/profil | K ch. 3 [P : recommandation en heures débloquées retirée, PE §15] |
| E060 | **Effets croisés** de chaque action sur les autres maillons (ex. remplaçant venu de loin → logement + enveloppe LV) | — | K ch. 3 [P] |

### 1.D Ch. 4 — Soll et Ist sans saisie, Fristen

| # | Élément | Nombre | Source |
|---|---|---|---|
| E070 | Sur chaque Ist : **source**, **heure / fraîcheur** ; un Ist trop vieux est affiché comme tel | — | K ch. 4 ; PE §3 |
| E071 | Marque **« geschätzt »** (Observateur), remplacée par la mesure dès qu'elle existe | — | K ch. 4 ; PE §0, §3 |
| E072 | Sur chaque Soll : **son origine** (telle que le Regler la donne, ex. « aus Fristen »), **sa date**, **sa valeur atteignable** | 3 attributs | K ch. 4 ; PE §3 ; PJ §3 |
| E073 | Les **6 sources du Soll, par rang** : 1 Leitung (prime toujours) ; 2 contrat (Soll LV, dates chantier, Versandtermin LN) ; 3 échéances (Nachweis, TÜV, Führerschein, Fristen, Monatsabschluss) ; 4 Soll général descendu (ex. 95 % prouvé → 97 % confirmé 2 jours avant) ; 5 historique (médiane des 4 meilleures semaines sur 12) ; 6 valeur de départ (ch. 11) | 6 | K ch. 4 |
| E074 | Geste « **confirmer ou remplacer un Soll déduit** » en un geste ; proposition de resserrer un Soll tenu 4 semaines ; signal d'un Soll jamais atteint avec sa cause | 3 | K ch. 4 |
| E075 | Les **5 sortes de Frist** : délai d'un objectif (LN sous 3 j. ouvrés ; Urlaub sous 2 j.) ; délai d'une étape d'Ablauf (« Ersatz bestätigen » 2 h) ; rythme des relances (AU : 3, 7, 14 j.) ; avance d'une alerte (Nachweis 30 j. avant) ; seuil de retard (Ablauf « veraltet » après 30 j.) | 5 | K ch. 4 |
| E076 | Les **3 portées** d'une Frist : entreprise ; projet ou client ; profil — la plus précise l'emporte | 3 | K ch. 4 |
| E077 | Pour chaque Frist : **origine** (Leitung, contrat, déduite) et **historique des changements** | 2 | K ch. 4 |
| E078 | Échéances venues d'un document (Nachweis, TÜV, contrat) : **non réglables**, seule l'avance de l'alerte se règle | — | K ch. 4 |
| E079 | Standards du Regler cités : **28 Tage / 72 Std**, Stellschrauben par Glied, « Durchspielen » sur 4 semaines | — | AR 02:50Z |

### 1.E Ch. 5 / PE §7 — Les 12 capacités et les 6 gestes

| # | Capacité | Dans le Planspiel (PE §7) | Brique existante | Marque |
|---|---|---|---|---|
| E090 | 1 Voir | état vivant, source, fraîcheur | Leitstand, Kette, messung, état du jumeau | [OK] |
| E091 | 2 Comprendre | « Warum? » là où l'app le donne | Kette (causes des pertes), motifs des Abläufe, Abdeckung « Warum » | [OK] |
| E092 | 3 Contrôler le déroulé | chaque Ablauf comparé à son modèle | contrôle du déroulé existant | [OK] |
| E093 | 4 Prévoir | la prévision qui existe | Vorausblick, Abdeckung KW, Bedarfsprognose | [OK] ; prévision immédiate [P] |
| E094 | 5 Détecter | contrôles qui existent | LN-Prüfscore, Lohn-Prüfassistent (type seulement), gardien Kraftstoff | [OK] ; détection nouvelle [P] |
| E095 | 6 Recommander | propositions qui existent | moteur Netz (netz-vorschlaege), Planungsassistent, besetzungVorschlag, vertretungVorschlag | [OK] ; en heures débloquées [P] |
| E096 | 7 Simuler | §6 | simulateurs listés (§1.N) | [OK] |
| E097 | **8 Optimiser** | **pas de brique : absente du Planspiel** | — | **[P]** |
| E098 | 9 Agir | gestes existants | catalogue (1535), autopilots, Entscheidungscenter | [OK] |
| E099 | 10 Rejouer et prouver | fil de l'objet, semaine passée, 4 semaines | Verlauf, verlaufEhrlich, rejeu | [OK] |
| E100 | 11 Apprendre | ce que le jumeau a appris, ou « Noch zu wenig Verlauf » | lernen.js, Q6 | [OK] |
| E101 | 12 Répondre et former | « Frage an Josan », exercice | Josan-Assistent, Übungswelt, Übung Vorwoche | [OK] |
| E102 | Les **6 gestes**, sur chaque point : bande Zwilling ; aperçu d'impact (« Wirkung vor Speichern ») ; tri du Leitstand ; « Warum? » ; « Und wenn? » ; fil de l'objet (Verlauf) | 6 | PE §7 ; K ch. 5 |

### 1.F Ch. 6 / PE §9 — Les 73 modules = les quartiers de la ville

| # | Élément | Nombre | Source |
|---|---|---|---|
| E110 | **73 modules** dessinés comme **quartiers**, rangés en **9 domaines** | 73 / 9 | PE §9 ; K ch. 9 |
| E111 | Chaque module montre **ce que le Zwilling y fait** (tableau ch. 6) et **y renvoie en un clic, dans les deux sens** | 73 | PE §9 |
| E112 | Domaine **Planung** (180 lignes : 64 D / 71 A / 45 alertes) — einsatzsteuerung, lib, notifications, bestaetigung, durchfuehrung, abwesenheit, antraege, zeitMeldung, zeitbefund, dispoteam. Rôle Zwilling : Einsatzsteuerung/Wochenplan (aperçu d'impact, couverture 4 sem., remplaçants classés, plan nouveau chantier) ; Bestätigung (confirmations à risque, relance, Schichten qui ne tiendront pas avant lundi) ; Durchführung (contradictions seules, constatation en lot) ; Abwesenheit (heures touchées, couverture, options ; Krankmeldung lance la chaîne) ; Anträge (Tausch vérifié ; Vorschuss amené aux bons profils sans toucher au calcul [G]) ; Zeitbefund/Zeitmeldung (rapproche plan, check-in, LN, heures ; Freigabe proposée) ; Dispoteam (message → tâche liée) | 10 modules | K ch. 6, 9 |
| E113 | Domaine **Terrain / Mitarbeiter-App** (161 : 31/63/67) — ma, maDesign2, ma-einreichen, ma-profil, maB3, maHeute, ma-design, zwillingMa, maTeamB1, maTeamB2, anforderungen, mitteilungen, bautagebuch, arbeitsunfall, lib. Rôle : Heute/Mein Zwilling (sa chaîne, une prochaine action) ; Einreichen Krank/Urlaub/Unfall (voit qui traite ; bureau reçoit l'impact calculé) ; Profil/Nachweise (prévenu avant expiration) ; Kraftstoff-Anfrage (montant d'après trajet) ; Fahrgemeinschaft (« Kann nicht mitfahren » recompose) ; Checkliste/Unterweisung/Aushang (non lu = condition rouge au bureau) ; Arbeitsunfall/Bautagebuch (alarme directe ; Behinderung → projet, Mehrleistung, Nachtrag) | 15 | K ch. 6, 9 |
| E114 | Domaine **Abläufe & Koordination** (215 : 71/130/14) — tagesbericht, ketten, lib, koordination, todo. Rôle : Abläufe/Ketten (comparés au modèle ; Vertretung proposée) ; Koordination/Todo (tâches nées d'un écart, closes quand l'écart disparaît) ; Tagesbericht (prérempli ; objectifs du jour) | 5 | K ch. 6, 9 |
| E115 | Domaine **LN & Projekte** (163 : 49/83/31) — ln, lib, projekte, supabase, projektierung, anschlaege, abschluss, postfachDomaenen. Rôle : LN (préparé, contrôlé avant envoi, Rücklauf prévu) ; Projekte (enveloppe LV jusqu'à la fin, Nachtrag à temps, fonction hors LV signalée) ; Projektierung (Sicherungsplan → besoin → pré-planification) ; Abschluss (ce qui empêche de clore) ; Anschläge (qui n'a pas lu) | 8 | K ch. 6, 9 |
| E116 | Domaine **Geld** (132 : 71/41/20) — kraftstoff, lohn, statistik. Rôle : Kraftstoff (Tankbeleg ↔ trajet/véhicule ; anomalies ; envoi Lexoffice proposé en lot — **jamais automatique**) ; **Lohn : uniquement l'avancement, aucun calcul, aucune paie individuelle [G]** ; Statistik (Wirtschaftlichkeit, Kosten-Zuordnung) | 3 | K ch. 6, 9 |
| E117 | Domaine **Ressourcen** (162 : 43/72/47) — fuhrpark, fahrgemeinschaft, material, unterkunft. Rôle : Fuhrpark (véhicule proposé ; TÜV/Führerschein vs Schichten ; Schaden → indisponible → trajets recomposés) ; Fahrgemeinschaft (groupes recalculés) ; Material (besoin du plan, Mindestbestand, retours à Baustellenende) ; Unterkunft (Unterkunft vs Tankgeld ; lit payé et vide) | 4 | K ch. 6, 9 |
| E118 | Domaine **Verwaltung & Konformität** (178 : 57/94/27) — verwaltung, stammdaten, rechte, konto, audit, lib, pflichten, notation, dateien, datencenter, dokumentation, papierkorb, rueckgaengig. Rôle : Nachweise vs plan futur ; Eintritt → chaîne d'accueil, Austritt → Schichten à réaffecter ; document reçu → ferme la demande ; Nichtkonformität ↔ cause ; Notation (points proposés) ; Rechte/Konto (compte sans Personalakte) ; Verlauf/Rückgängig/Papierkorb = mémoire | 13 | K ch. 6, 9 |
| E119 | Domaine **Kommunikation & Smart** (231 : 47/162/22) — lib, notifications, chat, smart, assistent, erfahrung, verlauf. Rôle : Notifications (une par événement et profil, s'éteint seule) ; Chat (message lié à sa Schicht) ; Assistent (voix du Zwilling, exécution après « Ja ») ; Smart/Erfahrung ; Diagnose (santé du Zwilling) | 7 | K ch. 6, 9 |
| E120 | Domaine **Wochenplan & Zentrale** (113 : 56/49/8) — legacy, phasec, diagnose | 3 | K ch. 9 |
| E121 | **Hors image** (aucune décision) : navigation, coque, recherche, tutoriels, permissions de l'appareil | — | K ch. 9 |
| E122 | **Ce qui n'existe pas n'apparaît nulle part** : pas de relance de factures, pas de comptabilité externe, pas de commande de matériel ; seul lien Lexoffice = envoi des Tankbelege (Kraftstoff) | — | K ch. 9 ; A §3 |

### 1.G Ch. 7 / PE §8 — Les 7 organes, les 7 raccordements, les assistants

| # | Organe | Briques existantes à dessiner | Source |
|---|---|---|---|
| E130 | **Les sens** | Kompass (file de décisions, ~36 règles), Vorschau, Radar et Audit-Probe, Sentinelle, Messung du Netz, Lohn-Prüfassistent, LN-Prüfscore, LN Postfach-Radar, Plausibilität Kraftstoff, Nachbestell-Radar Material, LV-Wächter, Pflichten-Deckung (12) | K ch. 7 |
| E131 | **La prévision** | Bedarfsprognose, Vorschau (1–365 j.), Wochenprognose Kraftstoff, Machbarkeit prüfen (4) | K ch. 7 |
| E132 | **Les propositions** | Planungsassistent (Zu tun, Vorschlag, Strategie), Vorschläge Fahrgemeinschaft, Entscheidung Unterkunft oder Tankgeld, Kosten-Zuordnung Statistik, Notenvorschlag, LN-Abruf-Vorschlag, Besetzungsvorschlag Projektierung, Vorschläge Material, Vorschläge des Netzes (9) | K ch. 7 |
| E133 | **La simulation** | « Was wäre wenn » du plan, Vergleich de deux stratégies, Ersatz-Simulation, Szenarien Fahrgemeinschaft, « Einstellung testen » (rejeu 4 sem.), « Was wäre, wenn? » du Netz, Übungswelt du Tutorial (7) | K ch. 7 |
| E134 | **Les mains** | les 18 Aufträge de Josan, les Ketten, les Daueraufträge, l'envoi planifié des LN, les niveaux 0–3 du Netz, le Relais vers le profil compétent (6) | K ch. 7 |
| E135 | **La mémoire** | Erfahrung, Gedächtnis, Dossier de décision, Bilanz de la semaine, Lernen (« War das hilfreich? »), style du planificateur, « Das Netz lernt », Wörterbuch, Entscheidungscenter Statistik (9) | K ch. 7 |
| E136 | **La voix et le visage** | Josan-Knopf, « Frage an Josan » (6 langues, voix), Lage, bande « Josan denkt mit », Morgen et Abend, Mein digitaler Zwilling, Zwilling du Mitarbeiter, Verbunden, « Warum? », Katalog, notifications (11) | K ch. 7 |
| E137 | ~**90 briques** au total (relevé S : sections A–F, voir annexe A ci-dessous) | ~90 | K ch. 7 ; S |
| E138 | Les **7 raccordements**, chacun **trait plein = relié / pointillé = pas encore, dit clairement** : 1 Un seul état ; 2 Tous les sens y écrivent ; 3 Un seul classement ; 4 Un seul simulateur ; 5 Une seule main ; 6 Une seule mémoire ; 7 Une seule voix | 7 | K ch. 7 ; PE §8 |
| E139 | **Ce qui n'est pas relié aujourd'hui**, à montrer comme tel : (a) **deux mondes séparés** : file de décisions dans le navigateur (Kompass, Lage, bande, Josan) vs Netz sur le serveur (Abläufe, Signale, Mein Zwilling) ; (b) assistants isolés : Lohn-Prüfassistent, LN-Prüfscore, Fahrgemeinschaft, Plausibilität Kraftstoff, Entscheidungscenter Statistik, Notation, Projektierung ; (c) mémoires non lues : Machbarkeit et Ketten ne lisent pas Erfahrung ; Radar absent de la Lage ; (d) plusieurs simulateurs et plusieurs échelles d'autonomie | 4 | K ch. 7 ; S §1 |
| E140 | **Assistants visibles** : Planungsassistent propose les options de la Schicht ; LN-Prüfscore alimente le maillon 5 ; Lohn-Prüfassistent ne montre que le **type** d'anomalie + rôle responsable, **jamais un montant** [G] | 3 | PE §8 |
| E141 | Assistants « avant/après » (9 lignes) : Planungsassistent, Josan-Assistent, Lohn-Prüfassistent, Smart (Lage, Bilanz, Dossier, Relais, Verbunden), Ketten, Netz et Mein Zwilling, LN-Prüfscore + Postfach-Radar, Fahrgemeinschaft/Unterkunft/Material/Kraftstoff, Erfahrung/Statistik/Notation — **l'état « après » est [P]** | 9 | K ch. 7 |
| E142 | **Place de l'IA** : reformule seulement une question non comprise, sur texte pseudonymisé ; ne répond pas, n'écrit rien | 1 | K ch. 7 ; PE §12 |
| E143 | **Hub Entscheidungs-File** (`lib/entscheidungen.js`) qui nourrit Kompass, bande, Lage, badge Tiroir, Bilanz, Vorwarnen, Dossier, Vorschau, Radar, Ketten | 1 hub → 10 | S §1 |
| E144 | **Stores partagés** : `state:ketten`, `state:lehren`, `state:dossiers`, `state:smart-bilanz`, `state:koordination` ; Verlauf (`lib/verlauf.js`) ; Glocke (`glocke_senden`) ; `netz_zwilling_verlauf` + `tagesbericht_netz_lage` ; `app_config read_from` | 5 + 4 | S §2 |
| E145 | **Les 7 dimensions SMART** : Zwilling, Vorschau, Assistent, Erfahrung, Kompass, Kette, Radar (chaque règle de la file en a une) | 7 | S §A |

### 1.H Ch. 9 / PE §9 — Le catalogue (les actionneurs)

| # | Élément | Nombre | Source |
|---|---|---|---|
| E150 | **1535 lignes** : décisions, actions, alertes, **rangées par module** | 1535 | K ch. 9 ; PE §9 |
| E151 | Chaque ligne porte : **niveau d'autonomie**, **profils cibles** (tels que le catalogue les donne) | 2 attributs | PE §9 |
| E152 | (effets croisés par ligne) | — | PJ §9 **[P]** |
| E153 | **91 lignes `eig = true`** (choix de la propriétaire) marquées « von der Inhaberin gewählt », les autres « Vorschlag » | 91 / 1444 | K ch. 9, 17 ; A étape 1 |
| E154 | Champs : id, d, m, b, e, fr, a (déclencheur), h, art (entscheidung / aktion / meldung), v, eig | 11 | K annexe ; A §1 |
| E155 | Le chiffre « **765 Katalogeinträge, heute 0 ausgeführt** » (correction 12) | 1 | C §5 |

### 1.I Ch. 10 / PE §9 — Distribution

| # | Élément | Nombre | Source |
|---|---|---|---|
| E160 | **15 profils + Mitarbeiter + Sakra** (+ « cockpit » = tous les profils du bureau, **76 lignes**) | 17 (+1) | K ch. 10 |
| E161 | **Charge par profil** (lignes reçues) : Administrator 141 ; Geschäftsführung 275 ; Teamleiter 170 ; Einsatzleitung 264 ; Statistiker 22 ; Kraftstoff 100 ; Fuhrpark 101 ; Verwaltung 148 ; Lohnbuchhaltung 190 ; Materialwirtschaft 132 ; LN-Management 111 ; Projektmanager 70 ; Unterkunft 82 ; Fahrgemeinschaft 56 ; QM 114 ; Mitarbeiter 186 ; Sakra 22 | 17 chiffres | K ch. 10 |
| E162 | **Modules principaux par profil** (5 chacun, tableau K ch. 10) | 17×5 | K ch. 10 |
| E163 | **Les 11 règles de distribution** : 1 profil métier ; 2 profils touchés ailleurs ; 3 Lohnbuchhaltung ; 4 Geschäftsführung ; 5 Teamleiter ; 6 Administrator ; 7 QM ; 8 Arbeitsunfall ; 9 Communication ; 10 Terrain ; 11 Vertretung | 11 | K ch. 10 ; PJ §9 |
| E164 | **Les 4 mécanismes de distribution qui coexistent**, montrés comme tels, non fusionnés : Kompass, bande « Josan denkt mit », « Meine Schritte » (`tagesbericht_mein_zwilling_lesen`, qui écarte les étapes paie/argent même pour leur titulaire), moteur des Abläufe du Netz | 4 | K ch. 10 ; PE §9 ; A étape 1 |
| E165 | La **table de distribution unique** | 1 | K ch. 10, 17 **[P]** (PE §15) |
| E166 | **Zuständig** : matrice de responsabilité ; « niemand zuständig » montré comme un trou | 1 | S §B |

### 1.J Ch. 11 / PE §10 — Les 15 boucles de profil (chaque profil = un nœud/une gare)

Chaque profil porte : **Soll** (valeurs de départ ch. 11), **Ist + module de mesure**, **écart**, **leviers réels**, et est **posé sur son maillon ou sa condition**.

| # | Profil (lignes) | Posé sur | Soll (départ) | Ist mesuré dans | Leviers |
|---|---|---|---|---|---|
| E170 | **Geschäftsführung** (275) | au-dessus (décisions d'autorité) + alarme directe | aucune décision d'autorité en attente > 2 j. ouvrés ; enveloppes LV au rythme du chantier ; toutes boucles au vert ou action en cours | Anträge, Abwesenheit, Projekte, Zeitbefund « bitte ansehen », Koordination, Tagesberichte | Urlaubsantrag genehmigen/ablehnen ; Vorschuss genehmigen/ablehnen ; Wochenkontingent freigeben ; Planungs-Strategie wählen ; Abweichende Abrechnung « Gesehen » |
| E171 | **Teamleiter** (170) | organisation / Abläufe | aucune étape d'Ablauf en retard sans action ; aucune tâche bloquée > 2 j. ; objectifs clos (erreicht / verfehlt) | Koordination, Todo, Ketten, Tagesberichte | Aufgabe zuweisen ; Abschließen (geprüft) / Unzureichend ; Fakt: Delegieren / Übernehmen ; Ziel anlegen ; Organisation akzeptieren |
| E172 | **Administrator** (141) | condition System | aucun compte sans Personalakte ni doublon ; aucune erreur client répétée (Diagnose) ; chaque clé a sa fiche et son retour | Rechte, Konto, Datencenter, Papierkorb, Rückgängig, Diagnose, Koordination | Rechte und Rollen setzen ; Aufgabe löschen (mit Grund) ; Wiederherstellen aus dem Papierkorb ; Planungs-Strategie wählen |
| E173 | **Einsatzleitung** (264) | maillons 2, 3, 4 | 0 Schicht à découvert ; plan confirmé 2 j. avant la semaine ; absence qualifiée le jour même ; aucune Schicht sans Einweisung ni Nachweis | Einsatzsteuerung, Wochenplan, Bestätigung, Durchführung, Abwesenheit, Zeitbefund, alertes | Ersatz vorschlagen / Ersetzen ; Plan senden ; Krankmeldung bestätigen / ablehnen ; Anwesenheit qualifizieren ; Kasten durchgeführt |
| E174 | **Lohnbuchhaltung** (190) [G] | maillon 6 | Monatsabschluss à date ; aucune Ist-Zeit en attente en fin de semaine ; aucun AU manquant après 3 j. ; Vorschüsse sous 2 j. | Lohn (agrégats), Zeitbefund, Abwesenheit, Anträge, Abschluss | Ist-Zeit « Freigeben » ; Vorschuss genehmigen/ablehnen ; Genehmigten Vorschuss vom Lohn abziehen ; Urlaubskonto prüfen |
| E175 | **Verwaltung** (148) | condition Person in Regel | aucun Nachweis qui expire avant une Schicht ; aucun MA « nicht planbar » pour dossier ; Stammdaten complètes | Verwaltung, Stammdaten, Dateien, Pflichten, Arbeitsunfall (Verbandbuch, BG-Anzeige) | Nachweis erneuern ; Mitarbeiter anlegen/ändern ; BG-Unfallanzeige erstattet ; AU-Bescheinigung hochladen |
| E176 | **LN-Management** (111) | maillon 5 | LN envoyé ≤ 3 j. ouvrés après ; 0 LN sans signature ni document ; Rücklauf contrôlé ≤ 2 j. | LN (Postfach, Büro-LN, Freigabe, Versand, Rücklauf), Zeitbefund (« An die LNW-Vorbereitung ») | LN freigeben ; LN versenden (Vorschau, Senden) ; Rücklauf prüfen / Korrektur anfordern ; Nachweis-Vorlage wählen |
| E177 | **Projektmanager** (70) | maillons 1 et 7 | consommation LV ≤ avancement ; Nachtrag avant épuisement ; aucune heure hors LV sans Nachtrag | Projekte (Soll, LV, Lose, Nachtrag, Kontrolle), Projektierung, Anschläge | Nachtrag erfassen/einreichen ; Mehrleistung bestätigen ; Machbarkeit prüfen und entscheiden ; Soll je Funktion setzen |
| E178 | **Kraftstoff** (100) | condition Kraftstoff | Tankbeleg contrôlé < 48 h ; chaque Beleg libéré envoyé à Lexoffice ; aucune Anfrage bloquée | Kraftstoff (Anfragen, Belege, Karten, Leitstand, onglet Lexoffice) | Tankbeleg prüfen ; Tankgeld-Anfrage entscheiden ; Zuordnung freigeben/verwerfen ; An Lexoffice senden (**jamais auto**) |
| E179 | **Fuhrpark** (101) | condition Fahrzeug & Fahrer | 0 véhicule avec TÜV expiré ; 0 conducteur sans Führerschein ; chaque Schaden et Arbeitsunfall traité | Fuhrpark (Fahrzeuge, Übergabe, Schäden, Führerschein), Arbeitsunfall | Fahrzeug zuordnen/entziehen ; Übergabe dokumentieren ; Schaden bearbeiten ; Arbeitsunfall als bearbeitet markieren |
| E180 | **Materialwirtschaft** (132) | condition Material | matériel prêt avant chaque Schicht ; retours après chaque fin de chantier ; aucun Mietmaterial en retard | Material, plan (besoins), LN (Sh2, Erdung, GSM-R), chaîne Baustellenende | Bereitstellung bestätigen ; Rückgabe buchen ; Nachbestellen prüfen ; Material einem Einsatz zuordnen |
| E181 | **Unterkunft** (82) | condition Unterkunft | aucune Schicht éloignée sans décision ; réservations ajustées après changement ; aucun logement payé vide | Unterkunft (Häuser, Belegung, Verträge), contrôle avant envoi du plan | Entscheidung festhalten ; Belegung ändern ; Vertrag beenden/stornieren ; Parameter bearbeiten |
| E182 | **Fahrgemeinschaft** (56) | condition Fahrt | chaque personne planifiée a un trajet confirmé ; aucun groupe sans conducteur | Fahrgemeinschaft, app MA (« Ich komme », « Kann nicht mitfahren ») | Vorschlag bestätigen (Fahrer, Fahrzeug, Treffpunkt) ; Vorschlag ablehnen ; Gruppe neu bilden nach Planänderung |
| E183 | **Qualitätsmanagement** (114) | condition Eingewiesen | NK évaluée ≤ 5 j. ouvrés ; aucune Maßnahme en retard ; efficacité vérifiée ; aucune Schicht sans Einweisung | Audit, Kontrollen, Einweisung, Koordination (Prüfung), Arbeitsunfall (Ursache) | Nichtkonformität bewerten ; Wirksamkeit prüfen ; Abschließen (geprüft) / Unzureichend ; Kontrolle vervollständigen ; Einweisung Pflicht setzen |
| E184 | **Statistiker** (22) | maillon 7 | Wirtschaftlichkeit à jour ; chaque Befund clos | Statistik (Wirtschaft, Befunde) | Befund abschließen ; Pauschale setzen/entfernen ; Rechnung bezahlt/offen markieren |
| E185 | **Mitarbeiter** (186) | sur sa Schicht (plan C) | — | ma, maB3, notifications, chat | Krank/Urlaub/Unfall einreichen ; Ich komme / Kann nicht mitfahren ; confirmer ; signer |
| E186 | **Sakra vor Ort** (22) | maillon 4 (et 5 : signature) | — | ln, ma, maHeute, dateien | constater ; faire signer le LN ; relance après Rücklauf refusé |
| E187 | **Poids du profil dans la boucle générale** | 15 | K ch. 11, 15 **[P]** si non calculé |
| E188 | Couleur du profil : **vert / orange / rouge** (zoom Unternehmen) | 15 | PE §4 |

### 1.K Ch. 12 — Les 4 vitesses = niveaux de zoom (+ axe organisation)

| # | Élément | Source |
|---|---|---|
| E190 | Zoom **Unternehmen** (rythme mois ; temps mort semaines ; leviers : décisions GF, Strategie, Kontingent) : Soll, Ist, écart de la Kette, goulot, profils vert/orange/rouge | K ch. 12 ; PE §4 |
| E191 | Zoom **Projekt** (semaine ; 7–14 jours ; Nachtrag, répartition des fonctions, relance du Rücklauf) : la Kette du projet, enveloppe LV, preuve à temps | idem |
| E192 | Zoom **Profil** (jour ; 1–3 jours ; actions du profil, Vertretung, délégation) : boucle du profil, objectifs, actions (comme Mein Zwilling) | idem |
| E193 | Zoom **Schicht** (heure ; minutes ; Ersatz, relance, véhicule, Fahrgemeinschaft) : couverte, confirmée, chaque condition, remplaçants que l'app propose déjà | idem |
| E194 | **Axe organisation** : Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe / Signal (6 niveaux) | PE §4 |
| E195 | **5e boucle, lente, qui apprend** (mensuelle : compare prévisions/réel, corrige seuils, propose un nouveau Soll général) | K ch. 12 **[P]** (reportée, PJ §15) |
| E196 | **Canal d'alarme direct** court-circuitant les niveaux → GF | K ch. 12 [!] |
| E197 | Chaque niveau montre les chiffres **de son moteur, avec leur source** ; on ne prétend pas qu'ils s'additionnent | PE §4 |

### 1.L Plan B — Organisation : Netz, fonctions, Abläufe, signaux (PE §2 B, §5 ; N)

| # | Élément | Nombre | Source |
|---|---|---|---|
| E200 | **17 fonctions du Netz**, chacune : titulaire, Vertretung, **porteur du jour**, absences (dont 2 sans Abteilung : `projekt_altlasten_steuer`, `ausschreibung_qm`) | 17 | PE §2 B ; N §2 |
| E201 | **Abteilungen** (niveau entre Unternehmen et Funktion) | — | PE §4 |
| E202 | **53 Abläufe modèles** dessinés comme **trajets de fonction en fonction** (= lignes de train) | 53 | PE §2 B, §5 |
| E203 | Pour **chaque étape** : fonction ; délai ; condition de fin ; action (vorbereiten / starten / weitergeben / erinnern / schließen) ; niveau ; garde-fou (paie, personne, signature, client, argent, irréversible) | 6 attributs | PE §5 |
| E204 | **Chaque dossier en cours = un point (un train)** sur son étape : porteur du jour ; délai restant ; état **vert = avance, orange = en retard, rouge = bloqué** | n | PE §5 |
| E205 | **4 motifs de blocage toujours nommés** : en retard ; pas de porteur ce jour-là ; attend un humain ; attend un fait | 4 | PE §5 ; N §9 |
| E206 | **Comparaison au modèle** : étape sautée ; étape en retard ; titulaire absent sans Vertretung ; délai mesuré vs délai déclaré | 4 | PE §5 |
| E207 | Retard d'un Ablauf affiché **en jours et en étapes** (pas converti en heures) | — | PE §5 |
| E208 | **Rattachement visuel Ablauf → maillon/condition** (à valider par la propriétaire) : | 53 | PE §5 |
| E208.1 | 1 Beauftragt : neue_baustelle, ausschreibung_angebot, nachtrag, projekt_controlling, projekt_wochenstatus, altfall_klaerung (6) | | |
| E208.2 | 2–3 Geplant/Bestätigt : wochenplan_bestaetigung, schicht_tausch, fahrgemeinschaft_ausfall, abwesenheit_ersatz *(étapes paie protégées [G])*, urlaub_antrag *(paie [G])* (5) | | |
| E208.3 | 4 Durchgeführt : sicherungsplan, problem_baustelle, qualitaet_baustelle, arbeitsunfall *(alarme directe [!])*, baustellenende (5) | | |
| E208.4 | 5 Nachgewiesen : ln_anforderung, audit_probe (2) | | |
| E208.5 | 6 Freigegeben : monatsabschluss_lohn *(paie : visible, jamais simulé [G])*, vorschuss *(argent [G])* (2) | | |
| E208.6 | 7 Bilanz : einsatz_zur_rechnung, rechnung_verfolgung, storno_ausgangsrechnung, eingangsrechnung, ust_bwa, steuer_finanzamt, jahresabschluss (7) | | |
| E208.7 | Person in Regel : nachweis_ablauf, neueinstellung, austritt, mitarbeitergespraech, strafzettel, auslagen (6) | | |
| E208.8 | Eingewiesen/Qualität : unterweisung_schulung, nichtkonformitaet, prozess_verbesserung, qm_jahresbewertung (4) | | |
| E208.9 | Fahrzeug & Fahrer : fahrzeug, fahrzeug_nehmen, fahrzeug_rueckgabe, fahrzeug_schaden, fuehrerschein_kontrolle (5) | | |
| E208.10 | Unterkunft : unterkunft, unterkunft_einzug, unterkunft_auszug, unterkunft_problem (4) | | |
| E208.11 | Material : materialbestellung, mietmaterial, material_qr, material_verlust (4) | | |
| E208.12 | Kraftstoff : tankbeleg, tank_kontrolle, tank_beleg_fehlt (3) — **Total 53** ; conditions **Fahrt** et **System** n'ont pas d'Ablauf propre (fahrgemeinschaft_ausfall est sous 2–3) | | |
| E209 | **46 signaux** (signalRegister) + **8 démarreurs** (netzKern) | 46 / 8 | PE §13.4 ; C §6 |
| E210 | **Liens du Netz** : *startet* (signal → Ablauf, L1–L19 + liens « à créer »), *meldet* (fin → signal → Ablauf suivant, M1–M18), *ergänzt* (Ablauf complète une chaîne du code) | 3 types | PE §2 B ; N §3, §12 |
| E211 | **10 chaînes de propagation du code** : Abwesenheit, Baustellenende, Neuer Auftrag, Aufnahme, Audit-Probe, Erneuerung Nachweis, TÜV, Führerschein, Material, Ersatz | 10 | PE §5 ; K ch. 17 |
| E212 | **Les 5 briques du Netz** : Fonction (qui ?), Aufgabe (quoi en continu ?), Signal (pourquoi maintenant ?), Ablauf (comment à plusieurs ?), Lien (et après ?) | 5 | N §3 |
| E213 | **Aufgaben** ouvertes (178 au 28.11) | n | N §2 |
| E214 | **Chaque signal** : id `<typ>:<objet>`, typ (liste fermée), objet, fonction/Aufgabe, Ablauf proposé, seit/frist, stand (neu → in Arbeit → erledigt / verworfen avec motif), quelle (« nicht gelesen » si la source n'a pas répondu) | 8 champs | N §4 |
| E215 | **12 familles → canaux** : Glocke, file/Kompass, Tagesbericht, TodoEcke, Postfach, Radar… affichent le même signal ; **un fait ne sonne qu'une fois par personne** | 12 | N §4 |
| E216 | Signaux uniques (doublons rattachés) : fahrzeug_tuev_laeuft_ab, fuehrerschein_laeuft_ab, fahrzeug_bedarf, material_rueckgabe_ueberfaellig, bestand_niedrig, material_nicht_bereit, kraftstoff_offen, beleg_fehlt, rechnung_fehlt | 9 | N §4 |
| E217 | **Le moteur (tick 15 min, règles R1–R5)** : dernier passage + ce qu'il y a fait ; prochain tick [PJ] ; ce qu'il propose ; ce qu'il attend (Einspruch) ; ce qu'un garde-fou a bloqué ; niveau d'autonomie de chaque action ; « heute ausgeführt » d'après la trace | 1 | PE §3 ; C §6 |
| E218 | **Autopilots par domaine** : Planung, Ressourcen, Geld… (**8 domaines, Lohn n'en a aucun** [G]) | 8 | PE §3 ; C §6 |
| E219 | **Point de fragilité** : l'Einsatzleitung porte 38 étapes et apparaît dans 35 Abläufe sur 48 ; Buchhaltung dans 22 | — | N §2 |
| E220 | **La ligne en tête de la vue Abläufe** : Läuft gerade ; Wartet auf dich ; Probleme (avec motifs) ; Der Zwilling macht gerade | 4 | PE §5 |
| E221 | **Les 5 niveaux de blocage** : étape → Ablauf → fonction → Abteilung → entreprise | 5 | N §9 |
| E222 | **Mesures du poste de pilotage** : délai réel par étape et fonction ; part des étapes à temps ; goulots ; signaux fermés automatiquement | 4 | N §9 ; PE §5 |
| E223 | **Steuerung (centrale de réglages)** : Signal (seuils TÜV 60/30/7, Beleg 3/7/14, retour matériel 7 j., priorité, fonction, Aufgabe, Ablauf proposé, canal Glocke/Digest/still, heures calmes) ; Ablauf/étape (ordre, fonction, délai, fin, action auto, paliers d'escalade, niveau, actif) ; Fonction (titulaire, remplaçants, charge max/jour) ; Global (jours ouvrés/fériés RP, niveau max, **mode test**) — chaque réglage versionné, simulé (rejeu 4 sem.), réversible en un clic | 4 blocs | N §8 ; S §E |
| E224 | **Signal-Regler / Kanal / Eskalation / Funktion / Schritt-Steuerung** (zwilling:*_1204) | 5 | S §E |
| E225 | Vue « **Mein Teil des Netzes** / Entlastung Einsatzleitung » | 1 | S §E |

### 1.M Plan C — Les choses (le terrain) (PE §2 C)

| # | Objet | Accroché à | Source |
|---|---|---|---|
| E230 | **Chantiers et projets avec leurs positions LV** (dont Soll par enveloppe LV des 4 projets Offenbach, prod depuis 12.12) | maillons 1, 7 | PE §2 C ; K ch. 17 |
| E231 | **Schichten de la semaine** | maillons 2–4 + toutes conditions | PE §2 C ; PJ §2 C |
| E232 | **Personnes — comptées, jamais nommées en démonstration** | Person in Regel, Eingewiesen, Fahrt, Unterkunft | PE §2 C |
| E233 | **Véhicules** | Fahrzeug & Fahrer | idem |
| E234 | **Logements** | Unterkunft | idem |
| E235 | **Matériel** | Material | idem |
| E236 | **Nachweise** | Person in Regel | idem |
| E237 | **LN** | maillon 5 | idem |
| E238 | (objets complémentaires du fil de l'objet / Verbunden : Monat, Dossier, Dokument) | — | S §A (Verbunden : 8 objets) |
| E239 | Tankbelege / Karten (condition Kraftstoff), comptes/droits (condition System) | conditions | K ch. 3, 11 |

### 1.N Les simulateurs existants (PE §6) — chacun garde son domaine, jamais fusionnés

| # | On joue | Moteur existant | Ce que l'image montre |
|---|---|---|---|
| E240 | Frist ou Vertretung | simulateur commun `simulieren` (frist, vertretung, gemeinsam, gemischt, Q6) | lignes « heute / simuliert » sur maillons et fonctions touchés |
| E241 | Wochenplan avant enregistrement | « Wirkung vor Speichern » | qui est touché, ce qui change, avant le clic |
| E242 | Absence (Krankmeldung) | chaîne Abwesenheit + « Ersatz vorbereiten » | profils allumés (EL, Lohn, Fahrgemeinschaft, Unterkunft, LN) + remplaçants proposés |
| E243 | Neue Baustelle, Machbarkeit d'un besoin | `q2` Neue Baustelle, « Machbarkeit prüfen » + variante tracée | réponse d'aujourd'hui sans extension — **propagation d'un besoin, jamais « peut-on prendre l'Auftrag »** |
| E244 | Autres événements des 10 chaînes | chaîne existante de chaque événement | l'onde de propagation : fonctions, Abläufe qui démarrent |
| E245 | Réglage du Regler sur 4 semaines | « Durchspielen » (rejeu du Regler) + rejeu global | curseur du temps qui redessine la Kette semaine par semaine, ancien vs nouveau |
| E246 | S'exercer | Übungswelt + Übung « Vorwoche » | même schéma en mode exercice, rien retenu |
| E247 | Scénarios côte à côte | onglet Vergleich | dessiné sur le schéma |
| E248 | Autres simulateurs du code à rattacher : `wasWaere`/`wasWaereKomplett` (Netz), `reglerSimulation`, `leitstand/simulator.js`, `machbarkeit/variante`, `PlanungsVergleich`, `bedarfsprognose`, `q6`, Ersatz-Simulation (« n Konflikte »), Szenarien Fahrgemeinschaft A–D, Entlastung (qv2), « Diese Woche prüfen » | 11 | C §6 ; S |
| E249 | **Le simulateur unique sur copie de la minute présente** | — | **[P]** (PE §15) |
| E250 | Bouton du **geste existant** qui apparaît si le résultat convient (Frist einstellen, Vertretung setzen, Ersatz bestätigen, Plan speichern…) | 1 par simulateur | PE §6 |
| E251 | « **Übernehmen** » qui exécute exactement le simulé | — | PJ §6 **[P]** (PE §15) |

### 1.O Ch. 14 — Autonomie

| # | Élément | Source |
|---|---|---|
| E260 | **5 niveaux** : 1 Opérateur / informe (ex. enveloppe LV qui s'épuise) ; 2 Partenaire / propose des options chiffrées (Nachtrag, Planungs-Strategie) ; 3 Valideur / exécute après accord (Ersatz, envoi d'un LN) ; 4 Superviseur / exécute seul dans des limites (relance d'une confirmation, rappel AU) ; 5 Observateur / ajuste ses propres seuils (heure de relance) | K ch. 14 |
| E261 | **Correspondance Netz 0–3** : 0 Aus ; 1 Vorschlagen (= niveaux 1–2) ; « Ja » des Aufträge (= niveau 3) ; 2 Auto mit Einspruch + 3 Auto (= niveau 4) ; **niveau 5 n'existe pas encore [P]** | K ch. 14 ; N §6 |
| E262 | Répartition de départ Netz (décision Q-A, 30.11) : niveau 3 pour rappels et fermetures observées ; niveau 2 pour démarrage d'Ablauf et relais ; le reste niveau 1 | N §13.1 |
| E263 | **Historique par action** : exécutions, corrections humaines, erreurs (une action ne monte qu'après historique mesuré) | K ch. 14 ; PJ §3 |
| E264 | **« Alles auf Stufe 3 außer Lohn » / Pause** (stufe3Vorschlag, pauseFragt) | S §E |
| E265 | **Garde-fous niveau 1 max** (6) : décisions sur une personne ; paie ; signatures ; ce qui part chez le client ; l'argent qui sort ; actes irréversibles [!] | PE §12 ; N §7 |
| E266 | **Lexoffice jamais automatique, à aucun niveau** (`autopilot:geld_1214` reste « aus ») [!] | PE §12 ; C §1 |

### 1.P Ch. 15 — Les trois écrans comme vues

| # | Élément | Source |
|---|---|---|
| E270 | **Leitstand / Ausnahmen** : chaîne en tête avec goulot ; clic sur maillon → pertes par projet, profil, action ; peu d'exceptions classées ; chaque exception : profils touchés, 2–3 options, un bouton ; une alerte sans action possible n'est pas affichée ; chaque chiffre porte sa fraîcheur | K ch. 15 ; PE §13.3 |
| E271 | **Mein Zwilling / Mein Teil** : objectifs du profil, état, poids, **3 actions au plus** ; « Alles erledigt » seulement si vrai | K ch. 15 ; PE §10 |
| E272 | **Regler** : Ist, Soll, valeur atteignable, liste des paramètres avec effet rejoué 4 semaines (effets croisés [P]) ; « On coche, on valide, la boucle tourne » | K ch. 15 |
| E273 | **Matrice de paramétrage sur une page** : profil, titulaire, Vertretung, objectifs, niveau d'autonomie — 3 réglages au plus par profil | K ch. 15 ; A étape 7 |

### 1.Q Entreprise vivante (V) — à poser sur chaque point

| # | Élément | Source |
|---|---|---|
| E280 | **Les 5 questions sur chaque point** : Qu'est-ce qui est prévu ? Qu'est-ce qui est fait ? Quelles preuves avons-nous ? Qu'est-ce qui manque ? Quel geste fait avancer ? — sinon « nicht gelesen » | PE §3 ; V §1 |
| E281 | **Dossier vivant du chantier** : Auftrag → Planung → réalisation constatée → LN → validation → facture → règlement | V §7 |
| E282 | **Registre des obligations + couverture** : 7 résultats (Couvert, Partiellement couvert, Manquant, À vérifier, Échu ou pas encore valable, Refusé ou en conflit, Non évalué) — cf. Pflichten-Deckung (7 résultats) | V §5 ; S §D |
| E283 | **États LN** : Entwurf, zu ergänzen, gesendet, zurück erhalten, unterschrieben, abgelehnt, archiviert ; modèles FWD / FSG / InfraGO ; support papier / digital / mixte | V §6.3 |
| E284 | **3 lectures du Postfach** : À traiter, Par période, Couverture ; Baustellen-Postfach ; Sakra-Mappe | V §6.2 |
| E285 | **Kompass par rôle** : Sakra, LN-Manager, Einsatzleitung, Verwaltung/Fuhrpark, Geschäftsführung | V §9 |
| E286 | **Handlungsketten** : étapes terminées, échouées, bloquées, encore à approuver ; Abbrechen / Schritt wiederholen | V §10 ; S §D |
| E287 | **Nachweis-Paket** (fige chantier + période) | V §7 |

### 1.R Josan-Assistent et briques transverses (S) — à poser dans le quartier Kommunikation & Smart

| # | Élément | Nombre | Source |
|---|---|---|---|
| E290 | **18 Aufträge** : plan-schreiben, ersatz-suchen, verfuegbarkeit-fragen, ln-vorbereiten, monat-pruefen, erinnern, nachricht-senden, aufgabe-zuweisen, veille-setzen, oeffnen, krank-melden, urlaub-beantragen, tankbeleg-hochladen, material-anfragen, fahrzeug-zuweisen, fahrgemeinschaft-zusammenstellen, unterkunft-buchen, nachtrag-anlegen ; 3 niveaux zeigen / vorbereiten / ausführen ; rien sans « Ja » | 18 | S §B |
| E291 | Faktenraum (familles wer_kann, ln_vorbereiten, was_fehlt, tageslage, abweichungen), 6 langues, voix | 5 familles | S §B |
| E292 | Dauerauftrag (pg_cron 15 min → « wartet auf Ja »), Veille (« Sag mir, wenn … »), Josan warnt vor, Zuständig, Lernen, Gedächtnis, Verfügbarkeit fragen, Handbuch, KI-Reformulation | 9 | S §B |
| E293 | Planungsassistent : Zu tun / Vorschlag / Einstellungen ; 7 stratégies (Ausgewogen, Zuerst wer sich gemeldet hat, Zuerst die erfahrensten, Zuerst die günstigsten Stundensätze, Gleichmäßig verteilen, Den bestehenden Plan möglichst wenig ändern, Eigene Gewichtung) ; Kontingent nach Vertrag ; Sollbesetzung/ArbZG/protection Schicht confirmée ; Impakt/Konsequenzen | — | S §C |
| E294 | Smart : Lage (3 horizons heute/Woche/Monat), Morgen/Abend, Dossier (offen / aufgeschoben / erledigt), Herkunft « Warum? », Bilanz (« Was hat Josan diese Woche verhindert? »), Katalog, Wörterbuch, Radar, Relais (Staffelstab), Tagesvers, Startseite, KiSchalter, maPastille | 13 | S §A, §4 |
| E295 | Modules-assistants : Lohn-Prüfassistent (~18 types de cause) [G], Klärung, Plausibilität, Vormonatsvergleich [G] ; Fahrgemeinschaft Vorschläge/Szenarien A–D/Nicht optimiert ; Unterkunft-Entscheidung ; Kraftstoff (Plausibilität, Verbrauchschätzung, Wochenprognose, ks-schaetz-waechter, Doppelbeleg, Zuordnung-Vorwahl, OCR) ; Statistik (Kosten-Zuordnung, Befunde, Entscheidungscenter) ; Notation ; LN-Abruf-Vorschlag ; Soll aus LV-Gruppen ; LV-Wächter (alarme à 25 %) ; Projektierung (SiPla lesen, besetzungVorschlag, Lageplan) ; LN-Prüfscore ; Postfach-Radar ; LN Vorbereitung ; LN-Versand (lundi 08:00) ; Material Nachbestell-Radar/Wächter ; Notifications ; Diagnose ; Tutorial | — | S §F |

### 1.S Garde-fous et limites à rendre visibles (K ch. 17 ; PE §12)

| # | Élément | Source |
|---|---|---|
| E300 | Paie jamais modifiée ; aucune paie individuelle lue ; monatsabschluss_lohn, urlaub_antrag, vorschuss **visibles, jamais simulés** [G] | PE §12 |
| E301 | Toute action passe par les droits existants et laisse une trace dans le Verlauf | PE §12 |
| E302 | Seul ce qui existe est montré et joué | PE §12 |
| E303 | Règles de jeu : une simulation n'écrit rien ; un exercice ne juge jamais une personne ; l'IA ne fait que reformuler | PE §12 |
| E304 | Règles entreprise vivante : une autorité par fait ; ignorance visible ; plan, constat et pièce distincts | PE §12 ; V §3 |
| E305 | Décisions propriétaire : **pas de moteur de faisabilité, pas d'engagement de service, pas de simulation « peut-on prendre un Auftrag »** | PE §12 |
| E306 | Limites du concept (K ch. 17) : 91/1535 choix propriétaire (64/91 justes, 79/91 à un profil près) ; inventaire par recherche ; état des briques à vérifier ; capacités pas au même point ; écarts en heures et effets croisés à construire ; Soll ch. 11 = valeurs de départ ; maquettes = chiffres d'exemple | K ch. 17 |
| E307 | Les **8 étapes de mise en œuvre** (K ch. 17) : 1 catalogue = table unique ; 2 un seul état ; 3 boucle générale ; 4 15 profils ; 5 Zwilling dans chaque module ; 6 prévisions/observateur/anomalies/déroulé ; 7 Regler/simulateur commun/autonomie/entraînement ; 8 retrait des anciennes cartes — **sur l'image : 1, 2, 7 (simulateur commun), 8 = pointillé** | K ch. 17 ; PE §15 |
| E308 | Base existante : 53 modèles d'Ablauf ; ~90 briques ; mesure réelle des délais par étape + simulateur rejeu 4 sem. ; 10 chaînes ; Soll LV des 4 projets Offenbach | K ch. 17 |

---

## PARTIE 2 — LES INTERACTIONS, FLUX ET PROPAGATIONS À MONTRER

Format : **source → ce qui passe → cible** · *déclencheur* · source doc.

### 2.A La boucle de régulation (Regelkreis)

| # | Interaction | Source |
|---|---|---|
| I001 | Propriétaire → **Soll général** → Régulateur général · *réglage Regler (mode Regler)* | K ch. 3, 12 |
| I002 | Soll général → **descend** → Soll de chaque maillon et de chaque condition → Soll de chaque profil · *permanent* | K ch. 3 |
| I003 | Vitesse Entreprise → fixe le Soll de la vitesse Projet → Profil → Schicht · *chaque vitesse fixe celle du dessous* | K ch. 12 |
| I004 | Soll + Ist → **Σ** → Écart (vert/orange/rouge) · *à chaque mesure* | K ch. 2 |
| I005 | Écart → **Régulateur** (classe, calcule les options) → Actionneurs (lignes du catalogue) · *écart ≠ 0* | K ch. 2 |
| I006 | Actionneurs → **agissent** → Entreprise (Strecke) · *geste humain ou moteur, selon niveau d'autonomie* | K ch. 2 |
| I007 | Entreprise → **événements des modules** (plan, confirmation, Durchführung, LN, Ist-Zeit, documents, véhicules, logements) → **Ist** · *mesure, jamais saisie* | K ch. 4 |
| I008 | Ist → **retour** → Σ (et → Régulateur) · *boucle fermée* | K ch. 2, 3 |
| I009 | **Störungen** (Krankmeldung, Sperrpause, panne, Nachweis qui expire) → frappent l'Entreprise **et** → Régulateur (par la Vorsteuerung) · *événement extérieur* | K ch. 2 |
| I010 | **Vorsteuerung** : Störung → Régulateur → action **avant que l'Ist ne dévie** (ex. Krankmeldung → remplacement avant que la Schicht soit à découvert) ; dans PE : ce que autopilots + moteur Netz ont déjà lancé · *arrivée de la perturbation* | K ch. 2 ; PE §2 A, §3 |
| I011 | **Beobachter** : Entreprise (plan confirmé) → estimation « geschätzt » → Σ, **sans attendre les LN** ; remplacée par la mesure dès qu'elle arrive · *temps mort long* | K ch. 2, 4 ; PE §3 |
| I012 | Temps mort : plus il est long (Schicht → LN → Rücklauf), plus la boucle s'appuie sur le Beobachter | K ch. 2 |
| I013 | **Le goulot commande** : maillon le plus faible de la semaine → fixe la priorité de **tous** les profils (ex. preuve en retard → actions qui débloquent des LN passent devant chez tous) | K ch. 2, 3 |
| I014 | Bilan (maillon 7) → **referme la boucle** → maillon 1 (Soll tient ? Nachtrag ?) et → planification des semaines suivantes | K ch. 3 |
| I015 | Écart de chaque profil → **remonte en heures** → écart général (somme des pertes par maillon) **[P : addition exacte retirée]** | K ch. 3 ; PE §15 |
| I016 | Condition rouge → **heures bloquées** dans la chaîne (« n'est pas un problème local ») | K ch. 3 |
| I017 | Bande chaîne : Commandée → Planifiée → Confirmée → Effectuée → Prouvée → Validée → Bilan (**le train de l'heure** avance de gare en gare) ; sur chaque flèche la perte + cause | K ch. 3 ; PE §2 A |
| I018 | **Les 8 conditions alimentent la chaîne par en dessous** (une heure n'avance que si toutes ses conditions sont au vert) | K ch. 3 |
| I019 | 5e boucle lente : prévisions vs réel → corrige seuils → propose nouveau Soll général · *mensuel* **[P]** | K ch. 12 |
| I020 | Leitung → confirme ou remplace un Soll déduit · *un geste* ; Zwilling → propose de resserrer (4 sem. tenues) / signale Soll jamais atteint + cause | K ch. 4 |
| I021 | Saisie d'un objectif sans mesure fraîche → **refusé** ; sans levier → refusé | K ch. 2 |

### 2.B Soll : d'où il vient (flèches d'origine)

| # | Interaction | Source |
|---|---|---|
| I030 | Leitung (rang 1) → Soll · prime toujours | K ch. 4 |
| I031 | Contrat connu (rang 2 : Soll LV, dates chantier, Versandtermin) → Soll | K ch. 4 |
| I032 | Échéances (rang 3 : Nachweis, TÜV, Führerschein, Fristen, Monatsabschluss) → Soll | K ch. 4 |
| I033 | Soll général descendu (rang 4) → Soll du maillon | K ch. 4 |
| I034 | Historique (rang 5 : médiane 4 meilleures / 12) → Soll | K ch. 4 |
| I035 | Valeur de départ ch. 11 (rang 6) → Soll | K ch. 4 |
| I036 | Changement de Frist → **effet rejoué sur 4 semaines** (alertes en plus/moins, effet sur la chaîne) → avant validation | K ch. 4 ; PE §6 |

### 2.C Les 8 événements de propagation (K ch. 13) — chacun = une onde vers des profils allumés « au même instant »

| # | Événement (déclencheur) | → Ce qui se propage, à qui |
|---|---|---|
| I040 | **Krankmeldung d'un employé** | → Einsatzleitung : Schicht à couvrir + options de remplacement · → Lohnbuchhaltung : absence [G] · → Fahrgemeinschaft : trajet à recomposer · → Unterkunft : lit libéré · → LN-Management : LN de la semaine modifié |
| I041 | **Changement de planning** | → Unterkunft, Material, Fahrgemeinschaft, Fuhrpark : ce qui change pour eux · → projet : recalcule la consommation des enveloppes LV |
| I042 | **Neuer Auftrag** (Auftrag **déjà accepté** — jamais « peut-on le prendre ») | → Projektmanager : Soll et LV · → Einsatzleitung : besoin en personnel · → Material : préparation · → Unterkunft : besoin de logement |
| I043 | **Baustellenende** | → Material : retours · → Unterkunft : fin des réservations · → LN-Management : derniers LN · → Projektmanager : clôture |
| I044 | **Aufnahme d'une nouvelle personne** | → Verwaltung : dossier et Nachweise · → Material : PSA · → QM : Einweisung · → Lohnbuchhaltung : données d'entrée [G] |
| I045 | **Nachweis, TÜV ou Führerschein qui expire** | → Verwaltung ou Fuhrpark : renouvellement · → Einsatzleitung : personne/véhicule non planifiable à partir de la date |
| I046 | **LN refusé au Rücklauf** | → LN-Management : correction · → Sakra : relance · → QM : écart enregistré · → Projektmanager : effet sur l'enveloppe |
| I047 | **Arbeitsunfall** [!] | → Geschäftsführung : **alarme directe** · → Fuhrpark et Verwaltung : Verbandbuch, BG-Anzeige · → Einsatzleitung : Einsatz à vérifier · → QM : cause et mesure |

Sources : K ch. 13 ; PJ §6 (liste des 8 perturbations) ; PE §6 (jouées via les 10 chaînes existantes).

### 2.D Les 10 chaînes du code (PE §5, §6 ; K ch. 17 ; S §D) — onde : quelles fonctions, quels Abläufe démarrent

| # | Chaîne | Ce qui doit être animé |
|---|---|---|
| I050 | **Abwesenheit** (+ planErsatz) | absence → chaîne de remplacement **6 étapes**, simulée (« n Konflikte ») avant le Ja ; refus → candidat suivant (Ersatz abgelehnt) ; fusionnée avec `abwesenheit_ersatz` |
| I051 | **Ersatz** | « Ersatz vorbereiten » → candidats → Ja → étapes contrôlées |
| I052 | **Neuer Auftrag** | 6 étapes + Machbarkeit ; fusion `neue_baustelle` |
| I053 | **Baustellenende** | 5 étapes + leçons (Erfahrung) ; fusion `baustellenende` |
| I054 | **Aufnahme** | 5 étapes ; fusion `neueinstellung` |
| I055 | **Audit-Probe** | 4 étapes ; fusion `audit_probe` ; Radar → Lage |
| I056 | **Erneuerung Nachweis** | expiration → propose sa chaîne de renouvellement (Verwaltung) ; fusion `nachweis_ablauf` |
| I057 | **TÜV** | expiration → renouvellement (Fuhrpark) ; fusion `fahrzeug` |
| I058 | **Führerschein** | expiration → contrôle ; fusion `fuehrerschein_kontrolle` |
| I059 | **Material** | M2–M10 ; fusion material_verlust, material_qr, materialbestellung, mietmaterial |
| I060 | Kette → Kompass : chaque étape de chaîne devient une tâche Kompass (règle `kette_schritt_wartet`) | S §D |
| I061 | Kette (un « Ja ») → étapes contrôlées avec gardes ; Abbrechen / Schritt wiederholen ; chaîne partiellement réussie montrée (terminées / échouées / bloquées / à approuver) | S §D ; V §10 |

### 2.E Le Netz : fil Fait → Signal → Fonction → Aufgabe → Ablauf (N §3–§6)

| # | Interaction | Source |
|---|---|---|
| I070 | **Fait → Signal** (un seul signal par fait, id `<typ>:<objet>`) | N §3, §4 |
| I071 | Signal → **Fonction** (porteur du jour, règle D1 `tagesbericht_traeger_am` : titulaire, remplaçant, « Kann nicht », absences, fériés RP) → **Aufgabe** | N §3, §5 |
| I072 | Si plusieurs fonctions : Signal → **Ablauf** (*startet*) → étapes → fin → **Signal** (*meldet*) → Ablauf suivant | N §3 |
| I073 | Ablauf modèle → *ergänzt* → chaîne du code (le modèle décrit, la chaîne exécute) | N §5 ; PE §2 B |
| I074 | **Moteur, 6 gestes** : (1) démarre l'Ablauf proposé (Anlass rempli) ; (2) gestes automatiques de l'étape ; (3) **observe la condition de fin** (l'étape se ferme quand le fait est là, sans clic) ; (4) **passe le relais** au porteur du jour de la fonction suivante ; (5) **relance et escalade** : rappel → remplaçant → Leitung → GF ; (6) la fin produit un signal qui propose l'Ablauf suivant · *tick 15 min* | N §6 ; C §6 |
| I075 | **Escalade** (Eskalation-Kette) : Erinnerung → Vertretung → Leitung → GF | S §E ; N §6 |
| I076 | Signal → **canal** : Glocke / Digest / still (heures calmes) ; un fait sonne une fois par personne, même état sur Glocke, Kompass, Tagesbericht, TodoEcke, Postfach, Radar | N §4, §8 ; S §E |
| I077 | Moteur → **Vorschläge des Netzes** (`netz-vorschlaege`) → GF clique pour accepter (niveau 1) | S §E |
| I078 | Moteur niveau 2 : agit après un délai réglable → **Einspruch** possible ; niveau 3 : agit tout de suite | N §6 |
| I079 | Garde-fou → **bloque** l'action du moteur (montré : « ce qu'un garde-fou a bloqué ») | PE §3 |
| I080 | **Liens startet L1–L19** : L1 schicht_unbestaetigt, anforderung_ueberfaellig_bestaetigung → wochenplan_bestaetigung · L2 tausch_offen → schicht_tausch · L3 unterkunft_fehlt → unterkunft · L4 ln_fehlt, anforderung_ueberfaellig_ln → ln_anforderung · L5 kraftstoff_offen → tankbeleg · L6 beleg_fehlt, anforderung_ueberfaellig_kraftstoff → tank_beleg_fehlt · L7 nachweis_laeuft_ab, pflicht_vor_einsatz, ma_nicht_planbar → nachweis_ablauf · L8 fahrzeug_tuev_laeuft_ab → fahrzeug · L9 fuehrerschein_laeuft_ab → fuehrerschein_kontrolle · L10 fahrzeug_bedarf → fahrzeug_nehmen · L11 material_nicht_bereit → material_verlust · L12 bestand_niedrig → materialbestellung · L13 nk_bewertung_offen → nichtkonformitaet · L14 lv_alarm → nachtrag · L15 rechnung_fehlt → einsatz_zur_rechnung · L16 schicht_problem → problem_baustelle · L17 kontrolle_offen, anforderung_ueberfaellig_checkliste → qualitaet_baustelle · L18 fahrt_nach_planaenderung → fahrgemeinschaft_ausfall (?) · L19 material_rueckgabe_ueberfaellig → material_qr (retour) (?) | N §12.1 |
| I081 | **Liens startet « signaux créés »** (22) : accident → arbeitsunfall ; maladie/désistement → abwesenheit_ersatz ; congé → urlaub_antrag [G] ; avance → vorschuss [G] ; problème MA chantier → problem_baustelle ; problème logement → unterkunft_problem ; entretien → mitarbeitergespraech ; panne/dommage → fahrzeug_schaden ; contravention → strafzettel ; facture reçue → eingangsrechnung ; embauche → neueinstellung ; départ → austritt ; nouvel Auftrag accepté → neue_baustelle ; fin de chantier → baustellenende ; facture à annuler → storno_ausgangsrechnung ; facture impayée → rechnung_verfolgung ; location matériel → mietmaterial ; amélioration → prozess_verbesserung ; formation due → unterweisung_schulung ; plan de sécurité → sicherungsplan ; dépense avancée → auslagen ; échantillon d'audit → audit_probe | N §12.1 |
| I082 | **Échéances périodiques (Fristen D5)** → Ablauf : monatsabschluss_lohn [G], tank_kontrolle, ust_bwa (mensuel) ; projekt_controlling (cadence à fixer) ; jahresabschluss (annuel) | N §12.1 |
| I083 | **Liens meldet M1–M18** : M1 arbeitsunfall → (si arbeitsunfähig) abwesenheit_ersatz ; (si cause organisationnelle) nichtkonformitaet · M2 urlaub_antrag → (si Schichten planifiées) abwesenheit_ersatz · M3 abwesenheit_ersatz → (si logement) unterkunft ; (si conducteur) fahrgemeinschaft_ausfall · M4 neue_baustelle → sicherungsplan, unterkunft, wochenplan_bestaetigung · M5 neueinstellung → unterweisung_schulung, (si logement) unterkunft_einzug · M6 austritt → unterkunft_auszug, fahrzeug_rueckgabe · M7 baustellenende → einsatz_zur_rechnung, unterkunft_auszug, (si location) mietmaterial · M8 ln_anforderung → einsatz_zur_rechnung · M9 einsatz_zur_rechnung, nachtrag → rechnung_verfolgung · M10 storno_ausgangsrechnung → einsatz_zur_rechnung · M11 tankbeleg → (si pas de Beleg) tank_beleg_fehlt · M12 material_verlust → (si à remplacer) materialbestellung · M13 materialbestellung, mietmaterial, unterkunft, fahrzeug_schaden → eingangsrechnung · M14 eingangsrechnung, monatsabschluss_lohn → ust_bwa · M15 qualitaet_baustelle, problem_baustelle, unterkunft_problem → (si constat) nichtkonformitaet · M16 nichtkonformitaet → (si mesure) unterweisung_schulung, prozess_verbesserung · M17 schicht_tausch → wochenplan_bestaetigung · M18 fuehrerschein_kontrolle → (si invalide) fahrzeug_rueckgabe — **aucun cycle** | N §12.2 |
| I084 | **9 liens allumés** par la propriétaire le 30.11 (lesquels : à lire dans l'app ; les autres en pointillé ou « Vorschlag ») | N §13.1 |
| I085 | Fonction absente → **ausfallWirkung** : ce qu'elle bloque (ex. sans Verwaltung, arbeitsunfall s'arrête à l'étape 3) | N §10, §12 |
| I086 | « **Das Netz lernt** » : délais mesurés → remplacent peu à peu les déclarés → brouillons de réglage → Rejeu ; jamais appliqué seul | N §10 ; S §E |

### 2.F Distribution, Vertretung, escalade, décisions aux profils (K ch. 10 ; PE §9)

| # | Interaction | Source |
|---|---|---|
| I090 | Clic sur une ligne du catalogue → **voir qui la reçoit** (profils cibles) | PE §9 |
| I091 | Règle 1 : ligne → **profil métier** du module (Kraftstoff → Kraftstoff ; LN → LN-Management ; planning → Einsatzleitung) | K ch. 10 |
| I092 | Règle 2 : ligne → **profils touchés ailleurs** (Material pour le matériel d'un LN ; Unterkunft pour un changement de planning ; Fahrgemeinschaft pour un trajet annulé) | K ch. 10 |
| I093 | Règle 3 : heures, absence, argent d'un employé → **Lohnbuchhaltung** (Zeitbefund, Abwesenheit, Anträge) [G] | K ch. 10 |
| I094 | Règle 4 : décisions d'autorité (Urlaub, Krankmeldung, Vorschuss, Abzug, Kontingent, Strategie, « gesehen ») → **Geschäftsführung** | K ch. 10 |
| I095 | Règle 5 : organisation (Koordination, tâches, objectifs, étapes d'Ablauf) → **Teamleiter** ; + avec GF sur les demandes d'absence | K ch. 10 |
| I096 | Règle 6 : système (droits, comptes, données, réglages) → **Administrator** ; + avec GF et TL l'organisation dans Koordination | K ch. 10 |
| I097 | Règle 7 : contrôles et suite (Kontrolle, Checkliste, Einweisung, NK, Maßnahme, Wirksamkeit, geprüft/unzureichend, cause Arbeitsunfall) → **QM** | K ch. 10 |
| I098 | Règle 8 : Arbeitsunfall → **Fuhrpark + Verwaltung** ; **Einsatzleitung** si Einsatz à vérifier ; **QM** pour la cause | K ch. 10 |
| I099 | Règle 9 : Dispo-Team, Chat, Mitteilungen, Anforderungen → **tous les profils du Cockpit** (76 lignes) | K ch. 10 |
| I100 | Règle 10 : ce que MA/Sakra fait reste à lui ; **ce qu'il signale arrive au bureau concerné** | K ch. 10 |
| I101 | Règle 11 — **Vertretung** : titulaire absent → ses lignes **passent à son remplaçant pour la période, puis reviennent** (animation aller/retour) | K ch. 10 ; PE §9 ; PJ §9 |
| I102 | Les **4 mécanismes** (Kompass, bande, Meine Schritte, moteur Abläufe) décident **chacun séparément** → profils (montrés parallèles, non fusionnés) ; « Meine Schritte » écarte paie/argent même du titulaire | K ch. 10 ; PE §9 ; A |
| I103 | **Relais / Staffelstab** : refus faute de droits → passage au profil compétent, visible dans sa Lage | S §A ; K ch. 7 |
| I104 | **Zuständig** : matrice → qui reçoit rappel ou relais ; « niemand zuständig » = trou visible | S §B |
| I105 | Décision d'autorité : demande (Urlaub, Vorschuss, Krankmeldung…) → **GF** (et Lohn, TL) → genehmigen/ablehnen → retour au MA | K ch. 10, 11 |
| I106 | **Délégation** : Teamleiter « Fakt: Delegieren / Übernehmen » ; Aufgabe zuweisen | K ch. 11 |
| I107 | Escalade d'un fait non traité : Erinnerung → Vertretung → Leitung → GF (voir I075) | S §E |
| I108 | **Q-V** : la GF voit tout ; l'Einsatzleitung voit la partie planning ; chaque Abteilung voit sa partie | N §13.1 |
| I109 | Communication : Notification une par événement et par profil, regroupée, **s'éteint seule quand l'écart est réglé** | K ch. 6 |

### 2.G Autonomie (K ch. 14 ; N §6 ; PE §3)

| # | Interaction | Source |
|---|---|---|
| I110 | Niveau 1 : Zwilling → **informe** → humain | K ch. 14 |
| I111 | Niveau 2 : Zwilling → **options chiffrées** → humain choisit | K ch. 14 |
| I112 | Niveau 3 : Zwilling prépare → humain « **Ja** » → exécution | K ch. 14 ; S §B |
| I113 | Niveau 4 : Zwilling **exécute seul** dans des limites → trace (Auto mit Einspruch : fenêtre d'Einspruch) | K ch. 14 ; N §6 |
| I114 | Niveau 5 : Zwilling **ajuste ses seuils** **[P]** | K ch. 14 |
| I115 | Montée d'un niveau : historique mesuré (exécutions, corrections, erreurs) → propriétaire règle | K ch. 14 |
| I116 | Passage d'un élément au niveau 2/3 : simulé (jumeau, 4 semaines réelles) → allumé | N §13.1 |
| I117 | Dauerauftrag : pg_cron toutes les 15 min → préparation « wartet auf Ja » | S §B |
| I118 | Envoi LN planifié : par défaut chaque lundi 08:00 (+ Vorschau complète) | S §F |
| I119 | Kraftstoff → Lexoffice : **seulement après Freigabe humaine, jamais auto** [!] | S §F ; PE §12 |

### 2.H Simuler / jouer / agir (PE §6)

| # | Interaction | Source |
|---|---|---|
| I120 | Question « Und wenn …? » → **simulateur qui existe pour elle** → surimpression heute / simuliert → **n'écrit rien** | PE §6 |
| I121 | Résultat convient → bouton du **geste existant** de l'écran d'origine → exécution avec droits, Verlauf, niveau d'autonomie actuels | PE §6 |
| I122 | Durchspielen : curseur du temps → redessine la Kette semaine par semaine (4 semaines), ancien vs nouveau réglage | PE §6 |
| I123 | Übungswelt : même schéma, rien ne peut être retenu ; un exercice ne juge jamais une personne | PE §6, §12 |
| I124 | Vergleich : deux scénarios côte à côte | PE §6 |
| I125 | Netz « Was wäre, wenn » : signal fictif (accident mardi) / fonction absente (Verwaltung 2 semaines) / charge (3 nouveaux Aufträge) → cascade datée en jours ouvrés RP, charge par fonction, blocages, date de fin | N §10 |
| I126 | **[P]** Simulateur unique sur copie de la minute présente qui mêle plan, logement, trajets et Fristen ; Übernehmen = exactement le simulé ; options classées par heures débloquées avec effets croisés ; cas durs combinés (« 3 Sipo malades + 5e chantier ») | PJ §6 ; PE §15 |

### 2.I Les liens « un clic relie » (PE §2, §9 ; K ch. 5)

| # | Interaction | Source |
|---|---|---|
| I130 | Clic sur une **Schicht** (plan C) → allume ses maillons (A), ses profils et les Abläufe en cours qui la concernent (B), ses conditions une par une | PE §2 |
| I131 | Clic sur un **maillon** → ses pertes par projet, profil, action | K ch. 15 |
| I132 | Clic sur un **élément** → ouvre l'écran où il vit (et retour) | PE §1, §9 |
| I133 | Clic sur un **module** (quartier) → ce que le Zwilling y fait → l'écran du module (deux sens) | PE §9 |
| I134 | « **Warum?** » sur une alerte → chaîne des causes jusqu'au premier événement (ex. LN en retard ← signature manquante ← Sakra changé ← Krankmeldung vendredi) | K ch. 5 |
| I135 | **Fil de l'objet** (Verbunden/Verlauf) : toute l'histoire d'une personne, Schicht ou projet, tous modules | K ch. 5 |
| I136 | **Herkunft** : chaque chiffre → sa table, sa date, son filtre | S §A |

### 2.J Raccordements et circulation entre organes (K ch. 7)

| # | Interaction | État |
|---|---|---|
| I140 | Sens (assistants isolés) → **constat = fait de la file** (titulaire, Frist, heures) → boucle générale | [P] sauf ceux reliés au Kompass (ex. Lohn-Prüfassistent via `lohn_ist_abweichung`) |
| I141 | Entscheidungs-File → Kompass, bande, Lage, badge Tiroir, Bilanz, Vorwarnen, Dossier, Vorschau, Radar, Ketten | [OK] |
| I142 | Netz (serveur) ↔ file (navigateur) : **deux vérités séparées** | montré séparé ; fusion [P] |
| I143 | Erfahrung → Machbarkeit, Ketten, Planungsassistent | [P] |
| I144 | Radar → Lage | [P] |
| I145 | Planungsassistent ← logement, trajet, matériel, enveloppe LV | [P] |
| I146 | Josan lit/agit sur Planungsassistent, Erfahrung, Ketten, Relais (Staffelstab, auftragLauf, satzPost) | [OK] |
| I147 | Zwilling MA réutilise les caches des autres écrans | [OK] |
| I148 | LN-Prüfscore, Postfach-Radar → maillon 5 | PE §8 [OK] visuel |
| I149 | Lohn-Prüfassistent → **type d'anomalie + rôle responsable** seulement → file | [G] |
| I150 | Constats Fahrgemeinschaft, Unterkunft, Material, Kraftstoff → conditions de la chaîne ; leurs propositions suivent chaque changement de plan | [P] pour le suivi automatique |
| I151 | KI : phrase non comprise → pseudonymisée → reformulée → « Verstanden als : … » ; jamais de réponse | [OK] |

### 2.K Interactions par module (K ch. 6) — à animer dans les quartiers

| # | Interaction |
|---|---|
| I160 | Wochenplan (changement) → aperçu d'impact : logement, trajet, matériel, enveloppe LV, Einweisung |
| I161 | Bestätigung : habitudes de réponse → confirmations à risque → relance au bon moment |
| I162 | Durchführung : prévu vs constaté → contradictions seules ; tout concorde → constatation en lot |
| I163 | Abwesenheit : demande → heures touchées, couverture, options ; Krankmeldung → chaîne de remplacement |
| I164 | Tausch : qualification + Einweisung + effets vérifiés avant décision |
| I165 | Zeitbefund : plan ↔ check-in ↔ LN ↔ heures déclarées → écarts → Freigabe proposée |
| I166 | Dispoteam / Chat : message → tâche liée à son objet ; problème déclaré → événement de la boucle |
| I167 | MA Einreichen (Krank/Urlaub/Unfall) → voit qui traite et la suite ; bureau reçoit l'impact calculé |
| I168 | MA Nachweise : prévenu avant expiration + Schichten qu'il perdrait |
| I169 | MA « Kann nicht mitfahren » → Fahrgemeinschaft recompose + prévient les autres |
| I170 | Checkliste/Unterweisung/Aushang non lu → condition rouge au bureau avant la Schicht |
| I171 | Bautagebuch : Behinderung → projet (Mehrleistung, Nachtrag) |
| I172 | Koordination/Todo : tâche née d'un écart → proposée à la clôture quand l'écart disparaît |
| I173 | LN : plan + Durchführung → LN préparé → contrôle avant envoi → Rücklauf prévu → relance |
| I174 | Projekte : LV-Wächter (25 %) → alarme → (L14) nachtrag ; LN freigegeben → LN-Abruf-Vorschlag |
| I175 | Projektierung : SiPla PDF → besoin personnes/fonctions/matériel → pré-planification |
| I176 | Kraftstoff : Tankbeleg ↔ trajet planifié + véhicule → anomalies → Lexoffice proposé en lot (humain) |
| I177 | Fuhrpark : Schaden → véhicule indisponible → trajets recomposés |
| I178 | Material : plan + Projektierung → besoin → Mindestbestand → retours à Baustellenende |
| I179 | Unterkunft : réservations suivent le plan ; lit payé vide signalé |
| I180 | Verwaltung : Eintritt → chaîne d'accueil ; Austritt → Schichten à réaffecter |
| I181 | Datencenter : document reçu → rattaché à son objet → ferme la demande |
| I182 | Audit : NK ↔ cause dans la chaîne ; efficacité mesurée (l'écart est-il revenu ?) |
| I183 | Erfahrung : leçon fermée → revient quand la même situation se présente |

---

## PARTIE 3 — CE QUE PLANSPIEL-KONZEPT-1215-EXISTANT PRESCRIT SUR L'IMAGE (citations)

**§0 — La règle**
- « **Le Planspiel ne montre et ne fait que ce que le jumeau sait déjà faire.** »
- « Chaque chiffre, couleur, flèche, réponse et bouton vient d'un moteur ou d'un écran qui existe déjà. Le Planspiel le dessine, il ne le recalcule pas. »
- « Chaque élément du Planspiel lit **la même source que son écran d'origine**. Il montre donc toujours le même chiffre que cet écran. »
- « Ce que le jumeau ne mesure pas est écrit « nicht gemessen ». Ce qu'il ne lit pas est écrit « nicht gelesen ». Ce qu'il estime est écrit « geschätzt ». Jamais un faux 0. »
- « Rien de ce qui existe ne reste hors du Planspiel. »

**§1 — Ce qu'est le Planspiel**
- Trois buts : « **Voir** l'entreprise entière comme une seule boucle, en ce moment : où vont les heures, où elles se perdent et pourquoi, qui tient quoi, ce que le moteur fait. » ; « **Jouer** avec les simulateurs qui existent (§6) » ; « **Agir** par les gestes qui existent déjà, là où ils existent, avec les droits, le Verlauf et le niveau d'autonomie actuels. »
- « Le Planspiel est un **onglet de Zwilling-Steuerung**. Il offre trois vues du même schéma : **Ausnahmen** : ce que le Leitstand montre ; **Mein Teil** : ce que Mein Zwilling montre ; **Regler** : les Stellschrauben. »
- « Les écrans existants restent tels qu'ils sont. Le Planspiel les relie : chaque élément ouvre l'écran où il vit. »

**§2 — Trois plans d'un même graphe**
- Plan A : « Au centre, la Kette der Stunde : la frise D1 avec ses flèches, en prod sous `hotfix:kette_kopf_1215`. Ce sont les 7 maillons, de gauche à droite. »
- « Sur chaque flèche, **la perte telle que la Kette la calcule** : les heures, avec leur cause. Un maillon « nicht gemessen » reste gris. »
- « Sous la chaîne, les 8 conditions, chacune avec son profil. » — « Chaque condition garde **son unité** (…). Elle n'est traduite en heures que là où un moteur le fait déjà. »
- « Au-dessus, les éléments du Regelkreis, comme dans le schéma de la propriétaire : Soll général ; Σ ; Régulateur ; Actionneurs ; Perturbations ; Anticipation (ce que les autopilots et le moteur Netz ont déjà lancé) ; Observateur (ce que l'observateur existant estime). Chacun est relié à la brique réelle qui le porte. »
- (K ch. 2 et PJ §2 : Perturbations, Anticipation, Observateur « dessinés en bleu pointillé ».)
- Plan B : « Les 15 profils de l'app, plus l'employé et le Sakra sur place. Chacun est posé sur son maillon ou sa condition. » ; « Les 17 fonctions du Netz, chacune avec son titulaire, sa Vertretung, son porteur du jour et ses absences, tels que l'app les connaît. » ; « Les 53 Abläufe, dessinés comme des trajets de fonction en fonction » ; « Les liens du Netz : *startet* : un signal démarre un Ablauf ; *meldet* : une fin produit un signal ; *ergänzt* : un Ablauf complète une chaîne. »
- Plan C : « chantiers et projets avec leurs positions LV ; Schichten de la semaine ; personnes, comptées et jamais nommées en démonstration ; véhicules ; logements ; matériel ; Nachweise ; LN. » — « Chaque objet est accroché aux maillons et aux conditions qu'il touche. »
- « **Un clic relie les trois plans.** Cliquer sur une Schicht allume ses maillons, ses profils, les Abläufe en cours qui la concernent, et ses conditions une par une. »

**§3 — Le présent**
- « Le Soll de chaque maillon, de chaque condition et de chaque profil, avec son origine telle que le Regler la donne (par exemple « aus Fristen »). »
- « L'Ist, avec sa source et son heure ; « geschätzt » quand c'est l'observateur qui l'estime. »
- « L'écart dans l'unité où le jumeau le calcule : en heures et en points sur la Kette, dans son unité ailleurs. »
- « Le goulot que la Kette désigne (« „Bestätigt" bremst die Kette am stärksten »). »
- « Les perturbations arrivées : les signaux et les événements du jour (une Krankmeldung, un TÜV…). »
- « L'anticipation en cours : ce que les autopilots (Planung, Ressourcen, Geld) et le moteur Netz ont déjà lancé. »
- Le moteur : « Son dernier passage, et ce qu'il y a fait. » ; « Ce qu'il propose, ce qu'il attend (Einspruch), et ce qu'un garde-fou a bloqué. » ; « Le niveau d'autonomie de chaque action, et « heute ausgeführt » d'après la trace. »
- Cinq questions sur chaque point ; « Chaque réponse vient de ce que le jumeau sait. Sinon, c'est écrit « nicht gelesen ». »

**§4 — Zoom**
- « On ne change pas d'écran, on zoome. » — Unternehmen / Projekt / Profil / Schicht (contenu en E190–E193).
- « Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe / Signal »
- « Chaque niveau montre **les chiffres de son moteur, avec leur source**. Le Planspiel ne prétend pas qu'ils s'additionnent si le jumeau ne le garantit pas. »
- « **Le canal d'alarme direct existant** (Arbeitsunfall, risque de sécurité) apparaît toujours en tête, chez la Geschäftsführung. »

**§5 — Abläufe**
- Étape : « sa fonction ; son délai ; sa condition de fin ; son action (vorbereiten, starten, weitergeben, erinnern, schließen) ; son niveau ; son garde-fou (paie, personne, signature, client, argent, irréversible). »
- « Chaque dossier en cours est un point posé sur son étape, avec : son porteur du jour ; son délai restant ; son état : vert = avance, orange = en retard, rouge = bloqué. »
- « Le motif de blocage est toujours nommé : en retard, pas de porteur ce jour-là, attend un humain, attend un fait. »
- « Chaque Ablauf est **posé** sous le maillon ou la condition qu'il fait avancer. C'est un rattachement visuel, à valider par la propriétaire. Son retard reste affiché **en jours et en étapes**, comme l'app le mesure. Il n'est pas converti en heures. »
- Vue Abläufe : « Läuft gerade ; Wartet auf dich ; Probleme (avec les motifs) ; Der Zwilling macht gerade. »

**§6 — Jouer**
- « Chaque question est posée au **simulateur qui existe pour elle**. Le schéma montre sa réponse en surimpression : la colonne « heute » et la colonne « simuliert », sur les éléments touchés. Une simulation n'écrit rien. »
- Neue Baustelle : « Ce que ces écrans répondent aujourd'hui, sans extension. C'est la propagation d'un besoin, jamais « peut-on prendre l'Auftrag ». »
- « Le curseur du temps redessine la Kette semaine par semaine, avec l'ancien et le nouveau réglage » ; Übungswelt : « Le même schéma en mode exercice : rien ne peut être retenu ».
- « Si le résultat convient, le bouton du **geste existant** apparaît (…) Chaque simulateur garde son domaine : on compare, on ne les fusionne pas. »
- Lundi : « Chaque étape que le jumeau fait vraiment est jouée. Une étape qu'il ne fait pas encore est **dite** (« noch nicht programmiert »), jamais simulée en faisant semblant. »

**§7** — « La capacité 8, **optimiser**, n'a pas de brique : elle n'est pas dans ce Planspiel. »

**§8** — « Les 7 raccordements sont montrés tels qu'ils sont aujourd'hui : trait plein : relié ; pointillé : pas encore, et c'est dit clairement. » — « Le Planspiel n'attend aucun raccordement : chaque élément lit son moteur existant. »

**§9** — « Les 73 modules sont des quartiers du schéma, rangés par domaine (…) y renvoie en un clic, dans les deux sens. » ; « La charge de chaque profil (nombre de lignes reçues) est comptée depuis le catalogue. » ; « Quand un titulaire est absent, on voit ses lignes passer à sa Vertretung. » ; « Les 4 mécanismes de distribution qui coexistent sont montrés comme tels, sans être fusionnés. » ; « Les 1017 Schalter : une couche qui montre ce qui est allumé, et où. » ; « Les points du concept : une couche (…) codé ou non. »

**§10** — « « Mein Teil » est le Planspiel filtré sur un profil, avec les mêmes données que Mein Zwilling. « Alles erledigt » n'apparaît que si c'est vrai (correction 11). »

**§11** — 4 tuiles « alimentées par l'existant » ; bascule « Netz / Abhängigkeiten » ; Vergleich ; « une personne comptée une seule fois par jour (corrections 1 à 3) » ; « Le scénario de crise pas à pas, qui devient le lundi matin » ; journal = Verlauf + Entscheidungscenter.

**§12 — Garde-fous** — « monatsabschluss_lohn, urlaub_antrag et vorschuss sont visibles, jamais simulés. » ; niveau 1 max pour les 6 catégories ; « L'envoi à Lexoffice n'est **jamais** automatique, à aucun niveau. » ; « Une simulation n'écrit rien. Un exercice ne juge jamais une personne. L'IA ne fait que reformuler » ; « une autorité par fait ; l'ignorance est visible ; le plan, le constat et la pièce restent distincts. » ; « **pas de moteur de faisabilité, pas d'engagement de service, pas de simulation « peut-on prendre un Auftrag ».** »

**§13 — Acceptation (ce que l'image doit tenir)**
1. « Chaque chiffre porte sa source et son heure ; « nicht gelesen », « nicht gemessen » et « geschätzt » sont dits. »
2. « Chaque chiffre du Planspiel est **égal à son écran d'origine** »
3. « Chaque point rouge ou orange montre sa cause, son responsable et son bouton, là où le jumeau les donne. Une alerte sans action possible n'est pas affichée. »
4. « **Rien ne manque.** » : 7 maillons, 8 conditions ; 53 Abläufe, 46 signaux ; 1535 lignes, 73 modules, 15 profils, 17 fonctions ; 10 chaînes, 1017 Schalter ; un moteur du jumeau.
5. « **Rien de nouveau sous le capot.** »
6. « Le schéma se met à jour comme son écran d'origine (en temps réel là où l'écran l'est). »
7. « Le lundi matin est joué de bout en bout dans l'Übungswelt ; chaque étape non programmée est dite. »
8. « Tout est en allemand, en mots simples, cliquable et rapide. (…) pas de `<select>`, pas de champ date ou heure ; pas de px sauf 1px, pas de #000 ; police Inter, en clair et en sombre, en 390 et en 1440. »
9. « Clé `concept:planspiel_1215`. AUS = l'app d'aujourd'hui, à l'octet. App.jsx et AssistentFrage.jsx ne gagnent aucune ligne. Ni migration ni fonction serveur nouvelle. »

**§14** — étapes 0 (15 corrections + lenteur), A (maquette premium, validation du rattachement Ablauf → maillon), B (socle : schéma, zoom, 3 plans, registre élément → moteur, bancs), C (présent, Und wenn, capacités, organes, modules, profils, téléphone), D (comparaison côte à côte, captures clair/sombre, validation).

**§15 — Exclus, mais « Le Planspiel leur laisse leur place sur le même schéma, en pointillé »**
- Branchements manquants : simulateur unique (plan + logement + trajets + Fristen sur copie de la minute) ; une seule « main » ; table de distribution unique ; fin du « un seul état » ; retrait des anciennes cartes.
- Intelligence nouvelle : écarts traduits en heures et additionnés exactement ; effets croisés entre maillons ; prévision immédiate (« ce qui passe au rouge aujourd'hui ») ; détection nouvelle d'anomalies ; optimisation (remplaçant, trajet, lit, véhicule) ; recommandation classée en heures débloquées ; mesure de l'effet réel de chaque geste.

**Rendu, en résumé (à vérifier sur l'image) :**
- R1 Pointillé bleu : Perturbations, Anticipation, Observateur (K ch. 2).
- R2 Pointillé gris : raccordements non faits, capacité 8, tout §15, niveau d'autonomie 5, boucle lente mensuelle, prévision ≥ 4 sem. (PJ §15).
- R3 Gris : maillon « nicht gemessen » ; **tuile paie (maillon 6) désactivée, sans lien** (C §1).
- R4 Couleurs d'état : vert / orange / rouge (écarts, profils, dossiers).
- R5 Personnes comptées, jamais nommées.
- R6 Chaque chiffre : source + heure.
- R7 Une alerte sans action possible n'est pas affichée.

---

## PARTIE 4 — SCÉNARIOS À ANIMER

### S1 — Le lundi matin (K ch. 16 ; PE §6 ; PJ §6) — test d'acceptation, joué dans l'**Übungswelt**

| Minute | Ce qui se passe (K ch. 16) | Ce que l'image anime (PE §6) |
|---|---|---|
| **05:40** | Un **Sipo se déclare malade pour Ledermuseum** dans son app | Perturbation arrive (bleu pointillé) depuis le MA (plan C) → signal |
| **05:40** | Le Zwilling **mesure l'impact** : Schicht à découvert, LN incomplet, trajet à recomposer, lit libéré | Onde de la chaîne Abwesenheit : maillons 2–4 (Schicht), maillon 5 (LN), condition Fahrt, condition Unterkunft s'allument ; profils EL, Lohn, Fahrgemeinschaft, Unterkunft, LN-Management allumés |
| **05:41** | Il calcule **trois remplacements** ; **les Schichten déjà confirmées restent fixes** | « Ersatz vorbereiten » : remplaçants proposés (Planungsassistent) |
| **05:43** | L'Einsatzleitung reçoit **une seule carte** : impact, options classées, un bouton ; elle choisit **l'option A** | Carte à la gare Einsatzleitung (vue Ausnahmen) |
| **05:44** | **Tout se met à jour ensemble** : plan, notification du remplaçant, Fahrgemeinschaft, Unterkunft, LN, Lohnbuchhaltung | Écrans qui se mettent à jour ; ce qui n'est pas programmé : « noch nicht programmiert » |
| **05:52** | **Le remplaçant confirme. Le Leitstand repasse au vert.** L'événement rejoint l'historique des prochaines prévisions | Retour au vert ; entrée au Verlauf |

Règle : « Chaque étape que le jumeau fait vraiment est jouée. Une étape qu'il ne fait pas encore est dite (« noch nicht programmiert »), jamais simulée en faisant semblant. » (PE §6).

### S2 — Les 8 événements de propagation (K ch. 13) — une animation par événement
Voir I040–I047. Pour chaque : (1) l'événement arrive (plan C ou signal) ; (2) l'onde touche les profils listés **au même instant** ; (3) les chaînes/Abläufe qui démarrent (I050–I059, L/M) ; (4) les maillons/conditions qui changent de couleur.
- S2.1 Krankmeldung · S2.2 Changement de planning · S2.3 Neuer Auftrag (déjà accepté) · S2.4 Baustellenende · S2.5 Aufnahme · S2.6 Nachweis/TÜV/Führerschein expire · S2.7 LN refusé au Rücklauf · S2.8 Arbeitsunfall (alarme directe en tête chez la GF).

### S3 — Cascade Arbeitsunfall du Netz (N §12, essai prod 28.11)
- Accident du travail **mardi 01.12**, toutes les suites conditionnelles comptées comme réalisées (pire cas) → **9 Abläufe, 39 étapes**, fin **09.02.2027** ; charge : **Einsatzleitung 7, QM 7, Verwaltung 5, Buchhaltung 4**.
- Variante **sans la Verwaltung** : tout s'arrête à **l'étape 3 de `arbeitsunfall`**, rien derrière ne démarre (« qu'est-ce qui bloque, et à quel niveau »).

### S4 — « Was wäre, wenn » du Netz (N §10)
- Signal fictif (un accident mardi) ; fonction absente (la Verwaltung pendant deux semaines) ; charge (trois nouveaux Aufträge) → cascade datée en jours ouvrés RP, charge par fonction, blocages, date de fin.

### S5 — Vertretung (K ch. 10 ; PE §9)
- Titulaire d'un profil absent (Abwesenheit connue) → ses lignes passent à la Vertretung pour la période → reviennent à son retour. Simulable par `simulieren` (vertretung). Contrôle du déroulé : « titulaire absent sans Vertretung » = dossier rouge.

### S6 — Escalade d'une étape en retard (N §6 ; S §E)
- Étape dépasse son délai → orange → Erinnerung → Vertretung → Leitung → GF ; motif nommé (« en retard » / « pas de porteur ce jour-là » / « attend un humain » / « attend un fait »).

### S7 — Changement de Frist dans le Regler (K ch. 4 ; PE §6)
- Ex. avance d'alerte Nachweis 30 → 45 j. ; « Durchspielen » rejoue 4 semaines : alertes en plus/moins, Kette semaine par semaine ancien vs nouveau ; bouton « Frist einstellen ».

### S8 — Exemples de « Warum? » et cas durs (K ch. 5)
- Warum : LN en retard ← signature manquante ← Sakra changé ← Krankmeldung vendredi.
- Recommander : « Relancer la signature du LN Mühlberg : 64 heures débloquées » **[P : en heures débloquées]**.
- Simuler : « Et si trois Sipo sont malades en semaine 2 ? » « Et si un cinquième chantier commence ? » **[P : combinaisons sur copie ; le 5e chantier = propagation d'un besoin, jamais « peut-on le prendre »]**.

### S9 — 2e cas de test (V2 ch. 09, cité AR 03:00Z)
- Crise « **nouveau chantier + 2 indisponibilités + panne + lit manquant** », jouée **en lecture, sans moteur de faisabilité**.

### S10 — Autres petits flux du quotidien à pouvoir montrer
- Dauerauftrag « Freitag 15 Uhr LN vorbereiten » → préparation « wartet auf Ja » (S §B).
- Envoi LN planifié lundi 08:00 (S §F).
- Rappel AU manquant 3 / 7 / 14 j. (K ch. 4) — niveau 4 en concept.
- TÜV seuils 60 / 30 / 7 ; Beleg 3 / 7 / 14 ; retour matériel 7 j. (N §8).
- MA « Kann nicht mitfahren » → groupe recomposé (K ch. 6).
- Krankmeldung → Lohn : « AU-Bescheinigung hochladen » (Verwaltung) → Lohn débloqué [G].

---

## PARTIE 5 — MOTS ET RÈGLES QUE L'UI DOIT RESPECTER

### 5.A Mots obligatoires (honnêteté des chiffres)
| # | Mot / formule | Quand | Source |
|---|---|---|---|
| W01 | **« nicht gemessen »** | ce que le jumeau ne mesure pas (maillon gris) | PE §0, §2 |
| W02 | **« nicht gelesen »** | source non lue / qui n'a pas répondu ; réponse aux 5 questions inconnue | PE §0, §3 ; N §4, §11 |
| W03 | **« geschätzt »** | valeur de l'Observateur | PE §0, §3 |
| W04 | **Jamais un faux 0** ; « nicht gelesen » plutôt que 0 ; jamais « en ordre » pour ce qui n'est pas lu | partout | PE §0 ; N §11 ; AR |
| W05 | **« noch nicht programmiert »** | étape du lundi que le jumeau ne fait pas | PE §6 |
| W06 | **« Noch zu wenig Verlauf »** | capacité Apprendre sans historique | PE §7 |
| W07 | **« wird korrigiert (Korrektur n) »** | chiffre dont la correction n'est pas finie — jamais un chiffre faux | AR 03:45Z |
| W08 | **« 69 Std. zu prüfen »** — jamais une perte définitive | heures non confirmées (correction 13) | C §5 ; AR |
| W09 | **« unbekannt »** au lieu de « 0,00 € » ; sous-total connu à part, vrais zéros et montants manquants séparés ; « teilweise erfasst · x von n Fahrten mit Betrag » | Kraftstoff (correction 9) | C §5 |
| W10 | **« x von y Std · KW »** ; afficher **fenêtre, base et dernier maillon** partout | Lage/Ziele (correction 8) | C §5 |
| W11 | **« eingestellt »** vs **« ausgeführt »** (seulement s'il y a une trace) ; « **765 Katalogeinträge, heute 0 ausgeführt** » | autonomie (correction 12) | C §5 |
| W12 | **proposé / exécuté / vérifié** distincts | Hebel (correction 10) | C §5 |
| W13 | **« Alles erledigt »** seulement si vrai (file commune) | Mein Teil / Mein Zwilling (correction 11) | PE §10 ; K ch. 15 |
| W14 | **Même dénominateur** et dire ce qui est compté (postes, blocs ou heures) | couverture (correction 7) | C §5 |
| W15 | **« hängt zusammen mit »** (corrélation, n affiché) — pas un lien causal | Q6 (correction 4) | C §5 |
| W16 | **« 4 gebraucht, 2 frei — 2 fehlen »** ; singulier « **1 Person** » | Machbarkeit Matériel | C §5 ; AR |
| W17 | **« die Ruhezeit wird innerhalb der Kalenderwoche geprüft »** (limite actuelle dite) | Machbarkeit (correction 15) | C §5 |
| W18 | **« „Bestätigt" bremst die Kette am stärksten »** (forme du goulot) | Kette | PE §3 |
| W19 | **« aus Fristen »** (forme de l'origine d'un Soll) | Soll | PE §3 |
| W20 | Soll : origine + date + valeur atteignable ; Ist : source + heure | partout | K ch. 4 ; PE §3 |
| W21 | **« niemand zuständig »** = trou visible | Zuständig | S §B |
| W22 | **« nicht zugeordnet »**, **« Leistungszeitraum ungeklärt »** | LN / Postfach | V §6 |
| W23 | Marques catalogue : **« von der Inhaberin gewählt »** / **« Vorschlag »** ; option **« alle Profile im Cockpit »** | catalogue | A étape 1 |
| W24 | Libellés de vues et de lignes : **Ausnahmen, Mein Teil, Regler** ; **Läuft gerade, Wartet auf dich, Probleme, Der Zwilling macht gerade** ; **heute / simuliert** ; **Netz / Abhängigkeiten** ; **Durchspielen** ; **Und wenn …?** ; **Warum?** ; **Wirkung vor Speichern** ; **heute ausgeführt** | — | PE |
| W25 | Maillons en allemand : **Beauftragt, Geplant, Bestätigt, Durchgeführt, Nachgewiesen, Freigegeben, Bilanz** ; conditions : **Person in Regel, Eingewiesen, Fahrzeug & Fahrer, Fahrt, Unterkunft, Material, Kraftstoff, System** | — | PE §2 |
| W26 | Motifs de blocage (4) toujours nommés ; actions d'étape : vorbereiten, starten, weitergeben, erinnern, schließen | — | PE §5 |

### 5.B Interdits
| # | Interdit | Source |
|---|---|---|
| X01 | **Aucun nom de personne** (personnes comptées, jamais nommées) ; titulaires désignés par leur profil | PE §2 C ; R §2 |
| X02 | **Aucun montant de paie, aucune donnée de paie individuelle** ; Lohn-Prüfassistent : type d'anomalie + rôle seulement ; **tuile paie (maillon 6) désactivée, jamais un lien vers la paie** | PE §8, §12 ; C §1 |
| X03 | monatsabschluss_lohn, urlaub_antrag, vorschuss **jamais simulés** | PE §12 |
| X04 | **Aucun bouton / aucune automatique « An Lexoffice senden »** ; jamais auto, à aucun niveau | PE §12 ; C §1 |
| X05 | **Pas de moteur de faisabilité, pas d'« engagement de service », pas de « peut-on prendre un Auftrag »** (pas de « Auftrag annehmen? »), pas de « Même périmètre » séparé | PE §12 ; C §5 |
| X06 | Pas de capacité « Optimieren » présentée comme existante | PE §7 |
| X07 | Pas d'écart en heures additionné présenté comme exact ; pas de recommandation « x Std. freigeschaltet » présentée comme existante | PE §4, §15 |
| X08 | Ne pas convertir le retard d'un Ablauf en heures (jours et étapes seulement) | PE §5 |
| X09 | Pas de faux 0, pas de « en ordre » pour l'inconnu, pas de perte définitive pour des heures à vérifier | PE §0 ; N §11 ; C §5 |
| X10 | Pas d'alerte sans action possible | PE §13.3 ; K ch. 15 |
| X11 | **Aucun nombre ni nom dans un texte** : les textes sont des clés traduisibles, les nombres voyagent à côté | N §11.5 |
| X12 | Aucun message technique brut ; pas de squelettes qui traînent | R §9 ; PJ §13 |
| X13 | Pas de `<select>`, pas de champ date ou heure (`<input type="date">`/time) ; pas de px sauf 1px ; pas de `#000` (jetons `--tbd-*`) | PE §13.8 ; C §1 |
| X14 | Un exercice ne juge jamais une personne (pas de note/score individuel en mode Üben) | PE §12 |
| X15 | Ne pas fusionner les simulateurs ni les 4 mécanismes de distribution sur l'image (montrés comme tels) | PE §6, §9 |
| X16 | Ne pas utiliser les 17 Funktionen du Tagesbericht comme **destinataires** de lignes : les destinataires sont les profils | A §3 |
| X17 | Rien hors de l'app : pas de relance de factures, pas de comptabilité externe, pas de commande de matériel | K ch. 9 ; A §3 |
| X18 | L'IA ne répond pas, n'écrit rien (seulement « Verstanden als : … ») | K ch. 7 ; PE §12 |
| X19 | Ne pas toucher au bloc WORTLAUT 489 ; App.jsx et AssistentFrage.jsx : aucune ligne ajoutée | C §1 ; PE §13.9 |

### 5.C Forme
- Tout en **allemand**, mots simples, ton des écrans voisins ; cliquable, rapide (PE §13.8 ; R §9).
- Police **Inter** ; clair et sombre ; **390 et 1440** sans débordement ; « ULTRA PREMIUM » ; style crème et or (AR 03:45Z) ; frise à pastilles et flèches de la Kette der Stunde (C §11).
- Chaque chiffre : **base, semaine et unité** (AR 03:45Z).
- Couleurs : vert / orange / rouge ; bleu pointillé pour les compléments du Regelkreis ; gris / pointillé pour le non-mesuré et le non-construit.

---

## ANNEXE A — Registre condensé des comptes (contrôle « rien ne manque »)

| Élément | Compte | Source |
|---|---|---|
| Maillons | 7 | PE §2 |
| Conditions | 8 | PE §2 |
| Éléments du Regelkreis | 7 (+ Ist, écart, entreprise) | PE §2 ; K ch. 2 |
| Règles de régulation | 4 | K ch. 2 |
| Sources du Soll | 6 | K ch. 4 |
| Sortes de Frist / portées | 5 / 3 | K ch. 4 |
| Capacités / gestes | 12 (dont 8 en pointillé) / 6 | K ch. 5 ; PE §7 |
| Organes / raccordements | 7 / 7 | K ch. 7 |
| Briques smart | ~90 | K ch. 7 |
| Dimensions SMART | 7 | S |
| Domaines / modules | 9 / 73 | K ch. 9 |
| Lignes catalogue / eig | 1535 / 91 | K ch. 9 |
| Profils (+MA, Sakra, cockpit) | 15 (+2, +1 avec 76 lignes) | K ch. 10 |
| Règles de distribution / mécanismes | 11 / 4 | K ch. 10 |
| Vitesses / zoom | 4 (+ boucle lente, + alarme) | K ch. 12 |
| Niveaux axe organisation | 6 | PE §4 |
| Événements de propagation | 8 | K ch. 13 |
| Chaînes du code | 10 | K ch. 17 |
| Niveaux d'autonomie / Netz | 5 / 4 (0–3) | K ch. 14 ; N §6 |
| Garde-fous niveau 1 max | 6 | PE §12 ; N §7 |
| Écrans / vues | 3 | K ch. 15 ; PE §1 |
| Étapes du lundi | 6 | K ch. 16 |
| Étapes de mise en œuvre | 8 | K ch. 17 |
| Fonctions Netz | 17 | PE §2 B |
| Abläufe modèles | 53 (48 au 28.11 + 5) | PE §5 ; N §2 |
| Abläufe du code | 81 | N §2 ; S §E |
| Signaux / démarreurs | 46 / 8 | PE §13 ; C §6 |
| Liens startet / meldet | L1–L19 (+22 créés) / M1–M18 | N §12 |
| Motifs de blocage / niveaux de blocage | 4 / 5 | PE §5 ; N §9 |
| Familles de signaux | 12 | N §4 |
| Objets plan C | 8 | PE §2 C |
| Schalter | 1017 | PE §9 |
| Tuiles en tête | 4 | PE §11 |
| Questions entreprise vivante | 5 | PE §3 |
| Résultats de couverture | 7 | V §5 |
| Aufträge Josan | 18 | S §B |
| Simulateurs existants | ≥ 11 | PE §6 ; C §6 ; S |
| Autopilots | 8 domaines (Lohn aucun) | C §6 |

## ANNEXE B — Points à trancher (incohérences relevées entre sources)
1. **53 vs 48 Abläufe** : N (28.11) dit 48 modèles / 227 étapes ; PE et K ch. 17 disent 53 → l'image suit **53** (katalogModelle-1204).
2. **Regelkreis : 7 éléments (PE) vs 8 lignes (K ch. 2)** : PE ne nomme pas Ist/Écart/Entreprise dans la liste « au-dessus » mais K ch. 2 et ch. 3 les exigent → les dessiner tous.
3. **Écart « en heures »** : PJ l'exige partout ; PE le limite à la Kette (« en heures et en points ») et à l'unité propre ailleurs → suivre **PE**.
4. **Neuer Auftrag / « 5e chantier »** : toujours comme propagation d'un Auftrag déjà accepté (AR 03:30Z ; PE §6).
5. **Rattachement Ablauf → maillon** : visuel, **proposé, non validé** par la propriétaire (PE §5, §14 A).
6. **« Std. »** : le seul usage prescrit trouvé est « 69 Std. zu prüfen » et « x von y Std · KW » (corrections 8 et 13) ; aucune liste fermée de « mots interdits dans les tuiles » n'existe dans ces documents — les interdits ci-dessus (5.B) sont tirés des règles.
7. **Prochain tick du moteur** : cité dans PJ §3, pas dans PE §3 → montrer si le moteur l'expose, sinon « nicht gelesen ».
