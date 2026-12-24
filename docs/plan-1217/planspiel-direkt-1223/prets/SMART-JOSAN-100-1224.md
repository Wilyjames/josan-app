# Smart et Josan : où en est-on (ordre du Chef n° 286)

Un seul tableau, tenu par S1 et S2. Chacun ne change que sa part.

<!-- S2-ANFANG -->
## Part de S2 : gestes, ordres, relais, voix, pannes
« En ligne » = dans la production de 13:05 (037ea0735a4), clé allumée d'après la carte de la production, migrations posées dans les deux bases d'après COORD2. « Rejoué » = dans l'app montée au banc, monde inventé, sur zug8-stand-1312 + le lot de panne. Rien n'a été essayé sur un vrai téléphone ni avec un vrai micro.

| Quoi | En ligne | Train | Rejoué le 24.12. après-midi | Ce qui manque |
|---|---|---|---|---|
| Ordres écrits, aperçu, puis « Ja » (Aufgabe, Nachricht, Umplanung, Fahrzeug, Krankmeldung …) | oui | h98 | en cours (`app-bank`, `vor-dem-ja`) | |
| Après le « Ja », jamais « erledigt » avant la réponse du serveur ; une réponse perdue ne fait rien deux fois | oui | e4e2aac4610 | en cours (`ja-panne`) | |
| Ordres permanents (Daueraufträge) et Erinnerungen, tenus par le serveur | oui | h98 | bancs serveur seulement | |
| Relais : demander à un autre profil, sa réponse revient | oui | h98 | bancs serveur seulement | |
| Livre des ordres : fait, en attente, « unklar » | oui | h98 | en cours (`zwilling-panne`) | |
| « Diesen Weg nehmen » et Rückgängig, aussi en panne | en partie | la fin est dans zug6 (07c8a4e5689) | en cours (`weg-panne`) | la mise en ligne de zug6 |
| Quelqu'un manque : même durée et même Ersatz pour chaque profil | oui | h98 | en cours (`ausfall-alle`, `ersatz-gleich`) | |
| Même nombre de décisions chez Josan et à l'écran | oui | h98 | en cours (`liste-gleich`) | |
| Une journée entière à la voix (Einsatzleitung, 26 étapes) | non | zug6 (07c8a4e5689) | en cours (`tag-stimme`) | la mise en ligne de zug6 |
| Une source illisible à la fois, 14 sources + uk et fg, à 390 et 1440 | non | e2ee406ab97, dans « À poser » | en cours | |

### Chaque ordre du catalogue, par profil
Branche c4/josan-auftraege-voll-1224 (pas encore en ligne). « Tous » = les quinze profils du bureau ; la carte et le serveur jugent encore le droit exact. Hors de son profil, Josan dit que cela ne lui appartient pas. Sans remarque : fait après le « Ja », avec « Rückgängig ».

| Ordre | Phrase | Profils | Remarque |
|---|---|---|---|
| plan-a1 | Plane eine Baustelle für mehrere Tage mit ihrer Besetzung. | Tous | sans jours ni noms, la carte les demande ; Plan ouvert à côté |
| plan-a2 | Dupliziere einen Tag auf einen anderen. | Tous | l’Assistent du Plan prépare, le Plan garde son propre bouton |
| plan-a3 | Lege eine Nachtschicht auf dieselbe Zeile. | Admin, Chef, EL |  |
| plan-a4 | Fülle die offenen Posten einer Kalenderwoche. | Tous | Assistent du Plan ; les autres profils reçoivent la réponse |
| plan-a5 | Tausche zwei Personen an einem Tag. | Tous |  |
| plan-a6 | Such einen Ersatz für eine ausgefallene Person. | Tous | Einsatzleitung : Assistent du Plan ; les autres : une demande de remplacement |
| plan-a7 | Frag eine Person nach ihrer Verfügbarkeit. | Tous |  |
| plan-a8 | Erinnere alle, die noch nicht bestätigt haben. | Tous |  |
| plan-a9 | Trag eine Krankmeldung ein. | Admin, Chef, TL, EL, Verw, Lohn, Unt, FG |  |
| plan-a10 | Kopiere eine Woche auf die folgende. | Tous | Assistent du Plan |
| plan-a11 | Nimm den letzten Vorschlag zurück. | Admin, Chef, EL | ne reprend que ce que Josan a écrit depuis l’ouverture de l’app |
| pers-a1 | Fordere ein fehlendes Dokument an. | Admin, Chef, Verw |  |
| pers-a2 | Bereite die Aufnahme einer neuen Person vor. | Admin, Chef, TL, EL, Verw, QM |  |
| pers-a3 | Weise einer Person die Pflichtunterweisungen zu. | Tous |  |
| pers-a4 | Bereite die Genehmigung eines Urlaubs vor. | Admin, Chef, Verw, Lohn |  |
| pers-a5 | Lege eine Schulung für eine Person an. | Admin, Chef, Verw |  |
| pers-a6 | Erinnere alle, deren Nachweis bald abläuft. | Tous |  |
| ln-a1 | Bereite die Leistungsnachweise einer Woche für einen Kunden vor. | Admin, Chef, TL, LN |  |
| ln-a2 | Ordne einen Scan seiner Baustelle zu. | Admin, Chef, TL, EL, Kraft, Fuhr, Verw, Lohn, LN | seulement les scans de Leistungsnachweise |
| ln-a3 | Fordere die Unterschrift des Kunden an. | Tous |  |
| ln-a4 | Mahne die fehlenden Leistungsnachweise an. | Admin, Chef, TL, LN |  |
| ln-a5 | Sag mir Bescheid, wenn ein Leistungsnachweis eintrifft. | Tous |  |
| ln-a6 | Erstelle das Nachweis-Paket für einen Auftrag. | Tous | sans retour, dit avant |
| lohn-a1 | Fordere die fehlenden Ist-Zeiten an. | Admin, Chef, EL, Lohn |  |
| lohn-a2 | Fordere die fehlenden Tankbelege an. | Admin, Chef, Kraft, Lohn |  |
| lohn-a3 | Simuliere den Abschluss ohne die offenen Punkte. | Admin, Chef, Lohn, QM | un calcul ; les montants seulement pour qui les voit |
| lohn-a4 | Bereite die Nachweise des Monats vor. | Admin, Chef, Lohn | sans retour, dit avant ; un PDF |
| lohn-a5 | Trag die fehlenden Stundensätze ein. | Admin, Chef, Lohn |  |
| lohn-a6 | Bereite den Abschluss des Monats vor. | Admin, Chef, Lohn | exige le mot SCHLIESSEN ; retour = le mois se rouvre |
| mat-a1 | Bereite die Ausgabe für eine Schicht vor. | Admin, Chef, EL, Mat |  |
| mat-a2 | Mahne eine überfällige Rückgabe an. | Admin, Chef, EL, Mat |  |
| mat-a3 | Bearbeite eine Meldung über nicht erhaltenes Material. | Admin, Chef, EL, Mat |  |
| mat-a4 | Lege den Bedarf für einen Auftrag an. | Tous |  |
| fz-a1 | Weise einer Person für eine Woche ein Fahrzeug zu. | Admin, Chef, Fuhr |  |
| fz-a2 | Fordere ein fehlendes Protokoll an. | Admin, Chef, Fuhr |  |
| fz-a3 | Lege einen Werkstatt-Termin an. | Admin, Chef, Fuhr |  |
| fz-a4 | Bereite die Fahrten der Woche vor. | Admin, Chef, EL, Fuhr, FG |  |
| fz-a5 | Bereite die Meldung eines Ereignisses an die Versicherung vor. | Admin, Chef, Fuhr | fait un PDF rangé, rien ne part à la Versicherung |
| fuel-a1 | Bereite die Entscheidung über eine Tankanfrage vor. | Admin, Chef, Kraft |  |
| fuel-a2 | Ordne einen Beleg seiner Fahrt zu. | Admin, Chef, Kraft |  |
| fuel-a3 | Schlag eine Einbehaltung vor. | Admin, Chef, Kraft |  |
| fuel-a4 | Fordere die fehlenden Belege an. | Admin, Chef, Kraft, Lohn |  |
| unt-a1 | Buche eine Unterkunft für mehrere Personen und Nächte. | Admin, Chef, EL, Verw, Unt |  |
| unt-a2 | Beende die Unterkunft einer Person. | Admin, Chef, EL, Verw, Unt |  |
| unt-a3 | Vergleiche Fahrt gegen Unterkunft für einen Auftrag. | Admin, Chef, TL, EL, Stat, Verw, PM, Unt, FG, QM | un calcul : réponse, rien à reprendre |
| unt-a4 | Prüfe die Fälle, die nicht beurteilbar sind. | Admin, Chef, EL, Verw, Unt | une tâche à qui tient la donnée ; répartition à valider |
| fg-a1 | Stell die Autos für eine Schicht zusammen. | Admin, Chef, EL, Fuhr, FG |  |
| fg-a2 | Informiere die Besatzung eines Autos. | Admin, Chef, EL, Fuhr, FG |  |
| fg-a3 | Bestätige eine Fahrt. | Admin, Chef, EL, Fuhr, FG |  |
| fg-a4 | Prüfe die Fahrten nach einem Ersatz. | Admin, Chef, EL, Fuhr, FG |  |
| wi-a1 | Erstell den Wochenbericht. | Tous |  |
| wi-a2 | Ordne die offenen Kosten zu. | Admin, Chef, Stat |  |
| wi-a3 | Simuliere einen Auftrag mit Unterkunft statt Fahrt. | Admin, Chef, TL, EL, Stat, Verw, PM, Unt, FG, QM | un calcul : réponse, rien à reprendre |
| wi-a4 | Bereite den Monatsbericht für die Geschäftsführung vor. | Tous | rangé parmi les Wochenberichte |
| wi-a5 | Speichere diese Variante. | Admin, Chef, Stat, PM | demande projet, personnes, période, motif ; ne reprend pas la variante affichée à l’écran |
| pro-a1 | Prüfe die Machbarkeit eines Auftrags. | Admin, Chef, TL, Stat, LN, PM, QM | un calcul ; peut se garder comme Variante |
| pro-a2 | Lege die Baustelle aus dem Auftrag an. | Admin, Chef, Stat, PM |  |
| pro-a3 | Schließ eine Baustelle ab. | Admin, Chef, Stat, PM |  |
| pro-a4 | Bereite den Kundentermin vor. | Admin, Chef, TL, Stat, LN, PM, QM |  |
| pro-a5 | Erstell einen Nachtrag. | Admin, Chef, PM |  |
| qm-a1 | Erfass eine Abweichung zu einer Baustelle. | Tous |  |
| qm-a2 | Lege eine Maßnahme an. | Admin, Chef, TL, EL, QM |  |
| qm-a3 | Starte die Audit-Probe für einen Auftrag. | Tous |  |
| qm-a4 | Bereite das Nachweis-Paket vor. | Tous | sans retour, dit avant |
| qm-a5 | Schreib eine Lektion für eine Baustelle. | Admin, Chef, TL | le Qualitätsmanagement n’a pas ce droit : Josan dit qui le fait et propose de transmettre |
| qm-a6 | Bereite die Meldung an den Auftraggeber vor. | Admin, Chef, TL, Stat, LN, PM, QM | devient une tâche à soi, avec le texte ; rien ne part au client |
| koo-a1 | Weise eine Aufgabe einer Abteilung zu. | Tous |  |
| koo-a2 | Verschieb eine Aufgabe auf einen anderen Tag. | Tous |  |
| koo-a3 | Lehn eine Aufgabe mit Begründung ab. | Tous |  |
| koo-a4 | Frag eine andere Abteilung für mich. | Tous |  |
| koo-a5 | Setz das Wochenziel. | Admin, Chef, TL |  |
| kom-a1 | Schick einem Team eine Nachricht in seiner Sprache. | Tous |  |
| kom-a2 | Bereite die Nachricht mit dem Plan vor. | Admin, Chef, EL | sans retour, dit avant |
| kom-a3 | Übersetz das für eine Person. | Tous | fr, en, tr, pl, ro ; la personne lit l’allemand et la traduction ; attend la mise en ligne de assistent-ki |
| kom-a4 | Erinnere eine Person an ihre Bestätigung. | Tous |  |
| dok-a1 | Leg einen Scan zu seiner Baustelle ab. | Admin, Chef, TL, EL, Kraft, Fuhr, Verw, Lohn, LN | seulement les scans de Leistungsnachweise |
| dok-a2 | Erstell die Dokumentation einer Abteilung für einen Monat. | Tous | sans retour, dit avant |
| dok-a3 | Zeig mir den Verlauf einer Person in dieser Woche. | Tous | c’est une question : réponse |
| sys-a1 | Lade eine Person zur App ein. | Admin, Chef, TL, EL, Verw, QM |  |
| sys-a2 | Setz ein Recht für eine Rolle. | Admin, Chef, TL, EL, Verw, QM | Administrator seul ; seulement les droits d’écriture |
| sys-a3 | Spiel eine Sicherung ein. | Admin, Chef, LN, QM | Administrator seul ; exige le mot WIEDERHERSTELLEN |
| sys-a4 | Bereinige die unbekannten Namen eines Imports. | Admin, Chef, EL |  |
| ma-a1 | Bestätige meine Schicht. | Mitarbeiter (son app) | retour = « unsicher » |
| ma-a2 | Melde meine Ist-Zeiten für heute. | Mitarbeiter (son app) | retour tant que personne n’a vérifié |
| ma-a3 | Lade meinen Tankbeleg hoch. | Mitarbeiter (son app) | exige le montant ; photo après le « Ja » ; sans retour, dit avant |
| ma-a4 | Beantrage Urlaub für mehrere Tage. | Mitarbeiter (son app) | retour tant que personne n’a décidé |
| ma-a5 | Melde Material als nicht erhalten. | Mitarbeiter (son app) |  |
| ma-a6 | Melde eine Abweichung. | Mitarbeiter (son app) | retour = note ajoutée au dossier |
| ma-a7 | Sag der Dispo, dass ich krank bin. | Mitarbeiter (son app) | retour tant que personne n’a décidé |
| ma-a8 | Lies mir meine Schicht vor. | Mitarbeiter (son app) | lecture à voix haute, rien à reprendre |

