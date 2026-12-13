# Josan Zwilling

Le jumeau numérique de Josan GmbH, conçu comme une boucle de régulation. Concept complet, établi le 13.12.2026 à partir du code réel de l'app et des réponses de la propriétaire.

> Ce concept repose sur un inventaire de 1535 décisions et actions qui existent réellement dans l'app, dans 82 modules. 91 lignes portent déjà le choix de la propriétaire ; les autres portent une proposition déduite de ses réponses. Rien de ce qui se fait hors de l'app n'est pris en compte.


## 1. L'idée en une page

Aujourd'hui le Zwilling est un écran de tâches. Il devient le régulateur de l'entreprise : on lui donne un objectif (Soll), il mesure la réalité (Ist), il calcule l'écart, et il agit par les leviers que l'app possède déjà, jusqu'à ce que l'écart disparaisse.

- Une seule boucle générale traverse toute l'app : elle suit l'heure de sécurisation, de la commande jusqu'au bilan.
- Chaque profil tient un maillon de cette boucle : ses objectifs en descendent, ses écarts y remontent.
- Chaque décision de l'app arrive aux bons profils, par une règle unique et lisible.
- Tous les modules sont branchés : chacun mesure pour le Zwilling et agit pour lui.
- Un changement à un endroit se propage partout où il a un effet, au même instant.
- Le réglage tient sur une page : on fixe un objectif, le Zwilling montre tous les paramètres qui agissent dessus.


## 2. Le Regelkreis

Le schéma de la propriétaire est le modèle. Trois éléments le complètent pour qu'il tienne dans une vraie entreprise ; ils sont en bleu et en pointillé.

