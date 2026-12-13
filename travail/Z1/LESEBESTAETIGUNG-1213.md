# Lesebestätigung — Z1 — 13.12.2026

## 1. La phrase
J'ai lu le concept, la mission et les règles trois fois chacun, en entier, moi-même.
- Passe 1 (comprendre) : concept fini 02:14:49 UTC ; mission et règles fini 02:14 UTC.
- Passe 2 (relever) : mission + règles 02:15:27 UTC ; concept fini 02:15:39 UTC.
- Passe 3 (confronter au code) : concept, mission et règles finis 02:17:58 UTC (relectures entrecoupées de lectures du code et de sondes prod en lecture seule).
Aussi lus : SMART-INVENTAR deux fois (02:14 et 02:16 UTC) ; KATALOG en entier une fois (1535 lignes, 4 tranches) puis contrôle par script ; PDF pages 1 à 22 en image (schémas p.1 et p.2, maquette de la bande p.6, maquettes Leitstand / Mein Zwilling / Regler p.19-20) ; PROTOCOLE.md du bus ; 80 dernières lignes du STATUT-LIVE de M3 ; PLAN-SMART-1112 §1 ; KONZEPT-JOSAN-NETZ §3 à §10 ; outils (cle-an.sh, sonde.mjs, smoke.cjs, deux requêtes, einrichten.sh) lus avant usage.

## 2. Les 17 chapitres
1. L'idée — Le Zwilling passe d'écran de tâches à régulateur : Soll, Ist mesuré, écart, action par les leviers existants. Neuf principes, dont une seule boucle et un réglage sur une page. Détail : « chaque décision arrive aux bons profils par une règle unique et lisible ».
2. Regelkreis — Le schéma de la propriétaire, complété en pointillé bleu par perturbations, anticipation (Störgrößenaufschaltung) et observateur. Quatre règles de régulation. Détail : « pas d'objectif sans mesure fraîche » — refusé à la saisie.
3. Boucle générale — Une seule boucle : l'heure de sécurisation, 7 maillons et 8 conditions ; une condition rouge = heures bloquées. Écart général = somme des pertes par maillon, sans double compte. Détail : régulateur général = Geschäftsführung · Teamleiter · Administrator (schéma p.2).
4. Soll et Ist sans saisie — Ist toujours calculé, estimé par l'observateur et marqué « estimé », avec fraîcheur ; Soll déduit par 6 sources dans l'ordre. Toutes les Fristen réglables, 5 sortes, 3 portées. Détail : Soll historique = médiane des 4 meilleures semaines sur les 12 dernières.
5. Douze capacités — Voir jusqu'à Répondre et former ; six gestes sur chaque écran. Détail : maquette « Urlaubsantrag, 3 jours en semaine 2 — 24 heures touchées sur 2 chantiers, 3 profils touchés », trois options.
6. Le Zwilling dans chaque module — Huit groupes de modules (Planung, Terrain, Abläufe & Koordination, LN & Projekte, Geld, Ressourcen, Verwaltung & Konformität, Kommunikation & Smart), un rôle par module. Détail : Lohn = uniquement l'avancement (heures non validées, AU manquant), aucun calcul.
7. Organes — ~90 briques en 7 organes ; ce qui n'est pas relié ; 7 raccordements ; chaque assistant avant/après. Détail : du Prüfassistent n'entrent que le type d'anomalie et le rôle, jamais un montant ; l'IA reformule seulement.
8. Grands groupes — Gartner, Palantir, Celonis, Siemens, Kinaxis, centres de contrôle, o9, recherche sur l'autonomie. Détail : Palantir — simuler et exécuter passent par le même mécanisme.
9. L'app telle qu'elle est — 1535 lignes en 9 domaines, avec décisions / actions / alertes. Rien hors de l'app ; seul lien Lexoffice = Tankbelege. Détail : Kommunikation & Smart 231 lignes (47 / 162 / 22).
10. Qui reçoit quoi — 11 règles de distribution, charge par profil, 76 lignes « cockpit ». Quatre mécanismes remplacés par la table ; fin du masquage des étapes d'argent. Détail : Geschäftsführung 275 lignes, Statistiker 22.
11. Boucles par profil — 15 profils, chacun Soll de départ, Ist mesuré dans, leviers réels. Détail : LN-Management — LN envoyé au plus tard 3 jours ouvrés après, Rücklauf contrôlé sous 2 jours ouvrés.
12. Quatre vitesses — Entreprise (mois), Projet (semaine), Profil (jour), Schicht (heure), avec temps morts ; une 5e boucle lente apprend ; canal d'alarme direct. Détail : temps mort Projet = 7 à 14 jours.
13. Propagation — Chaque geste devient événement ; 8 événements types et ce qui se propage ; simuler avant d'agir. Détail : Krankmeldung → EL, Lohn, Fahrgemeinschaft, Unterkunft, LN-Management.
14. Autonomie — 5 niveaux (Opérateur → Observateur), reliés à l'échelle 0–3 du Netz ; tout commence au niveau 1 ou 2. Détail : le niveau 5 n'existe pas encore.
15. Trois écrans — Leitstand (chaîne + goulot, exceptions avec 2–3 options), Mein Zwilling (objectifs + 3 actions), Regler (Ist, Soll, atteignable, paramètres) ; paramétrage sur une page. Détail : maquette Leitstand — 7 tuiles, goulot « Prouvées », 4 tuiles d'état.
16. Un lundi matin — 05:40 un Sipo malade pour Ledermuseum → 05:52 le Leitstand repasse au vert. Détail : 05:41, trois remplacements, les Schichten confirmées restent fixes.
17. Mise en œuvre — 8 étapes, base existante, garde-fous, limites. Détail : 53 modèles d'Ablauf, 10 chaînes de propagation, Soll LV des 4 projets Offenbach en prod depuis le 12.12.

