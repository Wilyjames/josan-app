# Wily : ordre × profil × effet relu, Mitarbeiter et Teamleiter (S5, 25.12.2026)

Le bureau est chez S2, avec le même essai. Monde inventé, app construite, vraie base d'essai locale, aucune IA. « Exécuté et relu » : la phrase est tapée, la carte s'ouvre, un appui sur « Ja », la base est relue avant et après, puis « Rückgängig » est appuyé quand la carte le propose.

| Profil | Exécutés et relus | Répondus | Autre service nommé | **Restants** |
|---|---|---|---|---|
| Mitarbeiter (60 phrases) | 59 | 1 | 0 | **0** |
| Teamleiter (119 phrases) | 60 | 7 | 52 | **0** |

- Joué à 390 et à 1440 pour les deux profils.
- Première série : 2 restants chez le Teamleiter, réparés puis rejoués. `ln-a2` : « KW 52 » tapé après une carte partait vers une vieille phrase ; il va maintenant à la carte ouverte. `qm-a5` : Wily disait « noch keiner erfasst » alors que ce profil ne lit que ses propres entrées ; il le dit et propose de le donner au Qualitätsmanagement.
- Code : `c4/wily-suite-1224` @ b7200c87b6fb8ba76e06e6f059fda37284f10516. La grande série a tourné sur c38da474e30 ; ce qui a changé depuis a été rejoué à part.
- Rejouer : `node scripts/josan-handeln-1223/bis-zum-ende.mjs --drole mitarbeiter|teamleiter --breite 390|1440 --saetze …/bis-zum-ende-ma-1225.json|bis-zum-ende-tl-1225.json`.