(Schéma : Soll → Σ → Régulateur → Actionneurs → Entreprise → Ist ; retour par l'Observateur ; Perturbations et anticipation vers le Régulateur.)

| Élément | Rôle | Dans l'app Josan |
|---|---|---|
| Soll | L'objectif chiffré d'un profil ou d'un projet. | Fixé sur la page Regler, par boucle. |
| Ist | La réalité, mesurée sans saisie. | Calculée depuis les données des modules. |
| Écart | Soll moins Ist, avec sa tendance et sa prévision. | Affiché en feu vert, orange, rouge. |
| Régulateur | Classe les écarts et calcule les options. | Le Zwilling. |
| Actionneurs | Les leviers réels. | Les 1535 décisions et actions du catalogue. |
| Perturbations | Ce qui frappe de l'extérieur. | Krankmeldung, changement de Sperrpause, panne, Nachweis qui expire. |
| Anticipation | Réagir à la perturbation avant que l'Ist ne dévie. | Un arrêt maladie déclenche le remplacement avant que la Schicht soit à découvert. |
| Observateur | Estimer l'état réel quand la mesure arrive tard. | La consommation d'une enveloppe LV est estimée dès le plan confirmé, sans attendre les LN. |


### Quatre règles de régulation

- Pas d'objectif sans mesure fraîche : un objectif que l'app ne sait pas mesurer à temps est refusé à la saisie.
- Pas d'objectif sans levier : chaque objectif est relié à au moins une action du catalogue.
- Le temps mort est mesuré : le délai entre un événement et sa mesure (Schicht, LN, Rücklauf) est connu pour chaque boucle. Plus il est long, plus la boucle s'appuie sur l'observateur.
- Le goulot commande : la ressource rare, par exemple les Sakra qualifiés, fixe le rythme et est protégée en premier.


## 3. La boucle générale : une seule boucle pour toute l'app

Les boucles des profils ne sont pas posées côte à côte. Elles sont les maillons d'une seule boucle, celle de l'entreprise. Ce qui la traverse de bout en bout est partout la même chose : l'heure de sécurisation. Josan vend des heures. Chaque module de l'app sert soit à faire avancer une heure, soit à la rendre possible.

(Schéma : le régulateur général envoie le Soll général vers la chaîne Commandée → Planifiée → Confirmée → Effectuée → Prouvée → Validée → Bilan ; l'Ist et l'écart remontent au régulateur ; les Conditions alimentent la chaîne par en dessous.)


### Le Soll général tient en une phrase

« Chaque heure commandée est planifiée, confirmée, effectuée, prouvée et validée, dans l'enveloppe du contrat et avec toutes ses conditions en règle. » C'est le seul objectif que la propriétaire fixe tout en haut. Tous les autres en découlent.


### La chaîne de l'heure

| Maillon | Ce que l'app mesure | Profil qui tient le maillon | Module |
|---|---|---|---|
| 1. Commandée | Heures du Soll LV, par projet et par fonction. | Projektmanager | Projekte |
| 2. Planifiée | Heures posées dans le Wochenplan. | Einsatzleitung | Einsatzsteuerung |
| 3. Confirmée | Schichten confirmées par l'employé. | Einsatzleitung | Bestätigung |
| 4. Effectuée | Schichten constatées « durchgeführt ». | Einsatzleitung, Sakra | Durchführung |
| 5. Prouvée | LN signé, libéré, envoyé, Rücklauf contrôlé. | LN-Management | LN |
| 6. Validée | Ist-Zeit libérée, mois clos. | Lohnbuchhaltung | Zeitbefund, Abschluss |
| 7. Bilan | Consommation de l'enveloppe LV, Wirtschaftlichkeit. | Projektmanager, Statistiker | Projekte, Statistik |

Le bilan referme la boucle : il dit si le Soll du maillon 1 tient encore, s'il faut un Nachtrag, et il corrige la planification des semaines suivantes.


### Les conditions

Une heure n'avance que si toutes ses conditions sont au vert. Une condition rouge n'est donc pas un problème local d'un profil : c'est un écart de la boucle générale, compté en heures bloquées.

| Condition | Profil | Exemple d'écart, traduit en heures |
|---|---|---|
| Personne en règle | Verwaltung | Un Nachweis expire lundi : les heures planifiées de cette personne à partir de lundi sont bloquées. |
| Personne instruite | Qualitätsmanagement | Einweisung manquante : la Schicht ne peut pas être tenue. |
| Véhicule et conducteur | Fuhrpark | TÜV expiré : les Schichten desservies par ce véhicule sont à risque. |
| Trajet | Fahrgemeinschaft | Groupe sans conducteur après un changement de plan. |
| Logement | Unterkunft | Schicht éloignée sans décision Unterkunft ou Tankgeld. |
| Matériel | Materialwirtschaft | Bereitstellung non confirmée avant la Schicht. |
| Carburant | Kraftstoff | Tankgeld-Anfrage bloquée pour un trajet planifié. |
| Système | Administrator | Compte ou droit manquant : la personne ne peut ni confirmer ni signer. |


### Comment la boucle générale tient toutes les autres

- Le Soll descend. La propriétaire règle le Soll général. Le Zwilling en déduit le Soll de chaque maillon et de chaque condition. Les objectifs des profils du chapitre 7 ne sont plus indépendants : ce sont les parts de chaque profil dans l'objectif général.
- L'écart remonte dans une seule unité. Chaque écart d'un profil est traduit en heures bloquées ou perdues. Deux Nachweise expirés, un LN non signé et une Schicht à découvert deviennent comparables.
- Les écarts s'additionnent. L'écart général est la somme des pertes de chaque maillon. On descend d'un clic : écart général, maillon, projet, profil, action. Rien n'est compté deux fois, rien n'échappe.
- Le goulot commande. Le maillon le plus faible de la semaine fixe la priorité de tous les profils. Si la preuve est en retard, les actions qui débloquent des LN passent devant chez tout le monde.
- Les effets croisés sont connus. Chaque action du catalogue porte ses effets sur les autres maillons. Un remplaçant venu de loin couvre la Schicht mais demande un logement et consomme l'enveloppe LV plus vite. Les options sont classées par leur effet sur la boucle générale, pas sur le chiffre d'un seul profil.
- Une seule liste de priorités. Les trois actions du jour de chaque profil sont triées par heures débloquées pour toute la chaîne.

> Ce qui ne se traduit pas en heures (Tankbelege envoyés à Lexoffice, droits, qualité des données) reste mesuré dans sa propre unité et apparaît comme condition de gestion. Le concept ne force pas une conversion qui serait fausse.


## 4. Ce que font les grands groupes, et ce que Josan en reprend

| Référence | Principe | Repris dans le Zwilling |
|---|---|---|
| Gartner, decision intelligence | La décision est l'unité de conception, pas le tableau de bord. | Le Zwilling est bâti sur le catalogue des décisions réelles. |
| Palantir, Ontology et Actions | L'action typée est le seul chemin d'écriture ; un scénario applique les mêmes actions sur une copie. | Simuler et exécuter passent par le même mécanisme. |
| Celonis, graphe orienté objets | Un événement touche plusieurs objets ; chaque écart au processus est chiffré. | Une Schicht relie personne, chantier, position LV, LN et heures. |
| Siemens, jumeau exécutable | Un capteur virtuel estime ce qu'on ne peut pas encore mesurer. | L'observateur. |
| Kinaxis, planification concurrente | Tous les plans se recalculent ensemble. | Un changement de planning met à jour Unterkunft, Material, Fahrgemeinschaft, Fuhrpark et projets. |
| Centres de contrôle (Lufthansa, rail) | Détecter, mesurer l'impact, proposer des options classées, exécuter. | Deux ou trois options par incident ; les Schichten confirmées ne bougent pas. |
| o9, graphe de connaissance | Le graphe raisonne, l'IA explique. | « Frag den Zwilling » répond avec les données de l'app. |
| Recherche sur l'autonomie des agents | L'autonomie se règle par type d'action. | Cinq niveaux, réglés par la propriétaire. |

> Les sources sont listées en fin de document. Les rapports Gartner sont payants : seuls leurs résumés publics ont été lus.


## 5. L'app telle qu'elle est : le terrain de la régulation

L'inventaire a lu les 73 dossiers de modules et l'ancien écran central. Il en sort 1535 lignes. Une ligne est une décision (accepter, refuser, libérer), une action (saisir, envoyer, attribuer) ou une alerte qui demande à quelqu'un d'agir.

| Domaine | Lignes | Décisions | Actions | Alertes | Modules |
|---|---|---|---|---|---|
| Planung | 180 | 64 | 71 | 45 | einsatzsteuerung, lib, notifications, bestaetigung, durchfuehrung, abwesenheit, antraege, zeitMeldung, zeitbefund, dispoteam |
| Terrain (Mitarbeiter-App) | 161 | 31 | 63 | 67 | ma, maDesign2, ma-einreichen, ma-profil, maB3, maHeute, ma-design, zwillingMa, maTeamB1, maTeamB2, anforderungen, mitteilungen, bautagebuch, arbeitsunfall, lib |
| Abläufe & Koordination | 215 | 71 | 130 | 14 | tagesbericht, ketten, lib, koordination, todo |
| LN & Projekte | 163 | 49 | 83 | 31 | ln, lib, projekte, supabase, projektierung, anschlaege, abschluss, postfachDomaenen |
| Geld (Kraftstoff, Lohn, Statistik) | 132 | 71 | 41 | 20 | kraftstoff, lohn, statistik |
| Ressourcen | 162 | 43 | 72 | 47 | fuhrpark, fahrgemeinschaft, material, unterkunft |
| Verwaltung & Konformität | 178 | 57 | 94 | 27 | verwaltung, stammdaten, rechte, konto, audit, lib, pflichten, notation, dateien, datencenter, dokumentation, papierkorb, rueckgaengig |
| Kommunikation & Smart | 231 | 47 | 162 | 22 | lib, notifications, chat, smart, assistent, erfahrung, verlauf |
| Wochenplan & Zentrale | 113 | 56 | 49 | 8 | legacy, phasec, diagnose |

Les modules purement techniques (navigation, coque, recherche, tutoriels, permissions de l'appareil) ne contiennent aucune décision. Ce que l'app ne fait pas n'apparaît nulle part dans ce concept : pas de relance de factures, pas de comptabilité externe, pas de commande de matériel. Le seul lien avec Lexoffice est l'envoi des Tankbelege, dans le module Kraftstoff.


## 6. Qui reçoit quoi

La distribution suit les 15 profils de l'app, plus l'employé lui-même et le Sakra sur place. Une ligne peut aller à plusieurs profils. Les règles ci-dessous sont tirées des réponses de la propriétaire.

| Règle | Contenu |
|---|---|
| 1. Le profil métier | La ligne va au profil dont c'est le métier, d'après le module : Kraftstoff au profil Kraftstoff, LN au LN-Management, planning à l'Einsatzleitung. |
| 2. Les profils touchés ailleurs | Un profil reçoit aussi ce qui le concerne dans un autre module : Material pour le matériel d'un LN, Unterkunft pour un changement de planning, Fahrgemeinschaft pour un trajet annulé. |
| 3. Lohnbuchhaltung | Tout ce qui change des heures, une absence ou l'argent d'un employé : Zeitbefund, Abwesenheit, Anträge. |
| 4. Geschäftsführung | Les décisions d'autorité : Urlaub, Krankmeldung, Vorschuss, Abzug, Kontingent, Strategie, et ce qui demande d'être « gesehen ». |
| 5. Teamleiter | L'organisation : Koordination, tâches, objectifs, étapes des Abläufe. Avec la Geschäftsführung sur les demandes d'absence. |
| 6. Administrator | Le système (droits, comptes, données, réglages) et, avec Geschäftsführung et Teamleiter, l'organisation dans Koordination. |
| 7. Qualitätsmanagement | Les contrôles et leur suite : Kontrolle, Checkliste, Einweisung, Nichtkonformität, Maßnahme, Wirksamkeit, « geprüft / unzureichend », cause d'un Arbeitsunfall. |
| 8. Arbeitsunfall | Fuhrpark et Verwaltung ; Einsatzleitung quand l'Einsatz doit être vérifié ; QM pour la cause. |
| 9. Communication | Dispo-Team, Chat, Mitteilungen et Anforderungen : tous les profils du Cockpit. |
| 10. Terrain | Ce que l'employé ou le Sakra fait lui-même reste à lui ; ce qu'il signale arrive au bureau concerné. |
| 11. Vertretung | Quand le titulaire d'un profil est absent, ses lignes passent à son remplaçant pour la période, puis reviennent. |


### Charge par profil

| Profil | Lignes reçues | Modules principaux |
|---|---|---|
| Administrator | 141 | koordination, notifications, lib, todo, datencenter |
| Geschäftsführung | 275 | tagesbericht, koordination, legacy, abwesenheit, antraege |
| Teamleiter | 170 | tagesbericht, koordination, abwesenheit, antraege, lib |
| Einsatzleitung | 264 | legacy, lib, einsatzsteuerung, notifications, zeitbefund |
| Statistiker | 22 | statistik, lib, notifications, legacy, dispoteam |
| Kraftstoff | 100 | kraftstoff, notifications, lib, legacy, maB3 |
| Fuhrpark | 101 | fuhrpark, lib, legacy, notifications, arbeitsunfall |
| Verwaltung | 148 | verwaltung, lib, stammdaten, dateien, notifications |
| Lohnbuchhaltung | 190 | lohn, zeitbefund, legacy, lib, abwesenheit |
| Materialwirtschaft | 132 | material, lib, legacy, fuhrpark, notifications |
| LN-Management | 111 | ln, lib, notifications, projekte, legacy |
| Projektmanager | 70 | projekte, lib, projektierung, anschlaege, notifications |
| Unterkunft | 82 | unterkunft, notifications, legacy, lib, einsatzsteuerung |
| Fahrgemeinschaft | 56 | fahrgemeinschaft, legacy, notifications, lib, einsatzsteuerung |
| Qualitätsmanagement | 114 | lib, audit, projekte, projektierung, einsatzsteuerung |
| Mitarbeiter selbst | 186 | notifications, chat, legacy, ma, maB3 |
| Sakra vor Ort | 22 | ln, ma, maHeute, dateien, notifications |

> En plus, 76 lignes vont à tous les profils du Cockpit. Le détail ligne par ligne est en annexe et dans le catalogue en ligne, où chaque attribution reste modifiable.


### Un seul moteur de distribution

Aujourd'hui quatre mécanismes décident séparément qui reçoit quoi : le Kompass, la bande « Josan denkt mit », « Meine Schritte » et le moteur des Abläufe. Ils sont remplacés par une seule table, le catalogue, lue par tous. Les étapes d'argent ne sont plus masquées à leur titulaire : elles restent protégées par les droits, comme aujourd'hui.


## 7. Les boucles, profil par profil

Chaque profil tient un maillon ou une condition de la boucle générale, et reçoit sa boucle. Les objectifs ci-dessous sont des valeurs de départ, à régler par la propriétaire. Tous se mesurent avec les données que l'app possède déjà, et tous les leviers cités existent dans le catalogue.

### Geschäftsführung (275 lignes)

Décide ce qui engage l'entreprise et voit les écarts des autres boucles.

**Soll (valeurs de départ)**
- Aucune décision d'autorité en attente depuis plus de 2 jours ouvrés (Urlaub, Vorschuss, Sonderfälle)
- Enveloppes LV des projets consommées au rythme du chantier
- Toutes les boucles des profils au vert ou avec une action en cours

**Ist, mesuré dans :** Anträge et Abwesenheit, Projekte (Soll, Ist, Nachtrag), Zeitbefund (« bitte ansehen »), Koordination, Tagesberichte

**Leviers (actions réelles)**
- Urlaubsantrag genehmigen / ablehnen
- Vorschuss genehmigen / ablehnen
- Wochenkontingent freigeben
- Planungs-Strategie wählen
- Abweichende Abrechnung « Gesehen »

### Teamleiter (170 lignes)

Tient l'organisation : tâches, objectifs, étapes des Abläufe.

**Soll (valeurs de départ)**
- Aucune étape d'Ablauf en retard sans action
- Aucune tâche bloquée depuis plus de 2 jours
- Objectifs du jour et de la semaine clos (erreicht / verfehlt)

**Ist, mesuré dans :** Koordination, Todo, Ketten, Tagesberichte (Abläufe, Ziele, Aufträge)

**Leviers (actions réelles)**
- Aufgabe zuweisen
- Abschließen (geprüft) / Unzureichend
- Fakt: Delegieren / Übernehmen
- Ziel anlegen
- Organisation akzeptieren

### Administrator (141 lignes)

Garde le système : droits, comptes, données, réglages.

**Soll (valeurs de départ)**
- Aucun compte sans Personalakte ni doublon
- Aucune erreur client répétée dans le Diagnose
- Chaque réglage (clé) a sa fiche et son retour possible

**Ist, mesuré dans :** Rechte, Konto, Datencenter, Papierkorb, Rückgängig, Diagnose, Koordination

**Leviers (actions réelles)**
- Rechte und Rollen setzen
- Aufgabe löschen (mit Grund)
- Wiederherstellen aus dem Papierkorb
- Planungs-Strategie wählen

### Einsatzleitung (264 lignes)

Couvre chaque Schicht avec la bonne personne, au bon endroit.

**Soll (valeurs de départ)**
- 0 Schicht à découvert
- Plan confirmé deux jours avant le début de semaine
- Chaque absence qualifiée le jour même
- Aucune Schicht sans Einweisung ni Nachweis valide

**Ist, mesuré dans :** Einsatzsteuerung, Wochenplan, Bestätigung, Durchführung, Abwesenheit, Zeitbefund, alertes de planification

**Leviers (actions réelles)**
- Ersatz vorschlagen / Ersetzen
- Plan senden
- Krankmeldung bestätigen / ablehnen
- Anwesenheit qualifizieren
- Kasten durchgeführt

### Lohnbuchhaltung (190 lignes)

Reçoit tout ce qui change les heures, les absences et l'argent des employés. Le calcul de la paie n'est jamais modifié par le Zwilling.

**Soll (valeurs de départ)**
- Monatsabschluss à la date prévue
- Aucune Ist-Zeit en attente de Freigabe en fin de semaine
- Aucun AU manquant après 3 jours
- Vorschüsse décidés sous 2 jours ouvrés

**Ist, mesuré dans :** Lohn (lecture d'agrégats), Zeitbefund, Abwesenheit, Anträge, Abschluss

**Leviers (actions réelles)**
- Ist-Zeit « Freigeben »
- Vorschuss genehmigen / ablehnen
- Genehmigten Vorschuss vom Lohn abziehen
- Urlaubskonto prüfen

### Verwaltung (148 lignes)

Tient les dossiers : personnes, clients, chantiers, justificatifs.

**Soll (valeurs de départ)**
- Aucun Nachweis qui expire avant une Schicht planifiée
- Aucun Mitarbeiter « nicht planbar » pour dossier incomplet
- Stammdaten complètes pour toute personne planifiée

**Ist, mesuré dans :** Verwaltung, Stammdaten, Dateien, Pflichten, Arbeitsunfall (Verbandbuch, BG-Anzeige)

**Leviers (actions réelles)**
- Nachweis erneuern
- Mitarbeiter anlegen / ändern
- BG-Unfallanzeige erstattet
- AU-Bescheinigung hochladen

### LN-Management (111 lignes)

Fait partir chaque Leistungsnachweis complet, signé, à temps.

**Soll (valeurs de départ)**
- LN de la semaine envoyé au plus tard 3 jours ouvrés après
- 0 LN sans signature ni document
- Chaque Rücklauf contrôlé sous 2 jours ouvrés

**Ist, mesuré dans :** LN (Postfach, Büro-LN, Freigabe, Versand, Rücklauf), Zeitbefund (« An die LNW-Vorbereitung »)

**Leviers (actions réelles)**
- LN freigeben
- LN versenden (Vorschau, Senden)
- Rücklauf prüfen / Korrektur anfordern
- Nachweis-Vorlage wählen

### Projektmanager (70 lignes)

Tient chaque projet dans son contrat : Soll, Ist, Nachtrag.

**Soll (valeurs de départ)**
- Consommation de chaque enveloppe LV ≤ avancement du chantier
- Nachtrag déposé avant l'épuisement d'une enveloppe
- Aucune heure sur une fonction hors LV sans Nachtrag

**Ist, mesuré dans :** Projekte (Soll, LV, Lose, Nachtrag, Kontrolle), Projektierung, Anschläge

**Leviers (actions réelles)**
- Nachtrag erfassen / einreichen
- Mehrleistung bestätigen
- Machbarkeit prüfen und entscheiden
- Soll je Funktion setzen

### Kraftstoff (100 lignes)

Contrôle le carburant et l'envoie à Lexoffice. C'est le seul lien de l'app avec Lexoffice.

**Soll (valeurs de départ)**
- Chaque Tankbeleg contrôlé sous 48 h
- Chaque Beleg libéré envoyé à Lexoffice
- Aucune Anfrage bloquée chez le bureau

**Ist, mesuré dans :** Kraftstoff (Anfragen, Belege, Karten, Leitstand, onglet Lexoffice)

**Leviers (actions réelles)**
- Tankbeleg prüfen
- Tankgeld-Anfrage entscheiden
- Zuordnung freigeben / verwerfen
- An Lexoffice senden

### Fuhrpark (101 lignes)

Garde les véhicules et les conducteurs en règle. Reçoit aussi les Arbeitsunfälle.

**Soll (valeurs de départ)**
- 0 véhicule planifié avec TÜV expiré
- 0 conducteur planifié sans Führerschein valide
- Chaque Schaden et chaque Arbeitsunfall traité

**Ist, mesuré dans :** Fuhrpark (Fahrzeuge, Übergabe, Schäden, Führerschein), Arbeitsunfall

**Leviers (actions réelles)**
- Fahrzeug zuordnen / entziehen
- Übergabe dokumentieren
- Schaden bearbeiten
- Arbeitsunfall als bearbeitet markieren

### Materialwirtschaft (132 lignes)

Met le bon matériel sur le chantier et le récupère.

**Soll (valeurs de départ)**
- Matériel prêt avant chaque Schicht qui en a besoin
- Retours faits après chaque fin de chantier
- Aucun Mietmaterial en retard de retour

**Ist, mesuré dans :** Material, plan de la semaine (besoins), LN (quantités Sh2, Erdung, GSM-R), chaîne Baustellenende

**Leviers (actions réelles)**
- Bereitstellung bestätigen
- Rückgabe buchen
- Nachbestellen prüfen
- Material einem Einsatz zuordnen

### Unterkunft (82 lignes)

Loge chaque personne envoyée loin, sans payer de lit vide.

**Soll (valeurs de départ)**
- Aucune Schicht éloignée sans décision Unterkunft ou Tankgeld
- Réservations ajustées après chaque changement de plan
- Aucun logement payé sans occupation

**Ist, mesuré dans :** Unterkunft (Häuser, Belegung, Verträge), contrôle avant l'envoi du plan

**Leviers (actions réelles)**
- Entscheidung festhalten (Unterkunft oder Tankgeld)
- Belegung ändern
- Vertrag beenden / stornieren
- Parameter bearbeiten

### Fahrgemeinschaft (56 lignes)

Assure que chacun a un trajet après chaque changement.

**Soll (valeurs de départ)**
- Chaque personne planifiée a un trajet confirmé
- Aucun groupe sans conducteur après un changement de plan

**Ist, mesuré dans :** Fahrgemeinschaft, app Mitarbeiter (« Ich komme », « Kann nicht mitfahren »)

**Leviers (actions réelles)**
- Vorschlag bestätigen (Fahrer, Fahrzeug, Treffpunkt)
- Vorschlag ablehnen
- Gruppe neu bilden nach Planänderung

### Qualitätsmanagement (114 lignes)

Vérifie que le travail est fait correctement et que les écarts sont corrigés pour de bon.

**Soll (valeurs de départ)**
- Chaque Nichtkonformität évaluée sous 5 jours ouvrés
- Aucune Maßnahme en retard
- Efficacité vérifiée pour chaque mesure close
- Aucune Schicht sans Einweisung

**Ist, mesuré dans :** Audit (Nichtkonformitäten, Maßnahmen, Wirksamkeit), Kontrollen, Einweisung, Koordination (Prüfung), Arbeitsunfall (Ursache)

**Leviers (actions réelles)**
- Nichtkonformität bewerten
- Wirksamkeit prüfen
- Abschließen (geprüft) / Unzureichend
- Kontrolle vervollständigen
- Einweisung Pflicht setzen

### Statistiker (22 lignes)

Mesure la rentabilité et prépare les chiffres des autres boucles.

**Soll (valeurs de départ)**
- Wirtschaftlichkeit de chaque chantier actif à jour
- Chaque Befund clos avec son résultat

**Ist, mesuré dans :** Statistik (Wirtschaft, Befunde)

**Leviers (actions réelles)**
- Befund abschließen
- Pauschale setzen / entfernen
- Rechnung bezahlt / offen markieren


## 8. La même boucle, à quatre vitesses

La boucle générale tourne à quatre vitesses. Chaque vitesse fixe le Soll de la vitesse en dessous ; la propriétaire règle celle du haut.

| Vitesse | Rythme | Ce que la boucle règle | Leviers | Temps mort |
|---|---|---|---|---|
| Entreprise | mois | Le Soll général : part des heures commandées qui arrivent au bilan, dans les contrats. | Décisions de la Geschäftsführung, Strategie, Kontingent. | semaines |
| Projet | semaine | La chaîne de l'heure d'un projet : enveloppe LV, preuve à temps. | Nachtrag, répartition des fonctions, relance du Rücklauf. | 7 à 14 jours |
| Profil | jour | Le maillon ou la condition du profil (chapitre 7). | Les actions du profil, Vertretung, délégation. | 1 à 3 jours |
| Schicht | heure | Une heure précise : couverte, confirmée, conditions au vert. | Ersatz, relance, véhicule, Fahrgemeinschaft. | minutes |

Une cinquième boucle, lente, apprend : chaque mois le Zwilling compare ses prévisions à ce qui s'est passé, corrige ses seuils et propose un nouveau Soll général.

Un canal d'alarme direct existe en plus : un Arbeitsunfall ou un risque de sécurité arrive immédiatement à la Geschäftsführung, sans passer par les niveaux.


## 9. Tout est relié : la propagation

Chaque geste dans l'app devient un événement. Le Zwilling connaît les objets qu'il touche et prévient tous les profils concernés au même instant. L'app possède déjà des chaînes de ce type ; elles deviennent le modèle général.

| Événement | Ce qui se propage |
|---|---|
| Krankmeldung d'un employé | Einsatzleitung : Schicht à couvrir, options de remplacement. Lohnbuchhaltung : absence. Fahrgemeinschaft : trajet à recomposer. Unterkunft : lit libéré. LN-Management : LN de la semaine modifié. |
| Changement de planning | Unterkunft, Material, Fahrgemeinschaft et Fuhrpark reçoivent ce qui change pour eux. Le projet recalcule la consommation de ses enveloppes LV. |
| Neuer Auftrag | Projektmanager : Soll et LV. Einsatzleitung : besoin en personnel. Material : préparation. Unterkunft : besoin de logement. |
| Baustellenende | Material : retours. Unterkunft : fin des réservations. LN-Management : derniers LN. Projektmanager : clôture. |
| Aufnahme d'une nouvelle personne | Verwaltung : dossier et Nachweise. Material : PSA. QM : Einweisung. Lohnbuchhaltung : données d'entrée. |
| Nachweis, TÜV ou Führerschein qui expire | Verwaltung ou Fuhrpark : renouvellement. Einsatzleitung : la personne ou le véhicule n'est plus planifiable à partir de la date. |
| LN refusé au Rücklauf | LN-Management : correction. Sakra : relance. QM : écart enregistré. Projektmanager : effet sur l'enveloppe. |
| Arbeitsunfall | Geschäftsführung : alarme directe. Fuhrpark et Verwaltung : Verbandbuch, BG-Anzeige. Einsatzleitung : Einsatz à vérifier. QM : cause et mesure. |


### Simuler avant d'agir

Un scénario est une copie de la situation où le Zwilling applique les mêmes actions qu'en vrai. On compare deux scénarios côte à côte, on retient l'un, et ses actions s'exécutent. Ce qui a été simulé est exactement ce qui sera fait, avec la trace de la décision.


## 10. L'autonomie, action par action

| Niveau | Rôle de l'humain | Le Zwilling | Exemple |
|---|---|---|---|
| 1 | Opérateur | informe | Enveloppe LV qui s'épuise. |
| 2 | Partenaire | propose des options chiffrées | Nachtrag, Planungs-Strategie. |
| 3 | Valideur | exécute après accord | Ersatz, envoi d'un LN. |
| 4 | Superviseur | exécute seul dans des limites fixées | Relance d'une confirmation, rappel d'un AU manquant. |
| 5 | Observateur | ajuste ses propres seuils | Heure de relance selon les habitudes de réponse. |

Chaque ligne du catalogue reçoit un niveau, réglé par la propriétaire. Tout commence au niveau 1 ou 2. Une action ne monte d'un niveau qu'après un historique mesuré : nombre d'exécutions, corrections humaines, erreurs. Les actions du Zwilling sont journalisées comme celles d'un collaborateur.


## 11. Trois écrans


### Leitstand : la boucle générale, puis les exceptions

(Maquette Leitstand : la chaîne de l'heure avec son goulot, quatre tuiles d'état, puis les exceptions classées, chacune avec ses options.)

- En tête, la boucle générale : la chaîne de l'heure de la semaine, le goulot marqué. Un clic sur un maillon ouvre ses pertes par projet, par profil, par action.
- Peu d'exceptions, classées par heures en jeu. Une alerte sans action possible n'est pas affichée.
- Chaque exception montre les profils touchés, deux ou trois options et un bouton.
- Chaque chiffre porte sa fraîcheur. Un curseur de temps rejoue une semaine passée ou montre la prévision.


### Mein Zwilling : le poste de chaque profil

(Maquette Mein Zwilling : les objectifs du profil avec leur état, puis trois actions au plus.)

Chaque profil voit ses objectifs, leur état, leur poids dans la boucle générale, et trois actions au plus, triées par heures débloquées. « Alles erledigt » ne s'affiche que si c'est vrai.


### Regler : un objectif, tous ses paramètres

(Maquette Regler : Ist, Soll, valeur atteignable, puis la liste des paramètres avec leur effet simulé.)

On saisit un objectif, le Soll général ou celui d'un maillon. Le Zwilling montre l'Ist, ce qui est atteignable, et tous les paramètres qui agissent dessus, avec leur effet rejoué sur les quatre dernières semaines et leurs effets croisés sur les autres maillons. On coche, on valide, la boucle tourne. C'est la réponse à « pouvoir entrer un objectif en fonction d'un Ist et avoir tous les paramètres possibles pour l'atteindre ».


### Le paramétrage tient sur une page

Une matrice : profil, titulaire, Vertretung, objectifs, niveau d'autonomie. Tout est prérempli depuis ce concept et depuis les données actuelles. Il faut trois réglages au plus par profil. Les dizaines de cartes de réglage actuelles disparaissent.


## 12. Un lundi matin, de bout en bout

| Heure | Ce qui se passe |
|---|---|
| 05:40 | Un Sipo se déclare malade pour Ledermuseum dans son app. |
| 05:40 | Le Zwilling mesure l'impact : Schicht à découvert, LN incomplet, trajet à recomposer, lit libéré. |
| 05:41 | Il calcule trois remplacements possibles. Les Schichten déjà confirmées restent fixes. |
| 05:43 | L'Einsatzleitung reçoit une seule carte : impact, options classées, un bouton. Elle choisit l'option A. |
| 05:44 | Tout se met à jour ensemble : plan, notification du remplaçant, Fahrgemeinschaft, Unterkunft, LN, Lohnbuchhaltung. |
| 05:52 | Le remplaçant confirme. Le Leitstand repasse au vert. L'événement rejoint l'historique qui sert aux prochaines prévisions. |


## 13. Mise en œuvre

D'abord la boucle générale, ensuite ses maillons. Chaque étape arrive avec sa clé, sur staging puis en prod, avec la paie contrôlée identique avant et après.

| Étape | Contenu | Résultat visible |
|---|---|---|
| 1 | Le catalogue devient la table de distribution unique : profils par ligne, Vertretung, fin du masquage des étapes d'argent. | Chaque profil reçoit ses Abläufe et ses alertes. « Alles erledigt » dit vrai. |
| 2 | Le journal d'événements et le modèle unique : chaque module émet ses événements, reliés aux mêmes objets (personne, Schicht, chantier, position LV, véhicule, logement, LN). | La propagation du chapitre 9 fonctionne pour tous les modules. |
| 3 | La boucle générale : la chaîne de l'heure mesurée de bout en bout, par projet et par semaine, avec ses conditions et son goulot. | Le Leitstand montre la chaîne ; on voit où les heures se perdent. |
| 4 | Les 15 profils branchés comme maillons et conditions : Soll descendu du Soll général, écarts en heures, priorités communes. | Mein Zwilling pour chaque profil, trié par effet sur la boucle générale. |
| 5 | L'observateur et les prévisions : enveloppes LV, couverture des semaines à venir. | Les alertes arrivent avant l'écart. |
| 6 | Le Regler, les effets croisés, les scénarios et les niveaux d'autonomie. | On règle le Soll général ou un maillon sur une page. |
| 7 | Retrait des anciennes cartes et des quatre anciens mécanismes de distribution. | Un seul Zwilling, une seule boucle. |


### Ce qui existe déjà et sert de base

- Les données de tous les modules et les 53 modèles d'Ablauf avec leurs étapes.
- La mesure réelle des délais par étape, et un simulateur qui rejoue les quatre dernières semaines.
- Dix chaînes de propagation (Abwesenheit, Baustellenende, Neuer Auftrag, Aufnahme, Audit-Probe, Erneuerung Nachweis, TÜV, Führerschein, Material, Ersatz).
- Le Soll par enveloppe LV des quatre projets Offenbach, en prod depuis le 12.12.2026.


### Garde-fous

- Le calcul de la paie n'est jamais modifié. Le Zwilling ne lit aucune donnée de paie individuelle.
- Toute action passe par les droits existants et laisse une trace dans le Verlauf.
- Seul ce qui existe dans l'app est mesuré et piloté.
- Chaque clé a sa fiche et son retour possible ; rien n'est livré éteint.


### Limites de ce document

- 91 lignes sur 1535 portent le choix de la propriétaire. Les autres sont des propositions : contrôlées contre ses réponses, elles tombent juste 64 fois sur 91, et à un profil près 79 fois sur 91.
- L'inventaire a repéré les actions par recherche dans le code, pas par lecture ligne à ligne de chaque fichier. Quelques actions peuvent manquer ou apparaître deux fois.
- La traduction des écarts en heures et les effets croisés entre maillons sont à construire : l'app possède les données, pas encore ce calcul.
- Les objectifs chiffrés du chapitre 7 sont des valeurs de départ, pas des mesures.
- Les maquettes montrent des chiffres d'exemple.


## Sources

- Gartner, Digital Twin of an Organization : gartner.com/en/documents/8230161 ; Decision Intelligence Platforms : gartner.com/en/documents/7363830
- Palantir, Ontology et Scenarios : palantir.com/docs/foundry/ontology/why-ontology
- Celonis, Process Intelligence Graph : docs.celonis.com/en/process-intelligence-graph.html
- Siemens, Executable Digital Twin : plm.sw.siemens.com/en-US/simcenter/integration-solutions/executable-digital-twin
- Kinaxis, concurrent planning, et o9, knowledge graph : logisticsviewpoints.com (octobre 2026)
- Timefold, real-time planning : docs.timefold.ai/employee-shift-scheduling/latest/real-time-planning
- Lufthansa Group, Decision Support for Schedule Recovery (INFORMS 2026)
- TU Delft, régulation prédictive pour une tour de contrôle : repository.tudelft.nl
- Feng et al. 2025, niveaux d'autonomie des agents : arxiv.org/abs/2506.12469


## Annexe

Le catalogue complet (1535 lignes) est dans `KATALOG-1213.json` : `id`, `d` (domaine), `m` (module), `b` (écran), `e` (décision ou action), `fr`, `a` (déclencheur), `h` (qui reçoit aujourd'hui), `art`, `v` (profils cibles), `eig` (true = choix de la propriétaire).
