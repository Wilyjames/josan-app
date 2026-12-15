# Josan Zwilling

Le jumeau numérique de Josan GmbH, conçu comme une boucle de régulation. Concept complet, établi le 13.12.2026 à partir du code réel de l'app et des réponses de la propriétaire.

> Ce concept repose sur un inventaire de 1535 décisions et actions qui existent réellement dans l'app, dans 82 modules. 91 lignes portent déjà le choix de la propriétaire ; les autres portent une proposition déduite de ses réponses. Rien de ce qui se fait hors de l'app n'est pris en compte.


## 1. L'idée en une page

Aujourd'hui le Zwilling est un écran de tâches. Il devient le régulateur de l'entreprise : on lui donne un objectif (Soll), il mesure la réalité (Ist), il calcule l'écart, et il agit par les leviers que l'app possède déjà, jusqu'à ce que l'écart disparaisse.

- Une seule boucle générale traverse toute l'app : elle suit l'heure de sécurisation, de la commande jusqu'au bilan.
- Chaque profil tient un maillon de cette boucle : ses objectifs en descendent, ses écarts y remontent.
- Le Soll et l'Ist se déduisent seuls : si la Leitung n'entre rien, la boucle tourne quand même.
- Le Zwilling est présent dans chaque module et sur chaque écran, avec ses douze capacités.
- Tout ce qui est déjà smart dans l'app (Josan-Assistent, Planungsassistent, Lohn-Prüfassistent, Smart, Ketten, Netz) devient un organe du Zwilling, relié aux autres.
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

- Le Soll descend. La propriétaire règle le Soll général. Le Zwilling en déduit le Soll de chaque maillon et de chaque condition. Les objectifs des profils du chapitre 11 ne sont plus indépendants : ce sont les parts de chaque profil dans l'objectif général.
- L'écart remonte dans une seule unité. Chaque écart d'un profil est traduit en heures bloquées ou perdues. Deux Nachweise expirés, un LN non signé et une Schicht à découvert deviennent comparables.
- Les écarts s'additionnent. L'écart général est la somme des pertes de chaque maillon. On descend d'un clic : écart général, maillon, projet, profil, action. Rien n'est compté deux fois, rien n'échappe.
- Le goulot commande. Le maillon le plus faible de la semaine fixe la priorité de tous les profils. Si la preuve est en retard, les actions qui débloquent des LN passent devant chez tout le monde.
- Les effets croisés sont connus. Chaque action du catalogue porte ses effets sur les autres maillons. Un remplaçant venu de loin couvre la Schicht mais demande un logement et consomme l'enveloppe LV plus vite. Les options sont classées par leur effet sur la boucle générale, pas sur le chiffre d'un seul profil.
- Une seule liste de priorités. Les trois actions du jour de chaque profil sont triées par heures débloquées pour toute la chaîne.

> Ce qui ne se traduit pas en heures (Tankbelege envoyés à Lexoffice, droits, qualité des données) reste mesuré dans sa propre unité et apparaît comme condition de gestion. Le concept ne force pas une conversion qui serait fausse.


## 4. Soll et Ist sans saisie

La boucle ne doit jamais attendre qu'on la paramètre. L'Ist est toujours mesuré. Le Soll est déduit automatiquement tant que la Leitung ne l'a pas entré.


### L'Ist n'est jamais saisi

- Il est calculé depuis les événements des modules : plan, confirmation, Durchführung, LN, Ist-Zeit, documents, véhicules, logements.
- Quand la mesure arrive tard, l'observateur donne une estimation, marquée « estimé », remplacée par la mesure dès qu'elle existe.
- Chaque Ist montre sa fraîcheur et sa source. Un Ist trop vieux est affiché comme tel, jamais comme une valeur sûre.


### D'où vient le Soll, par ordre de priorité

| Rang | Source | Exemple |
|---|---|---|
| 1 | Entré par la Leitung. Il prime toujours. | « LN envoyé sous 2 jours ouvrés ». |
| 2 | Le contrat connu de l'app. | Soll LV par projet et par fonction, dates du chantier, Versandtermin du LN. |
| 3 | Les échéances connues de l'app. | Validité d'un Nachweis, TÜV, Führerschein, Fristen, date du Monatsabschluss. |
| 4 | Le Soll général, descendu au maillon. | Pour prouver 95 % des heures, il faut 97 % de Schichten confirmées deux jours avant. |
| 5 | L'historique : le meilleur niveau tenu durablement. | Médiane des quatre meilleures semaines sur les douze dernières. |
| 6 | La valeur de départ du concept. | Chapitre 11, quand l'app n'a pas encore assez d'historique. |

