# ANSCHLUSS · Le Planspiel lit-il toute l'app ? Est-il bien branché, bien réglé ?

Fourche ANSCHLUSS de COORD2, 23.12.2026, 14:08 à 14:36. Questions du Chef (messages 150 à 152) : « le planspiel est-il bien branché ? tout a-t-il été très bien réglé ? lit-il toute l'app ? », « la qualité de l'information qui remonte est très très pauvre ».

Mesuré, pas supposé : la production lue en lecture seule (620 tables, 291 remplies), l'état de la ville **écrit par l'app elle-même en production à 14:00:54**, et une lecture complète rejouée sur une copie locale. Nombres seulement : aucun nom, aucun montant. Rien n'a été changé.

## 1. La réponse en cinq chiffres

1. **Il est branché.** Les 78 pièces de calcul finissent toutes, 24 maisons sur 24 sont lues, 3 516 choses arrivent dans la ville. Il ouvre 63 magasins de l'app et 75 portes ou tables du serveur.
2. **Il ne lit pas toute l'app.** Sur 76 écrans (68 au menu, 8 dans l'app du Mitarbeiter) : **18 bien lus, 35 en partie, 5 pas lus**, 11 vides dans l'app elle-même, 5 fermés exprès (paie, médical), 2 sans objet. En plus, la Projektierung (9 plans de sécurité) n'est pas lue du tout.
3. **L'information est pauvre parce qu'elle se perd en route.** Pour les 121 postes de cette semaine et de la suivante, le point de rendez-vous et l'interlocuteur arrivent à **0 %**, les notes du plan à 25 %. L'app les a, le Planspiel ne les prend pas. **65 pièces sur 144 n'ont aucune chose à montrer.**
4. **Il est réglé, mais il agit peu seul.** 1 081 réglages sur 1 095 ont une valeur ou sont fermés exprès. Mais 104 étapes sur 1 565 (7 %) seulement peuvent se faire sans personne.
5. **Les neuf moteurs calculent tous, mais 4 sur 9 disent une phrase vide**, et aucun ne se voit à l'ouverture (détail : `MOTOREN-VORNE-1223.md`).

## 2. Module par module

« lu » = les valeurs utiles arrivent sur la page. « en partie » = quelque chose arrive, mais au moins un champ utile et rempli se perd. « non lu » = l'app a des lignes, rien n'arrive sur la page. « vide dans l'app » = il n'y a rien à lire.