Mitarbeiter, en plus du catalogue : Vorschuss (sans retour), Schicht tauschen (jour, collègue, motif), « ich komme später » et message à la Disposition (sans retour), Handschuhe et autres demandes au Teamleiter.
Conversation : « nein, am Freitag » (jour, période, heure, KW, montant, personne, Baustelle, motif, texte) corrige l’ordre qui attend ; plusieurs ordres dans une phrase, une carte chacun, un seul « ja » écrit les fait tous. En allemand seulement pour l’instant.
<!-- S2-ENDE -->

<!-- S1-ANFANG -->
## Part de S1 : tout Smart, demandé à Josan par une phrase (ordre du Chef, 24.12., 14:15)
Lot 344d0273cd6 (`c4/josan-fragen-1224`, zug28-stand-1708 réuni), dans « À poser ». Joué dans l'app montée, monde inventé complet, 184 phrases, 6 profils (Geschäftsführung, Einsatzleitung, Qualitätsmanagement, Teamleiter, Lohn, Administrator) et le téléphone du Mitarbeiter. Réponse en 0,13 s au milieu, 0,43 s pour 95 phrases sur 100. Pas essayé sur la vraie base.
Sur les 138 phrases de départ : 72 n'étaient pas comprises ou répondaient à côté avant ce lot ; il en reste 7 (lignes « non » ci-dessous). Rien n'est ajouté en haut de l'écran, ni menu, ni navigation, ni droit.

« Comprise » = Josan reconnaît la phrase. « Josan le fait » = il répond ou agit lui-même ; « dit où » = il ne le fait pas encore par une phrase, il dit où cela se fait et donne le bouton.

| Smart sait faire | Phrase | Comprise | Josan le fait | Ce qui reste |
|---|---|---|---|---|
| Lage : ce qui est à moi | « Was liegt bei mir? », « Zeig mir die Lage », « Wie sieht mein Tag aus? » | oui | oui, même liste et même nombre que la Lage | |
| Bande « Josan denkt mit » | « Was fällt dir auf? », « Woran denkst du gerade mit? », « Was schlägst du vor? » | oui (neuf) | oui, par la Lage et ses gestes | |
| Remettre à plus tard | « Verschieb die erste Sache auf morgen » | oui (neuf) | **non**, dit où (bouton « Später » de la Lage) | le geste par phrase |
| Ce qui attend demain | « Was wartet auf morgen? » | oui (neuf) | oui, par la Lage | pas de liste à part des choses remises |
| Ce qui a été fait aujourd'hui | « Was ist heute erledigt worden? », « Welche Aufträge warten auf mein Ja? » | oui (neuf) | oui : les ordres donnés à Josan, faits et en attente | ce que les autres ont fait reste dans le Verlauf |
| Radar (Compliance-Radar) et Audit-Probe | « Zeig mir den Radar », « Welche Audit-Proben gibt es? », « Mach eine Audit-Probe für … » | oui | oui ; la Probe se fait après le « Ja » | « Öffne die Audit-Probe » est pris pour un ordre |
| Ce qui menace, la semaine prochaine | « Was droht diese Woche? », « Welche Risiken siehst du? », « Was kommt nächste Woche auf mich zu? » | oui (les deux dernières sont neuves) | oui | |
| Vorschau « Was wäre wenn » | « Was passiert, wenn … ausfällt? », « Was ändert sich, wenn wir einen Auftrag annehmen? » | oui | oui | |
| Dossiers : la liste | « Welche Dossiers sind offen? », « Öffne die Dossiers », « Wie viele Dossiers sind erledigt? » | oui (neuf) | oui, seulement ceux que le profil voit | |
| Dossier : ouvrir, décider, passer | « Leg ein Dossier zur Baustelle … an » | oui (neuf) | **non**, dit où (dans la Lage) | le geste par phrase |
| Verbunden | « Zeig mir alles zu … », « Was hängt mit … zusammen? », « Was ist mit … verbunden? » | oui (neuf) | en partie : Baustelle ou personne dans le plan des 14 jours (client, A-Nummer, jours, personnes, prochaine Schicht) | véhicule, Unterkunft, Material, documents : dit, avec le chemin |
| Herkunft d'un chiffre | « Woher kommt die Zahl der offenen Posten? », « Warum ist diese Zahl so hoch? » | oui | oui pour un chiffre nommé (« Warum? », « Zur Quelle ») ; « diese Zahl » : il demande laquelle | l'appui long reste à l'écran |
| Wörterbuch : lire | « Welche Wörter kennst du? », « Öffne das Wörterbuch », « Was bedeutet Sakra? » | oui (neuf) | oui | « Was bedeutet Betra? » répond à côté (mot absent du glossaire) |
| Wörterbuch : ajouter un mot | « Merk dir das Wort … für … » | oui (neuf) | **non**, dit où (l'Administration, en bas de l'écran) | le geste par phrase |
| Bilanz | « Was hat Josan diese Woche verhindert? », « Hilft Josan wirklich? », « Öffne die Bilanz » | oui (les deux dernières sont neuves) | oui ; sans le droit, il dit qui la voit | |
| Gedächtnis : lire | « Was habe ich dich zuletzt gefragt? », « Was hast du dir gemerkt? » | oui (neuf) | oui | |
| Gedächtnis : retenir, effacer | « Merk dir diese Frage », « Vergiss alles » | oui (neuf) | **non**, dit où (étoile, « Verlauf leeren ») | le geste par phrase |
| Staffelstab : lire | « Wer ist gerade dran? », « Welche Anfragen sind bei mir? », « Was hat die Verwaltung geantwortet? » | oui (neuf) | oui | |
| Staffelstab : demander à un autre métier | « Frag die Verwaltung nach … » | oui | oui, après le « Ja » (lot de S2, dans zug28) | « Übergib die Sache an … » : dit où |
| Daueraufträge : lire | « Welche Daueraufträge laufen? » | oui (neuf) | oui | |
| Daueraufträge : poser, finir | « Sag mir jeden Montag die offenen Posten », « Lösch den Dauerauftrag » | **non** pour poser (pris pour une Nachricht) ; oui pour finir | **non** : finir, il dit où | à S2 : la phrase sans heure |
| KI | « Ist die KI an? », « Schalte die KI aus » | oui (neuf) | lire oui ; allumer ou éteindre **non**, dit où | le geste par phrase |
| Ziele | « Wie stehen unsere Ziele? », « Welche Ziele sind unter Soll? » | oui (la seconde est neuve) | oui | |
| Ketten | « Welche Ketten laufen gerade? » | oui | oui | |
| Aide | « Was kann ich dich fragen? », « Wobei kannst du mir helfen? » | oui (neuf) | oui | |
| Le meilleur plan | « Was ist der beste Plan für diese Woche? » | **non** au banc | non | le lot de A1 est dans zug28 sous sa clé, éteinte au banc |
| Téléphone du Mitarbeiter | « Welche Daueraufträge laufen? », « Was habe ich zuletzt gefragt? », « Ist die KI an? », « Was kann ich dich fragen? » | oui (neuf) | oui | « Sag mir jeden Abend, wo ich morgen arbeite » et « Frag das Büro nach meinem Vertrag » : mal compris ; « Warum steht das da? » : pas compris |

Phrases libres (507, banc de calcul) : 413 répondent, 29 disent ce que l'app ne tient pas, 20 disent qui peut voir, 37 ne sont pas comprises (détail plus bas).


## Part de FONCTIONS-2 : la reconnaissance de la voix sur l'appareil

Ordre du Chef, 24.12., 13:19. Commencé à 15:50 seulement (les messages attendaient dans ma file).

**Mesure (pas 1).** Essai A : 40 phrases de Josan (questions, ordres, noms inventés, heures), une bonne voix de synthèse allemande à 5 vitesses, propre puis avec bruit de chantier 10 dB sous la voix. Essai B : 33 vraies voix allemandes (FLEURS), propre puis même bruit. Outils : `compte4/reprise-1224/fonctions2-outils/voix/`.

| Moteur | À charger | A propre : phrases justes au mot près · mots faux · noms | A bruit | B : mots faux propre / bruit | Sous notre CSP, dans Chromium |
|---|---|---|---|---|---|
| Vosk petit allemand | 46 Mo | 16/40 · 25 % · 11/34 | 12/40 · 27 % · 9/34 | 21 % / 41 % | publié : ne démarre pas (demande `unsafe-eval`) ; corrigé par nous : démarre, 1 s par phrase, mots pendant qu'on parle |
| Whisper base (q8) | 77 Mo | 14/40 · 20 % · 17/34 | 10/40 · 37 % · 11/34 | 24 % / 54 % | démarre ; 3,5 s par phrase (pas de fils parallèles sans un en-tête de plus) |
| Whisper small (q8) | 249 Mo | 21/40 · 15 % · 18/34 | 19/40 · 15 % · 18/34 | 11 % / 27 % | démarre ; 11 s par phrase |
| Whisper tiny | 41 Mo | écarté : 54 % de mots faux | | | |

Les noms sont le vrai trou : un sur deux raté par tous. Un rapprochement grossier avec la liste de la maison donne 11 → 28 noms sur 34 pour Vosk : c'est la part de Z4 (`namen1224.js`).