- Chaque Soll affiche son origine, sa date et la valeur atteignable. On sait toujours si un chiffre vient de la Leitung, du contrat ou d'un calcul.
- La Leitung confirme ou remplace un Soll déduit en un geste. Rien n'est bloqué en attendant.
- Le Zwilling propose de resserrer un Soll tenu quatre semaines de suite, et signale un Soll jamais atteint avec la cause principale.
- Un Soll déduit de l'historique ne récompense pas la moyenne : il vise le meilleur niveau déjà prouvé, donc atteignable.


### Toutes les Fristen sont réglables

Aucun délai n'est figé dans le code. Chaque Frist est un paramètre que la Leitung peut changer, avec une valeur déduite tant qu'elle ne l'a pas fait.

| Frist | Exemple | Où elle se règle |
|---|---|---|
| Délai d'un objectif | LN envoyé sous 3 jours ouvrés ; décision d'Urlaub sous 2 jours ouvrés. | Regler, sur l'objectif. |
| Délai d'une étape d'Ablauf | Étape « Ersatz bestätigen » : 2 heures. | Regler, sur l'étape du modèle. |
| Rythme des relances | AU manquant : rappel après 3, 7 et 14 jours. | Regler, sur l'alerte. |
| Avance d'une alerte | Nachweis : prévenir 30 jours avant l'expiration. | Regler, sur l'alerte. |
| Seuil de retard | Ablauf « veraltet » après 30 jours sans mouvement. | Regler, sur le modèle. |

- Trois portées : pour toute l'entreprise, pour un projet ou un client, pour un profil. La plus précise l'emporte.
- Avant de valider un changement de Frist, le Zwilling montre son effet rejoué sur les quatre dernières semaines : combien d'alertes en plus ou en moins, quel effet sur la chaîne de l'heure.
- Chaque Frist garde son origine (Leitung, contrat, déduite) et l'historique de ses changements.
- Les échéances qui viennent d'un document (validité d'un Nachweis, TÜV, date d'un contrat) ne se règlent pas : c'est l'avance de l'alerte qui se règle.


## 5. Le Zwilling à fond : douze capacités

Un jumeau numérique complet ne se limite pas à montrer. Les modèles de maturité vont de la description jusqu'à l'action autonome. Le Zwilling de Josan couvre toute l'échelle, et chaque capacité sert dans chaque module.

| Capacité | Ce que fait le Zwilling | Exemple chez Josan |
|---|---|---|
| 1. Voir | Un seul état vivant de l'entreprise, le même pour tous. | La chaîne de l'heure de la semaine, par projet. |
| 2. Comprendre | Remonte la chaîne des causes d'un écart. | LN en retard : signature manquante, parce que le Sakra a changé, parce qu'une Krankmeldung est arrivée vendredi. |
| 3. Contrôler le déroulé | Compare chaque Ablauf réel à son modèle. | Étape sautée, étape en retard, titulaire absent sans Vertretung. |
| 4. Prévoir | Calcule les semaines à venir. | Couverture des quatre prochaines semaines, enveloppe LV, Nachweise qui expirent. |
| 5. Détecter l'anormal | Repère ce qui sort de l'habitude. | Tankbeleg qui ne correspond pas au trajet planifié ; heures qui contredisent le plan. |
| 6. Recommander | Donne la meilleure action sur l'écran où l'on est. | « Relancer la signature du LN Mühlberg : 64 heures débloquées. » |
| 7. Simuler | Montre l'effet avant d'enregistrer, et teste des cas durs. | « Et si trois Sipo sont malades en semaine 2 ? » « Et si un cinquième chantier commence ? » |
| 8. Optimiser | Cherche la meilleure variante parmi toutes. | Remplaçant, groupes de Fahrgemeinschaft, Unterkunft ou Tankgeld. |
| 9. Agir | Exécute, selon le niveau d'autonomie accordé. | Relance d'une confirmation, préparation d'un LN. |
| 10. Rejouer et prouver | Remonte le temps : ce qui était connu, par qui, quand. | Reconstituer une semaine pour un client ou un audit. |
| 11. Apprendre | Corrige ses seuils et garde les leçons. | Une leçon fermée dans « Erfahrung » revient quand la même situation se présente. |
| 12. Répondre et former | Répond en langage courant, et entraîne sur une copie. | « Frage an Josan » ; une Vertretung s'exerce sur la semaine passée sans rien modifier. |