| Gruppe | Modul de l’app (écrans) | Ce que l’app garde (production) | Le Planspiel le lit ? | Où dans la ville | Ce qui manque |
|---|---|---|---|---|---|
| SMART | Lage (1) | calcul de l’app (1 546 Signale) | lu | Störungen, Administrator, Geschäftsführung | 1 340 Signale sur 1 546 n’ont aucune échéance (« Ohne Frist ») |
| SMART | Entscheidungen (1) | 331 ordres, 256 décisions Unterkunft | lu | Der Zwilling (202 Vorschläge, 31 Hände) | rien d’important |
| SMART | Josan-Assistent (1) | 1 mémoire | **non lu** | nulle part | les textes de conversation restent privés ; la mémoire de l’assistant n’est pas jointe |
| Direction | Zahlen-Cockpit (1) | calcul | en partie | Geschäftsführung (Geld 75, Signale 206) | Qualität 0 objet ; coûts absents (0 facture, 0 dépense dans l’app) |
| Direction | Berichte (Tagesberichte) (1) | 206 thèmes, 2 299 lignes | en partie | LN-Management « Tagesberichte » (13) | ce qui était prévu et ce qui a été fait : 0 % ; titres 52 % |
| Koordination | Koordination, Alle Aufgaben, Meine Aufgaben (3) | 39 tâches | en partie | Kommunikation, signaux | la description (9 sur 39) ; la pièce « Aufgabe offen » est vide |
| Koordination | Ziele (1) | 3 buts | **non lu** | nulle part | titre 0 sur 3, texte 0 sur 3 : le but posé par la direction n’est montré nulle part |
| Koordination | Überwachung, System-Health (2) | calcul, fautes comptées | lu | Störungen, Administrator | – |
| Steuerung | Cockpit, Monat & Statistik (2) | 924 lignes d’heures | lu | Einsatzleitung, Statistiker | – |
| Geld | Kosten & Erlöse, Kosten, Kostenmodell (3) | 0 facture, 0 dépense, 0 modèle | vide dans l’app | Finanzen (79 objets, venus des LN) | rien à lire : à remplir dans l’app |
| Geld | Rentabilität, Kosten-Zuordnung, Wirtschaft (3) | 115 rattachements, 80 taux | en partie | Statistiker (181) | 80 cartes sur 83 disent « auf alle Baustellen verteilen » ; pièces « Im Minus » et « Befund offen » vides |
| Planung | Wochenplan (1) | 739 postes sur 14 semaines | en partie | Einsatzleitung (217), Wochenplan (149), Sakra (120) | rendez-vous 0 %, interlocuteur 0 %, notes 25 %, remarques 0 %, genre de travail 0 %, commande 5 % |
| Planung | Wochen-Übersicht (1) | 14 semaines | lu | Wochenplan, Baustellen | – |
| Planung | Wochenbilanz (1) | 969 constats d’heures, 1 bilan | en partie | Zwilling (valeurs de l’entreprise) | « Stunden in der Bilanz » et « Stunden nachgewiesen » : jamais mesurés |
| Planung | Baustellen-Postfach, Datencenter (2) | 38 messages, 9 fichiers | en partie | Kommunikation, Wochenplan | noms des fichiers 0 % ; messages de groupe de la Dispo (6) non lus |
| Planung | Leistungsnachweise (1) | 55 lignes, 2 demandes, 77 retours | en partie | LN-Management (295) | commande 0 %, nom du fichier 0 %, contrôleur 50 % ; les demandes et les retours réveillent la page sans être lus |
| Planung | Notation & Stellungnahme (1) | 33 notes | **non lu** | nulle part | chargées à chaque lecture, montrées par aucune maison |
| Material | Material, Material-QR (2) | 16 articles, 26 réservations, 90 mouvements | en partie | Material (3 objets, 6 pièces vides sur 7) | 16 articles en 3 cartes ; prix 0 sur 16, stock minimum 1 sur 16 |
| Kraftstoff | Kraftstoff (1) | 9 demandes, 115 tickets rattachés, 33 pièces comptables | en partie | Kraftstoff (68) | station 20 %, détour 10 %, raison du détour 12 %, lignes du ticket 21 à 31 % ; pièces comptables non lues |
| Kommunikation | Team (1) | 23 messages d’équipe, 1 groupe, 11 accusés | **non lu** | nulle part | qui n’a pas encore lu un message urgent (sans le texte) |
| Kommunikation | WhatsApp, Bestätigungen, Durchführung, Abwesenheiten (5) | 493, 515, 105 et 20 lignes | lu | Einsatzleitung, Mitarbeiter, Wochenplan | la note d’exécution (109) : 0 % |
| Kommunikation | Anträge (1) | 58 demandes | en partie | Anträge (13) | qui a décidé, et l’effet sur le plan de la semaine |
| Unterkunft & Fahrten | Unterkunft (1) | 256 décisions, 0 logement, 0 lit | en partie | Unterkunft (77) | raison du besoin (122 lignes) 0 %, raison du retrait 0 % ; aucun logement dans l’app |
| Unterkunft & Fahrten | Fahrgemeinschaft (1) | 0 | vide dans l’app | Fahrgemeinschaft (72, dont 71 « Ohne Fahrt ») | rien à lire |
| Fuhrpark | Auto ↔ Mitarbeiter, Fahrzeuge meines Teams, TÜV & Wartung, Führerscheine (4) | 21 véhicules, 19 attributions, 20 permis | lu | Fuhrpark (31) | – |
| Fuhrpark | Fahrzeugliste, Übergabe-Protokolle, Versicherung, Fahrten je Fahrzeug (4) | 22 protocoles, 33 contrats d’assurance | en partie | Fuhrpark | km 15 %, défauts 20 %, remarques 22 %, état 0 %, clés 0 %, numéro d’assurance 0 %, cotisation 7 % |
| Fuhrpark | ADAC, Ereignisse, Kfz-Kosten, Fahrzeugpostfach (4) | 0 | vide dans l’app | – | rien à lire |
| Personal | Dokumente & Befähigungen, Schulungen (2) | 580 documents, 102 fonctions, 13 formations | en partie | Verwaltung (299) | la carte ne dit pas pour quelle fonction le papier est demandé ; échéance 73 % |
| Personal | Urlaub (1) | 17 comptes de congé | en partie | Anträge, Mitarbeiter | le droit et le reste de congé ne sont sur aucune carte |
| Personal | PSA & Kleidung (1) | 17 lignes, 6 accusés | **non lu** | nulle part | équipement remis ou non avant le poste |
| Personal | Medizinische Unterlagen (1) | – | fermé exprès | – | privé, décision gardée |
| Lohn | Lohn (4 écrans) (4) | – | fermé exprès | – | privé, décision gardée |
| Verwaltung | Stammdaten (1) | 106 personnes, 96 Baustellen | en partie | Mitarbeiter (106), Verwaltung | heures de contrat (59 personnes) 0 % |
| Projekte | Projekte & Nachträge (1) | 4 contrats lus | en partie | Projekte (7), Projektmanager (4) | prix et quantités 100 % ; texte long, numéro d’attribution, donneur d’ordre, mesure 0 % |
| Qualität | QM-Übersicht (1) | calcul | en partie | QM (3 objets, 4 pièces vides sur 6) | presque rien à montrer |
| Qualität | Abweichungen, Audit-Mappe (2) | 0 | vide dans l’app | QM | rien à lire |
| Protokoll | Verlauf (1) | journal de l’app | lu | Der Zwilling, Verlauf | – |
| Protokoll | Dokumentation (1) | 0 | vide dans l’app | – | rien à lire |
| Technik | Speicher, Mein Konto (2) | – | sans objet | – | écrans techniques |
| App du Mitarbeiter | Heute (1) | 42 pointages, 41 avec « vor Ort » | en partie | Mitarbeiter « Heute im Einsatz » | l’heure d’arrivée et de fin du collègue : non lue |
| App du Mitarbeiter | Plan, Tank, Material, Anträge, Profil (5) | les mêmes magasins que le bureau | en partie | les maisons du bureau | les mêmes trous que plus haut |
| App du Mitarbeiter | Stunden (1) | 924 lignes | lu | Mitarbeiter, Statistiker | – |
| App du Mitarbeiter | Chat (1) | 1 197 messages | en partie | Kommunikation (47) | textes privés, seuls les compteurs passent (voulu) |