| Chose | État | Où |
|---|---|---|
| Moteur sur l'appareil pour la question de Josan, allemand, bureau et téléphone | écrit, clé `josan:stimme_geraet_1224` éteinte, à poser | 7f9f00cbd69, `c4/fonctions-2-stimme-geraet-1224` |
| Question dite au faux micro de Chromium → posée → réponse de Josan | prouvé à 1440 et 390 dans l'app montée ; aucune demande hors de la maison | images `compte4/captures/fonctions-2/voix-1-josan-*.jpg` |
| Un seul modèle : le micro appelle le modèle gardé de SRV2 (`lib/stimme/geraet.js`) | écrit, à poser | ed0e357146e, `c4/fonctions-2-stimme-einig-1224` |
| Noms rapprochés de nos listes | prouvé au faux micro avec `josan:namen_1224` (Z4, à la porte de la question) : « musterstadt güterbahnhof » → « Musterstadt Gbf », « brach fällt » → « Arvid Brachfeld ». Pas rattrapé : « albert test man » (Wily propose alors « Alba Testmann » à toucher) | ed0e357146e |
| Liste de mots donnée à Vosk | mesuré, écarté : il refuse tout nom absent de son dictionnaire ; avec la liste exacte des 177 mots des 40 phrases, 9 phrases justes au lieu de 16 | `fonctions2-outils/voix/vosk_g.py` |
| Ordres longs à la voix (« Plane Arvid Brachfeld am Montag von sechs bis vierzehn Uhr … ein ») | encore mal entendus une fois sur deux (« Plan a wie … ») : limite du petit modèle | — |
| Même moteur pour les dictées du Tagesbericht et du Chat | pas fait | — |
| fr, en, tr, pl, ro | pas fait : la dictée du navigateur reste pour ces langues | — |
| Whisper small comme deuxième moteur au bureau | pas fait | — |
| 60 phrases dites dans l'app, temps jusqu'au texte, téléphone lent | pas fait (SRV2 mesure le poids et le temps) | — |
| Vrai téléphone, iPhone installé, vrai micro, accent | pas prouvé | — |

**La voix d'homme de Wily (ordre du Chef, 16:21).**

