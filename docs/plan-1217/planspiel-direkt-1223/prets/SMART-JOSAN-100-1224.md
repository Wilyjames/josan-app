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
| qm-a5 | Schreib eine Lektion für eine Baustelle. | Admin, Chef, TL | le Qualitätsmanagement n’a pas ce droit d’écriture (à décider par le Chef) |
| qm-a6 | Bereite die Meldung an den Auftraggeber vor. | Admin, Chef, TL, Stat, LN, PM, QM | devient une tâche à soi, avec le texte ; rien ne part au client |
| koo-a1 | Weise eine Aufgabe einer Abteilung zu. | Tous |  |
| koo-a2 | Verschieb eine Aufgabe auf einen anderen Tag. | Tous |  |
| koo-a3 | Lehn eine Aufgabe mit Begründung ab. | Tous |  |
| koo-a4 | Frag eine andere Abteilung für mich. | Tous |  |
| koo-a5 | Setz das Wochenziel. | Admin, Chef, TL |  |
| kom-a1 | Schick einem Team eine Nachricht in seiner Sprache. | Tous |  |
| kom-a2 | Bereite die Nachricht mit dem Plan vor. | Admin, Chef, EL | sans retour, dit avant |
| kom-a3 | Übersetz das für eine Person. | Tous | PAS FAIT : l’app ne traduit pas de texte libre (fonction serveur à écrire) ; la carte le dit |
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

<!-- S5-ANFANG -->
## Part de S5 : la Lage de chaque profil, « Josan denkt mit », « Verbunden »
Essayé dans l'app montée au banc, monde inventé, clés de production. Pas essayé : la vraie base, un vrai téléphone, le mode sombre. Trois lots, tous dans « À poser », aucune clé neuve, aucune migration :
- **A** `c4/josan-tut-es-1224` @ e425106d755
- **B** `c4/lage-smart-sichtbar-1224` @ 5afd716baff
- **C** `c4/verbunden-zwoelf-1224` @ d75ff4447fb

### Les 12 lignes de S5-LAGE.md
| Ligne | État | Preuve |
|---|---|---|
| Lisible au téléphone | remplacé par l'ordre du Chef du 24.12. (rien de replié) | la page reste longue à 360 : de 9 528 px (Fahrgemeinschaft) à 32 482 px (Geschäftsführung), environ 1 000 px de plus en moyenne avec B |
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
| Une Schicht sans personne : demander à un remplaçant « Kannst du einspringen? » | **MANQUE** : il faut un Ja / Nein chez le Mitarbeiter et la réponse chez la Disposition. « Besetzen » mène déjà au bon Kasten |

### Les 4 lignes de S4-VERBUNDEN.md
| Ligne | État | Preuve |
|---|---|---|
| Les groupes et le clic, huit objets | fait | rejoué à 360 sur le contenu de A : sept objets verts ; la Baustelle non jugée, mon outil refermait son volet déjà ouvert (corrigé, pas rejoué) |
| « Verbunden » sur chaque objet | fait, lot C | Unterkunft, Fahrt, Projekt et Material-Artikel en plus, soit douze ; essayés à 360, 390 ou 1440, chaque première ligne ouvre un écran |
| « Was wäre, wenn » ailleurs que dans la Lage | fait | présent sur au moins 18 pages ; pas sur les pages de la paie |
| Herkunft, appui long, écran Audit-Probe | fait par S4 | prets/S4-VERBUNDEN.md ; pas rejoué par moi |
<!-- S5-ENDE -->
