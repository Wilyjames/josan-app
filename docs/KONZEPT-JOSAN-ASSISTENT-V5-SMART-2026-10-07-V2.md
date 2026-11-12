# KONZEPT Josan-Assistent et SMART, version 2 : visible partout, complet pour chaque profil, tout relié

Version 2 du 07.10.2026, clauses 380 et 381. Elle remplace la version 1 du même jour (`KONZEPT-JOSAN-ASSISTENT-V5-SMART-2026-10-07.md`), qui reste pour le chemin de la décision. Proposition de conception et d'architecture : rien n'est construit, et ce document ne construit rien. Les onze questions du §14 ont été tranchées par le propriétaire le 07.10.2026 ; les réponses sont au §15. Le concept est accepté dans ces termes et attend l'ordre de construire.

## 0 Le Wortlaut qui fait foi

Wortlaut 380 (07.10.2026), mot pour mot :

« enmene le josan assistant et concept smart dans une nouvelle dimension.. donne moi le concept »

« meme le plannungsassistant et ces options ci ( voir foto ..entfernungsmatrice , simulation usw) et le prufungsassistant egalement ( dans les lohn)... pour le josan assistant il ne doit pas se contenter de repondre...on doit aussi pouvoir lui demander d accomplir des taches, de plannifier et faire toute sorte de choses et il le fait »

Wortlaut 381 (07.10.2026), sur la version 1, mot pour mot :

« ca doit prendre toutes les fonction...et pour le josan assistant on doit savoir tout ce qu on peut lui demander et tout ce qu il faut faire...le smart et le josanassistant doit etre adapter pour tout les profil et doit etre le plus complet possible ..on ne ressent pas le smart dans l app..il est tres tres cacher...rend tout interconnecter...redonne moi les concept...meme les 7 dimensions je ne les vois pas dans l app actuelle...redonne moi les concept verbessern optimise ..une nouvelle dimension »

Quatre exigences en sortent, et chacune a sa section : toutes les fonctions (§4), savoir tout ce qu'on peut demander et tout ce qu'il faut faire (§4 et §5), tous les profils (§5), le SMART visible et tout relié (§2, §3, §8).

## 1 Pourquoi on ne ressent pas le SMART : mesuré dans le code

Les sept dimensions existent dans `src/lib`. Voici où chacune se montre, et pourquoi personne ne la voit.

| Dimension | Où elle calcule | Où elle se montre | Pourquoi elle est cachée |
|---|---|---|---|
| 1 Zwilling | `lib/zwilling/machbarkeit.js` | un bouton « Machbarkeit prüfen » dans l'Akte d'un Auftrag (Projekte) | un bouton, dans un écran, pour deux profils |
| 2 Vorschau | `lib/vorschauAblauf.js` | une ligne sous une pièce qui expire (Verwaltung), une ligne au Zahlen-Cockpit | une ligne dans une liste de documents |
| 3 Assistent | `modules/assistent` | l'entrée « Josan-Assistent » en fin de menu, dans un groupe replié ; l'onglet Heute du Mitarbeiter | dernière entrée d'un menu de soixante-deux |
| 4 Erfahrung | `modules/erfahrung` | une section dans l'Akte d'un chantier | une section, un écran |
| 5 Kompass | `lib/kompass.js` sur les 29 règles de la file unique | la tête du Zahlen-Cockpit (Geschäftsführung) | quatorze profils n'ont jamais vu un Kompass |
| 6 Ketten | `lib/ketten` (remplacement, fin de chantier) | un bouton dans l'Abwesenheit, un bouton dans l'Akte | deux boutons, et rien ne dit qu'une chaîne court |
| 7 Compliance-Radar | `lib/audit/probe.js` | l'Audit-Probe dans la QM-Übersicht | un profil |

Et ce qui manque transversalement : rien à l'écran ne s'appelle SMART ni ne porte un signe commun ; aucun lieu ne nomme les sept dimensions ; aucune dimension ne mène à une autre (le Zwilling ne connaît pas l'Erfahrung, la Vorschau n'ouvre pas une Kette) ; la file unique et ses vingt-neuf règles alimentent un Kompass que presque personne ne voit ; l'assistant répond à cinq familles de questions et ignore les six autres dimensions ; personne ne sait ce qu'on peut lui demander, parce que la liste de ses phrases n'existe nulle part dans l'app ; et le Planungsassistent comme le Prüfassistent parlent en chiffres sans geste (capture du 07.10).

Le diagnostic tient en une phrase : le SMART a été construit comme sept calculs posés dans sept écrans, alors qu'il devait être une couche posée sur tous les écrans.

## 2 Le principe : une couche visible sur tout, « Josan » partout

Cinq éléments, les mêmes sur chaque écran et pour chaque profil. C'est par eux qu'on ressent le SMART.

### 2.1 Le bouton Josan

Un bouton fixe, l'emblème de Josan, en bas à droite au bureau et dans la Mobbar au téléphone. Il porte une pastille : le nombre de choses que Josan a à dire sur CET écran et pour CE profil. Un clic ouvre le tiroir de l'assistant avec le contexte de l'écran déjà chargé (la semaine affichée, la personne ouverte, le mois en cours). On ne va plus chercher l'assistant en fin de menu : il est là où l'on travaille.

### 2.2 La bande « Josan denkt mit »

En tête de chaque écran de travail, une bande d'une à trois phrases, chacune produite par une des sept dimensions et marquée de son nom. Exemples sur le Wochenplan : « Vorschau : Ions Ausweis läuft am 11.10. ab, drei Schichten in KW 42 betroffen. » « Erfahrung : auf dieser Baustelle war der Treffpunkt letzte Woche falsch. » « Kette : der Ersatz für Karim läuft, Bestätigung von Adel offen. » Chaque phrase porte trois gestes : « Warum ? » (la Herkunft, §9), « Erledigen » (l'ordre correspondant, §7), « Später » (le report selon les règles du Kompass). Une phrase, jamais une fenêtre qui bloque, le silence quand il n'y a rien.

### 2.3 La « Lage » de chaque profil

Un écran par profil, « Lage », en tête de son menu et proposé comme écran d'arrivée (question 1 du §14, parce que la règle du n°156 veut que personne n'atterrisse ailleurs qu'hier). Il montre, dans cet ordre :

1. Le Kompass : les tâches de la file unique qui sont à ce profil, avec responsable, échéance, condition de clôture, geste.
2. Les trois horizons de la Vorschau : heute, Woche, Monat, avec ce qui va manquer à chaque horizon.
3. Les sept dimensions nommées, chacune avec son compte vivant et son lien : « Zwilling : 2 Varianten offen », « Vorschau : 5 Nachweise laufen in 30 Tagen ab », « Ketten : 1 läuft, 1 wartet auf dich », « Erfahrung : 3 Lektionen für deine Woche », « Radar : Audit-Probe 82 %, 4 Lücken », « Assistent : 2 Aufträge fertig ». Un compte non lu se dit « nicht gemessen ».
4. Le livre des ordres de Josan pour cette personne (§7).

Le Mitarbeiter a sa Lage dans l'onglet Heute, qui existe déjà : la Sakra-Mappe en est la moitié, les trois horizons et les sept comptes en sont l'autre moitié.

### 2.4 Les liens « Verbunden » sur chaque objet

C'est l'interconnexion demandée. Toute personne, Baustelle, Schicht, LN, véhicule, document, mois, Auftrag ouvre un volet « Verbunden » qui montre tout ce qui lui est relié à travers les modules, et mène à chacun d'un clic :

| Objet ouvert | Ce que « Verbunden » montre |
|---|---|
| Une personne | ses Schichten de la semaine et du mois, ses pièces et leurs échéances, ses LN ouverts, son Lohn du mois et ses écarts Plan/Ist, son véhicule, son logement, sa Fahrgemeinschaft, ses Unterweisungen, ses Anträge, ses tâches de la file, les chaînes où elle apparaît, les leçons qui la concernent |
| Une Baustelle | son Auftrag et sa Machbarkeit, ses Schichten par jour et par Schichtspur, ses personnes (par « abgerechnet als »), son matériel sorti et dû, ses logements, ses trajets, ses LN par KW et leur état, ses Mängel et mesures, ses Einweisungen, sa marge prévue et constatée, ses leçons, ses chaînes ouvertes, son Audit-Probe |
| Une Schicht | ses personnes et leur Bestätigung, son repos avant et après, ses pièces valides à la date, son matériel, son logement et son trajet, son LN, ses Ist-Zeiten, son Lohn, sa chaîne si elle en porte une |
| Un LN | sa Schicht et ses personnes, sa Vorlage client, ses versions et signatures, son scan de retour, son Lohn lié, ses corrections passées chez ce client (Erfahrung) |
| Un véhicule | ses Fahrer, ses Fahrten, ses protocoles, son TÜV, ses coûts, ses Schichten de la semaine, sa Fahrgemeinschaft |
| Un mois (Lohn) | ses personnes, ses anomalies du Prüfassistent, ses Ist manquants, ses Belege, ses Nachweise, sa clôture et ses blocages |
| Un dossier de décision | son événement d'origine, ses conséquences dans chaque module, sa chaîne, ses participants, son état, sa condition de clôture, sa Herkunft |