| Chose | État | Où |
|---|---|---|
| Wily lit avec la voix d'homme de l'appareil quand il y en a une ; d'abord une voix locale ; jamais une voix de femme sans le dire | écrit, clé `josan:wily_stimme_1224` éteinte, à poser. Pas prouvé sur un vrai appareil (le genre se lit dans le nom de la voix) | 8314192ca97, `c4/fonctions-2-wily-stimme-1224` |
| Échantillon à écouter | deux enregistrements de 13 s, voix « Thorsten » (Piper, données CC0) | `compte4/captures/fonctions-2/wily-voix-homme-thorsten-medium.mp3`, `-high.mp3` |
| Notre propre voix d'homme, dans l'app | écrit, à poser (clé `josan:wily_stimme_1224` éteinte). Voix « Thorsten » 33 Mo gardée sur l'appareil après le premier « Vorlesen » (code de SRV2), sons 18 Mo. Banc (4 cœurs, sans fils parallèles) : premier mot après 0,8 à 1,1 s, 0,4 à 0,5 s moteur chaud ; 0 demande hors de la maison | 383c9df8368, `c4/fonctions-2-wily-thorsten-1224` ; sons : `compte4/captures/fonctions-2/wily-voix-homme-dans-l-app.mp3`, `wily-willi-630.mp3` |
| Licence | voix : CC0. espeak-ng (GPL-3) : programme à part, non modifié, dans son Worker, licence et source servies à côté — décidé par COORD (17:27) | `/stimme/LIZENZEN.txt` |
| Temps avant que Wily parle, sur un téléphone lent | pas mesuré | — |
| Le nom « Wily » dit par la voix | fait : écrit « Wily », dit « Willi » (i court) | 383c9df8368 |
| Chargement de la voix | fait : seule en Wi-Fi, au câble, sur un ordinateur ; sinon proposée par un bouton qui dit la taille, jamais en silence. Pas prouvé sur un vrai téléphone (l'iPhone ne dit pas son réseau : il demande toujours) | d91e0d1d502 |
| Page des licences | fait : `public/lizenzen.html`, lien « Lizenzen » en bas de « Mein Konto » | d91e0d1d502 |
| Ordres longs | écrit, à poser. Plus de coupure à 20 s ni de plafond (sans clé neuve). Second écouteur au bureau (clé `josan:stimme_zweit_1224`, éteinte) : 60 phrases dans l'app, justes 24 → 26 ; sur les 24 réécoutées 6 → 10, noms 27 → 32 sur 40, 18 s au lieu de 5 s | 9fc21f06531 |
| Ordres dits bien compris | écrit, à poser et à allumer (02710be5079, clé `josan:stimme_haus_1224`). Même réponse que la phrase écrite juste, par le sens : bureau 41 → 55 sur 60 (machine chargée ; perdues au démarrage, 4 redites seules sont bonnes), Mitarbeiter 55 → 58 sur 60. La question part 2,1 s après la fin de la voix (1,5 s avant). Phrases neuves : 23 → 52 sur 100. Téléphone ralenti : 10 sur 10, 2 à 5 s. Pas prouvé : vraie voix, vrai micro | `FONCTIONS-2-ORDRES-DITS.md` |
| Langues du Mitarbeiter dites à Wily | écrit, à poser (0bf99e8136e, clé `josan:stimme_sprachen_1224`, éteinte). Dans l'app : 285 sur 300, phrases jamais vues 152 sur 171 ; le roumain est le plus faible (28 sur 37). Pas prouvé : vraie voix, vrai micro. |
| Ordres longs dits à Wily | écrit, à poser (8650d0307b9, même clé que les ordres dits). Dans l'app, phrases neuves : 45 sur 60. Le bruit reste le point faible. |
| Autres langues (fr, en, tr, pl, ro) : voix d'homme | pas fait ; la règle du choix vaut pour toutes les langues, les listes de noms sont surtout allemandes | — |


## Part de S1 : les questions
Mesure : 507 questions libres écrites à la main, 16 profils, jouées au banc de calcul, monde inventé (« aujourd'hui » = 16.12.2026). « Avant » = mon lot 2 (52cde28ba05). « Maintenant » = 3e2e104eb80, zug22 réuni. « Répond » veut dire : une réponse sur le sujet ; je n'ai pas relu chacune mot à mot. Aucune n'a été posée sur la vraie base.

| État | Avant | Maintenant |
|---|---|---|
| répond | 312 | 413 |
| dit ce que l'app ne tient pas | 7 | 29 |
| droit : dit qui peut voir | 20 | 20 |
| source non chargée au banc | 7 | 8 |
| **pas compris** | 161 | 37 |

| Quoi | État | Ce qui manque |
|---|---|---|
| Questions libres hors catalogue (sujet, filtre, période, mesure, ordre) | fait, 3e2e104eb80, dans « À poser » | les phrases « pas compris » ci-dessous : Lohn (A5), Fuhrpark, Kraftstoff et Material (A4), Verwaltung (A6), téléphone (MA-1) |
| Vitesse | vu au banc : 0,15 à 1,5 s ; « Welche Projekte laufen gerade? » attendait la ville près de 5 s, 0,8 s maintenant | mesure sur la vraie base |
| Droits | la réponse suit le menu du profil ; qui ne voit que ses propres Abweichungen l'entend dire | |
| Donnée non lue | dite « nicht gelesen », jamais zéro | |
| Phrases en langue libre par l'IA | la traduction de phrase existe déjà ; elle ne reçoit pas de données | essai sur la vraie IA pas fait |

<details><summary>Geschäftsführung : 40 questions, 0 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Wie läuft es heute auf den Baustellen? | répond | répond |
| Was muss ich heute entscheiden? | source non chargée au banc | source non chargée au banc |
| Welche Baustelle macht mir Sorgen? | **pas compris** | répond |
| Wo haben wir diese Woche Lücken? | répond | répond |
| Wer hat sich heute krank gemeldet? | répond | répond |
| Wie viele Leute sind heute draußen? | répond | répond |
| Welche Baustellen laufen nächste Woche? | répond | répond |
| Welcher Auftrag endet diesen Monat? | **pas compris** | répond |
| Für welchen Kunden arbeiten wir morgen? | **pas compris** | répond |
| Wie viele Schichten haben wir im Dezember für Muster AG? | répond | répond |
| Welche Mitarbeiter haben diese Woche keine Schicht? | **pas compris** | répond |
| Wer hat im Januar noch keinen Einsatz? | répond | répond |
| Wer arbeitet an Heiligabend? | répond | répond |
| Wer arbeitet an Silvester? | répond | répond |
| Wer hat zwischen den Jahren Urlaub? | **pas compris** | répond |
| Wie viele Überstunden haben wir diesen Monat? | répond | répond |
| Welche Abweichungen sind neu? | répond | répond |
| Was hat sich seit gestern geändert? | répond | répond |
| Was hat Max Muster diese Woche gemacht? | **pas compris** | répond |
| Wo ist Beispiel Ben gerade? | répond | répond |
| Welche Leistungsnachweise fehlen vom letzten Monat? | répond | répond |
| Welche Fahrzeuge haben bald TÜV? | répond | répond |
| Wer hat keinen Führerschein? | répond | répond |
| Welche Unterkünfte haben noch freie Betten? | répond | répond |
| Wie viel haben wir diesen Monat getankt? | répond | répond |
| Welche Bestellungen sind offen? | répond | répond |
| Wie viele Mitarbeiter sind Sakra? | **pas compris** | répond |
| Welche Verträge laufen aus? | **pas compris** | dit ce que l'app ne tient pas |
| Wann ist die nächste Schulung? | répond | répond |
| Welche Aufgaben sind überfällig? | répond | répond |
| Gibt es Beschwerden vom Kunden? | répond | répond |
| Welche Projekte starten im Januar? | répond | répond |
| Vergleiche diese Woche mit letzter Woche | répond | répond |
| Wer war letzten Monat am häufigsten krank? | répond | répond |
| Was kostet uns die Unterkunft im Dezember? | répond | répond |
| Welche Baustelle hat die meisten Nachtschichten? | **pas compris** | répond |
| Welche Anträge warten auf mich? | **pas compris** | répond |
| Wie viele Leute fehlen uns am Freitag? | répond | répond |
| Wer springt ein, wenn Max Muster ausfällt? | **pas compris** | répond |
| Welche Kunden haben wir? | répond | répond |

</details>

<details><summary>Teamleiter : 35 questions, 0 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Wann fangen wir morgen an? | **pas compris** | répond |
| Wo müssen wir morgen hin? | **pas compris** | répond |
| Wer ist noch nicht eingecheckt? | **pas compris** | droit : dit qui peut voir |
| Wer ist der Chef auf der Baustelle? | **pas compris** | répond |
| Hat jemand keine gültige G25? | **pas compris** | droit : dit qui peut voir |
| Wer kann heute Nacht einspringen? | répond | répond |
| Wer ist heute in meinem Team? | répond | répond |
| Wer kommt morgen nicht? | répond | répond |
| Wer hat noch nicht bestätigt? | répond | répond |
| Ist Max Muster schon da? | répond | répond |
| Wer ist heute Sakra in Bahnhof Muster? | répond | répond |
| Wie viele Leute habe ich morgen? | **pas compris** | répond |
| Was fehlt für morgen? | répond | répond |
| Welches Material brauchen wir morgen? | répond | répond |
| Wer bringt das Material? | **pas compris** | dit ce que l'app ne tient pas |
| Wer fährt morgen mit wem? | répond | répond |
| Wo ist der Treffpunkt morgen in Bahnhof Muster? | **pas compris** | répond |
| Wann ist Schichtende heute? | **pas compris** | répond |
| Wer arbeitet nächste Woche nachts? | répond | répond |
| Wer hat diese Woche zu wenig Ruhe? | répond | répond |
| Welche LN fehlen von meinem Team? | répond | répond |
| Wer hat den LN noch nicht abgegeben? | répond | répond |
| Welche Schicht ist am Freitag noch offen? | **pas compris** | répond |
| Welche Schichten sind am Donnerstag offen? | **pas compris** | répond |
| wer ist Sakra am 17.12.2026 bei Gleis Beispiel? | répond | répond |
| Wer ist am Freitag Sakra? | répond | répond |
| Hat Beispiel Ben am Montag Zeit? | **pas compris** | répond |
| Wie lange arbeitet Max Muster heute? | répond | répond |
| Wann hatte Max Muster zuletzt frei? | **pas compris** | répond |
| Welche Telefonnummer hat der Kunde von Bahnhof Muster? | répond | répond |
| Wer schläft in welchem Hotel? | répond | répond |
| Wer hat die Schlüssel vom Auto? | **pas compris** | dit ce que l'app ne tient pas |
| Welche Unterweisung fehlt? | droit : dit qui peut voir | droit : dit qui peut voir |
| Wer darf Auto fahren? | droit : dit qui peut voir | droit : dit qui peut voir |
| Was wurde am Plan geändert? | répond | répond |

</details>

<details><summary>Einsatzleitung : 35 questions, 0 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Wer ist morgen frei? | répond | répond |
| Wer kann am Samstag arbeiten? | répond | répond |
| Welche Posten sind nächste Woche offen? | répond | répond |
| Welche Schichten sind am Donnerstag offen? | **pas compris** | répond |
| Wer hat zwei Schichten am selben Tag? | répond | répond |
| Wer ist doppelt eingeplant? | répond | répond |
| Wer hat abgesagt? | répond | répond |
| Wer hat den Plan noch nicht bekommen? | répond | répond |
| Ist der Plan für nächste Woche fertig? | **pas compris** | répond |
| Wie viele Sipos brauche ich am Freitag? | **pas compris** | répond |
| Welche Baustelle hat keinen Sakra? | répond | répond |
| Wo fehlt noch ein Auto? | répond | répond |
| Wer fährt morgen nach Gleis Beispiel? | répond | répond |
| Wer ist am längsten nicht eingeplant? | répond | répond |
| Wer hat diese Woche die wenigsten Stunden? | répond | répond |
| Wer wohnt in der Nähe von Bahnhof Muster? | **pas compris** | dit ce que l'app ne tient pas |
| Welche Baustellen haben keinen Treffpunkt? | **pas compris** | répond |
| Welche Schichten haben keine Uhrzeit? | répond | répond |
| Wo fehlt der Ansprechpartner? | **pas compris** | répond |
| Welche Funktion fehlt am Freitag? | **pas compris** | répond |
| Wer kann Max Muster morgen ersetzen? | **pas compris** | répond |
| Wie lange geht die Schicht in Gleis Beispiel? | répond | répond |
| Wann war Beispiel Ben zuletzt auf Bahnhof Muster? | **pas compris** | répond |
| Welche Schichten wurden diese Woche storniert? | **pas compris** | répond |
| Wer hat am Wochenende gearbeitet? | répond | répond |
| Wie viele Nachtschichten hat Beispiel Ben? | répond | répond |
| Ist Anna Musterfrau am Montag verfügbar? | répond | répond |
| Wer hat Urlaub im Januar? | répond | répond |
| Wer ist nächste Woche krank? | répond | répond |
| Was ist für Bahnhof Muster geplant? | droit : dit qui peut voir | répond |
| Wer war gestern auf Gleis Beispiel? | répond | répond |
| Welche Baustelle beginnt am Montag? | répond | répond |
| Wie viele Leute brauchen wir für Gleis Beispiel? | **pas compris** | répond |
| Wer kann als Büp arbeiten? | répond | répond |
| Welcher Mitarbeiter hat noch nie in Gleis Beispiel gearbeitet? | répond | répond |

</details>

<details><summary>Statistiker : 31 questions, 1 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Wie viele Schichten hatten wir im November? | répond | répond |
| Wie viele Stunden haben wir diesen Monat gearbeitet? | répond | répond |
| Wie viele Mitarbeiter waren im Dezember im Einsatz? | répond | répond |
| Welche Baustelle hat die meisten Stunden? | **pas compris** | répond |
| Welcher Kunde hat die meisten Schichten? | **pas compris** | répond |
| Wie viele Nachtschichten hatten wir diesen Monat? | répond | répond |
| Wie hoch ist der Krankenstand? | droit : dit qui peut voir | droit : dit qui peut voir |
| Wie viele Tage Urlaub wurden genommen? | **pas compris** | **pas compris** |
| Wie viel Prozent der Schichten sind bestätigt? | **pas compris** | répond |
| Wie entwickelt sich der Umsatz? | répond | répond |
| Was kostet eine Schicht? | **pas compris** | dit ce que l'app ne tient pas |
| Welcher Monat war der stärkste? | **pas compris** | répond |
| Wie viele Leistungsnachweise hatten wir im November? | **pas compris** | droit : dit qui peut voir |
| Wie viele Kilometer sind wir gefahren? | droit : dit qui peut voir | dit ce que l'app ne tient pas |
| Wie viele Liter haben wir getankt? | droit : dit qui peut voir | droit : dit qui peut voir |
| Vergleiche November mit Dezember | répond | répond |
| Wie viele Baustellen hatten wir dieses Jahr? | **pas compris** | répond |
| Wie viele Ausfälle gab es? | répond | répond |
| Wie viele Schichten pro Mitarbeiter? | **pas compris** | répond |
| Durchschnittliche Stunden pro Mitarbeiter | **pas compris** | répond |
| Welche Funktion wird am meisten gebraucht? | **pas compris** | répond |
| Wie viele Abweichungen gab es im Dezember? | répond | répond |
| Welche Baustelle ist die teuerste? | **pas compris** | répond |
| Wie hoch sind die Reisekosten? | répond | répond |
| Wie viele neue Mitarbeiter hatten wir dieses Jahr? | droit : dit qui peut voir | droit : dit qui peut voir |
| Wie viele Stunden am Wochenende? | répond | répond |
| Wie viele Schichten wurden abgesagt? | répond | répond |
| Wie viele Leute arbeiten für Muster AG? | **pas compris** | répond |
| Welcher Wochentag ist am stärksten? | **pas compris** | répond |
| Wie viele offene Posten haben wir im Dezember? | répond | répond |
| Wie ist die Auslastung? | **pas compris** | répond |

</details>

<details><summary>Verwaltung : 32 questions, 10 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Welche Dokumente fehlen bei Max Muster? | droit : dit qui peut voir | droit : dit qui peut voir |
| Wessen Nachweis läuft im Januar ab? | répond | répond |
| Wer hat Geburtstag diesen Monat? | source non chargée au banc | source non chargée au banc |
| Wer hat bald Jubiläum? | **pas compris** | source non chargée au banc |
| Wessen Vertrag endet bald? | dit ce que l'app ne tient pas | dit ce que l'app ne tient pas |
| Wessen Probezeit endet? | dit ce que l'app ne tient pas | dit ce que l'app ne tient pas |
| Wer braucht eine neue Unterweisung? | droit : dit qui peut voir | droit : dit qui peut voir |
| Welche Urlaubsanträge sind offen? | répond | répond |
| Wie viel Urlaub hat Anna Musterfrau noch? | répond | répond |
| Wer hat noch viel Resturlaub? | répond | répond |
| Wie ist die Adresse von Max Muster? | répond | répond |
| Welche Telefonnummer hat Beispiel Ben? | répond | répond |
| Wer ist neu im Dezember? | source non chargée au banc | source non chargée au banc |
| Wer hat gekündigt? | répond | répond |
| Welche Krankmeldungen fehlen? | répond | répond |
| Wer ist länger als sechs Wochen krank? | répond | répond |
| Welche PSA wurde bestellt? | **pas compris** | **pas compris** |
| Wer hat keine Warnweste bekommen? | **pas compris** | **pas compris** |
| Wie viele Mitarbeiter arbeiten in Teilzeit? | source non chargée au banc | source non chargée au banc |
| Welche Schulungen sind im Januar? | **pas compris** | **pas compris** |
| Wer hat einen Sipo-Schein? | répond | répond |
| Welche Dokumente muss ich prüfen? | répond | répond |
| Welche Dokumente wurden abgelehnt? | **pas compris** | **pas compris** |
| Wer hat kein Foto? | **pas compris** | **pas compris** |
| Wer hat keinen Ausweis abgegeben? | **pas compris** | **pas compris** |
| Welche Personalakte ist unvollständig? | **pas compris** | **pas compris** |
| Wann hat Max Muster angefangen? | répond | répond |
| Welche Nationalität hat Max Muster? | **pas compris** | **pas compris** |
| Wer spricht Polnisch? | dit ce que l'app ne tient pas | dit ce que l'app ne tient pas |
| Hat Beispiel Ben einen Vertrag? | **pas compris** | **pas compris** |
| Welche Post ist neu? | **pas compris** | **pas compris** |
| Wer darf morgen nicht arbeiten? | répond | répond |

</details>

<details><summary>Unterkunft : 30 questions, 0 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Wer wohnt in Haus Muster? | répond | répond |
| Wer zieht aus am 21.12.2026 bei Bahnhof Muster? | droit : dit qui peut voir | répond |
| Wo schläft Max Muster? | répond | répond |
| Wer hat noch kein Bett? | répond | répond |
| Wie viele Betten sind frei? | répond | répond |
| Welche Unterkunft ist voll? | répond | répond |
| Wer zieht nächste Woche ein? | répond | répond |
| Wer zieht am Freitag aus? | répond | répond |
| Was kostet Haus Muster? | répond | répond |
| Wann endet der Mietvertrag von Haus Muster? | répond | répond |
| Welche Miete ist offen? | répond | répond |
| Wer braucht nächste Woche ein Bett? | répond | répond |
| Wo gibt es noch Platz in der Nähe von Bahnhof Muster? | **pas compris** | répond |
| Welche Unterkunft hat eine Küche? | **pas compris** | dit ce que l'app ne tient pas |
| Wer ist der Ansprechpartner von Haus Muster? | répond | répond |
| Wie ist die Adresse von Haus Muster? | répond | répond |
| Was kosten alle Unterkünfte im Dezember? | répond | répond |
| Welche Unterkunft ist die günstigste? | répond | répond |
| Wie lange bleibt Beispiel Ben noch? | répond | répond |
| Wer teilt sich ein Zimmer mit Max Muster? | **pas compris** | dit ce que l'app ne tient pas |
| Welche Häuser stehen leer? | répond | répond |
| Wie viele Leute schlafen heute in Haus Muster? | répond | répond |
| Welche Schäden gibt es? | **pas compris** | répond |
| Wann ist die nächste Übergabe? | **pas compris** | répond |
| Welche Kaution ist noch offen? | **pas compris** | répond |
| Wer hat den Schlüssel? | répond | répond |
| Sind alle für morgen untergebracht? | **pas compris** | répond |
| Welche Unterkunft endet im Januar? | répond | répond |
| Welche Buchung muss ich verlängern? | **pas compris** | répond |
| Wie viele Nächte war Max Muster im Hotel? | répond | répond |

</details>

<details><summary>Fahrgemeinschaft : 30 questions, 0 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Wer fährt morgen? | répond | répond |
| Wer hat noch kein Auto? | répond | répond |
| Wer hat noch keinen Platz? | répond | répond |
| Wo ist noch ein Platz frei? | répond | répond |
| Wann fahren wir morgen los? | répond | répond |
| Welche Fahrten sind morgen? | répond | répond |
| Wer fährt mit Max Muster? | répond | répond |
| Wer holt Beispiel Ben ab? | répond | répond |
| Welches Auto fährt nach Bahnhof Muster? | **pas compris** | répond |
| Wie viele Leute sitzen im Auto von Max Muster? | répond | répond |
| Welche Fahrt ist noch nicht bestätigt? | répond | répond |
| Wer hat die Fahrt abgesagt? | répond | répond |
| Wer ist heute zu spät losgefahren? | répond | répond |
| Welche Autos sind morgen frei? | répond | répond |
| Welche Fahrer haben keinen Führerschein? | **pas compris** | droit : dit qui peut voir |
| Wie weit ist es nach Bahnhof Muster? | **pas compris** | dit ce que l'app ne tient pas |
| Wo ist der Treffpunkt für Gleis Beispiel? | répond | répond |
| Wer fährt am Sonntag? | répond | répond |
| Welche Fahrt fehlt noch für nächste Woche? | répond | répond |
| Wer kann fahren? | droit : dit qui peut voir | droit : dit qui peut voir |
| Welche Autos haben Probleme? | **pas compris** | répond |
| Wer fährt am meisten? | répond | répond |
| Wie viele Fahrten hatten wir diese Woche? | répond | répond |
| Welche Fahrgemeinschaft ist voll? | **pas compris** | répond |
| Gibt es Probleme bei den Fahrten? | répond | répond |
| Wer fährt privat? | **pas compris** | répond |
| Was kosten die Fahrten? | **pas compris** | dit ce que l'app ne tient pas |
| Wer muss heute noch antworten? | répond | répond |
| Ist die Fahrt nach Gleis Beispiel bestätigt? | **pas compris** | répond |
| Wer hat am Montag keinen Fahrer? | répond | répond |

</details>

<details><summary>LN-Management : 30 questions, 0 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Welche LN fehlen? | répond | répond |
| Welche LN fehlen von gestern? | répond | répond |
| Welche LN wurden abgelehnt? | répond | répond |
| Warum wurde der LN von Bahnhof Muster abgelehnt? | répond | répond |
| Wer muss den LN von Bahnhof Muster schicken? | **pas compris** | répond |
| Welche LN sind noch nicht unterschrieben? | répond | répond |
| Was kann ich dem Kunden schicken? | **pas compris** | répond |
| Welche LN sind verschickt? | répond | répond |
| Wie viele LN haben wir im Dezember? | répond | répond |
| Wer schickt immer zu spät? | répond | répond |
| Welche LN sind für Muster AG offen? | répond | répond |
| Ist der LN von Gleis Beispiel da? | répond | répond |
| Was ist heute reingekommen? | répond | répond |
| Welche Scans sind nicht zugeordnet? | répond | répond |
| Welche Baustelle hat die meisten offenen LN? | répond | répond |
| Was fehlt im LN von Bahnhof Muster? | répond | répond |
| Welche LN sind älter als zwei Wochen? | **pas compris** | répond |
| Wie viele LN muss ich noch prüfen? | répond | répond |
| Welche LN kann ich abrechnen? | **pas compris** | répond |
| Welche LN haben keine A-Nummer? | répond | répond |
| Wer hat Bahnhof Muster geprüft? | **pas compris** | dit ce que l'app ne tient pas |
| Was habe ich heute geprüft? | répond | répond |
| Wie lange dauert es bis der Kunde unterschreibt? | répond | dit ce que l'app ne tient pas |
| Welcher Kunde unterschreibt nicht? | répond | répond |
| Welche LN aus KW 50 sind fertig? | répond | répond |
| Ist KW 50 komplett? | **pas compris** | répond |
| Welche Stunden stehen im LN von Bahnhof Muster? | répond | répond |
| Welche LN stimmen nicht mit dem Plan überein? | répond | répond |
| Welcher Kunde lehnt am meisten ab? | répond | répond |
| Wen muss ich heute anrufen? | répond | répond |

</details>

<details><summary>Qualitätsmanagement : 30 questions, 0 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Welche Abweichungen sind offen? | répond | répond |
| Welche Maßnahmen sind überfällig? | répond | répond |
| Wer ist für die Maßnahme verantwortlich? | répond | répond |
| Was ist im Dezember passiert? | **pas compris** | répond |
| Welche Unfälle hatten wir dieses Jahr? | droit : dit qui peut voir | droit : dit qui peut voir |
| Wann ist das nächste Audit? | répond | répond |
| Sind wir bereit für das Audit? | répond | répond |
| Welche Nachweise fehlen für das Audit? | **pas compris** | répond |
| Welche Unterweisungen sind abgelaufen? | **pas compris** | répond |
| Wo passieren die meisten Fehler? | **pas compris** | répond |
| Welche Abweichung ist die schlimmste? | répond | répond |
| Welche Reklamationen gibt es? | répond | répond |
| Welche Baustelle wurde lange nicht kontrolliert? | répond | répond |
| Welche Kontrollen gab es diese Woche? | **pas compris** | dit ce que l'app ne tient pas |
| Welche Prozesse sind veraltet? | **pas compris** | dit ce que l'app ne tient pas |
| Wie viele Abweichungen haben wir geschlossen? | répond | répond |
| Wie lange brauchen wir für eine Abweichung? | répond | répond |
| Wer hat die meisten Abweichungen? | répond | répond |
| Welche Ursachen kommen oft vor? | **pas compris** | répond |
| Ist Bahnhof Muster auditfähig? | **pas compris** | répond |
| Welche Dokumente laufen bald ab? | répond | répond |
| Welche Anforderungen der DB fehlen? | **pas compris** | répond |
| Welche Lehren haben wir gezogen? | **pas compris** | répond |
| Welche Abweichungen gibt es auf Gleis Beispiel? | répond | répond |
| Wer hat zu viel gearbeitet? | répond | répond |
| Wurde die Ruhezeit eingehalten? | **pas compris** | répond |
| Welche Einweisungen fehlen? | répond | répond |
| Wer hat keine gültige Tauglichkeit? | **pas compris** | répond |
| Welche Maßnahme wartet auf Prüfung? | répond | répond |
| Wie steht die DB-Erklärung? | répond | répond |

</details>

<details><summary>Projektmanager : 30 questions, 0 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Wie steht Muster-Projekt? | **pas compris** | répond |
| Welche Projekte laufen gerade? | **pas compris** | répond |
| Welches Projekt ist zu spät? | répond | répond |
| Wann endet Muster-Projekt? | répond | répond |
| Wie viele Stunden sind für Muster-Projekt noch übrig? | répond | répond |
| Welche Baustellen gehören zu Muster-Projekt? | **pas compris** | répond |
| Wer arbeitet an Muster-Projekt? | répond | répond |
| Was fehlt für Muster-Projekt? | répond | répond |
| Welche Nachträge sind offen? | répond | répond |
| Welche Projekte beginnen im Januar? | répond | répond |
| Wer ist der Kunde von Muster-Projekt? | répond | répond |
| Welche Projekte haben keinen Plan? | droit : dit qui peut voir | répond |
| Welches Projekt hat die meisten Stunden? | **pas compris** | répond |
| Haben wir genug Leute für Muster-Projekt? | répond | répond |
| Welche Betra gilt für Bahnhof Muster? | **pas compris** | répond |
| Welche Sperrpausen haben wir? | source non chargée au banc | source non chargée au banc |
| Welche Angebote sind offen? | répond | répond |
| Wie ist der Baufortschritt? | **pas compris** | dit ce que l'app ne tient pas |
| Welches Risiko hat Muster-Projekt? | **pas compris** | répond |
| Was wurde diese Woche geschafft? | **pas compris** | répond |
| Welche Unterlagen fehlen für Muster-Projekt? | droit : dit qui peut voir | droit : dit qui peut voir |
| Wer leitet Muster-Projekt? | **pas compris** | répond |
| Welche Meilensteine kommen? | **pas compris** | dit ce que l'app ne tient pas |
| Welche Projekte sind fertig? | **pas compris** | répond |
| Wie viele Schichten hat Muster-Projekt noch? | **pas compris** | répond |
| Was kostet Muster-Projekt? | **pas compris** | répond |
| Welche Aufträge haben wir von Muster AG? | **pas compris** | répond |
| Kann ich A-9001 annehmen? | répond | répond |
| Welche Projekte sind über dem Budget? | répond | répond |
| Was steht nächste Woche bei Muster-Projekt an? | **pas compris** | répond |

</details>

<details><summary>Lohn : 30 questions, 6 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Welche Löhne sind noch offen? | **pas compris** | **pas compris** |
| Wessen Ist-Zeiten fehlen? | répond | répond |
| Wer hat diesen Monat die meisten Stunden? | répond | répond |
| Wie viele Stunden hat Max Muster im Dezember? | répond | répond |
| Welche Abrechnung fehlt? | **pas compris** | **pas compris** |
| Ist der November fertig? | **pas compris** | **pas compris** |
| Wer hat Vorschuss bekommen? | répond | répond |
| Wie viel verdient Max Muster? | répond | répond |
| Wer hat Überstunden? | répond | répond |
| Welche Zuschläge hat Beispiel Ben? | répond | répond |
| Wer war krank im Dezember? | répond | répond |
| Wer hatte unbezahlten Urlaub? | **pas compris** | **pas compris** |
| Welche Reklamationen gibt es beim Lohn? | répond | répond |
| Wer ist neu und braucht einen Vertrag? | droit : dit qui peut voir | droit : dit qui peut voir |
| Wer ist ausgetreten? | droit : dit qui peut voir | droit : dit qui peut voir |
| Welche Schichten sind nicht bestätigt? | répond | répond |
| Wo weicht Ist von Plan ab? | répond | répond |
| Wer hat an Weihnachten gearbeitet? | répond | répond |
| Wer hat am Sonntag gearbeitet? | répond | répond |
| Ist die DATEV-Datei fertig? | répond | répond |
| Was muss ich heute machen? | répond | répond |
| Wer hat noch keinen Stundensatz? | répond | répond |
| Welche Tankbelege fehlen? | répond | répond |
| Wie viele Urlaubstage hatte Beispiel Ben? | répond | répond |
| Was ist die Summe der Löhne im November? | **pas compris** | **pas compris** |
| Wer hat mehr als 200 Stunden? | répond | répond |
| Wessen Lohn ist gestiegen? | répond | répond |
| Welche Spesen gibt es? | **pas compris** | **pas compris** |
| Wer bekommt Nachtzuschlag? | répond | répond |
| Welche Klärungen sind offen? | répond | répond |

</details>

<details><summary>Fuhrpark : 30 questions, 6 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Welches Auto ist frei? | répond | répond |
| Wer hat MU-ST 1? | répond | répond |
| Wann muss MU-ST 1 zum TÜV? | répond | répond |
| Welche Autos sind in der Werkstatt? | répond | répond |
| Welche Schäden sind offen? | répond | répond |
| Wer hat welchen Wagen? | répond | répond |
| Welche Fahrzeuge stehen herum? | répond | répond |
| Welche Autos brauchen wir morgen? | répond | répond |
| Welches Fahrzeug hat die meisten Kilometer? | répond | répond |
| Welcher Führerschein läuft ab? | répond | répond |
| Welche Autos sind gesperrt? | **pas compris** | répond |
| Wann war die letzte Inspektion von MU-ST 1? | **pas compris** | **pas compris** |
| Welche Fahrzeuge sind gemietet? | **pas compris** | **pas compris** |
| Wann muss der Mietwagen zurück? | **pas compris** | **pas compris** |
| Wer fährt morgen MU-ST 1? | répond | répond |
| Wie viele Autos haben wir? | **pas compris** | **pas compris** |
| Welche Übergaben fehlen? | répond | répond |
| Wo steht MU-ST 1? | répond | répond |
| Was kostet uns der Fuhrpark? | **pas compris** | répond |
| Welche Tankkarten gibt es? | dit ce que l'app ne tient pas | dit ce que l'app ne tient pas |
| Wer fährt heute mit MU-ST 1? | répond | répond |
| Welches Auto ist morgen frei? | répond | répond |
| Welche Autos stehen am Wochenende? | **pas compris** | **pas compris** |
| Wann muss MU-ST 1 zum TÜV? | répond | répond |
| Welche Fahrzeuge sind in der Werkstatt? | répond | répond |
| Welches Auto hat die meisten Kilometer? | répond | répond |
| Wer hat einen abgelaufenen Führerschein? | répond | répond |
| Welche Protokolle fehlen noch? | répond | répond |
| Welches Auto wird kaum benutzt? | **pas compris** | **pas compris** |
| Wie viele Schäden sind offen? | répond | répond |

</details>

<details><summary>Kraftstoff : 30 questions, 4 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Welche Belege fehlen? | répond | répond |
| Welche Anfragen sind offen? | droit : dit qui peut voir | droit : dit qui peut voir |
| Wer hat heute getankt? | répond | répond |
| Wie viel haben wir im Dezember getankt? | répond | répond |
| Welches Auto verbraucht am meisten? | source non chargée au banc | source non chargée au banc |
| Was ist auffällig? | répond | répond |
| Welche Baustelle kostet am meisten Kraftstoff? | répond | répond |
| Wann hat Max Muster zuletzt getankt? | répond | répond |
| Wer wartet auf Geld? | **pas compris** | **pas compris** |
| Wie viel kostet der Liter im Schnitt? | **pas compris** | **pas compris** |
| Was habe ich heute genehmigt? | répond | répond |
| Wer hat zu viel getankt? | répond | répond |
| Welche Tankungen sind ohne Schicht? | répond | répond |
| Wie viele Liter hat MU-ST 1 getankt? | répond | répond |
| Was wurde abgelehnt? | **pas compris** | **pas compris** |
| Wie viele Tankanfragen gab es diese Woche? | répond | répond |
| Wer hat am meisten getankt? | répond | répond |
| Welcher Beleg fehlt noch? | répond | répond |
| Was hat Max Muster diesen Monat getankt? | répond | répond |
| Welche Anfrage ist auffällig? | répond | répond |
| Wie viel haben wir im November getankt? | répond | répond |
| Wer bekommt noch Geld für Sprit? | répond | répond |
| Welche Belege sind doppelt? | droit : dit qui peut voir | droit : dit qui peut voir |
| Was kostet der Kraftstoff für Bahnhof Muster? | répond | répond |
| Welche Tankanfrage wartet am längsten? | répond | répond |
| Wie viel haben wir letzte Woche ausgegeben? | droit : dit qui peut voir | droit : dit qui peut voir |
| Welche Anfrage muss ich heute entscheiden? | répond | répond |
| Wer fährt morgen nach Gleis Beispiel? | droit : dit qui peut voir | droit : dit qui peut voir |
| Welcher Fahrer hat noch keinen Beleg geschickt? | répond | répond |
| Wie hoch ist der Spritpreis? | **pas compris** | **pas compris** |

</details>

<details><summary>Material : 30 questions, 8 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Was muss heute raus? | répond | répond |
| Was kommt heute zurück? | répond | répond |
| Welches Material fehlt? | répond | répond |
| Was ist unter Mindestbestand? | répond | répond |
| Wer hat das Funkgerät? | **pas compris** | **pas compris** |
| Wie viele Warnwesten haben wir? | **pas compris** | **pas compris** |
| Was ist kaputt? | répond | répond |
| Was ist überfällig? | répond | répond |
| Welches Material ist auf Bahnhof Muster? | répond | répond |
| Welche Geräte müssen geprüft werden? | répond | répond |
| Was wurde diese Woche ausgegeben? | répond | répond |
| Was wurde bestellt? | **pas compris** | **pas compris** |
| Was ist verloren gegangen? | répond | répond |
| Reicht das Material für nächste Woche? | répond | répond |
| Wo liegt das Funkgerät? | répond | répond |
| Was ist unter dem Mindestbestand? | répond | répond |
| Was muss ich nachbestellen? | répond | répond |
| Wer hat noch Material von uns? | répond | répond |
| Welches Material ist überfällig? | répond | répond |
| Was brauche ich morgen für Bahnhof Muster? | **pas compris** | répond |
| Was hat Beispiel Ben ausgeliehen? | **pas compris** | répond |
| Welches Gerät ist kaputt? | répond | répond |
| Welche Prüfung läuft bald ab? | **pas compris** | **pas compris** |
| Wie viele Funkgeräte sind im Lager? | **pas compris** | **pas compris** |
| Welche Baustelle hat am meisten Material? | répond | répond |
| Was kam diese Woche zurück? | **pas compris** | **pas compris** |
| Was fehlt für nächste Woche? | **pas compris** | **pas compris** |
| Wer hat etwas verloren? | répond | répond |
| Welche Schicht braucht Material am Freitag? | **pas compris** | **pas compris** |
| Was wurde heute ausgegeben? | répond | répond |

</details>

<details><summary>Administrator : 30 questions, 0 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Funktioniert alles? | répond | répond |
| Welche Funktion ist gestört? | répond | répond |
| Wer hat sich zuletzt angemeldet? | répond | répond |
| Welche Konten gibt es? | répond | répond |
| Welche Rechte hat die Verwaltung? | répond | répond |
| Wann war die letzte Sicherung? | dit ce que l'app ne tient pas | dit ce que l'app ne tient pas |
| Was wurde heute geändert? | répond | répond |
| Wer hat den Plan geändert? | répond | répond |
| Welche Version läuft? | dit ce que l'app ne tient pas | dit ce que l'app ne tient pas |
| Welche Fehler gab es heute? | **pas compris** | répond |
| Wie viele Nutzer haben wir? | répond | répond |
| Welche Schalter sind aus? | dit ce que l'app ne tient pas | dit ce que l'app ne tient pas |
| Ist der Server langsam? | **pas compris** | répond |
| Welche Daten fehlen? | **pas compris** | répond |
| Wer hat keinen Zugang? | répond | répond |
| Welcher Mitarbeiter hat kein Konto? | **pas compris** | répond |
| Was macht Josan automatisch? | **pas compris** | dit ce que l'app ne tient pas |
| Welche Benachrichtigungen sind rausgegangen? | **pas compris** | dit ce que l'app ne tient pas |
| Welche E-Mails wurden verschickt? | **pas compris** | dit ce que l'app ne tient pas |
| Wer ist gerade online? | répond | répond |
| Wer hat sich heute angemeldet? | répond | répond |
| Wer war noch nie angemeldet? | répond | répond |
| Wie viele Konten haben wir? | répond | répond |
| Was wurde heute geändert? | répond | répond |
| Wer darf den Lohn sehen? | répond | répond |
| Welche Rolle darf den Plan schreiben? | répond | répond |
| Gibt es doppelte Mitarbeiter? | répond | répond |
| Ist alles gespeichert? | **pas compris** | répond |
| Läuft das System? | **pas compris** | répond |
| Welche Schichten sind morgen offen? | **pas compris** | répond |

</details>

<details><summary>Mitarbeiter : 34 questions, 2 pas comprises</summary>

| Question | Avant | Maintenant |
|---|---|---|
| Wann fange ich morgen an? | répond | répond |
| Wo muss ich morgen hin? | répond | répond |
| Mit wem arbeite ich morgen? | répond | répond |
| Wer holt mich ab? | répond | répond |
| Hab ich am Wochenende frei? | **pas compris** | **pas compris** |
| Wann krieg ich mein Geld? | **pas compris** | **pas compris** |
| Wer ist heute dabei? | répond | répond |
| Wer ist der Teamleiter? | **pas compris** | répond |
| Wie lange muss ich heute arbeiten? | répond | répond |
| Was muss ich mitbringen? | répond | répond |
| Wie viele Stunden habe ich diese Woche? | répond | répond |
| Wie viel Urlaub habe ich noch? | répond | répond |
| Ist mein Urlaub genehmigt? | répond | répond |
| Wo schlafe ich? | répond | répond |
| Wie ist die Adresse der Baustelle? | **pas compris** | répond |
| Wer ist mein Sakra? | **pas compris** | répond |
| Muss ich an Silvester arbeiten? | source non chargée au banc | source non chargée au banc |
| Arbeite ich an Weihnachten? | répond | répond |
| Kann ich früher gehen? | répond | répond |
| Ich bin krank, was muss ich tun? | répond | répond |
| Wann ist meine Untersuchung? | répond | répond |
| Welche Schulung habe ich? | **pas compris** | répond |
| Fehlt mir ein Dokument? | répond | répond |
| Wo ist mein Vertrag? | **pas compris** | dit ce que l'app ne tient pas |
| Wie viel habe ich im November verdient? | répond | répond |
| Wie melde ich mich krank? | répond | répond |
| Wann ist Pause? | **pas compris** | dit ce que l'app ne tient pas |
| Was ist meine Funktion morgen? | **pas compris** | répond |
| Habe ich nächste Woche Nachtschicht? | répond | répond |
| Wie komme ich zur Baustelle? | **pas compris** | répond |
| Wie ist das Wetter morgen? | **pas compris** | dit ce que l'app ne tient pas |
| Hat sich mein Plan geändert? | **pas compris** | répond |
| Wurde meine Schicht abgesagt? | répond | répond |
| Welches Material habe ich noch? | répond | répond |

</details>

<!-- S1-ENDE -->

<!-- Z0-ANFANG -->
## Part de Z0 : les seize profils, matin et soir, la mesure, « Heute » de Josan (V5 §4.3, §5, §12)
Lot 5ed2354a1ad (`c4/z0-josan-profile-1224`, réuni avec zug17). « Vu » = dans l'app montée au banc, monde inventé, clés de la production ; la carte de chaque geste lue, jamais envoyée. Pas essayé : vraie base, vrai téléphone, vrai « Ja » du lot.

| Quoi | En ligne | Ce lot | Vu | Ce qui manque |
|---|---|---|---|---|
| « Heute » de Josan sur la même liste que « Mein digitaler Zwilling » et la Lage (S7-EINS, MANQUE) | non, il comptait seul et disait « nicht gemessen » à trois métiers | FAIT, même phrase, même ordre, même nombre | 15 profils à 390, 4 à 1440 | |
| Dans « Heute » : le bouton de la ligne fait faire le travail à Josan ; « öffnen » reste dans la feuille | non | FAIT | 15 profils | |
| Dans la Lage : la feuille d'une chose porte « Josan: Anmahnen » ; un toucher, la carte attend le « Ja » | non | FAIT | 8 profils | |
| « Dein Tag » (matin) et « Dein Abend » (dès 16 h) dans la Lage et maintenant chez Josan, avec gestes | la carte oui, les gestes non | FAIT | matin 15 profils, soir 3 | |
| « Wartet auf morgen » compté dans la même liste | non | FAIT | oui | |
| Un seul chiffre pour « hilft Josan ? » : « 30 % der Hinweise von Josan führten dazu, dass die Sache erledigt wurde » | les quatre nombres oui, le chiffre non | FAIT ; l'onglet « Heute » compte aussi | aux essais | des semaines de vraies données |
| Matin de l'Administrator : invitations qui attendent et santé du serveur (sauvegarde, tâches, envois), réglées depuis la Lage | non, trois écrans à ouvrir | FAIT, lot b130274892a (`c4/z0-admin-morgen-1224`) : « Erneut senden » sur place | 390 et 1440 | relancer une tâche du serveur : aucun geste n'existe, l'écran s'ouvre |
| Rien en haut de l'écran (ordre 556) | oui | inchangé : la Lage garde sa place et sa hauteur | oui | |

### Par profil : le geste que Josan fait d'une chose qui attend
| Profil | Gestes | Encore seulement un écran |
|---|---|---|
| Mitarbeiter | les siens, dans Heute (bestätigen, melden, hochladen) : pas touché | |
| Einsatzleitung | Posten besetzen, Ersatz suchen, alle erinnern, Ist-Zeiten anfordern, nachfragen | Tausch, Ruhezeit |
| Teamleiter | alle erinnern, LN anmahnen, Maßnahme, nachfragen | Status d'une Aufgabe, Schicht ohne Rückmeldung |
| Geschäftsführung | besetzen, erinnern, anmahnen, anfordern, nachfragen | überfällige Rechnung |
| Lohn | Ist-Zeiten und Tankbelege anfordern, alle erinnern, nachfragen | Ist-Abweichung, Abschluss : la personne décide |
| Verwaltung | Dokument anfordern, alle erinnern, Urlaub vorbereiten, nachfragen | Unfallanzeige, neue Person |
| Material | Rückgabe anmahnen, nachfragen | nicht bereit, Bestand nachbestellen |
| Fuhrpark | Protokolle anfordern, Führerschein, TÜV-Termin und Fahrzeug (la personne ajoute la date ou la plaque) | |
| Kraftstoff | Belege anfordern, Entscheidung vorbereiten | Salden, doppelte Belege |
| Unterkunft | la personne reçoit la question « Brauchst du ein Bett? » | buchen |
| Fahrgemeinschaft | Fahrt bestätigen, Besatzung informieren | |
| Statistiker | Einsatzleitung fragen (Kosten ohne Baustelle), nachfragen | |
| LN-Management | fehlende LN anmahnen | Rücklauf, Scan, Unterschrift |
| Projektmanager | Einsatzleitung fragen (Stunden ohne LV) | Nachtrag, Los |
| Qualitätsmanagement | Maßnahme anlegen, alle erinnern, nachfragen | Wirksamkeit |
| Administrator | besetzen, erinnern, anfordern, anmahnen | Rechte, doppelte Akten : la personne décide |

« Nachfragen » : la chose est à un autre métier ; la question part à lui, la réponse revient. Jamais le nom d'un document dans la question.
### N10 : les 255 phrases du concept V5, jouées chez Josan (lot b766fbf51b9, `c4/z0-smart-v5-1224`, pas en ligne)
Le détail, phrase par phrase et avec le nom de la fenêtre pour chaque défaut : `prets/SMART-V5-SAETZE-1224.md`.

| Quoi | Avant | Ce lot | Vu | Ce qui manque |
|---|---|---|---|---|
| Les 255 phrases de V5 §4.2, §7.4, §7.5, §8, §3 tapées chez Josan, sous le profil du domaine | jamais mesuré | mesuré : 126 répondent, 30 ouvrent un écran, 56 cartes (27 où il manque une donnée), 14 disent qui a le droit, 15 pas comprises, 2 « nicht gelesen » | banc, 1440 (Mitarbeiter 390) | 40 défauts donnés à S1, S2, A5, A1, MA-3 ; vrais nombres pas vérifiés un par un |
| Neuf phrases du plan (Entfernung, wer am nächsten wohnt, fehlende Strecken, Warum A und nicht B, Reihenfolge, Varianten, was der Woche fehlt) | « Diese Frage kenne ich nicht » | FAIT : carte « Im Plan vorbereiten », le « Ja » ouvre le plan, le Planungsassistent répond | 1440 et 390, Einsatzleitung | vraies distances |
| « Mach weiter » (V5 §8.4) | répondait par un manuel | FAIT au bureau : la liste de ce qui attend la personne | Teamleiter, Lohn | téléphone du Mitarbeiter (MA-3) |
<!-- Z0-ENDE -->

<!-- S5-ANFANG -->
## Part de S5 : la Lage de chaque profil, « Josan denkt mit », « Verbunden »
Essayé dans l'app montée au banc, monde inventé, clés de production. Pas essayé : la vraie base, un vrai téléphone, le mode sombre. Quatre lots, tous passés par « À poser », aucune clé neuve, aucune migration :
- **A** `c4/josan-tut-es-1224` @ e425106d755
- **B** `c4/lage-smart-sichtbar-1224` @ 5afd716baff
- **C** `c4/verbunden-zwoelf-1224` @ d75ff4447fb
- **D** `c4/josan-einspringen-1224` @ 6c1b5f94664

### Les 12 lignes de S5-LAGE.md
| Ligne | État | Preuve |
|---|---|---|
| Lisible au téléphone | remplacé par l'ordre du Chef du 24.12. (rien de replié) | la page reste longue à 360 : de 9 528 px (Fahrgemeinschaft) à 32 482 px (Geschäftsführung), dont 616 à 1 158 px ajoutés par B |
| D'abord ce qui est à la personne, avec un geste | fait, à la place voulue par le Chef (23.12., 19:40) | après le salut, la Kette et les tuiles, « Bei dir » vient entre 1 347 et 1 621 px à 360 chez les 15 profils du bureau ; donc pas dans le premier écran |
| Une seule liste | fait pour « Bei dir », la bande et le bouton J | les trois lisent la même liste. Les anciennes listes (« Heute zuerst », « Jetzt erledigen » …) sont restées dessous, sur ordre du Chef |
| Même chiffre | fait | Lage et bouton J au même moment : 25 sur 25. « 0 unbesetzte Schichten » est un but, pas un compte |
| Horizons Heute, Woche, Monat | fait, lot B | sans clic, tout en bas |
| Les sept dimensions et leur compte | fait, lot B | sans clic, tout en bas |
| Le livre des ordres de Josan | fait, lot B | sans clic, tout en bas |
| La bande aide aussi quand rien n'est ici | fait | elle dit « Am dringendsten … », avec « Lage öffnen » |
| La bande lit la même liste que la Lage | fait | voir « Une seule liste » |
| Une chose réglée disparaît partout | fait | « Später » : 8 essais sur 8 |
| Le compte écrans, profils, objets, catalogue | fait, lot C | banc `smart-mass` : 2 coques sur 2, 15 profils du bureau, 12 objets sur 12. Il était rouge dans zug15 (il ne reconnaissait plus le bouton du bureau). Le catalogue est à S1 |
| Phrases montrées, suivies, reportées, refusées, silence | fait | « Hilft Josan? » et « Was hat Josan verhindert? », seulement pour qui a déjà ce droit ; sans clic avec B |

### « Josan denkt mit », avec un geste qui fait le travail
| Quoi | État |
|---|---|
| Demander une pièce, une confirmation ou un accord sans quitter la page | fait, lot A : aperçu, envoi, vraie demande dans la base du banc ; deuxième touche : « Heute schon gefragt » ; une personne sans compte est nommée |
| Où | sous chaque chose de « Bei dir », dans la bande et dans la fenêtre de Josan ; jamais en haut (ordre 556) |
| Une place vide : demander à un remplaçant « Kannst du einspringen? » | fait, lot D : trois personnes à la fois, réponse Ja ou Nein dans l'app du Mitarbeiter, retour sur la même carte ; essayé en entier à 390 et 360. Pas de cloche chez la Disposition quand la réponse arrive : elle la lit sur la carte ou dans les Anforderungen |

### Les 4 lignes de S4-VERBUNDEN.md
| Ligne | État | Preuve |
|---|---|---|
| Les groupes et le clic, huit objets | fait | les huit rejoués à 360 sur le lot C : verts, ouverts en moins de 2 s avec un processeur ralenti 4 fois |
| « Verbunden » sur chaque objet | fait, lot C | Unterkunft, Fahrt, Projekt et Material-Artikel en plus, soit douze ; essayés à 360, 390 ou 1440, chaque première ligne ouvre un écran |
| « Was wäre, wenn » ailleurs que dans la Lage | fait | présent sur au moins 18 pages ; pas sur les pages de la paie |
| Herkunft, appui long, écran Audit-Probe | fait par S4 | prets/S4-VERBUNDEN.md ; pas rejoué par moi |
<!-- S5-ENDE -->

<!-- A1-ANFANG -->
## Part de A1 : le Wochenplan qui planifie, prévient, compare et retient (V5 §7.4)
Écrit le 24.12. vers 15:00. « Vu » = dans l'app montée au banc, monde inventé, Einsatzleitung, à 1440 (et 390 où c'est écrit). Rien n'a été essayé en vraie production. Clé : josan:zwilling_eins_1223, déjà allumée. Les 17 lignes MANQUE de inventaire/S6-PLANEN.md : 11 au Wochenplan (ici), 6 à la paie (§7.5, chez A5 et A6).

| N° | Ligne | État | Preuve |
|---|---|---|---|
| 1 | Véhicule jugé avant de proposer quelqu'un | fait, était déjà là | richter.js ; « Woche vorschlagen » vu |
| 2 | Trajet jugé | fait, était déjà là | richter.js ; km dans la raison |
| 3 | Lit jugé, y compris le lit libéré par un échange | fait, était déjà là | richter.js, bettenNachWechsel |
| 4 | Même règle pour Ersatz, variantes, « Was wäre wenn » | fait, était déjà là | les phrases vues une par une |
| 5 | Raisons d'une proposition, « Warum A und nicht B? » | fait, était déjà là | vu |
| 6 | Pourquoi quelqu'un est écarté | fait, était déjà là | vu |
| 7 | Distances : « Wie weit ist … », « Wer wohnt am nächsten … », Strecken manquantes | fait, était déjà là | vu |
| 8 | Unterkunft « nicht beurteilbar » : qui, quoi, à qui de le saisir ; « Prüfe die Unterkunft für … neu » | fait ; la phrase est neuve | c4/a1-smart-wege-1224, dans « À poser » ; vu, 390 aussi |
| 9 | Plan / Ist : à qui est l'écart, « Fordere die Ist-Zeiten an » | fait ; la phrase est neuve | c4/a1-smart-varianten-1224, dans zug18 ; vu |
| 10 | Phrases : plusieurs jours, Fülle, Dupliziere, Tausche, Ersatz, Kopiere, changer l'ordre ; « Bevorzuge kurze Wege » | fait ; « kurze Wege » est neuf | c4/a1-smart-wege-1224, dans « À poser » ; vu, 390 aussi |
| 11 | Comparer deux variantes : km, nuits, heures, Lohn estimé, équité du mois ; variantes gardées après un rechargement | fait ; Lohn estimé et variantes gardées sont neufs | c4/a1-smart-varianten-1224, dans zug18 ; vu |

En plus des 17 lignes :

| Quoi | État | Preuve |
|---|---|---|
| Il prévient dans le plan (§7.4.7) | les phrases étaient calculées, mais ne se voyaient pas ; maintenant en tête de « Zu tun » | c4/a1-smart-warnt-1224, dans « À poser » ; vu, 390 aussi : Doppelschicht, place, véhicule, Schicht incomplète. Ruhezeit, Nachweis et lit : essais seulement |
| Enregistrer une leçon (« Merke dir für … ») | fait, neuf | c4/a1-smart-lehre-1224, dans zug18 ; vu, revient sous « Zu tun » |
| « Diese Woche prüfen » (contrôle de la semaine) | était déjà là, marche | vu |

**Ce qui manque, dit franchement**
- Le coût d'une variante est le Lohn estimé des Schichten proposées, sans Fahrt ni Unterkunft : l'écran le dit.
- Une variante gardée reste sur l'appareil de la personne ; elle ne suit pas sur un autre téléphone.
- Teamleiter : ce profil lit le Wochenplan sans pouvoir y écrire, il n'a donc pas le champ de phrase. L'Einsatzleitung lit les leçons mais ne peut pas en écrire. Ce sont les droits d'aujourd'hui : au Chef de dire s'ils changent.
<!-- A1-ENDE -->

## N2 — chaque ordre jusqu'au bout, par profil (24.12., 19:00, branche c4/josan-auftraege-voll-1224)

Banc : `scripts/josan-handeln-1223/bis-zum-ende.mjs`. Pour chaque ordre : la phrase, la carte, « Ja », comparaison de la base, « rückgängig », comparaison. Monde inventé, aucune vraie personne.
Lettres : F fait (FR : défait ensuite par « Rückgängig ») · D fini dans le plan · – refus dit avant le Ja (pas le droit) · A réponse (calcul) · S ouvre seulement un écran · M la donnée d'essai manque sur le banc · E erreur du banc.
Les 15 profils du bureau sont tous rejoués sur l'état corrigé (17:33 à 18:46, 84 ordres chacun).

**Un seul « Ja » dans Josan (rejoué à 18:50 en Einsatzleitung, app montée)** : « Plane … mit einer SA und zwei SI » → la Baustelle est posée ; « Kopiere … Montag auf Samstag » → le jour est copié, « Rückgängig » le défait ; « Füll die offenen Posten » → 9 postes inscrits ; « Kopiere die Woche … » → la semaine est copiée. « Such einen Ersatz … » : le plan demande encore « Bestätigte Schicht ändern? » ; la ligne sous le champ et la carte le disent, rien n'est annoncé comme fait.

**Mitarbeiter** : ses 12 ordres à lui (krank, Urlaub, Material, Abweichung, Ist-Zeiten, Vorschuss, Tausch, Disposition …) : 10 exécutés dans la donnée, 2 où rien n'était ouvert (aucun Tankbeleg, tout déjà confirmé). Les 84 ordres du bureau dits dans son app : 8 recevaient une carte « Ja » puis un refus de la porte, 19 une carte « kann ich so noch nicht ». Réparé dans ce lot : un ordre du bureau est refusé avant tout « Ja », en une phrase qui dit ce qu'il peut faire lui-même (pas encore rejoué au banc).

| Profil | Ordres | Exécutés (Ja → donnée vérifiée) | dont défaits par « Rückgängig » | Finis dans le Planungsassistent | Refus dit avant le Ja (pas le droit) | Réponse (calcul) | Ouvre un écran | Manque la donnée d'essai | Autre |
|---|---|---|---|---|---|---|---|---|---|
| Chef | 84 | 48 | 40 | 0 | 3 | 4 | 10 | 18 | 1 |
| Admin | 84 | 51 | 43 | 5 | 1 | 4 | 4 | 19 | 0 |
| EL | 84 | 27 | 21 | 3 | 35 | 1 | 6 | 11 | 1 |
| TL | 84 | 28 | 19 | 0 | 41 | 3 | 4 | 8 | 0 |
| Verw | 84 | 24 | 18 | 0 | 48 | 0 | 4 | 8 | 0 |
| Lohn | 84 | 20 | 15 | 0 | 49 | 1 | 4 | 10 | 0 |
| LN | 84 | 25 | 16 | 0 | 50 | 1 | 3 | 5 | 0 |
| PM | 84 | 26 | 18 | 0 | 49 | 1 | 3 | 5 | 0 |
| QM | 84 | 22 | 15 | 0 | 49 | 3 | 4 | 5 | 1 |
| Stat | 84 | 25 | 17 | 0 | 50 | 1 | 3 | 5 | 0 |
| Mat | 84 | 21 | 16 | 0 | 56 | 0 | 3 | 4 | 0 |
| Fuhr | 84 | 21 | 15 | 0 | 47 | 2 | 7 | 7 | 0 |
| Kraft | 84 | 21 | 16 | 0 | 51 | 1 | 3 | 8 | 0 |
| Unt | 84 | 20 | 16 | 1 | 54 | 0 | 3 | 5 | 1 |
| FG | 84 | 17 | 13 | 2 | 51 | 1 | 6 | 6 | 1 |

| Ordre | Chef | Admin | EL | TL | Verw | Lohn | LN | PM | QM | Stat | Mat | Fuhr | Kraft | Unt | FG |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| plan-a1 | S | D | D | M | M | M | M | M | M | M | M | M | M | M | M |
| plan-a2 | S | D | D | S | S | S | S | S | S | S | S | S | S | S | S |
| plan-a3 | FR | FR | FR | – | – | – | – | – | – | – | – | – | – | – | – |
| plan-a4 | S | D | S | S | S | S | S | S | S | S | S | S | S | S | S |
| plan-a5 | FR | FR | FR | – | – | – | – | – | O | – | – | – | – | – | – |
| plan-a6 | S | S | S | S | S | S | F0 | F0 | S | F0 | F0 | F0 | F0 | D | D |
| plan-a7 | E | FR | E | FR | FR | FR | FR | FR | FR | FR | FR | A | FR | FR | FR |
| plan-a8 | Fr? | Fr? | Fr? | FR | – | FR | – | – | FR | – | – | – | – | – | – |
| plan-a9 | FR | FR | FR | FR | Fr? | Fr? | FR | FR | FR | FR | FR | FR | FR | X | X |
| plan-a10 | S | D | D | S | S | S | S | S | S | S | S | S | S | S | S |
| plan-a11 | M | M | M | – | – | – | – | – | – | – | – | – | – | – | – |
| pers-a1 | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR |
| pers-a2 | F0 | F0 | – | F0 | F0 | – | – | – | – | – | – | – | – | – | – |
| pers-a3 | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – |
| pers-a4 | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR |
| pers-a5 | FR | FR | – | – | FR | – | – | – | – | – | – | – | – | – | – |
| pers-a6 | FR | FR | – | – | FR | – | – | – | FR | – | – | – | – | – | – |
| ln-a1 | FR | FR | – | Fr? | – | – | Fr? | – | – | – | – | – | – | – | – |
| ln-a2 | M | M | M | M | M | M | M | – | – | – | – | M | M | – | – |
| ln-a3 | FR | FR | – | FR | – | – | FR | – | – | – | – | – | – | – | – |
| ln-a4 | FR | FR | – | FR | – | – | FR | – | – | – | – | – | – | – | – |
| ln-a5 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 |
| ln-a6 | F | F | F0 | F0 | F | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 |
| lohn-a1 | FR | FR | FR | – | – | FR | – | – | – | – | – | – | – | – | – |
| lohn-a2 | M | M | – | – | – | M | – | – | – | – | – | – | M | – | – |
| lohn-a3 | A | A | – | A | – | A | – | – | – | – | – | – | – | – | – |
| lohn-a4 | M | M | – | – | – | M | – | – | – | – | – | – | – | – | – |
| lohn-a5 | FR | FR | – | – | – | FR | – | – | – | – | – | – | – | – | – |
| lohn-a6 | M | M | – | – | – | M | – | – | – | – | – | – | – | – | – |
| mat-a1 | FR | FR | FR | – | – | – | – | – | – | – | FR | – | – | – | – |
| mat-a2 | FR | FR | FR | – | – | – | – | – | – | – | FR | – | – | – | – |
| mat-a3 | M | M | M | – | – | – | – | – | – | – | M | – | – | – | – |
| mat-a4 | FR | FR | FR | FR | FR | FR | FR | FR | – | FR | FR | FR | FR | FR | FR |
| fz-a1 | M | M | – | – | – | – | – | – | – | – | – | M | – | – | – |
| fz-a2 | FR | FR | – | – | – | – | – | – | – | – | – | FR | – | – | – |
| fz-a3 | FR | FR | – | – | – | – | – | – | – | – | – | FR | – | – | – |
| fz-a4 | S | D | S | – | – | – | – | – | – | – | – | S | – | – | D |
| fz-a5 | A | A | A | – | – | – | – | – | A | – | – | A | A | – | A |
| fuel-a1 | S | FR | – | – | – | – | – | – | – | – | – | – | FR | – | – |
| fuel-a2 | FR | FR | – | – | – | – | – | – | – | – | – | – | FR | – | – |
| fuel-a3 | M | M | – | – | – | – | – | – | – | – | – | – | M | – | – |
| fuel-a4 | M | M | – | – | – | M | – | – | – | – | – | – | M | – | – |
| unt-a1 | FR | FR | FR | – | FR | – | – | – | – | – | – | – | – | FR | – |
| unt-a2 | FR | FR | FR | – | FR | – | – | – | – | – | – | – | – | FR | – |
| unt-a3 | M | M | M | M | M | – | – | M | M | M | – | – | – | M | M |
| unt-a4 | FR | FR | M | – | FR | – | – | – | – | – | – | – | – | FR | – |
| fg-a1 | S | S | S | – | – | – | – | – | – | – | – | S | – | – | S |
| fg-a2 | M | M | M | – | – | – | – | – | – | – | – | M | – | – | M |
| fg-a3 | S | S | S | – | – | – | – | – | – | – | – | S | – | – | S |
| fg-a4 | S | S | S | – | – | – | – | – | – | – | – | S | – | – | S |
| wi-a1 | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR |
| wi-a2 | FR | FR | – | – | – | – | – | – | – | FR | – | – | – | – | – |
| wi-a3 | M | M | M | M | M | – | – | M | M | M | – | – | – | M | M |
| wi-a4 | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR |
| wi-a5 | FR | FR | – | – | – | – | – | FR | – | FR | – | – | – | – | – |
| pro-a1 | A | A | – | A | – | – | A | A | A | A | – | – | – | – | – |
| pro-a2 | FR | FR | – | – | – | – | – | FR | – | Fr? | – | – | – | – | – |
| pro-a3 | FR | FR | – | – | – | – | – | FR | – | FR | – | – | – | – | – |
| pro-a4 | FR | FR | – | Fr? | – | – | Fr? | Fr? | Fr? | Fr? | – | – | – | – | – |
| pro-a5 | FR | FR | – | – | – | – | – | FR | – | – | – | – | – | – | – |
| qm-a1 | F | F | F | F | F | F | F | F | F | F | F | F | F | F | F |
| qm-a2 | FR | FR | FR | FR | – | – | – | – | FR | – | – | – | – | – | – |
| qm-a3 | FR | FR | – | Fr? | – | – | Fr? | Fr? | Fr? | – | – | – | – | – | – |
| qm-a4 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 | F0 |
| qm-a5 | M | M | – | M | – | – | – | – | – | – | – | – | – | – | – |
| qm-a6 | FR | FR | – | Fr? | – | – | Fr? | Fr? | Fr? | Fr? | – | – | – | – | – |
| koo-a1 | FR | FR | FR | FR | FR | FR | FR | FR | – | FR | FR | FR | FR | FR | FR |
| koo-a2 | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M |
| koo-a3 | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M |
| koo-a4 | FR | FR | FR | FR | FR | M | FR | FR | FR | FR | FR | FR | FR | FR | FR |
| koo-a5 | FR | FR | – | FR | – | – | – | – | – | – | – | – | – | – | – |
| kom-a1 | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR |
| kom-a2 | F | F | F | – | – | – | – | – | – | – | – | – | – | – | – |
| kom-a3 | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR |
| kom-a4 | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR |
| dok-a1 | M | M | M | M | M | M | M | – | – | – | – | M | M | – | – |
| dok-a2 | F | F | – | – | – | – | – | – | – | – | – | F | – | – | – |
| dok-a3 | A | A | – | A | – | – | – | – | A | – | – | – | – | – | – |
| sys-a1 | M | M | – | – | M | – | – | – | – | – | – | – | – | – | – |
| sys-a2 | – | FR | – | – | – | – | – | – | – | – | – | – | – | – | – |
| sys-a3 | – | M | – | – | – | – | – | – | – | – | – | – | – | – | – |
| sys-a4 | M | M | M | – | – | – | – | – | – | – | – | – | – | – | – |
| grp-1 | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR |
| grp-2 | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR | FR |