## 3. Listes (de mémoire, puis vérifiées dans le texte)
- Chaîne de l'heure : 1 Commandée — Projektmanager (Projekte) ; 2 Planifiée — Einsatzleitung (Einsatzsteuerung) ; 3 Confirmée — Einsatzleitung (Bestätigung) ; 4 Effectuée — Einsatzleitung + Sakra (Durchführung) ; 5 Prouvée — LN-Management (LN) ; 6 Validée — Lohnbuchhaltung (Zeitbefund, Abschluss) ; 7 Bilan — Projektmanager + Statistiker (Projekte, Statistik).
- 8 conditions : Personne en règle — Verwaltung ; Personne instruite — QM ; Véhicule et conducteur — Fuhrpark ; Trajet — Fahrgemeinschaft ; Logement — Unterkunft ; Matériel — Materialwirtschaft ; Carburant — Kraftstoff ; Système — Administrator.
- 6 sources du Soll, dans l'ordre : 1 Leitung (prime toujours) ; 2 contrat connu de l'app ; 3 échéances connues ; 4 Soll général descendu au maillon ; 5 historique (meilleur niveau tenu) ; 6 valeur de départ du concept.
- 5 sortes de Frist : délai d'un objectif ; délai d'une étape d'Ablauf ; rythme des relances ; avance d'une alerte ; seuil de retard. 3 portées : entreprise ; projet ou client ; profil (la plus précise l'emporte).
- 12 capacités : Voir, Comprendre, Contrôler le déroulé, Prévoir, Détecter l'anormal, Recommander, Simuler, Optimiser, Agir, Rejouer et prouver, Apprendre, Répondre et former.
- 6 gestes : bande Zwilling en tête ; aperçu d'impact avant d'enregistrer ; tri par effet (heures en jeu) ; « Pourquoi ? » ; « Et si ? » ; fil de l'objet.
- 7 organes : les sens, la prévision, les propositions, la simulation, les mains, la mémoire, la voix et le visage.
- 7 raccordements : 1 un seul état ; 2 tous les sens y écrivent ; 3 un seul classement ; 4 un seul simulateur ; 5 une seule main ; 6 une seule mémoire ; 7 une seule voix.
- 8 étapes : 1 catalogue = table de distribution ; 2 un seul état ; 3 boucle générale Soll/Ist sans saisie ; 4 les 15 profils branchés ; 5 Zwilling dans chaque module + assistants ; 6 prévoir / détecter / contrôler le déroulé ; 7 Regler, simulateur commun, autonomie ; 8 retrait de l'ancien (seul point avec accord).
- 5 niveaux d'autonomie : 1 Opérateur (informe) ; 2 Partenaire (options chiffrées) ; 3 Valideur (exécute après accord) ; 4 Superviseur (exécute seul dans des limites) ; 5 Observateur (ajuste ses seuils). Lien Netz : niveaux 1 et 2 = « 1 Vorschlagen » ; niveau 3 = le « Ja » des Aufträge ; niveau 4 = « 2 Auto mit Einspruch » et « 3 Auto » ; « 0 Aus » = rien ; le niveau 5 n'existe pas encore.

## 4. Chiffres de contrôle du catalogue (script)
1535 lignes ; 1535 identifiants uniques ; 91 lignes eig = true ; 77 valeurs distinctes du champ module.
Par sorte : entscheidung 489, aktion 765, meldung 281.
Par domaine : planung 180, terrain 161, ablaeufe 215, leistung 163, geld 132, ressourcen 162, konformitaet 178, kommunikation 231, zentral 113.
Par profil : chefin 275, einsatzleiter 264, lohn 190, mitarbeiter 186, teamleiter 170, verwaltung 148, master 141, material 132, qm 114, lnb 111, fuhrpark 101, kraftstoff 100, unterkunft 82, cockpit 76, projektmanager 70, fahrgemeinschaft 56, statistiker 22, sakra 22.
Tous identiques aux tableaux des chapitres 9 et 10.

## 5. Garde-fous et limites
Garde-fous : calcul de la paie jamais modifié, aucune donnée de paie individuelle lue ; toute action passe par les droits existants et laisse une trace dans le Verlauf ; seul ce qui existe dans l'app est mesuré et piloté ; chaque clé a sa fiche et son retour, rien n'est livré éteint ; l'IA reformule seulement ; les échéances d'un document ne se règlent pas (seule l'avance de l'alerte) ; Schichten confirmées fixes ; niveau 5 inexistant ; tout commence au niveau 1 ou 2 ; garde-fous du Netz (niveau 1 au plus pour personne, paie, signatures, client, argent qui sort, irréversible hors app). Règles maison : contrôle de paie IDENTIQUE (prod f967c8e8…, staging 988ef557…) avant/après chaque pose et allumage ; jamais de DELETE en prod ; migrations additives avec RLS et droits vérifiés, créneau minute UTC %15 ∈ [2,9] ; clé éteinte = identique prouvé par banc ; 16 clés refusées jamais allumées ; tagesbericht:design jamais coupée ; pas de PR, force-push, rebase, stash, main ; aucun nom ni secret ; écrans ULTRA PREMIUM 390 et 1440 px, clair et sombre ; bancs UTC puis Berlin ; un STOP ne se contourne pas.
Limites : 91/1535 lignes choisies par la propriétaire, les autres sont des propositions (64/91 justes, 79/91 à un profil près) ; inventaire fait par recherche (actions manquantes ou doublées possibles) ; état des briques smart à vérifier une par une ; prévoir, détecter, optimiser à construire et dépendants de l'historique ; traduction en heures et effets croisés à construire ; objectifs du ch.11 = valeurs de départ ; maquettes = chiffres d'exemple.

## 6. Flou ou contraire au code, et décision
1. 82 modules (concept) / 77 valeurs de module (catalogue). Décision : le catalogue fait foi ; l'écart vient du découpage des noms (« lib/entscheidungen.js », « lib/entscheidungen », « lib/zwilling (Katalog) »…).
2. 53 modèles d'Ablauf (concept) / 48 (inventaire). Vérifié en prod : 53 modèles actifs (fichier 1204 du code : 53). Décision : 53.
3. Kompass « ~36 règles » : le code en porte 33 de base + nk_bewertung_offen + kette_schritt_wartet + les règles C2 (tausch_offen, lv_alarm, bestand_niedrig, fahrzeug_bedarf, rechnung_fehlt). Décision : toutes rattachées, liste dans le rapport de couverture.
4. Doublons du catalogue pour une même règle (ex. « Schicht nicht bestätigt » lignes 57 et 324 ; « Nachweis läuft ab » 337, 1127, 1198). Décision : une règle se rattache à la ligne eig = true si elle existe, sinon à la ligne qui porte le code de la règle entre parenthèses ; les autres sont nommées « doublon » dans le rapport, jamais fusionnées en silence.
5. Les étapes d'Ablauf n'ont pas de ligne propre (seules les étapes des Ketten en ont) : une étape de modèle se rattache à la ligne de son modèle (lignes « lib/zwilling (Katalog) », une par modèle) ; incertitudes listées.
6. Vertretung « par profil » : le code n'a de Vertretung que par Funktion du Tagesbericht (interdite comme destinataire). Décision : Vertretung réglée profil → profil dans le nouvel écran ; « titulaire absent » = toutes les personnes actives du profil ont une absence connue de l'app ce jour (fenêtres d'absence du bureau). Sans Vertretung réglée, la ligne reste au profil (rien ne se perd) et l'écran le signale.
7. « Meine Schritte » écarte paie / geld même pour le titulaire (classes de protection : 66 paie, 122 geld en prod). Décision : clé allumée, une étape paie/geld arrive au profil que le catalogue nomme ; les montants restent derrière les droits d'aujourd'hui (l'étape ne porte qu'un titre).
8. Le moteur du Netz route vers les Funktionen. Décision : clé allumée, sa distribution vers les personnes passe par la fonction de distribution du catalogue (profils), jamais par les Funktionen.
9. Le PROTOCOLE du bus dit « personne n'ouvre l'app du staging ni de la prod » ; les règles Z1 prescrivent la fumée sur staging. Décision : les règles Z1 (plus récentes, propres à cette mission) s'appliquent ; captures d'écran en local.
10. Ordre de la propriétaire du 13.12 : « toutes les clés doivent être allumées ». Décision : toutes les clés Z1 allumées après contrôle premium et contrôle « rien de cassé » ; les 16 clés refusées restent éteintes (ses ordres permanents écrits).
11. Le profil « cockpit » n'existe pas dans roles.js : décision = tous les profils du bureau (15).