Le volet lit les fonctions qui servent déjà chaque écran ; il ne calcule rien de neuf. Ce qu'il n'a pas pu lire se dit « nicht gelesen ». Il est le Zwilling rendu navigable : le modèle vivant de l'entreprise, qu'on parcourt au lieu de le deviner.

### 2.5 La marque et les sept mots

Chaque phrase de Josan, chaque proposition, chaque ligne du Kompass porte le même petit signe (l'emblème) et le nom de la dimension qui l'a produite : Zwilling, Vorschau, Assistent, Erfahrung, Kompass, Kette, Radar. Les sept mots entrent dans l'app, traduits dans chacune des six langues (réponse 8 du §15 : « ca doit etre traduit dans toutes les langues »), et la Lage les explique en une ligne chacun dans la langue de la personne. Au bout d'une semaine, chaque profil sait les nommer. Un groupe « SMART » dans le menu, qui porterait la Lage, le Josan-Assistent, les Entscheidungen et l'Audit-Probe, est proposé à la question 2 du §14, parce que les menus sont sacrés.

## 3 Les sept dimensions, chacune visible, chacune reliée aux six autres

| Dimension | Son écran et son signe pour tous | Ce qu'on demande à Josan | Ce qu'elle donne aux autres |
|---|---|---|---|
| 1 Zwilling | « Verbunden » sur chaque objet (§2.4) ; « Machbarkeit » sur chaque Auftrag ET depuis le Wochenplan (« diese Woche prüfen ») ; « Was wäre, wenn » depuis tout nombre | « Was wäre, wenn Adel nächste Woche krank ist ? » « Können wir A-9001 annehmen ? » « Zeig mir alles zu Kandel » | la Vorschau lit le Zwilling à une date future ; les Ketten simulent leurs étapes sur lui avant le oui ; le Planungsassistent y pose son brouillon |
| 2 Vorschau | les trois horizons dans la Lage ; la bande sur le Wochenplan, la Verwaltung, le Fuhrpark, le Lohn, le Material ; les pièces, TÜV, permis, Unterweisungen, contrats, matériel dû, mois à clore, capacité par fonction (Bedarfsprognose) | « Was läuft in 30 Tagen ab ? » « Was fehlt uns in KW 44 ? » « Wer ist nächsten Monat nicht planbar ? » | une échéance ouvre une Kette (renouvellement ou remplacement) ; nourrit le Kompass ; le Radar lit ses manques |
| 3 Assistent | le bouton et le tiroir partout ; le catalogue « Was kann ich fragen » (§4) ; la grammaire (§6) ; les ordres (§7) | tout ce qui est au §4 | il est la voix des six autres : chaque dimension lui donne ses questions et ses ordres |
| 4 Erfahrung | la bande sur la planification d'un chantier semblable ; une section dans « Verbunden » (personne, Baustelle, client) ; les leçons écrites par le Teamleiter, le QM, le LN-Management | « Was lief beim letzten Mal in Kandel schief ? » « Welche Lektionen gelten für diese Woche ? » | les Ketten ajoutent une étape si une leçon l'exige ; le Planungsassistent cite le passé dans sa raison ; le Prüfassistent cite les mois passés |
| 5 Kompass | la tête de la Lage de CHAQUE profil, plus la Geschäftsführung seule ; 29 règles aujourd'hui, étendues par la Vorschau et les Ketten ; condition de clôture, report, refus | « Was ist heute meins ? » « Was wartet auf die Verwaltung ? » « Was blockiert Kandel ? » | une tâche ouvre l'objet relié (« Verbunden ») et son ordre ; une tâche d'un autre profil se relaie (§7.3) |
| 6 Ketten | une vue « Ketten » dans la Lage de chaque profil concerné : ce qui court, ce qui attend qui, depuis quand ; un signe sur chaque Kasten et chaque Akte qui porte une chaîne ; cinq chaînes : absence, nouveau chantier, fin de chantier, entrée d'une personne, audit | « Such einen Ersatz für Karim » « Schließ Kandel ab » « Nimm Adel auf » « Bereite die Audit-Probe für A-9001 vor » | chaque étape nourrit le Kompass de son responsable ; la boucle fermée mesure la chaîne ; l'Erfahrung lit ce qui a échoué |
| 7 Radar | l'Audit-Probe dans la Lage de la Geschäftsführung, du Teamleiter, du QM, du LN-Management, du Projektmanager ; un score par chantier dans « Verbunden » ; la boucle fermée : « Was hat Josan verhindert ? » | « Was würde ein Prüfer morgen in Kandel finden ? » « Wie steht die DB-Erklärung ? » « Was hat Josan diese Woche verhindert ? » | ses trous ouvrent des Ketten ; ses mesures nourrissent l'Erfahrung ; son score entre dans la Lage |

Aucune dimension n'est plus un cul-de-sac : chacune ouvre une autre par un lien visible, et c'est ce lien qu'on ressent.

## 4 Le Josan-Assistent : tout ce qu'on peut lui demander, tout ce qu'il doit faire

### 4.1 Le catalogue visible dans l'app

« On doit savoir tout ce qu'on peut lui demander. » Le catalogue n'est donc pas seulement dans ce document : il est un écran, « Was kann ich dich fragen ? », ouvert depuis le tiroir et depuis la Lage, qui montre pour le profil connecté toutes ses phrases, groupées par domaine, chacune cliquable, chacune marquée « Frage » (il lit) ou « Auftrag » (il fait, après un oui). Une phrase grisée est une phrase que le droit du profil ne permet pas, avec le profil qui la peut. Le catalogue est généré depuis le code qui porte les phrases, jamais écrit à la main, pour qu'il ne mente pas (règle « un verdict ne parle pas au nom de l'app »).

### 4.2 Le catalogue par domaine, pour toutes les fonctions

Chaque domaine du menu, avec ce qu'on peut demander (Fragen), ce qu'on peut confier (Aufträge), ce que Josan dit le premier (Beifahrer), et la porte franchie après le oui. Les écrans cités sont ceux du menu actuel.

**Planung (Wochenplan, Wochen-Übersicht, Wochenbilanz, Bestätigungen, Durchführung, Abwesenheiten)**