Pas joué : l'envoi réel d'un Leistungsnachweis par e-mail (le banc n'a pas d'envoi) ; la production ; un vrai téléphone.
Réparé après coup (rejoué dans l'app) : la carte du Teamleiter ne promet plus une « Funktion » qu'il n'a pas le droit d'écrire, elle dit que la Verwaltung l'inscrit. Et après un « Rückgängig » du Mitarbeiter, Wily n'annonce plus « wartet auf Netz » à tort.

Corrigé à 12:25 : la cloche qui « reste au bureau » (403) venait de mon banc, qui ne prenait pas deux réglages de la production (`notifications` = tables, `notifications:kv` = aus). Vu par MA-3, rejoué ici avec ces réglages : aucun refus, **pas de migration**. Le banc les a maintenant. Les 60 phrases du Mitarbeiter rejouées ainsi : 59 exécutées, 1 réponse.

Trouvé avec ces réglages et réparé : un message à un collègue qui n'est sur aucun chantier avec moi partait dans un chat qu'il ne voit pas, et Wily disait « erledigt ». Maintenant Wily le dit et propose de passer par le bureau. « Ich nehme den Tausch mit Arvid an » garde le nom. « Ist mein Krankenschein angekommen? » est juste aussitôt après l'envoi.

## Les 11 phrases « à côté » de Z0 (A-COTE-161, partie S5) : 11 sur 11
Rejouées dans l'app. Handlampen, Batterien, commandes en cours, 50 Warnleuchten, remplacement du Rottenwarngerät, deux pleins le même jour, Kombi 3 + Kombi 4 : la bonne réponse. Voiture + « sag allen Bescheid » : toute la voiture, pas les 24. Urlaub ja / nein, devis + rappel, machine à laver + rappel : les deux demandes ont leur suite. Pour Piet il n'y a pas de demande d'Urlaub dans le monde d'essai, et Elif n'a pas de liste de tâches : Wily le dit, et propose un message à Elif.

## Trouvé au bureau en rejouant les 86 ordres (master, 1440)
La garde des cartes arrêtait à tort « Plane … vom … bis … », « Kopiere … auf … », Nachtrag, Audit-Probe et Meldung an den Auftraggeber (« finde ich … nicht wieder »). Réparé et rejoué : Kopieren, Nachtrag, Audit-Probe, Meldung et Kundentermin s'exécutent. La série des 86 : 55 exécutés avec retour, 6 exécutés sans retour, 3 qui ouvrent l'écran, 22 qui répondent ou disent ce qui manque. Les Nachtrag, Audit-Probe et Meldung ont été rejoués après cette série.

## « Erledigt », mais personne ne le lit (demande de COORD, 25.12. 12:24) : 5 fautes, 5 réparées
Méthode : une personne écrit par Wily, puis le DESTINATAIRE ouvre son propre appareil, et la base est relue (`scripts/josan-handeln-1223/wer-sieht-es-1225.mjs`).
1. « Schreib meinem Team … » partait dans l'ancien chat par jour, qu'aucun écran n'ouvre. Maintenant : le chat du chantier et de la semaine. Vu sur le téléphone d'Alba.
2. « Schreib der Disposition … » arrivait sans cloche ; à la main, la cloche sonne. Maintenant elle sonne chez l'Einsatzleitung.
3. Le bureau écrit à une personne sans compte actif (jamais inscrite, ou sortie) : le serveur donnait la nouvelle à la Verwaltung et Wily disait « durchgeführt ». Maintenant la carte le dit avant le « Ja », rien ne part à cette personne, et le numéro est donné s'il est connu. Pareil pour l'équipe, « Plan senden », l'Absage et toute carte qui promet « bekommt eine Nachricht ».
4. Un Mitarbeiter ne pouvait pas écrire à une Abteilung (« Schreib dem LN-Management … » : refusé ; « Frag die Lohnbuchhaltung … » : arrivait ailleurs). Maintenant : le chat de cette Abteilung. Vu chez LN-Management et Lohn.
5. Au bureau, « Schreib der Lohnbuchhaltung: … » n'était pas compris, et « Informiere die Verwaltung: Enno zieht um » devenait « changer l'adresse ». Maintenant le texte part tel quel.
La règle du compte est celle de l'envoi, lue au serveur sans rien écrire ; pas de migration. Pas joué en production ni sur un vrai téléphone.

## Mitarbeiter

**59 exécutés et relus · 1 répondus (question ou calcul : rien à écrire) · 0 refusés avec le nom du service (pas le travail de ce profil) · 0 restants.**

Le même jeu à 1440 : 59 exécutés, rien de différent.

| Ordre | Phrase | Carte | Effet relu en base (390) | Annulation | 1440 |
|---|---|---|---|---|---|
| ma_ja | Bestätige meine Schicht am Montag | Schicht bestätigen | state:conf .28.12-03.01.27_enno sandmark: null → "2026-12-25T08:17:45.799Z" | pas de retour (dit) | oui |
| ma_unsicher | Ich weiß noch nicht, ob ich am Dienstag kann | Noch unsicher | state:conf .28.12-03.01.27_enno sandmark: "2026-12-25T08:17:45.799Z" → null | annulé, trace gardée | oui |
| ma_absage | Ich lehne die Schicht am Donnerstag ab, weil ich zum Arzt muss | Schicht absagen | state:msgs +[bday-enno-sandmark-2026] {"id":"bday-enno-sandmark-2026","rd":false,"rm":false,"ts":"2… | revenu | oui |
| ma_doch | Ich komme am Donnerstag doch | Doch kommen | state:msgs +[josan-1798186679098-zrqu9c5p] {"id":"josan-1798186679098-zrqu9c5p","rd":false,"rm":tru… | pas de retour (dit) | oui |
| ma_spaeter | Ich komme heute 30 Minuten später | Verspätung melden | state:msgs +[josan-1798186681362-9ffpx2ss] {"id":"josan-1798186681362-9ffpx2ss","rd":false,"rm":tru… | pas de retour (dit) | oui |
| ma_vorort | Ich bin vor Ort | Vor Ort melden | state:anwesen .21.12-27.12.26_0_4_0: null → {"st":"vorort","ts":"2026-12-25T08:18:05.036Z","name":"… | pas de retour (dit) | oui |
| ma_team | Alle sind da | Team melden | state:anwesen .21.12-27.12.26_0_4_1: null → {"st":"anwesend","ts":"2026-12-25T08:18:07.911Z","name"… | pas de retour (dit) | oui |
| ma_kollege_fehlt | Alba Testmann fehlt heute | Kollege fehlt | state:anwesen .21.12-27.12.26_0_4_1.st: "anwesend" → "abwesend" | annulé, trace gardée | oui |
| ma_leute | Wir brauchen morgen noch einen Mann | Leute anfragen | state:msgs +[josan-1798186700459-24gekhme] {"id":"josan-1798186700459-24gekhme","rd":false,"rm":tru… | pas de retour (dit) | oui |
| ma_buch | Schreib ins Bautagebuch: Absperrung aufgebaut, Zug langsam | Bautagebuch | TABLE bautagebuch_eintraege 0→1 | pas de retour (dit) | oui |
| ma_problem | Problem auf der Baustelle: Die Absperrung ist umgefallen | Problem melden | state:msgs +[josan-1798186706136-66i9ao4a] {"id":"josan-1798186706136-66i9ao4a","rd":false,"rm":tru… | pas de retour (dit) | oui |
| ma_abweichung | Melde eine Abweichung: Der Kunde war nicht da | Abweichung melden | state:nichtkonformitaeten +[NK-20261225-0001~8a540e8a] {"id":"NK-20261225-0001~8a540e8a","sid":"e1-… | annulé, trace gardée | oui |
| ma_feierabend | Feierabend melden |  | state:anwesen .21.12-27.12.26_0_4_0.st: "vorort" → "feierabend" | pas de retour (dit) | oui |
| ma_ist | Ich habe heute von 7 bis 15:30 Uhr gearbeitet | Ist-Zeiten melden | state:ist .21.12-27.12.26_0_4_0: null → {"st":"offen","ts":"2026-12-25T08:18:38.439Z","bis":"15:30"… | annulé, trace gardée | oui |
| ma_zeit_falsch | Meine Stunden vom Montag sind falsch, es waren 9 Stunden | Stunden reklamieren | state:antraege +[ajosan-1798186723534-tl5s1vrd] {"id":"ajosan-1798186723534-tl5s1vrd","bis":"2026-1… | pas de retour (dit) | oui |
| ma_tag_fehlt | Am 19.12. habe ich 8 Stunden in Übungstal gearbeitet, der Tag fehlt | Fehlenden Tag nachmelden | state:antraege +[ajosan-1798186726300-gb21ws0n] {"id":"ajosan-1798186726300-gb21ws0n","bis":"2026-1… | pas de retour (dit) | oui |
| ma_krank | Ich bin morgen krank | Krank melden | state:antraege +[ajosan-1798186728931-k6tv6i2a] {"id":"ajosan-1798186728931-k6tv6i2a","bis":"2026-1… | pas de retour (dit) | oui |
| ma_schein | Ich möchte meinen Krankenschein schicken | Krankenschein senden | state:antraege [ajosan-1798186728931-k6tv6i2a].fname: null → "uebung.pdf" ; [ajosan-1798186728931-k… | pas de retour (dit) | oui |
| ma_unfall | Melde einen Arbeitsunfall: Schnitt an der Hand, Erste Hilfe gemacht, ich kann w… | Arbeitsunfall melden | TABLE arbeitsunfaelle 0→1 | pas de retour (dit) | oui |
| ma_urlaub | Ich möchte Urlaub vom 11.1. bis 15.1. | Urlaub beantragen | state:antraege +[ajosan-1798186739575-bpfcx1e3] {"id":"ajosan-1798186739575-bpfcx1e3","art":"Urlaub… | annulé, trace gardée | oui |
| ma_antrag_weg | Storniere meinen Urlaub vom 8.2. | Antrag zurückziehen | state:antraege [ma-url].status: "eingereicht" → "storniert" ; [ma-url].zurueckGrund: null → "Über W… | pas de retour (dit) | oui |
| ma_vorschuss | Ich brauche einen Vorschuss von 200 Euro | Vorschuss beantragen | state:sonstige_antraege +.antraege[josan-1798186747538-ee2d74pp] {"id":"josan-1798186747538-ee2d74p… | pas de retour (dit) | oui |
| ma_anliegen | Mein Anliegen: Ich brauche einen neuen Spind | Anliegen senden | state:antraege +[ajosan-1798186750138-xcudpzj0] {"id":"ajosan-1798186750138-xcudpzj0","typ":"sonsti… | annulé, trace gardée | oui |
| ma_frage | Frag das Büro: Wann kommt die neue Jacke? | Frage an das Büro | state:antraege +[ajosan-1798186754854-oxlp261t] {"id":"ajosan-1798186754854-oxlp261t","typ":"sonsti… | annulé, trace gardée | oui |
| ma_tausch | Ich möchte die Schicht am Mittwoch mit Arvid Brachfeld tauschen, weil ich einen… | Schicht tauschen | state:sonstige_antraege +.antraege[josan-1798186761061-c96ed04t] {"id":"josan-1798186761061-c96ed04… | annulé, trace gardée | oui |
| ma_tausch_ja | Ich nehme den Tausch mit Arvid an | Tausch annehmen | state:sonstige_antraege .antraege[ma-ts-1].status: "kollege" → "beantragt" ; .antraege[ma-ts-1].kol… | pas de retour (dit) | oui |
| ma_tausch_nein | Ich lehne den Tausch mit Sverre ab, weil ich da schon frei habe | Tausch ablehnen | state:sonstige_antraege .antraege[ma-ts-2].status: "kollege" → "abgelehnt" ; .antraege[ma-ts-2].kol… | pas de retour (dit) | oui |
| ma_fahrt_ja | Ich fahre mit | Mitfahrt bestätigen | state:fahrgemeinschaften .fahrgemeinschaften[pa-fg-A4].empfangen: null → {"enno-sandmark":"2026-12-… | annulé, trace gardée | oui |
| ma_fahrt_nein | Ich fahre nicht mit, ich komme mit dem Zug | Mitfahrt absagen | state:fahrgemeinschaften .fahrgemeinschaften[pa-fg-A4].status: "Bestätigt" → "Problem" ; .fahrgemei… | pas de retour (dit) | oui |
| ma_fahrt_problem | Der Fahrer ist nicht gekommen | Problem mit der Fahrt | state:fahrgemeinschaft_probleme +.probleme[c3f48f24-4364-45b8-9d7b-256dfed67f51] {"id":"c3f48f24-43… | pas de retour (dit) | oui |
| ma_tankgeld | Ich brauche Tankgeld für Montag nach Bahnhofstraße 1, 12345 Musterstadt | Tankgeld anfragen | state:fuelreq +.anfragen[9070f62e-cebb-4071-adf7-807a3c8178ca] {"id":"9070f62e-cebb-4071-adf7-807a3… | annulé, trace gardée | oui |
| ma_tank_zurueck | Zieh meine Tankanfrage zurück | Tankanfrage zurückziehen | state:fuelreq .anfragen[pa-kf-1].status: "eingereicht" → "abgelehnt" ; .anfragen[pa-kf-1].zurueckge… | pas de retour (dit) | oui |
| ma_tank_notfall | Ich habe ohne Anfrage getankt, 50 Euro, 30 Liter, der Tank war leer | Notfall-Tankung melden | state:fileindex .1: null → "file-josan-1798186795830-qyefp2rq-0" | pas de retour (dit) | oui |
| ma_beleg | Lade meinen Tankbeleg vom 22.12. hoch: 50 Euro | Tankbeleg senden | state:fileindex .2: null → "j9od667" | pas de retour (dit) | oui |
| ma_beleg_verloren | Ich habe den Tankbeleg vom 21.12. verloren | Tankbeleg verloren | state:fuelreq .anfragen[ma-kf-22].belegVerlustGemeldet: null → {"am":"2026-12-25T08:20:06.571Z","gr… | pas de retour (dit) | oui |
| ma_material | Melde Material als nicht erhalten: Handschuhe | Material nicht erhalten | state:material +.nichtErhalten[a5671b21-88bd-4e5c-a952-f098a6895c20] {"id":"a5671b21-88bd-4e5c-a952… | annulé, trace gardée | oui |
| ma_material_zurueck | Ich gebe das Funkgerät zurück | Material zurückgeben | state:fileindex .3: null → "file-josan-1798186814309-frcbjn9j-0" | pas de retour (dit) | oui |
| ma_material_verlust | Ich habe die Handlampe verloren, sie ist ins Gleis gefallen | Material verloren | state:material +.audit[d4fe5e5e-e356-4b52-8762-f3d0192c8c6b] {"id":"d4fe5e5e-e356-4b52-8762-f3d0192… | pas de retour (dit) | oui |
| ma_uebergabe_teil | Ich habe nur 2 Stirnlampen bekommen | Übergabe teilweise annehmen | state:material +.audit[55e8d835-b24c-4030-bc02-57b59d1355c7] {"id":"55e8d835-b24c-4030-bc02-57b59d1… | pas de retour (dit) | oui |
| ma_uebergabe_nein | Ich lehne das Material Signalhorn ab, weil es kaputt ist | Übergabe ablehnen | state:material +.audit[55a1fd37-d557-401e-8cee-2aacf5e94ffa] {"id":"55a1fd37-d557-401e-8cee-2aacf5e… | pas de retour (dit) | oui |
| ma_uebergabe_ja | Ich nehme das Material an | Material annehmen | state:material +.audit[17195629-1876-4631-b9b3-d7541fb395c5] {"id":"17195629-1876-4631-b9b3-d7541fb… | pas de retour (dit) | oui |
| ma_nachricht | Schreib der Disposition: Ich stehe im Stau | Nachricht an das Büro | state:msgs +[josan-1798186831538-0s8928gq] {"id":"josan-1798186831538-0s8928gq","rd":false,"rm":tru… | pas de retour (dit) | oui |
| ma_kollege | Schreib Falk: Bring bitte den Schlüssel mit | Nachricht an einen Kollegen | chat:konv:d_s_21-12-27-12-26_b0_t4_enno-sandmark__falk-demowski : null → {"messages":[{"id":"c-josa… | pas de retour (dit) | oui |
| ma_team_schreiben | Schreib meinem Team: Treffpunkt ist heute am Tor 2 | Nachricht an dein Team | state:chatindex .1: null → "s_21-12-27-12-26_b0_t4" | pas de retour (dit) | oui |
| ma_panne | Am Auto ist ein Schaden: Der Spiegel ist ab | Fahrzeug melden | state:fuhrpark +.ereignisse[fs-f1d484999377490c9f5427d7ad0c656b] {"id":"fs-f1d484999377490c9f5427d7… | pas de retour (dit) | oui |
| ma_auto | Ich brauche morgen ein Auto | Fahrzeug anfragen | state:fuhrpark .dokumente: null → [] ; .protokolle: null → [] ; .fahrzeugAnfragen: null → [{"id":"c… | pas de retour (dit) | oui |
| ma_unterkunft | In der Unterkunft gibt es ein Problem: Die Heizung ist kalt | Unterkunft melden | state:unterkunft_probleme +.probleme[c91a1543-da1a-4385-9ba2-92b882442b8b] {"id":"c91a1543-da1a-438… | pas de retour (dit) | oui |
| ma_daten | Meine neue Telefonnummer ist 0151 0000000 | Meine Daten ändern | app:stammdaten .mitarbeiter[enno-sandmark].tel: "49000000001" → "491510000000" | revenu | oui |
| ma_adresse | Meine neue Adresse ist Musterstraße 5, 12345 Musterstadt | Meine Daten ändern | app:stammdaten .mitarbeiter[enno-sandmark].start: "Musterweg 5, Flörsheim-Dalsheim" → "Musterstraße… | revenu | oui |
| ma_verf_ja | Ich kann am Samstag arbeiten | Verfügbar | state:verf .enno-sandmark: null → {"2026-12-26":"plus"} | annulé, trace gardée | oui |
| ma_verf_nein | Ich bin am Sonntag nicht verfügbar | Nicht verfügbar | state:verf .enno-sandmark.2026-12-27: null → "nein" | revenu | oui |
| ma_psa | Ich habe meine PSA bekommen | PSA bestätigen | state:psaq .21.12-27.12.26_0_4_0: null → {"ts":"2026-12-25T08:21:11.700Z","name":"Enno Sandmark"} | revenu | oui |
| ma_aushang | Ich habe den Aushang gelesen | Aushang bestätigen | state:anschlag_lesungen : null → {"ma-aushang":{"enno-sandmark":{"wann":"2026-12-25T08:21:18.370Z",… | annulé, trace gardée | oui |
| ma_aufgabe | Meine Aufgabe ist erledigt | Als erledigt melden | TABLE notifications 2→2 | pas de retour (dit) | oui |
| ma_abend | Sag mir jeden Abend, wo ich morgen arbeite | Jeden Abend Bescheid geben | TABLE smart_dauerauftraege 0→1 | pas de retour (dit) | oui |
| ma_abend_aus | Beende die tägliche Nachricht | Tägliche Nachricht beenden | TABLE smart_dauerauftraege 1→1 | pas de retour (dit) | oui |
| ma_ruhe | Nicht stören bis morgen | Nicht stören | TABLE ma_nicht_stoeren 0→1 | annulé, trace gardée | oui |
| ma_ruhe_aus | Schalte die Benachrichtigungen ein | Benachrichtigungen einschalten | TABLE ma_nicht_stoeren 1→1 | annulé, trace gardée | oui |
| ma_gelesen | Alle Meldungen gelesen | Glocke leeren | TABLE notification_quittungen 2→3 | pas de retour (dit) | oui |

Répondus : `ma_schein_da` Ist mein Krankenschein angekommen?

**Restants : aucun.**

## Teamleiter

**60 exécutés et relus · 7 répondus (question ou calcul : rien à écrire) · 52 refusés avec le nom du service (pas le travail de ce profil) · 0 restants.**

Le même jeu à 390 : 60 exécutés, rien de différent.

| Ordre | Phrase | Carte | Effet relu en base (1440) | Annulation | 390 |
|---|---|---|---|---|---|
| tl-leuten | sag meinen leuten treffpunkt ist halb sechs ⏎ Musterstadt Gbf | Nachricht senden | state:notifv2 ungelesen für mich: 0 → 1 | revenu | oui |
| tl-truppe | schreib der truppe in testdorf wir fangen später an | Schick dem Team von Testdorf BÜ am 25.12.2026 eine Nachrich… | message parti (cloche) | revenu | oui |
| tl-person | nachricht an falk bitte schlüssel mitbringen | nachricht an Falk Demowski bitte schlüssel mitbringen Nachr… | message parti (cloche) | revenu | oui |
| tl-fragen | frag jaro ob er am sonntag arbeiten kann | frag Jaro Erfunden ob er am sonntag arbeiten kann Nachricht… | message parti (cloche) | revenu | oui |
| tl-erinnern | erinner alle die noch nicht zugesagt haben | Erinnern | message parti (cloche) | revenu | oui |
| tl-erinnern1 | erinner falk an seine bestätigung | Erinnern | message parti (cloche) | revenu | oui |
| tl-stups | stups die leute nochmal an wegen bestätigung | Erinnern | message parti (cloche) | revenu | oui |
| tl-krank | trag kira ab morgen krank ein | trag Kira Vorlage ab morgen krank ein Krankmeldung eintragen | TABLE notifications 0→1 | annulé, trace gardée | oui |
| tl-komplett | wir sind komplett auf der baustelle | Andere Abteilung fragen | TABLE notifications 1→2 | annulé, trace gardée | oui |
| tl-fehlt | arvid fehlt der rest ist da | Arvid Brachfeld fehlt der rest ist da Andere Abteilung frag… | TABLE notifications 2→3 | annulé, trace gardée | oui |
| tl-leute | mir fehlen zwei mann für morgen ⏎ Übungstal Tunnel | Aufgabe zuweisen | state:koordination +.todos[81545eba-ad49-4433-ab77-8b8f4c55c6cd] {"id":"81545eba-ad49-4433-ab77-8b8… | revenu | oui |
| tl-einsatz | schreib der einsatzleitung der bauleiter will länger machen | Aufgabe zuweisen | state:koordination +.todos[c01e74dc-48de-451e-b261-c77b55ba87f6] {"id":"c01e74dc-48de-451e-b261-c77… | revenu | oui |
| tl-lager | aufgabe fürs lager sechs lampen richten bis freitag | Aufgabe zuweisen | state:koordination +.todos[cf1298e7-8051-431b-a221-2e1b9d1a4e73] {"id":"cf1298e7-8051-431b-a221-2e1… | revenu | oui |
| tl-bus | bus 5 hat einen kratzer an der tür | Aufgabe zuweisen | state:koordination +.todos[57378ca3-5a9e-4807-bb68-6727868bf911] {"id":"57378ca3-5a9e-4807-bb68-672… | revenu | oui |
| tl-ichkrank | ich bin krank ab morgen | Andere Abteilung fragen | TABLE notifications 3→4 | annulé, trace gardée | oui |
| tl-lagerfrag | kann das lager uns was bringen frag mal | Andere Abteilung fragen | TABLE notifications 4→5 | annulé, trace gardée | oui |
| tl-verschieb | Verschieb die Aufgabe „Schlüssel zählen“ auf Montag | Aufgabe verschieben | state:koordination .todos[s2-ende-0].deadline: null → "2026-12-28" ; .todos[s2-ende-0].beschreibung… | annulé, trace gardée | oui |
| tl-mangel | trag einen mangel ein kabel liegt offen | Aufgabe zuweisen | state:koordination +.todos[9c53245a-7984-4fb8-a590-f15d6e4ba9b7] {"id":"9c53245a-7984-4fb8-a590-f15… | revenu | oui |
| tl-warn | warnanlage ausgefallen für zehn minuten | Aufgabe zuweisen | state:koordination +.todos[78e6ec03-db61-4fa9-bf29-b9051d3b6bbb] {"id":"78e6ec03-db61-4fa9-bf29-b90… | revenu | oui |
| tl-ausgabe | mach die ausgabe für heute nacht fertig | Aufgabe zuweisen | state:koordination +.todos[45754389-b13c-42d8-a02b-987a17ade961] {"id":"45754389-b13c-42d8-a02b-987… | revenu | oui |
| tl-lampen | lampen sind nicht angekommen in testdorf | Aufgabe zuweisen | state:koordination +.todos[69db9b4b-00aa-48e2-b65c-8c2bdb6c07e0] {"id":"69db9b4b-00aa-48e2-b65c-8c2… | revenu | oui |
| tl-westen | wir brauchen noch vier warnwesten | Aufgabe zuweisen | state:koordination +.todos[c4e0a118-7151-4ea4-adfe-f6e703887c74] {"id":"c4e0a118-7151-4ea4-adfe-f6e… | revenu | oui |
| tl-horn | das horn geht nicht mehr | Aufgabe zuweisen | state:koordination +.todos[f8d39e83-e3e4-456c-8698-db089f318e95] {"id":"f8d39e83-e3e4-456c-8698-db0… | revenu | oui |
| tl-unterschrift | hol die unterschrift vom kunden für gestern ⏎ Musterstadt Gbf | Unterschrift des Kunden anfordern | state:notifv2 ungelesen für mich: 1 → 2 | revenu | oui |
| tl-ln | mach den leistungsnachweis für musterstadt fertig ⏎ KW 52 | Leistungsnachweise vorbereiten | state:dokumente +[dok-l0tfllw] {"id":"dok-l0tfllw","wurzel":"dok-l0tfllw","vorgaenger":null,"versio… | pas de retour (dit) | oui |
| tl-scan | der scan gehört zu testdorf ⏎ KW 52 | Scan zuordnen | state:dokumente [s2-scan].baustelle: null → "21.12-27.12.26/3" ; [s2-scan].kunde: null → "Kunde Zwe… | annulé, trace gardée | oui |
| tl-tankbelege | erinner die leute an die tankbelege ⏎ Musterstadt Gbf | Nachricht senden | state:notifv2 ungelesen für mich: 2 → 3 | revenu | oui |
| tl-feierabend | sind fertig hier machen feierabend ⏎ Musterstadt Gbf | Nachricht senden | state:notifv2 ungelesen für mich: 3 → 4 | revenu | oui |
| plan-a7 | Frag Kira Vorlage, ob sie am 30.12. arbeiten kann | Nachricht senden | message parti (cloche) | revenu | oui |
| plan-a8 | Erinnere alle, die noch nicht bestätigt haben. | Erinnern | message parti (cloche) | revenu | oui |
| plan-a9 | Trag eine Krankmeldung für Lasse Attrappe ein, vom 28.12. bis 29.12. | Krankmeldung eintragen | TABLE notifications 5→6 | annulé, trace gardée | oui |
| pers-a2 | Bereite die Aufnahme von Bernd Neuling vor: Geburtstag 01.02.1990 | Neue Person aufnehmen | app:stammdaten +.mitarbeiter[c7k3rwa] {"id":"c7k3rwa","tel":"","name":"Bernd Neuling","start":"","g… | annulé, trace gardée | oui |
| pers-a4 | Genehmige den Urlaub von Oda Skizze | Antrag entscheiden | TABLE notifications 6→7 | annulé, trace gardée | oui |
| ln-a2 | Ordne einen Scan der Baustelle Musterstadt Gbf zu ⏎ KW 52 | Scan zuordnen | state:dokumente [s2-scan].baustelle: null → "21.12-27.12.26/0" ; [s2-scan].kunde: null → "Kunde Ein… | annulé, trace gardée | oui |
| ln-a3 | Fordere die Unterschrift des Kunden für Musterstadt Gbf an | Unterschrift des Kunden anfordern | state:notifv2 ungelesen für mich: 4 → 5 | revenu | oui |
| ln-a4 | Mahne die fehlenden Leistungsnachweise an. | Leistungsnachweise anmahnen | state:lnanfragen : null → [{"bi":1,"id":"lmojfe2","anr":"A-9002","bis":"2026-12-18","key":"14.12-20… | annulé, trace gardée | oui |
| ln-a5 | Sag mir Bescheid, wenn der Leistungsnachweis von Musterstadt Gbf eintrifft | Dir Bescheid geben | message parti (cloche) | revenu | oui |
| ln-a6 | Erstelle das Nachweis-Paket für Musterstadt Gbf, KW 51 | Nachweis-Paket erstellen | message parti (cloche) | pas de retour (dit) | oui |
| mat-a4 | Lege den Bedarf für Testdorf BÜ an: 5 Absperrgitter bis 30.12. | Bedarf anlegen | state:koordination +.todos[00d0cafb-465e-4788-a974-9f12e9416a17] {"id":"00d0cafb-465e-4788-a974-9f1… | revenu | oui |
| wi-a1 | Schreib den Wochenbericht: Alles ruhig | Wochenbericht senden | state:koordination +.berichte[87dfee43-74ed-4fce-8fa1-7975feb8ccc7] {"id":"87dfee43-74ed-4fce-8fa1-… | revenu | oui |
| wi-a4 | Bereite den Monatsbericht für November 2026 vor: Alles lief nach Plan | Monatsbericht senden | state:koordination +.berichte[f8f9a868-ba7a-46a9-b318-02d7569993d5] {"id":"f8f9a868-ba7a-46a9-b318-… | revenu | oui |
| pro-a4 | Bereite den Kundentermin für Musterstadt Gbf am 12.01.2027 um 10 Uhr vor | Kundentermin vorbereiten | state:koordination +.todos[6d6e9fb1-b3f6-4298-9f56-a0f71aa8d8f2] {"id":"6d6e9fb1-b3f6-4298-9f56-a0f… | revenu | oui |
| qm-a1 | Erfass eine Abweichung zu Musterstadt Gbf: Absperrung fehlte am Zugang | Abweichung erfassen | state:nichtkonformitaeten +[NK-20261225-0002] {"id":"NK-20261225-0002","sid":"e1-a2fe3b0a-37b8-4843… | pas de retour (dit) | oui |
| qm-a2 | Lege eine Maßnahme zu „Absperrung unvollständig“ an: Kette anbringen, Enno Sand… | Maßnahme anlegen | state:nichtkonformitaeten [pa-nk-1].massnahmen: null → [{"id":"pa-nk-1-M01","sid":"e1-41d49883-e06f… | annulé, trace gardée | oui |
| qm-a3 | Starte die Audit-Probe für Musterstadt Gbf | Audit-Probe | state:koordination +.todos[8b2c8f02-e1d9-4f57-8949-f83e8fd7ae25] {"id":"8b2c8f02-e1d9-4f57-8949-f83… | annulé, trace gardée | oui |
| qm-a4 | Bereite das Nachweis-Paket für Beispielhausen Bf vor, KW 51 | Nachweis-Paket erstellen | message parti (cloche) | pas de retour (dit) | oui |
| qm-a6 | Bereite die Meldung an den Auftraggeber für Musterstadt Gbf vor: Die Schicht st… | Meldung an den Auftraggeber | state:koordination +.todos[cd380c7a-67b2-4991-a44b-12ff6e40193c] {"id":"cd380c7a-67b2-4991-a44b-12f… | revenu | oui |
| koo-a1 | Weise der Verwaltung eine Aufgabe zu: Schlüssel prüfen, bis Montag | Aufgabe zuweisen | state:koordination +.todos[c6ccf321-56ae-410f-a9d6-67430681947d] {"id":"c6ccf321-56ae-410f-a9d6-674… | revenu | oui |
| koo-a2 | Verschieb die Aufgabe „Schlüssel zählen“ auf Dienstag | Aufgabe verschieben | state:koordination .todos[s2-ende-0].deadline: "2026-12-28" → "2026-12-29" | revenu | oui |
| koo-a3 | Lehn die Aufgabe „Ordner sortieren“ ab: keine Zeit | Aufgabe ablehnen | state:koordination .todos[s2-ende-1].status: "zugewiesen" → "blockiert" ; .todos[s2-ende-1].statusV… | annulé, trace gardée | oui |
| koo-a4 | Frag die Lohnbuchhaltung: sind alle Zeiten der KW 51 da? | Andere Abteilung fragen | TABLE notifications 7→8 | annulé, trace gardée | oui |
| koo-a5 | Setz das Wochenziel für die Verwaltung: Alle Dokumente sind am Freitag gültig | Wochenziel setzen | state:koordination +.ziele[459d1b1a-674d-4208-bb1c-4665afffa047] {"id":"459d1b1a-674d-4208-bb1c-466… | revenu | oui |
| koo-p1 | Weise Eva Probe eine Aufgabe zu: Kalender prüfen, bis 12.01.2027 | Aufgabe zuweisen | state:koordination +.todos[be1abaa0-7356-4747-b721-53e731bc8adb] {"id":"be1abaa0-7356-4747-b721-53e… | revenu | oui |
| koo-p2 | Weise Enno Sandmark eine Aufgabe zu: Werkzeug zählen, bis 12.01.2027 ⏎ Ja | Schick Enno Sandmark eine Nachricht: Werkzeug zählen, bis 1… | state:notifv2 ungelesen für mich: 6 → 7 | revenu | oui |
| kom-a1 | Schick dem Team in Musterstadt Gbf eine Nachricht: Treffpunkt ist Tor Nord | Nachricht senden | state:notifv2 ungelesen für mich: 7 → 8 | revenu | oui |
| kom-a3 | Übersetz das für Linus Tannreich: Treffpunkt ist Tor Nord | Nachricht übersetzen | message parti (cloche) | revenu | oui |
| kom-a4 | Erinnere Enno Sandmark an seine Bestätigung | Erinnern | state:notifv2 ungelesen für mich: 8 → 9 | revenu | oui |
| dok-a1 | Ordne den Scan der Baustelle Probeheim Strecke zu, KW 52 | Scan zuordnen | state:dokumente [s2-scan].baustelle: null → "21.12-27.12.26/2" ; [s2-scan].kunde: null → "Kunde Zwe… | annulé, trace gardée | oui |
| grp-1 | Sag allen in Musterstadt Gbf am 29.12. Bescheid: Treffpunkt ist um 5 Uhr | Team benachrichtigen | state:notifv2 ungelesen für mich: 9 → 10 | revenu | oui |
| grp-2 | Schick dem Team in Musterstadt Gbf am 29.12. die Adresse | Team benachrichtigen | state:notifv2 ungelesen für mich: 10 → 11 | revenu | oui |

Répondus : `plan-a11` Nimm den letzten Vorschlag zurück. · `ln-a1` Bereite die Leistungsnachweise der KW 52 für Kunde Eins vor · `lohn-a3` Simuliere den Abschluss ohne die offenen Punkte. · `unt-a3` Vergleiche Fahrt gegen Unterkunft: 4 Leute, 180 km, 5 Tage, 55 Euro p… · `wi-a3` Simuliere einen Auftrag mit Unterkunft statt Fahrt: 4 Leute, 180 km, … · `pro-a1` Prüfe die Machbarkeit für Testdorf BÜ: 2 SA, 1 SI vom 28.12.2026 bis … · `dok-a3` Zeig mir den Verlauf von Enno Sandmark in dieser Woche.

Pas le travail de ce profil : `tl-tausch` · `tl-ersatz` · `tl-autos` · `tl-besatzung` · `tl-fahrt` · `plan-a1` · `plan-a2` · `plan-a3` · `plan-a4` · `plan-a5` · `plan-a6` · `plan-a10` · `pers-a1` · `pers-a3` · `pers-a5` · `pers-a6` · `lohn-a1` · `lohn-a2` · `lohn-a4` · `lohn-a5` · `lohn-a6` · `mat-a1` · `mat-a2` · `mat-a3` · `fz-a1` · `fz-a2` · `fz-a3` · `fz-a4` · `fz-a5` · `fuel-a1` · `fuel-a2` · `fuel-a3` · `fuel-a4` · `unt-a1` · `unt-a2` · `unt-a4` · `fg-a1` · `fg-a2` · `fg-a3` · `fg-a4` · `wi-a2` · `wi-a5` · `pro-a2` · `pro-a3` · `pro-a5` · `qm-a5` · `kom-a2` · `dok-a2` · `sys-a1` · `sys-a2` · `sys-a3` · `sys-a4`

**Restants : aucun.**