**Hors menu fixe : Projektierung**, 9 plans de sécurité avec numéro, Strecke, Betriebsstelle, Betra et heures de validité : **non lue**, aucun fichier du Planspiel n'ouvre `state:projektierung_index`.

### Remplis dans l'app, jamais ouverts par le Planspiel
| Magasin ou table | Lignes | Ce que ça apporterait |
|---|---|---|
| `ma_checkin_status` | 42, dont 41 avec l'heure d'arrivée | « vor Ort seit … » : la seule vraie preuve en direct qu'une équipe est arrivée |
| `state:projektierung_index` + 9 plans | 9 | validité du plan de sécurité par poste |
| `state:koordination` → `ziele` | 3 | le but posé par la direction |
| `state:elkontrolle`, `einsatz_kontrollen` | 48 et 19 | la semaine a été contrôlée par l'Einsatzleitung, ou non |
| `psa_quittungen`, `state:psaq` | 6 et 17 | équipement remis |
| `team_alle_nachrichten`, `team_eingaenge` | 23 et 11 | qui n'a pas lu un message urgent (sans le texte) |
| `state:planungsfaelle`, `state:dossiers`, `state:akten` | 5, 5 et 9 | les cas de planification déjà ouverts dans l'app |
| `state:aufgabenerinnerung`, `state:kaskade_journal`, `state:sentinelle` | 38, 23 et 22 | rappels partis, suites d'une suppression |
| `kraftstoff_lexoffice_belege` | 33 | ticket transmis à la comptabilité ou en erreur |
| `vernetzung_folgen` | 437 | quel Ablauf en entraîne un autre |
| `geo_cache` | 93 | 93 lieux déjà placés sur la carte ; le moteur ne connaît que 56 distances |
| `state:warueck`, `state:lnanfragen` | 77 et 2 | réveillent la page, ne sont pas lus (`teile/entschieden.js:9`) |