| | |
|---|---|
| Fragen | Wer arbeitet am 2.10. ? Wer ist frei ? Wer kann die SA in Kandel machen ? Wer hat nicht bestätigt ? Wer hat diese Woche zu wenig Ruhe ? Welche Posten sind offen in KW 42 ? Welche Schichten sind unvollständig (rouge foncé, clause 374) ? Wer ist nächste Woche abwesend ? Wie viele Nächte hat Adel diesen Monat ? Was hat sich seit gestern im Plan geändert ? |
| Aufträge | Plane Hanau Montag bis Freitag, 22 bis 6, eine SA und zwei SiPO. Dupliziere Kandel Dienstag auf Mittwoch. Lege eine Nachtschicht auf dieselbe Zeile. Fülle die offenen Posten der KW 42. Tausche Adel und Stefan am Freitag. Such einen Ersatz für Karim (Kette). Frag Malik nach seiner Verfügbarkeit. Erinnere alle Unbestätigten der KW 41. Trag Karims Krankheit ein. Kopiere die Woche 41 auf 42. Nimm den Vorschlag zurück. |
| Beifahrer | repos trop court, pièce qui expire avant la Schicht, poste ouvert à moins de 72 heures, personne non confirmée à 24 heures, Doppelschicht, Schicht incomplète, logement non réservé, trajet sans place, leçon du chantier |
| Porte | la porte du plan (un Kasten après l'autre, jugée sur le jour cible), la cloche, la Kette |

**Personen & Verwaltung (Dokumente & Scheine, Schulungen, Urlaub, PSA & Kleidung, Medizin. Unterlagen, Stammdaten, Anträge, Kosten)**

| | |
|---|---|
| Fragen | Welche Nachweise laufen in 30, 7, 0 Tagen ab ? Wer ist nicht planbar und warum ? Was fehlt Ion, um planbar zu sein ? Welche Unterweisungen fehlen für Kandel ? Wer hat noch Resturlaub ? Welche Anträge sind offen ? Was kostet uns die PSA dieses Jahr ? Welche Schulung endet wann ? |
| Aufträge | Fordere Ions Ausweis an. Bereite die Aufnahme von Adel vor (Kette : Stammdaten, Pflichtdokumente, Unterweisungen, planbar). Weise Adel die vierzehn Unterweisungen zu. Genehmige den Urlaub von Stefan (préparé, oui de la Verwaltung). Lege die Schulung « BÜP » für Malik am 23.10. an. Erinnere alle, deren Nachweis in 7 Tagen abläuft. |
| Beifahrer | échéances à 30, 7 et 0 jours avec les Schichten touchées (Vorschau), personne planifiée et non planifiable, Antrag sans réponse depuis trois jours, formation qui ne couvre pas le déficit de la semaine |
| Porte | la porte des documents, des Anträge, des Schulungen ; la Kette d'entrée |

**Leistungsnachweise (Leistungsnachweise, Baustellen-Postfach, Speicher)**

| | |
|---|---|
| Fragen | Welche LN fehlen für KW 40 ? Welche sind abgelehnt und warum ? Welche Scans sind nicht zugeordnet ? Wo steht der LN Hanau ? Was fehlt dem Entwurf von Kandel ? Welche Kunden lehnen am häufigsten ab (Erfahrung) ? |
| Aufträge | Bereite die LN der KW 40 für Infrago vor. Ordne den Scan vom 3.10. zu. Fordere die Unterschrift des Kunden an. Mahne die fehlenden LN von Hanau. Sag mir, wenn der LN Hanau da ist (veille). Erstelle das Nachweis-Paket für A-9001. |
| Beifahrer | prestation confirmée sans LN, retour à contrôler, correction demandée, signature manquante, scan orphelin, leçon du client (« 4 von 6 Rückläufen : Unterschrift ») |
| Porte | la porte du LN-Dossier, la cloche, le Datencenter |

**Lohn (Lohn automatisch, Lohnabrechnungen, Lohn-Monat, Stundenlöhne)**

| | |
|---|---|
| Fragen | Prüfe den September. Was blockiert den Abschluss ? Was blockiert Adel ? Welche Ist-Zeiten fehlen ? Erkläre mir die Zuschläge von Stefan. Wer hat Ist unter Plan ohne Grund ? Welche Belege fehlen ? Wie viele Überstunden hat das Team Hanau ? Was unterscheidet die Büro-Abrechnung ? |
| Aufträge | Fordere die fehlenden Ist-Zeiten an. Fordere die Tankbelege von Adel und Stefan an. Simuliere den Abschluss ohne die offenen Punkte. Bereite die Nachweise des Monats vor. Trag den Stundensatz für die 24 Personen ohne Satz ein (saisie guidée). Schließ den September ab (préparé ; le clic de clôture reste humain). |
| Beifahrer | les anomalies du Prüfassistent en phrases groupées, la clôture impossible et ses cinq points, l'écart Plan/Ist, le mois précédent chez ce client |
| Porte | la porte du Lohn, la cloche ; la clôture n'est jamais déléguée |

**Material (Material, Material-QR)**

| | |
|---|---|
| Fragen | Was geht heute raus ? Was ist überfällig zurück ? Was fehlt für Kandel Dienstag ? Wer hat den GSM-R Nr. 7 ? Was wurde « nicht erhalten » gemeldet ? Was brauchte der letzte vergleichbare Auftrag (Erfahrung) ? |
| Aufträge | Bereite die Ausgabe für Kandel Dienstag vor. Mahne die Rückgabe von Stefan. Bearbeite das « nicht erhalten » von Adel. Lege den Bedarf für A-9001 an. |
| Beifahrer | matériel non prêt pour une Schicht à 24 heures, retour en retard, second GSM-R exigé par la leçon, matériel d'une Fremdfirma |
| Porte | la porte du matériel, la cloche |

**Fuhrpark (Fahrzeugliste, Auto ↔ Mitarbeiter, Übergabe-Protokolle, Fahrzeugpostfach, Führerscheine, ADAC, TÜV & Wartung, Ereignisse, Fahrten, Versicherung, Kfz-Kosten)**

| | |
|---|---|
| Fragen | Welche Fahrzeuge sind Montag frei ? Welche Protokolle fehlen ? Welcher TÜV läuft ab ? Wessen Führerschein läuft ab ? Was kostet der Transporter Nr. 3 pro Monat ? Wer fährt diese Woche welches Auto ? Welche Ereignisse sind offen ? |
| Aufträge | Weise Adel für KW 42 den Transporter Nr. 3 zu. Fordere das Protokoll von Stefan an. Lege den TÜV-Termin an. Bereite die Fahrten der Woche vor. Melde das Ereignis vom 3.10. der Versicherung (brouillon). |
| Beifahrer | véhicule planifié sans protocole, TÜV avant la fin de la semaine, permis qui expire chez un Fahrer planifié, véhicule affecté à deux chantiers |
| Porte | la porte du Fuhrpark, la cloche |

**Kraftstoff (Kraftstoff)**

| | |
|---|---|
| Fragen | Welche Tankanfragen sind offen ? Welche Belege fehlen ? Wer schuldet was ? Wie viel Kraftstoff hat Kandel diesen Monat gekostet ? Was ist auffällig (anomalie, avec son seuil) ? |
| Aufträge | Bereite die Entscheidung über Adels Anfrage vor (Tankgeld-Regel de la Chefin). Ordne den Beleg vom 3.10. zu. Schlag die Einbehaltung vor. Fordere die fehlenden Belege an. |
| Beifahrer | demande qui dépasse la règle (2 Tage 150 €, 3 Tage 200 ou 250 €, 4 Tage 350 €), Beleg manquant depuis une semaine, lien avec l'Unterkunft (clause 269) |
| Porte | la porte du Kraftstoff, la cloche |

**Unterkunft (Unterkunft)**

| | |
|---|---|
| Fragen | Wer braucht nächste Woche ein Bett ? Welche Häuser sind frei ? Wo wohnt Adel ? Was kostet Kandel mit Unterkunft gegen Fahrt ? Welche Entscheidungen hat die Prüfung vorbereitet (clause 322) ? Was war beim letzten Aufenthalt zu beachten (Erfahrung) ? |
| Aufträge | Buche eine Unterkunft in Kandel, Dienstag bis Donnerstag, drei Personen (proposition de la Prüfung automatique). Beende die Unterkunft von Stefan. Vergleiche Fahrt gegen Unterkunft für A-9001. Prüfe die 26 nicht beurteilbaren Fälle (ce qui manque pour juger). |
| Beifahrer | chantier à plus de la distance de la règle sans logement, arrivée après 22 h impossible (leçon), changement d'occupant après un remplacement, Tankgeld et logement en conflit |
| Porte | la porte de l'Unterkunft-Entscheidung, la cloche |

**Fahrgemeinschaft (Fahrgemeinschaft)**

| | |
|---|---|
| Fragen | Wer fährt morgen von wo ? Wer hat keinen Platz ? Welche Fahrt ist nach der Planänderung zu prüfen ? Wie viele Kilometer spart die Woche ? |
| Aufträge | Stell die Autos für Kandel Dienstag zusammen. Informiere die Besatzung von Auto 2. Bestätige die Fahrt. Prüfe die Fahrten nach dem Ersatz (étape de la Kette). |
| Beifahrer | personne sans place à 24 heures, trajet à revoir après un remplacement, conducteur sans permis valide |
| Porte | la porte de la Fahrgemeinschaft, la cloche |

**Wirtschaft & Statistik (Monat & Statistik, Kosten & Erlöse, Rentabilität je Baustelle, Kosten-Zuordnung, Kostenmodell, Wirtschaft, Zahlen-Cockpit, Berichte)**

| | |
|---|---|
| Fragen | Wie ist die Marge von A-9001 ? Warum ist sie so schlecht (Herkunft) ? Vergleiche September mit August beim Kraftstoff. Was ist nicht zugeordnet ? Welche Kosten sind auffällig ? Wie viele Stunden pro Kunde ? Was hat Josan diese Woche verhindert (boucle fermée) ? |
| Aufträge | Erstell den Wochenbericht. Ordne die 12 offenen Kosten zu (saisie guidée). Simuliere A-9001 mit Unterkunft statt Fahrt. Bereite den Monatsbericht für die Geschäftsführung vor. Speichere die Variante. |
| Beifahrer | coût non affecté, marge sous le seuil de la maison, dérive d'un poste avec sa cause probable, prévision non mesurée dite telle quelle |
| Porte | la porte de la Wirtschaft (décisions : Geschäftsführung, Administrator, Teamleiter), le Datencenter pour les rapports |

**Projekte & Aufträge (Projekte & Nachträge)**

| | |
|---|---|
| Fragen | Können wir A-9001 annehmen (Machbarkeit) ? Was fehlt uns dafür ? Soll gegen Ist von Kandel ? Welche Nachträge sind fällig ? Welche Ketten laufen auf Kandel ? Was würde ein Prüfer finden ? |
| Aufträge | Prüfe die Machbarkeit von A-9001. Lege die Baustelle aus dem Auftrag an (Kette « nouveau chantier » : ligne du Wochenplan, Schichtspuren, matériel, logements, Einweisung). Schließ Kandel ab (Kette de fin : LN, matériel, logements, pièces, clôture). Bereite den Kundentermin vor. Erstell den Nachtrag. |
| Beifahrer | BÜP non couvert mardi et mercredi, matériel déjà affecté ailleurs, offre Unterkunft non confirmée, prestation externe sans prix |
| Porte | la porte des Projekte, les deux Ketten |

**Qualität & Audit (QM-Übersicht, Abweichungen & Maßnahmen, Notation & Stellungnahme)**

| | |
|---|---|
| Fragen | Welche Abweichungen sind offen ? Welche Maßnahmen sind überfällig ? Wessen Wirksamkeit ist zu prüfen ? Was würde ein Prüfer morgen in Kandel finden (Audit-Probe) ? Wie steht die DB-Erklärung (R1 bis R17) ? Was wiederholt sich (Erfahrung) ? |
| Aufträge | Erfass eine Abweichung zu Kandel. Lege die Maßnahme an. Starte die Audit-Probe für A-9001. Bereite das Nachweis-Paket vor. Schreib die Lektion « Treffpunkt vor Beginn klären » für Kandel. Bereite die Meldung an den Auftraggeber vor (brouillon). |
| Beifahrer | mesure en retard, efficacité non vérifiée, non-conformité qui se répète sur un chantier semblable, trou de l'Audit-Probe |
| Porte | la porte des non-conformités, le Datencenter, la cloche |

**Koordination & Aufgaben (Koordination, Alle Aufgaben, Ziele, Überwachung, Meine Aufgaben, Entscheidungen)**

| | |
|---|---|
| Fragen | Was ist heute meins ? Was wartet auf die Verwaltung ? Was ist überfällig ? Welche Entscheidung wartet auf die Geschäftsführung ? Wer hat zu viele Aufgaben ? Wie stehen die Wochenziele ? |
| Aufträge | Weise die Aufgabe « Adresse erfassen » der Verwaltung zu. Verschieb das auf Freitag (report). Lehn das ab, weil … (refus motivé). Frag die Verwaltung für mich (relais). Setz das Wochenziel. |
| Beifahrer | tâche sans responsable, tâche sans échéance (« keine Frist hinterlegt »), décision qui attend depuis plus de deux jours, cumul chez une personne |
| Porte | la file unique, la cloche |

**Kommunikation (Mitteilungen, WhatsApp, Chat de la Schicht)**

| | |
|---|---|
| Fragen | Was ist seit gestern im Chat Hanau passiert (résumé) ? Welche Frage ist seit zwei Stunden unbeantwortet ? Wer hat die Planänderung noch nicht gelesen ? |
| Aufträge | Schick dem Team Hanau : Treffpunkt ab morgen Bahnhof Nord (rédigé dans la langue de chacun, destinataires lus sur « abgerechnet als »). Bereite die WhatsApp-Nachricht mit dem Plan vor. Übersetz das für Malik. Erinnere Adel an die Bestätigung. |
| Beifahrer | question sans réponse, changement de plan non lu par une personne planifiée, message prêt et non envoyé |
| Porte | la porte des messages ; un message ne part que sur un oui |

**Dokumente & Datencenter (Datencenter, Dokumentation, Verlauf)**

| | |
|---|---|
| Fragen | Welche Dokumente fehlen für Kandel ? Wo ist der Mietvertrag der Unterkunft ? Was wurde gestern geändert und von wem (Verlauf) ? Was beweist dieses Dokument (Zeiger) ? Welche Dokumentation hat die Verwaltung ? |
| Aufträge | Leg den Scan zu Kandel ab. Erstell die Dokumentation der Abteilung für September. Erstell das Nachweis-Paket. Zeig mir den Verlauf von Adel diese Woche. |
| Beifahrer | document attendu et absent (registre des obligations), Zeiger proposé et non confirmé, version signée modifiée |
| Porte | le Datencenter, la Dokumentation |

**System (System-Health, Stammdaten, Mein Konto, Speicher) pour l'Administrator**

| | |
|---|---|
| Fragen | Wie geht es dem System ? Was hat sich seit gestern geändert ? Welche Rechte hat die Verwaltung ? Wer war heute angemeldet ? Welche Daten sind doppelt oder widersprüchlich (Datenhygiene) ? |
| Aufträge | Lade Adel zur App ein. Setz das Recht « Plan schreiben » für den Teamleiter. Spiel die Sicherung ein (préparé, confirmé). Bereinige die 22 unbekannten Namen des Imports (proposition par nom, confirmée une par une). Erzähl mir den Verlauf von gestern. |
| Beifahrer | contrôle de System-Health au rouge, doublon de personne, Schicht sans A-Nummer, Zeiger orphelin |
| Porte | les portes de l'Administrator, chacune avec sa confirmation |

**Mitarbeiter (onglets Heute, Plan, Stunden, Chat, Material, Anträge, Profil)**

| | |
|---|---|
| Fragen | Was ist heute meine Schicht ? Wo ist der Treffpunkt ? Was fehlt mir noch für morgen ? Was muss ich unterschreiben ? Wie viele Stunden habe ich diesen Monat ? Wie viel Urlaub habe ich noch ? Wo wohne ich in Kandel ? Wer fährt mit mir ? Was ist eine BÜ-Sicherung (Wissen, Unterweisungen) ? Wie mache ich … (procédures, manuels) ? |
| Aufträge | Bestätige meine Schicht am Freitag. Melde meine Ist-Zeiten für heute. Lade meinen Tankbeleg hoch (photo). Beantrage Urlaub vom 20. bis 24.10. Melde das Material als « nicht erhalten ». Melde eine Abweichung. Sag der Dispo, dass ich morgen krank bin. Lies mir meine Schicht vor (voix de l'appareil). |
| Beifahrer | Schicht non confirmée, Einweisung attendue, matériel non confirmé, LN à signer, Treffpunkt changé depuis ce matin, pièce qui expire |
| Porte | les portes du Mitarbeiter (Bestätigung, Ist, Beleg, Antrag, Meldung), avec ses droits et rien de plus ; il ne voit ni les coûts ni les données des collègues |

### 4.3 Ce que Josan doit faire de lui-même, pour tous

Au-delà des ordres, dix devoirs permanents, les mêmes pour chaque profil : lire le matin et dire par quoi commencer ; parler le premier dans l'écran quand une dimension a quelque chose à dire ; relancer ce qui attend depuis un jour ; veiller sur ce qu'on lui a confié ; tenir le livre des ordres sans rien perdre ; relayer au profil compétent ce qui dépasse le droit ; rendre compte le soir ; expliquer chaque chiffre qu'on lui montre ; se souvenir des refus motivés et ne pas insister sans fait nouveau ; dire ce qu'il n'a pas lu.

## 5 Les seize profils : la fiche complète de chacun

Pour chaque profil : sa Lage (ce que la bande dit en premier), ses règles du Kompass (la file unique, par code), les dimensions qui le touchent le plus, ses trois ordres les plus fréquents. Les questions du §4 valent toutes selon son droit.

| Profil | Lage : ce que la bande dit en premier | Ses règles du Kompass | Dimensions fortes | Trois ordres fréquents |
|---|---|---|---|---|
| Mitarbeiter | ta Schicht, ton Treffpunkt, ce qui reste à confirmer ou signer, ce qui a changé | einweisung_fehlt, schicht_unbestaetigt, material_nicht_bereit, unterkunft_fehlt, ln_unterschrift_fehlt, pflicht_vor_einsatz | Kompass, Vorschau (ses pièces), Wissen | bestätigen, Ist melden, Beleg hochladen |
| Einsatzleitung | postes ouverts à 72 h, non confirmés à 24 h, repos trop courts, Schichten incomplètes, chaînes qui courent | schicht_unbestaetigt, schicht_problem, ma_nicht_planbar, abwesenheit_offen, fahrt_nach_planaenderung, material_nicht_bereit, unterkunft_fehlt | Zwilling, Vorschau, Ketten, Erfahrung | plane, such Ersatz, dupliziere |
| Teamleiter | décisions en attente, tâches sans responsable, Durchführung ouverte, écarts ouverts, Audit-Probe | aufgabe_blockiert, aufgabe_ueberfaellig, schicht_problem, kontrolle_offen, bericht_kritisch, nk_frist_ueberschritten | Kompass, Ketten, Radar, Erfahrung (il écrit les leçons) | weise zu, starte die Audit-Probe, schreib die Lektion |
| Geschäftsführung | l'état de la maison en cinq chiffres, ce qui est à trancher, la marge des Aufträge ouverts, ce que Josan a évité | bericht_kritisch, aufgabe_blockiert, lohn_abrechnung_ungesehen, et toute décision du domaine « entscheidung » | Zwilling (Machbarkeit), Radar (boucle fermée, DB-Erklärung), Kompass | prüfe die Machbarkeit, entscheide, erstell den Bericht |
| Lohnbuchhaltung | mois prêts et bloqués, Ist manquants, écarts, Belege manquants, les deux paies | lohn_ist_abweichung, lohn_abrechnung_ungesehen, beleg_fehlt, kraftstoff_offen | Prüfassistent (sa main), Erfahrung (mois passés), Herkunft | prüfe den Monat, fordere Ist an, simuliere den Abschluss |
| Verwaltung | échéances à 30, 7, 0 jours avec les Schichten touchées, non planifiables, Anträge ouverts, accueils en cours | nachweis_laeuft_ab, ma_nicht_planbar, dokument_auffaelligkeit, abwesenheit_offen, pflicht_vor_einsatz | Vorschau (sa dimension), Ketten (entrée d'une personne), Kompass | fordere an, nimm auf, weise Unterweisungen zu |
| Materialwirtschaft | sorties du jour, retours en retard, « nicht erhalten », besoins des nouveaux Aufträge | material_nicht_bereit | Kompass, Ketten (étape matériel), Erfahrung (second GSM-R) | bereite die Ausgabe vor, mahne, bearbeite « nicht erhalten » |
| Fuhrpark | véhicules libres, protocoles manquants, TÜV et permis qui expirent, affectations doubles | nachweis_laeuft_ab (permis), aufgabe_ueberfaellig | Vorschau, Kompass, Verbunden (véhicule) | weise zu, fordere das Protokoll an, lege den Termin an |
| Kraftstoff | demandes ouvertes, règle du Tankgeld, Belege manquants, soldes, anomalies | kraftstoff_offen, beleg_fehlt | Kompass, Erfahrung, anomalies | bereite die Entscheidung vor, ordne zu, schlag die Einbehaltung vor |
| Unterkunft | qui a besoin d'un lit, maisons libres, décisions préparées, 26 cas non jugeables et ce qui manque | unterkunft_fehlt | Zwilling (Fahrt gegen Unterkunft), Ketten, Erfahrung, Vorschau | buche, beende, vergleiche |
| Fahrgemeinschaft | départs du lendemain, sans place, trajets à revoir après un remplacement | fahrt_nach_planaenderung | Ketten, Kompass, Verbunden (Schicht) | stell zusammen, informiere, prüfe nach dem Ersatz |
| Statistiker | coûts non affectés, écarts Plan/Ist, anomalies de la série, comparaisons prêtes | (lecture seule de la file, pas de règle à lui) | Herkunft, Zwilling (variantes), anomalies, vergleichen | vergleiche, erklär, erstell die Tabelle |
| LN-Management | LN manquants, refusés, à contrôler, scans orphelins, Vorlagen par client, leçons du client | ln_fehlt, ln_abgelehnt, ln_ruecklauf_zu_pruefen, ln_korrektur_angefordert, ln_scan_ohne_zuordnung, ln_zuordnung_abweichung, ln_freigabe_ohne_empfaenger, ln_unterschrift_fehlt | Kompass (huit règles), Erfahrung, Radar (couverture), Ketten (fin de chantier) | bereite vor, ordne zu, mahne |
| Projektmanager | Soll contre Ist, Nachträge dus, Machbarkeit des Aufträge, chaînes des chantiers, Audit-Probe | kontrolle_offen, aufgabe_ueberfaellig | Zwilling (sa dimension), Ketten (nouveau chantier, fin), Radar | prüfe die Machbarkeit, lege an, schließ ab |
| Qualitätsmanagement | écarts ouverts, mesures en retard, efficacité à vérifier, Audit-Probe, DB-Erklärung | nk_frist_ueberschritten, nk_wirksamkeit_offen, kontrolle_offen, dokument_auffaelligkeit | Radar (sa dimension), Erfahrung, Kompass | erfass, lege die Maßnahme an, starte die Probe |
| Administrator | santé du système, changements depuis hier, doublons, droits, invitations | toutes, en lecture ; les siennes : dokument_auffaelligkeit, aufgabe_blockiert | tout, et la Datenhygiene | lade ein, setz das Recht, bereinige |

Un profil sans règle propre (Statistiker) a quand même sa Lage : les horizons, les sept comptes et son livre des ordres ne dépendent pas de la file.

## 6 Comprendre librement : la grammaire de la maison

Reprise de la version 1, inchangée dans son principe. Une phrase se lit en cases (verbe, objet, temps, lieu et client, fonction, condition), les mots viennent des données de la maison et de six listes de langue, la lecture tolère fautes, langues mélangées et dates dans tout ordre, « Verstanden als » montre en pastilles ce qui a été compris et se corrige d'un clic, la conversation se suit (« und am Samstag ? »), les corrections nourrissent le Wörterbuch de la maison tenu par l'Administrator, et une case manquante se nomme au lieu de renvoyer la liste des questions connues. La question du 01.10 (« Wer am von 02.october 2026 ») est le premier cas du corpus.

Ce que la version 2 ajoute : le catalogue du §4 EST la grammaire. Chaque ligne du catalogue est une phrase-type avec ses cases, et le banc rejoue chaque ligne dans six langues et trois tournures. Une phrase du catalogue que la grammaire ne lit pas est un rouge.

## 7 Agir : les ordres, leur exécution, le relais

### 7.1 Le catalogue des ordres

Ce sont les lignes « Aufträge » du §4, pour tous les domaines. Chacune est une chaîne de portes existantes, montrée avant le oui.

### 7.2 Les six règles de l'exécution

1. La Vorschau der Ausführung : la chaîne étape par étape, avec la porte, la garde et la personne concernée, avant tout oui.
2. Jamais un droit de plus que la personne ; trace « über den Assistenten » au Verlauf.
3. Le compte rendu exact : une exécution partielle se dit mot pour mot (« Plan geändert. Bestätigung von Adel offen. Nachricht nicht gesendet : kein Kanal. »), jamais un « Erledigt » qui résume.
4. Réversible là où la porte le permet ; là où elle ne le permet pas (un message parti), Josan le dit et propose le geste qui répare.
5. Le livre des ordres (la liste « Aufträge » devenue Auftragsbuch) : reçu, en cours, attend un oui, fait, échoué avec sa raison ; visible dans la Lage ; Josan vient chercher la personne par la cloche quand un travail est prêt.
6. Les ordres permanents (« jeden Freitag um 15 Uhr : bereite die LN der Woche vor »), s'ils sont accordés (question 3).

### 7.3 Le relais entre profils (« Staffelstab »)

Un ordre qui dépasse le droit ne meurt pas : « Das darf ich für dich nicht. Soll ich die Verwaltung fragen ? » Sur oui, la question part par la cloche dans la Lage du profil compétent, avec les faits réunis ; la réponse ou le geste revient dans le fil de celui qui a demandé. Un seul dossier, vu des deux côtés.

### 7.4 Le Planungsassistent, main de Josan dans la Disposition

#### 7.4.1 Ce qu'il est aujourd'hui, mesuré

Le moteur sait beaucoup : le classement des candidats avec la porte qui interdit (`kandidatenBefund`), sept stratégies d'ordre (Ausgewogen, zuerst die günstigsten Stundensätze, den bestehenden Plan möglichst wenig ändern, zuerst wer sich gemeldet hat, zuerst die erfahrensten Leute, die Arbeit gleichmäßig verteilen, eigene Gewichtung) avec leur historique tracé (`baremWechsel`), la matrice des distances personne-chantier et chantier-chantier avec ses paires manquantes (`fehlendeStrecken`) et son recalcul au changement d'adresse, la simulation sur copie avec ses cinq interdits (aucune notification, aucune Bestätigung remise à zéro, aucune réservation, aucun Planungsfall, rien côté carburant), le coût d'une Schicht en quatre parts (Lohn + Zuschläge, Fahrzeuganteil, Kraftstoff, Verpflegungsmehraufwand) et le partage entre ce qui s'optimise et ce qui se répare (`optimierbareSchichten`, `reparaturenListe`), les cinq axes Plan/Ist (Stunden, Kilometer, Kraftstoff, Anwesenheit, Kosten) où un côté inconnu se dit ignorance et jamais écart, « Woche vorschlagen » en brouillon avec « Übernehmen », « Zurücknehmen », « Ersatz vorschlagen », et « In einem Satz planen » (« Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI »).

Ce que la capture du 07.10 montre : tout ce savoir est rendu en cinq bandeaux de chiffres. « Optimierbar 0 / 37 » avec « 37× Fahrzeuganteil, 37× Unterkunft, 37× Kraftstoff, 24× Lohn + Zuschläge, kein Stundensatz hinterlegt, 1× Arbeitszeit unbekannt, 1× Verpflegungsmehraufwand ». « Unterkunft-Fälle 0, 26× nicht beurteilbar ». « Plan / Ist 0 / 99 gemessen, keine Ist-Zeiten erfasst, 0 / 5 Achsen ». « Simulation aus, Änderungen wirken sofort ». Chaque chiffre est juste et aucun ne dit à qui il s'adresse ni quel geste le fait baisser. Un planificateur qui lit « 0 / 37 » ne sait pas que la Lohn doit saisir vingt-quatre Stundensätze et que lui-même n'y peut rien.

#### 7.4.2 Le principe : chaque chiffre a un responsable, un geste et un ordre

Le Planungsassistent cesse d'être un panneau qui constate pour devenir la main de Josan qui planifie, répare et explique. Il porte le signe et les mots de la couche SMART : « Assistent » sur ses propositions, « Zwilling » sur ses simulations, « Erfahrung » sur ce qu'il tire du passé, « Vorschau » sur ce qu'il voit venir. On voit qu'il est le même Josan.

#### 7.4.3 Les cinq bandeaux, un par un

| Bandeau de la capture | Ce qu'il devient | Le responsable | Le geste sur place | L'ordre à Josan |
|---|---|---|---|---|
| Reihenfolge der Vorschläge « Ausgewogen » | une phrase de métier qui explique le choix en vigueur et depuis quand, et sous chaque candidat la raison en une phrase (« hat sich gemeldet, Nachweis gültig, 12 km, 11 h Ruhe ») ; les exclus avec le motif de la porte | Einsatzleitung | changer la stratégie pour la semaine, tracé | « Bevorzuge diese Woche kurze Wege » ; « Warum Adel und nicht Stefan ? » |
| Feinjustierung | le réglage fin reste derrière son bouton, chaque poids dit ce qu'il change (« ändert nur die Reihenfolge, nie die Sperren ») ; un réglage posé est nommé au Verlauf | Einsatzleitung | ajuster, remettre au défaut | « Zurück auf Ausgewogen » |
| Optimierbar 0 / 37 et ses sept compteurs | une liste de réparations groupées par cause et par responsable : « 24 Personen ohne Stundensatz (Lohn) », « 37 Schichten ohne Fahrzeugmodell (Fuhrpark, Kostenmodell) », « 37 ohne Kraftstoffpreis (Kraftstoff) », « 37 ohne Unterkunft-Regel (Unterkunft) », « 1 Schicht ohne lesbare Arbeitszeit (Einsatzleitung) » ; chaque ligne mène aux personnes ou aux Schichten | la Lohn, le Fuhrpark, Kraftstoff, l'Unterkunft, l'Einsatzleitung | saisir sur la ligne quand le droit le permet, sinon la tâche part au bon profil par le relais | « Zeig mir die 24 ohne Stundensatz » ; « Schick das der Lohn » ; « Was fehlt, damit die Woche optimierbar ist ? » |
| Unterkunft-Fälle 26× nicht beurteilbar | les vingt-six cas groupés par ce qui manque, avec les mots que la Prüfung connaît déjà : Wohnort unbekannt, Adresse der Baustelle unbekannt, Entfernung nicht berechnet, Frais-Regel, Kilometersatz, Verbrauch oder Kraftstoffpreis fehlen ; une colonne « wer » | la Verwaltung (Wohnort), l'Einsatzleitung (adresse du chantier), l'Unterkunft (règle), Kraftstoff (prix) | saisir l'adresse ou la règle sur la ligne ; relancer la Prüfung | « Was fehlt bei den 26 Fällen ? » ; « Prüfe die Unterkunft für Kandel neu » |
| Plan / Ist 0 / 99 gemessen, 0 / 5 Achsen | la phrase dit à qui le vide appartient : les Ist-Zeiten sont aux personnes de « abgerechnet als » et à la Lohn ; les cinq axes disent chacun leur état (gemessen, keine Messung, keine Prognose) ; dès qu'une mesure entre, l'axe s'allume | le Mitarbeiter (Ist melden), la Lohn, Kraftstoff (Belege), le Fuhrpark (km) | demander les Ist aux personnes des Schichten closes | « Fordere die Ist-Zeiten der KW 40 an » ; « Welche Achse ist messbar ? » |
| Simulation aus | la simulation est un mode nommé « Zwilling », avec un bandeau visible tant qu'elle est active et une date de fin ; ce qu'elle ne fera jamais (ses cinq interdits) est écrit dessus ; les variantes se gardent et se comparent | Einsatzleitung, Geschäftsführung | démarrer, comparer deux variantes, garder, quitter | « Was wäre, wenn Adel nächste Woche krank ist ? » ; « Vergleiche die Variante günstig mit wenigste Änderungen » ; « Speichere die Variante » |

#### 7.4.4 La matrice des distances a sa maison

Un écran dans l'onglet Einstellungen : les paires calculées et les paires manquantes, groupées par cause (« 3 Baustellen ohne Adresse », « 26 Mitarbeiter ohne Startadresse »), la saisie de l'adresse sur la ligne, le recalcul automatique au changement d'adresse, et la source de chaque distance (mesure à la main, matrice, route calculée par Kraftstoff ; jamais une distance devinée, jamais zéro pris pour une mesure). Tant qu'une paire manque, le classement se fait sans elle et le dit. Josan répond : « Wie weit ist Adel von Kandel ? », « Wer wohnt am nächsten an Hanau ? », « Welche Strecken sind nicht berechnet ? ».

#### 7.4.5 « Zu tun » regroupé (clause 379)

La liste n'énumère plus une ligne par poste. Elle se groupe par Baustelle et par jour, puis par fonction : « Ludwigshafen, KW 42 : 6 Posten offen (3× 150 SA, 3× SiPO) », avec sur la ligne « Woche vorschlagen für Ludwigshafen » et « Baustelle öffnen ». Les repos trop courts, les Nachweise échus au jour de la Schicht, les absents planifiés et les Schichten sans adresse se groupent de la même façon, par personne ou par chantier. Une ligne dépliée montre les postes un à un.

#### 7.4.6 Il planifie sur ordre

« In einem Satz planen » existe pour une Baustelle, un jour, une heure et des fonctions. Il s'étend à tout ce que la grammaire lit : « Plane Hanau Montag bis Freitag, Nachtschicht, eine SA und zwei SiPO » (une ligne de Baustelle, cinq jours, une Schichtspur, clause 374), « Fülle die offenen Posten der KW 42 », « Dupliziere Kandel Dienstag auf Mittwoch » (clause 375, heures comprises), « Tausche Adel und Stefan am Freitag », « Such einen Ersatz für Karim am Freitag » (la Kette), « Kopiere die Woche 41 auf 42 ». Chaque ordre rend un brouillon marqué, avec la différence par jour et par chantier, la raison par ligne, les trois candidats suivants à portée, « Alle übernehmen » et « Zurücknehmen ». Rien ne s'écrit avant le oui ; ce qui s'écrit passe la porte du plan, jugée sur le jour cible, au nom de « abgerechnet als » (clause 378). Ce qu'il n'a pas pu remplir se dit avec sa cause : « Freitag Nacht, Hanau, 150 SA : niemand mit gültigem Nachweis frei ».

#### 7.4.7 Il prévient dans le plan (Beifahrer)

Pendant qu'on pose un Kasten, la bande dit : repos trop court, pièce qui expire avant la Schicht (Vorschau), Doppelschicht, Schicht incomplète (rouge foncé), logement non réservé pour un chantier éloigné, trajet sans place, véhicule sans protocole, leçon du chantier (Erfahrung). Une phrase, avec « Warum ? », « Erledigen », « Später ».

#### 7.4.8 Il compare avant de décider

Deux variantes côte à côte (coût de la semaine, kilomètres, nuits de logement, personnes déplacées, heures par personne), la barre d'équité (qui a le plus et le moins d'heures ce mois-ci, avant et après), et « Was wäre, wenn » depuis tout nombre du panneau. Les montants non calculés restent non calculés dans la comparaison et ne valent jamais zéro.

#### 7.4.9 Au téléphone et au bureau

Au téléphone, un tiroir depuis le bas, une proposition par carte, accepter d'un pouce, remplacer d'un glissement ; les cinq bandeaux ne s'empilent plus sous le plan, ils sont des lignes de l'onglet Einstellungen. Au bureau, la colonne de droite reste ouverte pendant qu'on regarde le plan et survoler une proposition allume la case. À 2 560 px, la colonne et le plan tiennent côte à côte sans réduire le plan.

### 7.5 Le Prüfassistent, main de Josan dans la paie

#### 7.5.1 Ce qu'il est aujourd'hui, mesuré

Il vit en tête de l'écran du Lohn et alimente la clôture du mois. Il connaît douze anomalies, chacune avec sa gravité : abwesend mit Stunden, doppelte Stunden, Stunden ohne Durchführung, Stunden am Tag zu hoch (au-delà de 14 heures), Vorschuss offen, Zukunft gezählt, Zulage falsch (gravité haute) ; AZK-Abweichung (au-delà de 20 heures), Kraftstoff-Abzug offen, nicht bestätigt, Vertrag überschritten, Zuschlag ungewöhnlich (au-delà de 40 % du brut) (gravité moyenne). Il connaît les Null-Euro-Schichten, les Ausfallschichten, « kein Stundensatz hinterlegt », les mois mixtes bureau et chantier comptés séparément, la simulation du brut contre le mois précédent et la paie prévisible, et « Wie kommt der Betrag zustande ? » pour un montant. Il dit lui-même ses limites : « Nur die Auffälligkeiten, was stimmt, steht hier nicht. Nichts wird automatisch geändert. »

Ce qui lui manque : il ne se demande rien, il parle une ligne par anomalie sans grouper, il ne se souvient pas d'un mois sur l'autre, il ne sait pas à qui une anomalie appartient quand ce n'est pas la Lohn (une Bestätigung manquante est à l'Einsatzleitung et au Mitarbeiter, un Beleg manquant est à Kraftstoff et au Mitarbeiter), et il ne porte aucun signe qui dise qu'il est Josan.

#### 7.5.2 Le principe

Le Prüfassistent devient la main de Josan dans la paie : il dit en phrases ce qui empêche de clore, il groupe, il nomme le responsable, il propose le geste, il exécute sur ordre ce qui se prépare, et il laisse à la Lohn le seul geste qui ne se délègue jamais, la clôture. Il porte le signe « Assistent », « Erfahrung » quand il cite un mois passé, « Vorschau » quand il annonce ce qui bloquera.

#### 7.5.3 Les douze anomalies en phrases, groupées, avec responsable et geste

| Anomalie | La phrase | Le responsable | Le geste | L'ordre à Josan |
|---|---|---|---|---|
| nicht bestaetigt | « 7 Schichten im September sind nicht bestätigt (4 Personen). » | Einsatzleitung, Mitarbeiter | rappeler la Bestätigung | « Erinnere die 4 an die Bestätigung » |
| stunden ohne durchfuehrung | « 3 Schichten haben Stunden ohne Durchführung. » | Einsatzleitung, Mitarbeiter | demander l'Ist ou constater l'absence | « Fordere die Ist-Zeiten an » |
| abwesend mit stunden | « Stefan war am 12.9. abwesend und hat 8 Stunden. » | Einsatzleitung, Verwaltung | trancher : absence ou Schicht | « Zeig mir den 12.9. von Stefan » |
| doppelte stunden | « Adel hat am 3.9. zwei Schichten mit 16 Stunden zusammen. » | Einsatzleitung | corriger le plan | « Öffne den 3.9. im Plan » |
| stunden tag hoch | « 2 Tage über 14 Stunden (Malik 15 h, Ion 16 h). » | Einsatzleitung | vérifier, commenter | « Erklär mir den 20.9. von Ion » |
| zukunft gezaehlt | « 1 Schicht nach heute ist schon gezählt. » | Lohn | retirer du mois | « Nimm die Zukunft aus dem Monat » |
| zulage falsch | « 2 Zulagen passen nicht zur Funktion. » | Lohn, Verwaltung (Stammdaten) | corriger la Zulage ou la fonction | « Zeig die 2 Zulagen » |
| zuschlag ungewoehnlich | « Bei Stefan sind 48 % des Brutto Zuschläge (Grenze 40 %). » | Lohn | vérifier la source des Zuschläge | « Wie kommt Stefans Betrag zustande ? » |
| azk abweichung | « 3 Personen weichen beim AZK um mehr als 20 Stunden ab. » | Lohn, Verwaltung | vérifier le compte | « Zeig die AZK-Abweichungen » |
| vertrag ueberschritten | « 2 Personen liegen über ihrem Vertrag. » | Lohn, Geschäftsführung | décider | « Was sagt der Vertrag von Malik ? » |
| vorschuss offen | « 4 Vorschüsse sind noch offen (1 250 €). » | Lohn | retenir ou reporter, tracé | « Schlag die Einbehaltung vor » |
| kraftstoff abzug offen | « 2 Kraftstoff-Abzüge warten auf Entscheidung (Kraftstoff). » | Kraftstoff, Lohn | décider la retenue (règle du Tankgeld) | « Schick das an Kraftstoff » |

Et les constats qui ne sont pas des anomalies mais des manques : « 24 Personen ohne Stundensatz » (Lohn, saisie guidée sur la ligne, la même liste que le Planungsassistent), « 5 Null-Euro-Schichten » (Lohn, Einsatzleitung), « 3 Ausfallschichten » (lecture), « 6 gemischte Monate, Büro und Baustelle getrennt gerechnet » (lecture, deux Nachweise).

Le groupement vaut comme pour « Zu tun » : par personne (« Stefan : 3 Punkte ») et par cause (« nicht bestätigt : 7 Schichten »), au choix d'un onglet, et une ligne dépliée montre le détail. Les anomalies d'un autre responsable partent chez lui par le relais (§7.3) et reviennent résolues ou non dans le même dossier.

#### 7.5.4 Il se demande

« Prüfe den September. » « Was blockiert den Abschluss ? » « Was blockiert Adel ? » « Welche Ist-Zeiten fehlen ? » « Erkläre mir die Zuschläge von Stefan. » « Wer hat Ist unter Plan ohne Grund ? » « Welche Belege fehlen ? » « Wie viele Überstunden hat das Team Hanau ? » « Was unterscheidet die Büro-Abrechnung ? » « Simuliere den Abschluss ohne die offenen Punkte. » « Was war im August anders ? » « Was wiederholt sich bei diesem Kunden ? »

Et les ordres : « Fordere die fehlenden Ist-Zeiten an. » « Fordere die Tankbelege von Adel und Stefan an. » « Trag den Stundensatz für die 24 ein » (saisie guidée, une personne après l'autre). « Bereite die Nachweise des Monats vor. » « Bereite den Abschluss vor » (tout ce qui se prépare ; le clic « Monat schließen » reste à la Lohn, toujours).

#### 7.5.5 Il parle le premier dans le Lohn (Beifahrer)

En tête de l'écran du Lohn, dès l'ouverture : « Der September ist ohne 5 Punkte nicht abschließbar : 7 unbestätigte Schichten, 3 Schichten ohne Ist, 2 offene Kraftstoff-Abzüge, 24 Personen ohne Stundensatz, 1 Zukunft gezählt. » Puis, à mesure que les points tombent, la phrase se raccourcit jusqu'à « Keine Auffälligkeiten, der Monat kann abgeschlossen werden ». Quand il n'a rien à dire, il se tait.

Et avant que le mois ne commence à bloquer (Vorschau) : le 25 du mois, « 11 Schichten der KW 39 sind noch nicht bestätigt ; der Monat wird am 30. nicht abschließbar sein, wenn sie offen bleiben. »

#### 7.5.6 Il se souvient (Erfahrung)

Les anomalies qui reviennent par personne, par chantier ou par client nourrissent la mémoire d'expérience : « Bei diesem Kunden fehlten in 4 von 6 Monaten die Ist-Zeiten des letzten Tages. » La proposition suit : demander les Ist du dernier jour avant la fin du chantier, et l'ordre est prêt. Une anomalie corrigée de la même façon trois mois de suite propose sa leçon à la Lohn, qui l'écrit ou la refuse.

#### 7.5.7 Il connaît les deux paies

La paie du bureau et celle du terrain sont séparées : deux Nachweise, deux clôtures, deux lectures du Prüfassistent, et un mois mixte dit « getrennt gerechnet, der Gesamtbetrag addiert die beiden Rechnungen, er mittelt keinen Satz ». Le Prüfassistent ne mélange jamais les deux et ne moyenne jamais un taux.

#### 7.5.8 Il explique chaque montant

« Wie kommt der Betrag zustande ? » existe. Il devient la Herkunft (§9) : le Grundlohn, les Zulagen, le Zuschlag en pour cent, les heures et leur source, les retenues, l'heure de lecture, et les trois états. Depuis le montant, « Was wäre, wenn » : sans les heures du 12.9., avec le Stundensatz corrigé. Aucun calcul ne se refait pour être expliqué.

#### 7.5.9 Ce qui ne bouge jamais dans la paie

La clôture est un clic humain de la Lohn. Aucune retenue sans décision tracée. Aucun montant inventé : un Stundensatz absent rend « kein Stundensatz hinterlegt », jamais zéro. La Lohn lit le Lohn ; le QM le lit sans l'écrire (clause 309) ; le Mitarbeiter ne voit que le sien. Le droit du travail et l'argent restent des règles écrites, jamais une statistique.

## 8 L'interconnexion : le dossier de décision comme fil

La phrase fondatrice des sept dimensions (version 1 du 30.09) dit : chaque événement ouvre un dossier de décision qui rassemble ses conséquences dans les autres modules, propose des solutions et permet de suivre leur résolution. La file unique le fait déjà pour vingt-neuf règles ; ce qui manque est que ce dossier soit un OBJET que l'on voit et que l'on parcourt.

1. **Le dossier a une page.** Depuis le Kompass, depuis la bande, depuis « Verbunden », depuis une réponse de Josan : la même page. Elle montre l'événement d'origine (une absence, une échéance, un refus de LN), ses conséquences module par module, la chaîne proposée ou en cours avec l'état de chaque étape, les participants et ce que chacun attend, la condition de clôture, l'historique, la Herkunft de chaque fait.
2. **Le dossier est partagé.** L'Einsatzleiter, la Sakra, le magasin, l'Unterkunft et le LN-Management voient le même dossier, chacun la part qui est à lui, et la progression des autres. Trois tâches différentes ne naissent plus d'un même événement.
3. **Le dossier se ferme sur un fait.** Jamais sur un clic : « Bestätigung von Adel eingegangen », « Rückgabe erfasst », « LN akzeptiert ». La boucle fermée lit cette clôture et mesure le délai.
4. **Josan parle en dossiers.** « Was ist offen zu Kandel ? » rend les dossiers ouverts sur Kandel ; « Was wartet auf mich ? » rend ceux où une étape attend la personne ; « Mach weiter » reprend l'étape suivante.

C'est par le dossier que la Vorschau devient une Kette, que la Kette nourrit le Kompass, que le Kompass mène à « Verbunden », que « Verbunden » mène à l'Erfahrung, et que le Radar lit le tout. Tout est relié parce que tout passe par le même objet.

## 9 Expliquer chaque chiffre : la Herkunft

Tout nombre affiché s'interroge (appui long au téléphone, « Warum ? » au bureau) : le calcul, les sources, l'heure de lecture, les trois états, puis « Was wäre, wenn ». Les nombres de la capture du 07.10 sont les premiers servis. Aucun calcul ne se refait pour être expliqué : l'explication lit ce que le calcul a laissé (`quelleLesen` dans la file unique en est le germe), et une seule composante « Herkunft » la montre partout.

## 10 La frontière des données : décision 56, trois chemins

Inchangé depuis la version 1. Le concept tient sans modèle (grammaire déterministe, Faktenraum, portes). Trois chemins pour l'étage d'après : aucun modèle ; un modèle sur l'appareil dont rien ne sort ; un modèle hébergé dans le compte Cloudflare de la maison avec contrat de traitement validé par le Datenschutzbeauftragter. Dans les trois, le Faktenraum reste le seul qui sait, et un geste passe toujours une porte après un oui.

## 11 Ce qui ne bouge pas

Le droit du profil se juge avant toute lecture et avant tout geste. Trois états partout, jamais un zéro inventé. Une porte par geste, avec sa garde et sa trace. Un oui avant tout ce qui écrit. Réversible là où la porte le permet. Aucune décision automatique sur une personne. Aucune règle de droit ou d'argent déduite d'une statistique. Les menus sont sacrés : rien n'est retiré, la couche s'ajoute. Personne n'atterrit ailleurs qu'hier sans la décision de le propriétaire. La version 1 des sept dimensions reste le socle.

## 12 Ce qui se mesure : « on ressent le SMART » devient un chiffre

1. Le nombre d'écrans qui portent la bande et le bouton, sur les soixante-deux du bureau et les sept onglets du Mitarbeiter : cible, tous.
2. Le nombre de profils qui ont une Lage avec Kompass, horizons et sept comptes : cible, seize.
3. Le nombre d'objets qui ouvrent « Verbunden » : personne, Baustelle, Schicht, LN, véhicule, mois, dossier, document.
4. Le catalogue : nombre de phrases par profil et par langue, part lue par la grammaire, part exécutée sans retouche ; chaque phrase du terrain mal lue devient un cas.
5. La bande : phrases montrées, suivies, reportées, refusées, et son taux de silence.
6. La boucle fermée : ce qui a été évité, mesuré, et ce qui ne l'a pas été.
7. Les sondes d'écran à 375, 1440 et 2560 px, téléphone et bureau, captures avant et après, pour chaque écran touché.

## 13 Les lots, dans l'ordre de construction

A. **La couche visible** : le bouton Josan, la bande « Josan denkt mit » sur tous les écrans (d'abord alimentée par les 29 règles et la Vorschau existante), la marque et les sept mots. C'est le lot qui fait ressentir le SMART dès la première semaine.
B. **La Lage des seize profils** : Kompass pour tous, les trois horizons, les sept comptes, le livre des ordres ; le Mitarbeiter dans Heute.
C. **Le catalogue visible** « Was kann ich dich fragen ? », généré depuis le code, et la grammaire par cases avec son corpus (§4, §6).
D. **Les ordres** : les dix premiers par domaine sur les portes existantes, la Vorschau der Ausführung, le compte rendu exact, « rückgängig », le Auftragsbuch (§7).
E. **« Verbunden »** sur la personne, la Baustelle et la Schicht d'abord, puis le LN, le véhicule, le mois, le dossier (§2.4).
F. **La page du dossier de décision** et le relais entre profils (§8, §7.3).
G. **Le Planungsassistent** : les cinq bandeaux avec responsable, geste et ordre, la maison de la matrice, la simulation « Zwilling », « Zu tun » regroupé, la planification sur ordre, le Beifahrer du plan (§7.4).
H. **Le Prüfassistent** : les douze anomalies en phrases groupées avec responsable, ordres, Beifahrer du Lohn, mémoire, deux paies, Herkunft des montants (§7.5).
I. **La Herkunft** sur les nombres, en commençant par la capture (§9).
J. **Les sept dimensions complétées** : Vorschau étendue au Fuhrpark, au Material, au Lohn et à la capacité ; les cinq Ketten ; l'Audit-Probe pour cinq profils ; l'Erfahrung dans la bande (§3).
K. **La mémoire, la boucle fermée et le Wörterbuch.**
L. **Les ordres permanents et la frontière des données**, selon les décisions.

Chaque lot : bancs à deux étages, Gate Sweep, chaîne, staging, captures, puis les deux mondes. A et B d'abord, parce qu'ils répondent à « on ne ressent pas le smart » ; C et D ensuite, parce qu'ils répondent à « savoir tout ce qu'on peut lui demander » et « il le fait » ; E et F parce qu'ils répondent à « rend tout interconnecté ».

## 14 Les onze questions à le propriétaire

1. La Lage devient-elle l'écran d'arrivée de chaque profil, ou une section en tête de l'écran d'arrivée actuel (règle du n°156) ?
2. Un groupe « SMART » dans le menu, portant la Lage, le Josan-Assistent, les Entscheidungen et l'Audit-Probe ? Ou la couche sans entrée de menu, seulement le bouton et la bande ?
3. Les ordres permanents (« jeden Freitag … ») sont-ils permis, chacun préparant et attendant un oui à chaque fois ?
4. La frontière des données : chemin 1, 2 ou 3 du §10 ?
5. La bande parle-t-elle dès le lot A sur tous les écrans, ou d'abord sur l'accueil, le Wochenplan, le Lohn et l'Akte ?
6. Quels ordres s'exécutent sans oui ? Proposition : aucun de ceux qui écrivent ; seuls les rappels à soi-même et les veilles.
7. Le mot sur la bande : « Josan denkt mit », ou « Hinweis » ?
8. Les sept mots à l'écran restent-ils allemands dans les six langues (Zwilling, Vorschau, Kompass, Kette, Radar, Erfahrung, Assistent), comme des noms propres ? Tranché le 07.10 : traduits dans toutes les langues.
9. Qui tient le Wörterbuch : l'Administrator seul, ou chaque Teamleiter pour son équipe ?
10. « Mach das rückgängig » sur une chaîne dont une étape a prévenu des personnes : défaire le plan et envoyer un second message, ou refuser le retour en arrière ?
11. Un assistant pour chaque profil (clause 383) : un seul Josan avec seize postes (même cerveau, même mémoire de la maison, une face par profil : nom du poste, Lage, catalogue, Kompass, mains ; c'est ce qui rend le relais entre profils possible), ou seize assistants distincts avec chacun son nom, sa personnalité et sa mémoire propre (identité plus forte, mais plus de relais et seize fois le code à tenir) ? Le concept recommande le premier, et propose en plus un nom de métier affiché en grand et un emblème décliné par poste, sans casser le cerveau commun.

## 15 Les onze réponses de le propriétaire (07.10.2026, choix dans la boîte de question, mot pour mot)

| Question | Réponse | Ce que ça change dans le concept |
|---|---|---|
| 1 Lage | « Écran d'arrivée » | Chaque profil ouvre l'app sur sa Lage. La règle du n°156 est levée par cette décision pour cet écran et pour lui seul. |
| 2 Menu SMART | « Groupe SMART dans le menu » | Un groupe nommé SMART en tête du menu : Lage, Josan-Assistent, Entscheidungen, Audit-Probe. Rien n'est retiré ailleurs. |
| 3 Ordres permanents | « Oui, avec un oui à chaque fois » | Le lot I se construit : Josan prépare à l'heure dite et attend le oui avant d'écrire. |
| 4 Frontière des données | « Aucun modèle » | Décision 56 confirmée. Grammaire déterministe, phrases de la maison, rien ne sort nulle part. Le lot J tombe. |
| 5 Bande | « Tous les écrans dès le lot A » | Les 62 écrans du bureau et les 7 onglets du Mitarbeiter portent la bande au premier lot. |
| 6 Sans oui | « Aucun de ceux qui écrivent » | Seuls les rappels à soi-même et les veilles s'exécutent sans oui. |
| 7 Mot | « Josan denkt mit » | Le mot de la bande. |
| 8 Sept mots | « Traduits dans chaque langue » (corrigé par le propriétaire après un premier choix : « non le 8..ca doit etre traduit dans toutes les langues ») | Zwilling, Vorschau, Kompass, Kette, Radar, Erfahrung, Assistent reçoivent chacun six mots, un par langue, dans i18n ; le banc des six langues les tient. |
| 9 Wörterbuch | « L'Administrator seul » | Les corrections sont proposées par tous, acceptées par l'Administrator, avec provenance et date. |
| 10 Rückgängig | « Défaire le plan, envoyer un second message » | Les gestes inverses s'exécutent ; les personnes prévenues reçoivent un message qui dit le retour en arrière, après un oui. |
| 11 Un ou seize | « Un seul Josan, seize postes » | Même cerveau, même mémoire de la maison, une face par profil. Le relais entre profils est confirmé. |