### Six gestes présents sur chaque écran

- La bande Zwilling en tête : l'état de ce qu'on regarde (personne, Schicht, chantier, véhicule), la prévision, la meilleure action.
- L'aperçu d'impact avant d'enregistrer : qui est touché, combien d'heures, quelles conditions passent au rouge.
- Le tri par effet : toute liste se range par heures en jeu, pas par date de création.
- « Pourquoi ? » sur chaque alerte : la chaîne des causes, jusqu'au premier événement.
- « Et si ? » depuis n'importe quel écran : un scénario sur une copie, comparable à la situation réelle.
- Le fil de l'objet : toute l'histoire d'une personne, d'une Schicht ou d'un projet, tous modules confondus.

(Maquette : la bande Zwilling sur une demande d'Urlaub, avec les heures touchées, les profils touchés et trois options.)


## 6. Le Zwilling dans chaque module

Aucun module ne reste en dehors. Pour chacun, voici ce que le Zwilling y fait. Tout part de données et d'actions que l'app possède déjà.


### Planung

| Module | Ce que le Zwilling y fait |
|---|---|
| Einsatzsteuerung, Wochenplan | Aperçu d'impact avant chaque changement (logement, trajet, matériel, enveloppe LV, Einweisung). Couverture prévue sur quatre semaines. Remplaçants classés. Proposition de plan pour un nouveau chantier. |
| Bestätigung | Repère d'avance les confirmations à risque d'après les habitudes de réponse. Relance au bon moment. Signale avant le lundi les Schichten qui ne tiendront pas. |
| Durchführung | Compare le prévu et le constaté, ne montre que les contradictions, propose la constatation en lot quand tout concorde. |
| Abwesenheit | Sur chaque demande : heures touchées, couverture, options. Une Krankmeldung lance la chaîne de remplacement. Prévision des absences des semaines à venir. |
| Anträge (Tausch, Vorschuss) | Tausch : vérifie qualification, Einweisung et effets avant la décision. Vorschuss : amène la demande aux bons profils, sans toucher au calcul. |
| Zeitbefund, Zeitmeldung | Rapproche plan, check-in, LN et heures déclarées. Ne présente que les écarts. Propose la Freigabe quand tout concorde. |
| Dispoteam | Un message devient une tâche liée à son objet. Les demandes ouvertes sont triées par heures en jeu. |


### Terrain (Mitarbeiter-App)

| Module | Ce que le Zwilling y fait |
|---|---|
| Heute, Mein Zwilling | L'employé voit sa propre chaîne : Schicht, trajet, logement, matériel, documents à signer. Une seule prochaine action. |
| Einreichen (Krank, Urlaub, Unfall) | Dès l'envoi, il voit qui traite et ce qui se passe ensuite. Le bureau reçoit l'impact déjà calculé. |
| Profil, Nachweise | Prévenu avant l'expiration, avec les Schichten qu'il perdrait. |
| Kraftstoff-Anfrage | Montant proposé d'après le trajet planifié ; écart à justifier seulement s'il y en a un. |
| Fahrgemeinschaft | « Kann nicht mitfahren » recompose le groupe et prévient les autres. |
| Checkliste, Unterweisung, Aushang | Ce qui n'est pas lu ou coché devient une condition rouge visible au bureau avant la Schicht. |
| Arbeitsunfall, Bautagebuch | Alarme directe. Une Behinderung signalée remonte au projet (Mehrleistung, Nachtrag). |


### Abläufe & Koordination

| Module | Ce que le Zwilling y fait |
|---|---|
| Abläufe, Ketten | Chaque Ablauf réel est comparé à son modèle : étape en retard, étape sautée, durée prévue, goulot par titulaire. Vertretung proposée quand le titulaire est absent. |
| Koordination, Todo | Les tâches naissent d'un écart, sont liées à leur objet, et se proposent à la clôture quand l'écart a disparu. |
| Tagesbericht | Prérempli avec ce que le profil a réellement fait dans l'app. Les objectifs du jour viennent de sa boucle. |


### LN & Projekte

| Module | Ce que le Zwilling y fait |
|---|---|
| LN | LN préparé depuis le plan et la Durchführung. Contrôle avant envoi (signature, fonctions, lettres). Rücklauf prévu, relance au bon moment. |
| Projekte | Enveloppe LV prévue jusqu'à la fin du chantier. Nachtrag proposé à temps. Fonction hors LV signalée au moment de planifier, pas après. |
| Projektierung | Le Sicherungsplan lu donne le besoin en personnes, fonctions et matériel, puis une pré-planification. |
| Abschluss | Liste ce qui empêche de clore, par titulaire, avec la date de clôture prévue. |
| Anschläge | Qui n'a pas lu, et quelles Schichten cela met en risque. |


### Geld

| Module | Ce que le Zwilling y fait |
|---|---|
| Kraftstoff | Tankbeleg rapproché du trajet planifié et du véhicule. Anomalies signalées. Envoi à Lexoffice proposé en lot pour les Belege contrôlés. |
| Lohn | Uniquement l'avancement : ce qui bloque la Freigabe (heures non validées, AU manquant). Aucun calcul, aucune lecture de paie individuelle. |
| Statistik | Wirtschaftlichkeit par chantier, mesurée et prévue. Kosten-Zuordnung proposée. |


### Ressourcen

| Module | Ce que le Zwilling y fait |
|---|---|
| Fuhrpark | Véhicule proposé d'après le plan. TÜV et Führerschein comparés aux Schichten futures. Un Schaden rend le véhicule indisponible et recompose les trajets. |
| Fahrgemeinschaft | Groupes recalculés à chaque changement de plan, meilleur compromis de kilomètres. |
| Material | Besoin déduit du plan et de la Projektierung. Mindestbestand prévu. Retours lancés à la Baustellenende. |
| Unterkunft | Unterkunft ou Tankgeld comparés. Réservations qui suivent le plan. Lit payé et vide signalé. |


### Verwaltung & Konformität

| Module | Ce que le Zwilling y fait |
|---|---|
| Verwaltung, Stammdaten, Pflichten | Nachweise comparés au plan futur. Un Eintritt lance la chaîne d'accueil ; un Austritt liste les Schichten à réaffecter. |
| Datencenter, Dateien | Un document reçu se rattache à son objet et ferme la demande correspondante. |
| Audit, Kontrollen | Une Nichtkonformität est reliée à sa cause dans la chaîne. L'efficacité d'une mesure se mesure : l'écart est-il revenu ? Les contrôles vont là où le risque est le plus haut. |
| Notation | Points objectifs proposés depuis les faits enregistrés. |
| Rechte, Konto | Compte sans Personalakte, titulaire ou Vertretung sans le droit nécessaire. |
| Verlauf, Rückgängig, Papierkorb | La mémoire du Zwilling : rejouer, prouver, annuler. |


### Kommunikation & Smart

| Module | Ce que le Zwilling y fait |
|---|---|
| Notifications | Une notification par événement et par profil, regroupée, triée par heures en jeu. Elle s'éteint seule quand l'écart est réglé. |
| Chat | Un message reste lié à sa Schicht. Un problème déclaré devient un événement de la boucle. |
| Assistent | Josan devient la voix du Zwilling : question en langage courant, réponse avec les données de l'app, exécution après « Ja » (chapitre 7). |
| Smart, Erfahrung | Décisions et leçons gardées, rappelées quand la même situation revient. |
| Diagnose | La santé du Zwilling lui-même : fraîcheur des mesures, erreurs, prévisions comparées au réel. |


## 7. Tout ce qui est déjà smart devient un organe du Zwilling

L'app contient déjà environ 90 briques intelligentes, relevées dans le code. Elles ont été construites une par une et beaucoup travaillent seules. Le Zwilling ne les remplace pas : il les relie. Chacune devient un organe de la même boucle.


### Ce qui existe, et son rôle dans la boucle

| Organe | Briques existantes | Rôle dans le Zwilling |
|---|---|---|
| Les sens | Kompass (file de décisions, environ 36 règles), Vorschau, Radar et Audit-Probe, Sentinelle, Messung du Netz, Lohn-Prüfassistent, LN-Prüfscore, LN Postfach-Radar, Plausibilität Kraftstoff, Nachbestell-Radar Material, LV-Wächter, Pflichten-Deckung | Mesurent l'Ist et détectent les écarts, chacun dans son domaine. |
| La prévision | Bedarfsprognose, Vorschau (1 à 365 jours), Wochenprognose Kraftstoff, Machbarkeit prüfen | Donnent l'Ist des semaines à venir. |
| Les propositions | Planungsassistent (Zu tun, Vorschlag, Strategie), Vorschläge Fahrgemeinschaft, Entscheidung Unterkunft oder Tankgeld, Kosten-Zuordnung Statistik, Notenvorschlag, LN-Abruf-Vorschlag, Besetzungsvorschlag de la Projektierung, Vorschläge Material, Vorschläge des Netzes | Calculent les options du régulateur. |
| La simulation | « Was wäre wenn » du plan, Vergleich de deux stratégies, Ersatz-Simulation, Szenarien Fahrgemeinschaft, « Einstellung testen » (rejoue quatre semaines réelles), « Was wäre, wenn? » du Netz, Übungswelt du Tutorial | Testent une option avant de l'exécuter, et servent à l'entraînement. |
| Les mains | Les 18 Aufträge de Josan, les Ketten, les Daueraufträge, l'envoi planifié des LN, les niveaux d'automatisation 0 à 3 du Netz, le Relais vers le profil compétent | Exécutent les actions, toujours avec trace et retour possible. |
| La mémoire | Erfahrung (leçons), Gedächtnis, Dossier de décision, Bilanz de la semaine, Lernen (« War das hilfreich? »), style du planificateur, « Das Netz lernt », Wörterbuch, Entscheidungscenter Statistik | Gardent ce qui a été décidé et appris, et le ressortent au bon moment. |
| La voix et le visage | Josan-Knopf sur chaque écran, « Frage an Josan » (6 langues, voix), Lage, bande « Josan denkt mit », Morgen et Abend, Mein digitaler Zwilling, Zwilling du Mitarbeiter, Verbunden, « Warum? », Katalog, notifications | Montrent l'état et parlent avec chaque profil. |


### Ce qui n'est pas relié aujourd'hui

- Deux mondes séparés : la file de décisions calculée dans le navigateur (Kompass, Lage, bande, Josan) et le Netz calculé sur le serveur (Abläufe, Signale, Mein Zwilling). Ils ne partagent pas le même état.
- Des assistants qui travaillent seuls dans leur module : Lohn-Prüfassistent, LN-Prüfscore, Fahrgemeinschaft, Plausibilität Kraftstoff, Entscheidungscenter Statistik, Notation, Projektierung.
- Des mémoires qui ne sont pas lues : Machbarkeit et les Ketten ne lisent pas les leçons d'Erfahrung ; le Radar n'apparaît pas dans la Lage.
- Plusieurs simulateurs et plusieurs échelles d'autonomie, chacun pour sa partie.


### Les sept raccordements

| Raccordement | Ce qui change |
|---|---|
| 1. Un seul état | La file de décisions et le Netz deviennent une seule file, tenue sur le serveur. Tous les écrans lisent la même. |
| 2. Tous les sens y écrivent | Chaque constat d'un assistant isolé devient un fait de la file : avec son titulaire, sa Frist et ses heures en jeu. Un écart vu par le LN-Prüfscore ou par le Prüfassistent arrive dans la boucle générale. |
| 3. Un seul classement | Toutes les propositions sont classées par leur effet sur la chaîne de l'heure. Le Planungsassistent tient compte du logement, du trajet et de l'enveloppe LV ; Unterkunft et Fahrgemeinschaft connaissent le plan proposé avant qu'il soit écrit. |
| 4. Un seul simulateur | « Was wäre wenn », Ersatz-Simulation, Machbarkeit, Szenarien et « Einstellung testen » travaillent sur la même copie de l'entreprise. Un scénario peut mêler plan, logement, trajets et Fristen. |
| 5. Une seule main | Aufträge de Josan, Ketten, Daueraufträge et Netz exécutent les mêmes actions du catalogue, avec une seule échelle d'autonomie. L'échelle 0 à 3 du Netz est reprise dans les niveaux du chapitre 14. |
| 6. Une seule mémoire | Les leçons d'Erfahrung sont lues par la Machbarkeit, les Ketten et le Planungsassistent. La Bilanz compte les heures sauvées. Le Radar entre dans la Lage. |
| 7. Une seule voix | Josan est la voix du Zwilling : « Frage an Josan » répond avec la chaîne de l'heure, les prévisions et les scénarios. Lage et Mein Zwilling deviennent un seul écran d'accueil. Le Josan-Knopf porte la bande Zwilling sur chaque écran. |


### Chaque assistant, avant et après

| Assistant | Aujourd'hui | Relié au Zwilling |
|---|---|---|
| Planungsassistent | Propose un plan et des remplaçants d'après disponibilité, documents, distances et stratégie. | Reçoit le Soll de couverture de la boucle. Classe aussi par effet sur logement, trajets, matériel et enveloppe LV. Ses postes non pourvus deviennent des écarts chiffrés en heures. |
| Josan-Assistent | Répond aux questions, exécute 18 Aufträge après « Ja », tient des Daueraufträge et des veilles. | Répond sur toute la boucle (« où perdons-nous des heures cette semaine ? »). Peut lancer un scénario. Ses Aufträge sont les actions du catalogue. |
| Lohn-Prüfassistent | Montre les anomalies du mois avec le rôle responsable. Ne corrige jamais un chiffre. | Inchangé dans son calcul. Seuls le type d'anomalie et le rôle responsable entrent dans la file, jamais un montant. Le Zwilling prévoit ainsi ce qui bloquera le Monatsabschluss. |
| Smart (Lage, Bilanz, Dossier, Relais, Verbunden) | Écran d'accueil par profil, bilan de la semaine, dossiers de décision, passage au profil compétent. | La Lage montre la boucle du profil et son poids dans la boucle générale. Verbunden devient le fil de l'objet. Le Dossier garde chaque décision du régulateur. |
| Ketten | Un « Ja » lance des étapes contrôlées (Ersatz, Neuer Auftrag, Baustellenende, Aufnahme, Audit-Probe). | Lancées par les événements de la boucle, simulées sur la copie commune, comparées à leur modèle. |
| Netz et Mein Zwilling | Signale, Abläufe, niveaux 0 à 3, rejeu sur quatre semaines, apprentissage proposé. | Devient le moteur du régulateur. Sa distribution passe par le catalogue ; ses réglages par le Regler. |
| LN-Prüfscore, Postfach-Radar | Montrent les écarts d'un LN et les LN attendus non arrivés. | Alimentent le maillon « Prouvée » en heures. |
| Fahrgemeinschaft, Unterkunft, Material, Kraftstoff | Proposent, vérifient et préviennent, chacun dans son module. | Leurs constats deviennent des conditions de la chaîne ; leurs propositions suivent chaque changement de plan. |
| Erfahrung, Statistik, Notation | Leçons, Befunde, propositions de note. | Mémoire commune ; le bilan du maillon 7 ; les faits qui nourrissent le classement des candidats. |

> L'intelligence artificielle garde sa place actuelle : elle reformule seulement une question que le moteur ne comprend pas, sur un texte pseudonymisé. Elle ne répond pas et n'écrit rien elle-même. Tout le reste du Zwilling est calculé par des règles lisibles.


## 8. Ce que font les grands groupes, et ce que Josan en reprend

| Référence | Principe | Repris dans le Zwilling |
|---|---|---|
| Gartner, decision intelligence | La décision est l'unité de conception, pas le tableau de bord. | Le Zwilling est bâti sur le catalogue des décisions réelles. |
| Palantir, Ontology et Actions | L'action typée est le seul chemin d'écriture ; un scénario applique les mêmes actions sur une copie. | Simuler et exécuter passent par le même mécanisme. |
| Celonis, graphe orienté objets | Un événement touche plusieurs objets ; chaque écart au processus est chiffré. | Une Schicht relie personne, chantier, position LV, LN et heures. |
| Siemens, jumeau exécutable | Un capteur virtuel estime ce qu'on ne peut pas encore mesurer. | L'observateur. |
| Kinaxis, planification concurrente | Tous les plans se recalculent ensemble. | Un changement de planning met à jour Unterkunft, Material, Fahrgemeinschaft, Fuhrpark et projets. |
| Centres de contrôle (Lufthansa, rail) | Détecter, mesurer l'impact, proposer des options classées, exécuter. | Deux ou trois options par incident ; les Schichten confirmées ne bougent pas. |
| o9, graphe de connaissance | Le graphe raisonne, l'IA explique. | « Frage an Josan » répond avec les données de l'app. |
| Recherche sur l'autonomie des agents | L'autonomie se règle par type d'action. | Cinq niveaux, réglés par la propriétaire. |

> Les sources sont listées en fin de document. Les rapports Gartner sont payants : seuls leurs résumés publics ont été lus.


## 9. L'app telle qu'elle est : le terrain de la régulation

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


## 10. Qui reçoit quoi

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


## 11. Les boucles, profil par profil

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


## 12. La même boucle, à quatre vitesses

La boucle générale tourne à quatre vitesses. Chaque vitesse fixe le Soll de la vitesse en dessous ; la propriétaire règle celle du haut.

| Vitesse | Rythme | Ce que la boucle règle | Leviers | Temps mort |
|---|---|---|---|---|
| Entreprise | mois | Le Soll général : part des heures commandées qui arrivent au bilan, dans les contrats. | Décisions de la Geschäftsführung, Strategie, Kontingent. | semaines |
| Projet | semaine | La chaîne de l'heure d'un projet : enveloppe LV, preuve à temps. | Nachtrag, répartition des fonctions, relance du Rücklauf. | 7 à 14 jours |
| Profil | jour | Le maillon ou la condition du profil (chapitre 11). | Les actions du profil, Vertretung, délégation. | 1 à 3 jours |
| Schicht | heure | Une heure précise : couverte, confirmée, conditions au vert. | Ersatz, relance, véhicule, Fahrgemeinschaft. | minutes |

Une cinquième boucle, lente, apprend : chaque mois le Zwilling compare ses prévisions à ce qui s'est passé, corrige ses seuils et propose un nouveau Soll général.

Un canal d'alarme direct existe en plus : un Arbeitsunfall ou un risque de sécurité arrive immédiatement à la Geschäftsführung, sans passer par les niveaux.


## 13. Tout est relié : la propagation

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


## 14. L'autonomie, action par action

| Niveau | Rôle de l'humain | Le Zwilling | Exemple |
|---|---|---|---|
| 1 | Opérateur | informe | Enveloppe LV qui s'épuise. |
| 2 | Partenaire | propose des options chiffrées | Nachtrag, Planungs-Strategie. |
| 3 | Valideur | exécute après accord | Ersatz, envoi d'un LN. |
| 4 | Superviseur | exécute seul dans des limites fixées | Relance d'une confirmation, rappel d'un AU manquant. |
| 5 | Observateur | ajuste ses propres seuils | Heure de relance selon les habitudes de réponse. |

Cette échelle reprend celle qui existe déjà dans le Netz (0 Aus, 1 Vorschlagen, 2 Auto mit Einspruch, 3 Auto) et le « Ja » des Aufträge de Josan : les niveaux 1 et 2 correspondent à Vorschlagen, le niveau 3 au « Ja », le niveau 4 à Auto mit Einspruch et Auto. Le niveau 5 n'existe pas encore : aujourd'hui le Netz propose ses apprentissages, il ne les applique jamais seul.

Chaque ligne du catalogue reçoit un niveau, réglé par la propriétaire. Tout commence au niveau 1 ou 2. Une action ne monte d'un niveau qu'après un historique mesuré : nombre d'exécutions, corrections humaines, erreurs. Les actions du Zwilling sont journalisées comme celles d'un collaborateur.


## 15. Trois écrans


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


## 16. Un lundi matin, de bout en bout

| Heure | Ce qui se passe |
|---|---|
| 05:40 | Un Sipo se déclare malade pour Ledermuseum dans son app. |
| 05:40 | Le Zwilling mesure l'impact : Schicht à découvert, LN incomplet, trajet à recomposer, lit libéré. |
| 05:41 | Il calcule trois remplacements possibles. Les Schichten déjà confirmées restent fixes. |
| 05:43 | L'Einsatzleitung reçoit une seule carte : impact, options classées, un bouton. Elle choisit l'option A. |
| 05:44 | Tout se met à jour ensemble : plan, notification du remplaçant, Fahrgemeinschaft, Unterkunft, LN, Lohnbuchhaltung. |
| 05:52 | Le remplaçant confirme. Le Leitstand repasse au vert. L'événement rejoint l'historique qui sert aux prochaines prévisions. |


## 17. Mise en œuvre

D'abord la boucle générale, ensuite ses maillons. Chaque étape arrive avec sa clé, sur staging puis en prod, avec la paie contrôlée identique avant et après.

| Étape | Contenu | Résultat visible |
|---|---|---|
| 1 | Le catalogue devient la table de distribution unique : profils par ligne, Vertretung, fin du masquage des étapes d'argent. | Chaque profil reçoit ses Abläufe et ses alertes. « Alles erledigt » dit vrai. |
| 2 | Un seul état : la file de décisions du navigateur et le Netz du serveur deviennent une seule file ; chaque module y émet ses événements, reliés aux mêmes objets (personne, Schicht, chantier, position LV, véhicule, logement, LN). | La propagation du chapitre 13 fonctionne pour tous les modules. |
| 3 | La boucle générale : la chaîne de l'heure mesurée de bout en bout, avec ses conditions et son goulot. Soll et Ist déduits automatiquement (chapitre 4). | Le Leitstand montre la chaîne ; on voit où les heures se perdent, sans rien avoir paramétré. |
| 4 | Les 15 profils branchés comme maillons et conditions : Soll descendu du Soll général, écarts en heures, priorités communes. | Mein Zwilling pour chaque profil, trié par effet sur la boucle générale. |
| 5 | Le Zwilling dans chaque module (chapitre 6) et le raccordement des assistants existants (chapitre 7) : bande Zwilling, aperçu d'impact, tri par effet, « Pourquoi ? », module par module dans l'ordre de la chaîne. | Chaque écran de l'app montre l'état, la prévision et la meilleure action. |
| 6 | Prévisions, observateur, détection d'anomalies, contrôle du déroulé des Abläufe. | Les alertes arrivent avant l'écart. |
| 7 | Regler avec Fristen réglables, simulateur commun, cas durs, effets croisés, échelle d'autonomie unique, mode entraînement. | On règle, on simule et on délègue sur une page. |
| 8 | Retrait des anciennes cartes et des quatre anciens mécanismes de distribution. | Un seul Zwilling, une seule boucle. |


### Ce qui existe déjà et sert de base

- Les données de tous les modules et les 53 modèles d'Ablauf avec leurs étapes.
- Environ 90 briques intelligentes déjà en place (chapitre 7), dont le Josan-Assistent, le Planungsassistent, le Lohn-Prüfassistent et le Netz.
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
- Les briques smart du chapitre 7 ont été relevées par recherche dans le code ; leur état exact (clé allumée ou non) est à vérifier une par une avant de les raccorder.
- Les douze capacités ne sont pas toutes au même point : voir, contrôler le déroulé et rejouer s'appuient sur ce qui existe ; prévoir, détecter l'anormal et optimiser sont à construire et dépendent de la quantité d'historique.
- La traduction des écarts en heures et les effets croisés entre maillons sont à construire : l'app possède les données, pas encore ce calcul.
- Les objectifs chiffrés du chapitre 11 sont des valeurs de départ, pas des mesures.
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
- IBM, Digital twin maturity model : ibm.com/think/topics/digital-twin-maturity-model
- Park et van der Aalst, action-oriented process mining : arxiv.org/abs/2107.13066
- SAP Signavio, Digital Twin of an Organization : signavio.com/wiki/digital-twin-of-an-organization
- SHRM, Beyond workforce forecasting : shrm.org/topics-tools/news/beyond-workforce-forecasting-simulate-outcomes
- Feng et al. 2025, niveaux d'autonomie des agents : arxiv.org/abs/2506.12469


## Annexe

Le catalogue complet (1535 lignes) est dans `KATALOG-1213.json` : `id`, `d` (domaine), `m` (module), `b` (écran), `e` (décision ou action), `fr`, `a` (déclencheur), `h` (qui reçoit aujourd'hui), `art`, `v` (profils cibles), `eig` (true = choix de la propriétaire).