### Vides dans l'app : ce n'est pas la faute du Planspiel
Factures 0, dépenses 0, prix du matériel 0, modèle de coûts 0, registre des factures 0, logements 0, lits 0, Fahrgemeinschaften 0, frais de véhicule 0, événements de véhicule 0, écarts QM 0. Le moteur des coûts et celui de la faisabilité en souffrent le plus.

## 3. Les 25 pertes qui coûtent le plus au lecteur

`M` = `src/modules/planspiel1215/lesen/innen/modell1222/domaenen/`, `D` = `src/modules/planspielFassung/direkt/`. « Arrive » = part des valeurs différentes de l'app retrouvées sur la page. Les phrases sont des modèles, avec {Platzhalter}.

| # | Ce qui se perd | Rempli dans l'app | Arrive | Où ça se perd | La phrase possible |
|---|---|---|---|---|---|
| 1 | Point de rendez-vous | 372 postes sur 739 | 0 % (semaine en cours et suivante) | `M _w1.js:180-182` ne le prend pas, `:351` ne l'écrit pas | „Treffpunkt {Uhrzeit} Uhr, {Ort}.“ |
| 2 | Interlocuteur sur place | 469 postes sur 739 | 0 % | même endroit | „Ansprechpartner vor Ort: {Name}.“ |
| 3 | Notes du plan (Hinweise) | 435 postes sur 739 | 8 %, 25 % sur deux semaines | même endroit | „Hinweis aus dem Plan: {Text}.“ |
| 4 | Heure d'arrivée réelle | 41 pointages | non lu | aucun lecteur (`D teile/quellen.js:29` ne la demande pas) | „{Name} ist seit {Uhrzeit} Uhr vor Ort, {n} von {m} da.“ |
| 5 | Remarques de l'Einsatzleitung | 114 postes | 0 % | `M _w1.js:180-182` | „Bemerkung: {Text}.“ |
| 6 | Genre de travail | présent dans le plan | 0 % | même endroit | „Arbeit: {Art}, {n} Personen.“ |
| 7 | Numéro de commande, SAP | 372 et 33 postes | 5 % et 0 % | même endroit | „Auftrag {Nr.} des Kunden.“ |
| 8 | Plan de sécurité | 9 plans | 0 % | aucun lecteur | „Sicherungsplan {Nr.}, Strecke {Nr.}, gilt bis {Tag}, {Uhrzeit} Uhr.“ |
| 9 | Heures du contrat de la personne | 59 personnes | 0 % | `M mitarbeiter.js:68-108` | „{x} von {y} Vertragsstunden diese Woche geplant.“ |
| 10 | Pourquoi ce document est demandé | 18 règles par fonction | 0 % | `M verwaltung.js:48` dit seulement « Pflichtdokument » | „Verlangt für {Funktion}, betrifft {n} Schichten. Die Sperre ist aus: nichts wird aufgehalten.“ |
| 11 | Le but de la direction | 3 buts | 0 sur 3 | aucun Bauer ne prend `ziele` | „Ziel: {Titel}, Stand {Stand}, noch {n} Tage.“ |
| 12 | De quoi parle la tâche | 39 tâches | 9 sur 39 | `M kommunikation.js:44` | „Worum es geht: {Text}.“ |
| 13 | Note donnée par le client | 33 | 0 % | lu (`D teile/quellen.js:29`), aucune maison ne la montre | „Note {Note}, Stellungnahme {liegt vor / fehlt}.“ |
| 14 | Raison du besoin de lit | 122 lignes | 0 % | `M unterkunft.js`, aucune ligne ne la prend | „Bett nötig, weil {Grund}.“ |
| 15 | Kilométrage du véhicule | 22 remises | 15 % | `M fuhrpark.js:149` | „{n} km bei der Übergabe am {Tag}.“ |
| 16 | Défauts notés à la remise | 19 remises | 20 % | `M fuhrpark.js:149, 175` | „Mangel notiert am {Tag}: {Text}.“ |
| 17 | État du véhicule et clés remises | 22 et 14 | 0 % | `M fuhrpark.js:149` | „Übergeben mit {n} Schlüsseln, Zustand {Wort}.“ |
| 18 | Assurance | 45 numéros, 33 cotisations | 0 % et 7 % | `M fuhrpark.js:149` | „Versichert bis {Tag}, Vertrag {Nr.}.“ |
| 19 | Station-service | tickets rattachés | 20 % | `M kraftstoff.js:162` | „Getankt bei {Tankstelle} am {Tag}.“ |
| 20 | Détour : km et raison | demandes de carburant | 10 % et 12 % | `M kraftstoff.js:162` | „{n} km Umweg, Grund: {Text}.“ |
| 21 | Lignes du ticket | tickets lus | 21 à 31 % | `M kraftstoff.js:162` | „Auf dem Beleg: {Artikel}, {Menge}.“ |
| 22 | Fichier et contrôleur du Leistungsnachweis | 55 lignes | 0 % et 50 % | `M berichte.js:29` | „{Datei} eingereicht am {Tag}, geprüft von {Name}.“ |
| 23 | Donneur d'ordre, numéro d'attribution, mesure | 4 contrats | 0 % | `D kern/welt.js:54-66`, `M projekte.js:70` | „Vergabe {Nr.}, Maßnahme {Name}.“ |
| 24 | Chaque article du matériel | 16 articles | 3 cartes | `M material.js:234` met tous les articles calmes ensemble | „{Artikel}: {n} im Lager, {m} auf Baustellen.“ |
| 25 | Ce qui était prévu et fait dans la journée | 2 283 lignes | 0 % | la lecture du Tagesbericht ne prend que les titres | „Gestern erledigt: {Text}.“ |

Trois causes communes, à corriger une fois pour toutes les cartes :
- `D form/ding.js:24-30` : une carte ne garde que 14 champs, 6 gestes et 14 liens ; le titre tombe dès qu'il y a un sous-titre.
- `M statistiker.js:24` : 80 cartes sur 83 portent la même phrase « auf alle Baustellen verteilen » ; une seule ligne « 80 Kosten … » suffit.
- Les cinq questions d'une carte (« Was ist geplant, getan, bewiesen, was fehlt, was tun ») restent sans réponse : signaux 60 %, Abläufe 55 %, dossiers 43 %, matériel 40 %, Nachweise 34 %, personnes 27 %. Pour les postes : 5 %.

**À laisser privé, pas des pertes :** motifs d'absence et de refus, textes des messages, téléphones, adresses, paie, médical.

## 4. « Tout a-t-il été très bien réglé ? »

- **1 095 réglages en production** : 784 automatiques (valeur standard), 194 réglés à la main, 103 fermés exprès (paie), **12 sans valeur, 2 jamais mesurés**.
- Les 12 sans valeur : le but global de l'entreprise (l'app propose elle-même 95 %, personne ne l'a accepté), et 11 délais qui veulent dire « le jour même » (d'après `RECHTE-EINSTELLUNGEN-1223.md`, ne pas les changer).
- Pas mesurés : « Stunden nachgewiesen », « Stunden in der Bilanz ». Le moteur 8 (Gelernt) les attend.
- Le frein est ailleurs : **531 Abläufe sur 705 sont plafonnés au niveau 1 par le code**, alors que 540 sont réglés au niveau 4.
- **Ce qui empêche vraiment un moteur de calculer, ce sont des données de base, pas des réglages :**

| Donnée absente | Compte | Moteur freiné |
|---|---|---|
| Adresse des Baustellen, distances | 0 adresse, 56 distances | faisabilité, conséquences, but (trajets estimés) |
| Lits, prix d'une nuit | 0 | faisabilité, coûts |
| Coût au km, consommation | 0 sur 21 | coûts, conséquences |
| Prix du matériel, stock minimum | 0 et 1 sur 16 | coûts, prévision |
| Prix par fonction | 59 postes sur 440 sans prix | coûts |
| Heures de contrat | 48 personnes sans | plan de la semaine |

## 5. Par profil

- Le catalogue de l'app a 16 profils. **La nouvelle ville s'ouvre pour 2 : Geschäftsführung et Administrator.** Les autres profils du bureau attendent (travail de C2-PROFILE13 ; mesuré par C2-KONZEPT-RECHTE : 73 pièces de calcul sur 75 marchent déjà pour eux).
- **L'exemple vu aujourd'hui (Geschäftsführung, Unterkunft « für dich nicht freigegeben ») vient d'un droit absent dans la base, pas du code.** `ansicht.unterkunft` manque à la Geschäftsführung, 8 autres rôles l'ont. Preuve à 21 secondes d'écart : chez l'Administrator 121 postes sur 121 ont une réponse pour le lit, chez la Geschäftsführung 121 sur 121 disent « nicht gelesen ». Correction prête : `W4-unterkunft-gf-PROD.sql`, posée en staging, **pas en production**.
- Un petit défaut de code en plus : `D rechteHaus.js` range ce refus chez la direction comme une panne de lecture. La phrase juste est « für dein Profil nicht freigegeben ».

| Profil | Écrans | Ce que son travail demande et qu'il n'a pas | Cause |
|---|---|---|---|
| Administrator | 69 | rien | – |
| Geschäftsführung | 66 | Unterkunft | droit en base, W4 prêt |
| QM | 54 | Aufgaben, Kosten | droit en base, W5 prêt |
| Teamleiter | 37 | Fahrzeugliste, Dokumente | droit en base, rien de prêt |
| Einsatzleitung | 36 | Leistungsnachweise, Projekte, Kraftstoff, Dokumente | droit en base ; W6 (prêt) ouvre tout sauf Dokumente |
| Verwaltung | 27 | Aufgaben | droit en base |
| Fuhrpark | 26 | Kraftstoff | droit en base |
| Kraftstoff | 26 | Durchführung (preuve du trajet) | droit en base |
| Lohn | 24 | Leistungsnachweise | droit en base |
| Statistiker | 20 | Leistungsnachweise, Kraftstoff | droit en base |
| Fahrgemeinschaft | 19 | Bestätigungen | droit en base |
| LN-Management | 18 | Durchführung, Bestätigungen | droit en base |
| Unterkunft | 17 | Bestätigungen | droit en base |
| Material | 16 | Durchführung | droit en base |
| Projektmanager | 16 | Leistungsnachweise, Durchführung | droit en base |

La troisième colonne est ma lecture du métier, pas une mesure : sauf W4, c'est au coordinateur de trancher. Sakra et Mitarbeiter n'ouvrent pas le Planspiel.

## 6. Les pièces vides (65 sur 144)

47 de ces 65 pièces montrent pourtant des Abläufe et des Fenster, mais aucune chose réelle. Les plus gênantes : Teamleiter 4 pièces sur 4, Material 6 sur 7, Baustellen 5 sur 8, Projekte 5 sur 7, QM 4 sur 6, Projektmanager 4 sur 5, Finanzen 5 sur 7, Anträge 2 sur 5. Une pièce vide doit dire pourquoi (« heute nichts offen » ou « in der App nichts eingetragen ») et ce qui la remplirait.

## 7. Les travaux, par gain pour le lecteur, un par fenêtre

| Nr. | Travail | Fichiers | Preuve attendue |
|---|---|---|---|
| A1 | **Carte de poste complète** : rendez-vous, interlocuteur (nom), notes, remarques, genre de travail, commande | `M _w1.js:180-182, 351` ; `D form/ding.js:24-30` ; page `teile/klar.js` | sur les 121 postes : 23 rendez-vous sur 23, 4 interlocuteurs sur 4, 88 notes sur 88 |
| A2 | **« Vor Ort » en direct** : lire `ma_checkin_status` | `D teile/quellen.js`, `D arbeiter/leseRufe.gen.js`, `M _w1.js`, `M mitarbeiter.js` | 41 arrivées sur 41 lues ; une arrivée au banc se voit sans recharger |
| A3 | **Neuf moteurs devant, avec leur chiffre** | déjà découpé dans `MOTOREN-VORNE-1223.md`, section 4 | 9 résultats à l'ouverture, 0 phrase vide sans raison |
| A4 | **Projektierung et buts de la direction** : deux sources non lues | `D teile/quellen.js`, `M projekte.js`, `M chefin.js` | 9 plans sur 9 avec validité, 3 buts sur 3 |
| A5 | **Carte de personne et carte de document** : heures planifiées contre contrat, « verlangt für … » | `M mitarbeiter.js:68-108`, `M verwaltung.js:40-48` | réponses vides : personnes 27 % → moins de 5 %, documents 34 % → moins de 5 % ; aucun « bloqué » quand la Sperre est éteinte |
| A6 | **Carte de véhicule et carburant** : km, défauts, clés, assurance, station, détour | `M fuhrpark.js:149, 175, 178, 203`, `M kraftstoff.js:162` | chaque champ rempli dans l'app est sur la carte, compté champ par champ |
| A7 | **Unterkunft, Material, Leistungsnachweis, Notation** | `M unterkunft.js`, `M material.js:202-234`, `M berichte.js:29`, `M qm.js` | 16 articles sur 16, 122 raisons sur 122, 33 notes sur 33 |
| A8 | **Une cause, une ligne** : 80 cartes de coûts identiques, 1 340 signaux sans échéance | `M statistiker.js:24`, `M signale.js` | 80 cartes → 1 ligne qui s'ouvre ; chaque signal a une échéance ou dit pourquoi non |
| A9 | **Les 65 pièces vides** disent pourquoi et quoi faire | `D form/haeuser.js:58-68`, `D form/hausListe.js` | 0 pièce vide sans raison, joué pour 2 profils |
| A10 | **Refus de droit ≠ panne** | `D rechteHaus.js` | la phrase juste chez la Geschäftsführung |

À COORD2, sans nouvelle fenêtre : poser W4 (droit Unterkunft) ; décider de la clé `fix:ersatz_echte_personen_1222` (deux moteurs l'attendent) ; plafonds des Abläufe → C2-STUFE4 ; données de base → C2-EINSTELLEN et la liste Excel ; autres profils → C2-PROFILE13.

## 8. Pour le compte 4 (l'app hors Planspiel)

1. Les données de base vides : adresses des Baustellen, logements et lits, coût au km, prix du matériel, heures de contrat. Un écran « Was fehlt » avec la case à remplir, par profil.
2. Les écrans vides (11) : dire « noch nichts eingetragen » et proposer le premier geste, au lieu d'un tableau vide.
3. Mesurer « Stunden nachgewiesen » et « Stunden in der Bilanz ».
4. Les mêmes informations dans les listes de l'app : rendez-vous, interlocuteur, note, défaut du véhicule, station, document manquant, avec le plus grave d'abord (`INFO-STANDARD.md`).

## 9. Comment c'est mesuré, et les limites

- « Arrive » compare les valeurs de l'app au texte que la page reçoit, sur une copie de 12:16 contre la page de 14:00. Un nombre court peut tomber juste par hasard : ces champs-là ne sont pas comptés ici. Un champ arrivé peut encore être mal placé sur l'écran : ce n'est pas mesuré ici.
- Le classement « en partie » est le mien, à partir de ces comptes.
- Pas mesuré : l'écran ouvert dans un navigateur, et les profils autres que Geschäftsführung et Administrator dans la nouvelle ville.
- **Corrigé par rapport à mon premier état (14:19) :** 1 081 réglages, pas 1 080. Et la direction a bien posé 3 buts dans l'app : ils ne sont simplement pas lus.
