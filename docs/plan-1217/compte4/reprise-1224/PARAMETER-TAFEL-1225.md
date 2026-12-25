# TOUS LES PARAMÈTRES (REGLER-100 n° 1, Z3, 25.12.)
Faite du code lui-même : `PARAMETER_TAFEL=<fichier> npx vitest run src/__tests__/parameter-1225/tafel`. « Standard » est la valeur de l'app, jamais une valeur réelle.
**Qui change** : Fristen, délais de l'entreprise et objectifs : le droit « planspiel.einstellen », relu au serveur. Valeurs de secours : Geschäftsführung et Administrator. Niveaux, argent, paie, droits : le Chef seul.
**Essai garde** : `src/__tests__/parameter-1225/parameter.test.js` : une Frist sans lecteur, une valeur d'app_config oubliée, un délai écrit dans deux fichiers ou exporté sans lecteur est rouge. Essayé à l'envers : les deux fautes posées exprès sortent.

## Trouvé et réparé
| Paramètre | Avant | Maintenant |
|---|---|---|
| TÜV et Führerschein, trois avertissements (60, 30, 7) | réglables, le serveur sonnait au nouveau jour, mais la liste du Fuhrpark, TÜV & Wartung, le besoin de la semaine, la cloche de l'app et quatre lectures de la ville gardaient 30 | tout lit la même Frist, avec la règle du serveur |
| Nachweis, avertir avant la fin (30) | la ville (deux lectures) et la page des Scheine gardaient 30 | même Frist |
| Aufgabe ohne Antwort (24 h) | le serveur suivait la Frist, l'app non | même Frist |
| Nachrichten ohne Antwort (7 jours) | seulement dans le code | se règle dans « Einstellungen » |
| Matériel dehors, fin de location, fin de contrat, « Noch aktuell? » | chaque nombre écrit deux fois, module et ville | écrit une fois |

## Reste
| Quoi | Pourquoi |
|---|---|
| Rolle de la Weitergabe d'un LN, rappel du Tankbeleg (app_config) | sans effet en production : le chemin du serveur qui les lit ne tourne pas |
| Fin d'un contrat de logement | « Regeln » de l'Unterkunft peut dire autre chose que 60 ; la ville lit encore 60 (LOTS-VILLE) |
| Ablauf resté sans mouvement (30 jours) | aucun écran n'appelle cette règle |

### Fristen (39) · table zwilling_frist · se règlent dans « Einstellungen » (app, ville, Wily)
| Nom | Standard | Unité | Où elle agit |
|---|---|---|---|
| Wann eine offene Schicht dringend wird | 72 | stunden | Entscheidungen: Dringlichkeit vor Schichtbeginn |
| Zeit für eine Entscheidung | 2 | werktage | Ziel Geschäftsführung: Entscheidungen |
| Zeit für eine blockierte Aufgabe | 2 | tage | Ziel Teamleiter: blockierte Aufgaben |
| Wann die Schichten bestätigt sein sollen | 2 | tage | Ziel Einsatzleitung: Plan vor Wochenbeginn |
| Zeit, eine Abwesenheit einzuordnen | 1 | tage | Ziel Einsatzleitung: Abwesenheit qualifiziert |
| Zeit für einen Vorschuss | 2 | werktage | Ziel Lohn: Vorschüsse |
| Wann der Leistungsnachweis raus sein soll | 3 | werktage | Ziel LN: Versand nach der Woche |
| Zeit, einen Rücklauf zu prüfen | 2 | werktage | Ziel LN: Rücklauf geprüft |
| Zeit, einen Tankbeleg zu prüfen | 48 | stunden | Ziel Kraftstoff: Tankbeleg geprüft |
| Zeit, einen Mangel zu bewerten | 5 | werktage | Ziel QM: Nichtkonformität bewertet |
| Erste Erinnerung an einen Schritt | 1 | werktage | Netz: Erinnerung nach Fristablauf |
| Schritt an die Vertretung geben | 2 | werktage | Netz: an die Vertretung |
| Schritt an die Leitung geben | 3 | werktage | Netz: an die Leitung |
| Schritt an die Geschäftsführung geben | 5 | werktage | Netz: an die Geschäftsführung |
| Aufgabe ohne Antwort weitergeben | 24 | stunden | Aufgaben: „Aufgabe eskaliert“ ohne Rückmeldung |
| Erste Erinnerung an die Mitarbeiter | 1 | tage | Bestätigung: erste Erinnerung |
| Zweite Erinnerung an die Mitarbeiter | 3 | tage | Bestätigung: zweite Erinnerung |
| Einsatzplan: erste Erinnerung | 1 | tage | Einsatzplanung bestätigen: erste Erinnerung |
| Einsatzplan: zweite Erinnerung | 3 | tage | Einsatzplanung bestätigen: zweite Erinnerung |
| TÜV: erste Warnung | 60 | tage | Fuhrpark: TÜV, erste Vorwarnung |
| TÜV: zweite Warnung | 30 | tage | Fuhrpark: TÜV, zweite Vorwarnung |
| TÜV: letzte Warnung | 7 | tage | Fuhrpark: TÜV, letzte Vorwarnung |
| Führerschein: erste Warnung | 60 | tage | Fuhrpark: Führerschein, erste Vorwarnung |
| Führerschein: zweite Warnung | 30 | tage | Fuhrpark: Führerschein, zweite Vorwarnung |
| Führerschein: letzte Warnung | 7 | tage | Fuhrpark: Führerschein, letzte Vorwarnung |
| Nachweis: Warnung vor Ablauf | 30 | tage | Vorschau: Nachweise vor Ablauf melden (ohne Einstellung: Stammdaten, sonst 30 Tage) |
| Beim Nachtrag nachfassen | 14 | tage | Projekte: Nachtrag ohne Entscheidung nachfassen (ohne Einstellung im Projekt) |
| Ab wann eine Zahl alt ist | 24 | stunden | Zwilling: Messung gilt als veraltet |
| Nachrichten ohne Antwort | 7 | tage | Kommunikation: Nachrichten ohne Antwort |
| Wann ein offener Ablauf als liegen geblieben gilt | 30 | tage | Abläufe: offen, aber lange nicht bewegt |
| Leistungsnachweis: fällig nach der Schicht | 7 | tage | Lage: Leistungsnachweis fällig nach der Schicht (Nachweis im Zeitraum) |
| Störung: Absage | 2 | stunden | Störungen: Absage |
| Störung: hindert eine Schicht | 1 | tage | Störungen: Hindert eine Schicht |
| Störung: eine Person wartet | 1 | werktage | Störungen: Eine Person wartet |
| Störung: Tagesbericht | 1 | tage | Störungen: Tagesbericht |
| Störung: Leistungsnachweis | 3 | werktage | Störungen: Leistungsnachweis |
| Störung: Angabe fehlt | 7 | tage | Störungen: Angabe fehlt |
| Störung: Geld | 5 | werktage | Störungen: Geld |
| Wie weit voraus geprüft wird | 28 | tage | Bedingungen: Vorlauf der Prüfung (alle acht) |

### Délais de l'entreprise (7) · app_config · « Einstellungen »
| Nom | Standard | Bornes | Lue par |
|---|---|---|---|
| Zeit für die Bestätigung nach dem Versand | 24 | 1 à 168 | app, ville, serveur |
| Von der Erinnerung zur Weitergabe | 12 | 1 à 168 | app, ville, serveur |
| Leistungsnachweis: Weitergabe nach Ablehnungen | 2 | 2 à 10 | app, ville, serveur |
| Vor der Abfahrt: Erinnerung | 96 | 1 à 336 | app, ville |
| Vor der Abfahrt: dringende Erinnerung | 48 | 1 à 336 | app, ville |
| Vor der Abfahrt: Einsatzleitung alarmieren | 24 | 1 à 336 | app, ville |
| Vor der Abfahrt: Ersatz vorschlagen | 8 | 1 à 336 | app, ville |

### Valeurs de secours (5) · table standardwerte · « Einstellungen » et « was fehlt »
| Nom | Standard | Unité | Sert à |
|---|---|---|---|
| Preis einer Nacht je Person | 35 | € | Vergleich „Unterkunft oder Fahrt“ und Mehrkosten im Digitalen Zwilling |
| Kosten je Kilometer | 0.3 | € | Fahrtkosten, wenn Verbrauch oder Literpreis fehlt |
| Ersatzfahrzeug je Tag | 85 | € | Mehrkosten, wenn eine Schicht ein anderes Fahrzeug braucht |
| Material ohne Preis, je Stück | 25 | € | Wert des Lagers und Materialkosten einer Baustelle |
| Mindestbestand ohne eigenen Wert | 1 | Stück | Hinweis „Nachbestellen“ bei Artikeln ohne Mindestbestand |

### Autres valeurs d'app_config
| Clé | Unité | Où | Lue par |
|---|---|---|---|
| kraftstoff_verbrauch_auto_l100 | l/100 km | Kraftstoff, Auswertung | app, ville, serveur |
| kraftstoff_verbrauch_bus_l100 | l/100 km | Kraftstoff, Auswertung | app, ville, serveur |
| kraftstoff_preis_eur_l | €/l | Stammdaten | ville, serveur |
| pausenregeln | Tabelle | fest : la loi et la paie | ville, serveur |
| zuverlaessigkeit_start | Punkte | fest : base d'une note | ville, serveur |
| bewertung_delta_stellungnahme | Punkte | fest : base d'une note | ville, serveur |
| netz_frist_mindest | Werktage | fest : garde du serveur | serveur |
| ln_eskalation_rolle | – | **sans effet en production** : montrée, pas réglable | un chemin du serveur qui ne tourne pas |
| tankbeleg_erinnerung_tage | – | **sans effet en production** : montrée, pas réglable | un chemin du serveur qui ne tourne pas |

### Valeurs de l'entreprise dans leurs modules (55)
| Groupe | Nom | Standard |
|---|---|---|
| Unterkunft: Wer wird Kandidat | Kandidat ab (km, einfache Fahrt) | 400 km |
| Unterkunft: Wer wird Kandidat | Kandidat ab (Minuten, einfache Fahrt) | 180 Min. |
| Unterkunft: Wer wird Kandidat | Schwellen verknüpfen | eine Schwelle reicht (km oder Minuten) |
| Unterkunft: Wer wird Kandidat | Mindestens Tage in Folge | 2 Tage |
| Unterkunft: Aus welchem Grund die automatische Prüfung auswählt | Entfernung oder Fahrzeit über der Schwelle | an |
| Unterkunft: Aus welchem Grund die automatische Prüfung auswählt | Fahrtkosten aus den eigenen Tankanfragen | an |
| Unterkunft: Aus welchem Grund die automatische Prüfung auswählt | Gemessene Strecke (Hand, Matrix oder Tankanfrage) | an |
| Unterkunft: Aus welchem Grund die automatische Prüfung auswählt | Ruhezeit unter 11 Std. zwischen zwei Schichten, wenn er nicht in der Nähe wohnt | an |
| Unterkunft: Aus welchem Grund die automatische Prüfung auswählt | Entfernung nach Postleitzahl geschätzt, wenn er nicht in der Nähe wohnt | an |
| Unterkunft: Aus welchem Grund die automatische Prüfung auswählt | Nie automatisch auswählen | niemand ausgeschlossen |
| Unterkunft: Hinweise aus Tankgeld und Ruhe | Tankgeld-Hinweis ab (€ je Woche) | 150 € |
| Unterkunft: Hinweise aus Tankgeld und Ruhe | Tankgeld-Hinweis ab (Tage) | 2 Tage |
| Unterkunft: Hinweise aus Tankgeld und Ruhe | Tankgeld dringend ab (€ je Woche) | 400 € |
| Unterkunft: Hinweise aus Tankgeld und Ruhe | Ruhe-Hinweis ab (Tage täglich pendeln in Folge) | 5 Tage |
| Unterkunft: Hinweise aus Tankgeld und Ruhe | Ruhe-Hinweis für Mitfahrer: Faktor auf die Tage | 2 |
| Unterkunft: Entscheidung | Empfehlung ab Ersparnis (%) | 15 % |
| Unterkunft: Entscheidung | Höchstpreis pro Nacht | kein Höchstpreis |
| Unterkunft: Entscheidung | Vorlauf für die Entscheidung (Tage) | 3 Tage |
| Unterkunft: Entscheidung | Zimmer teilen erlaubt | nein |
| Unterkunft: Fahrtkosten | Regel der Fahrtkosten | keine eigene Regel: Tankgeld mit den Werten aus Kraftstoff |
| Unterkunft: Fahrtkosten | Kilometersatz (€ je km) | leer |
| Unterkunft: Fahrtkosten | Verbrauch (l je 100 km) | leer |
| Unterkunft: Fahrtkosten | Kraftstoffpreis (€ je l) | leer |
| Unterkunft: Fahrtkosten | Weitere Fahrtkosten (€) | 0,00 € |
| Unterkunft: Fahrtkosten | Adresse der Suche nach Unterkünften | leer |
| Kraftstoff | Verbrauch Auto (l je 100 km) | 8 l |
| Kraftstoff | Verbrauch Bus (l je 100 km) | 12 l |
| Kraftstoff | Kraftstoffpreis (€ je l) | 2,00 € (Startwert) |
| Kraftstoff | Umweg auf die Strecke (%) | 5 % |
| Kraftstoff | Budget für Kraftstoff | kein Budget gesetzt |
| Kraftstoff | Erinnerung an den Tankbeleg nach | 14 Tagen |
| Arbeitszeit, Pausen und Urlaub | Pausenregel | ab 5 Std.: 30 Min. · ab 9 Std.: 45 Min. · ab 10 Std.: 60 Min. |
| Arbeitszeit, Pausen und Urlaub | Ruhezeit zwischen zwei Schichten | 11 Std. |
| Arbeitszeit, Pausen und Urlaub | Höchste Arbeitszeit am Tag | 10 Std. |
| Arbeitszeit, Pausen und Urlaub | Ziel: Stunden in der Woche | 40 Std. |
| Arbeitszeit, Pausen und Urlaub | Abweichung vom Plan, ab der die Einsatzleitung prüft | 15 Min. |
| Arbeitszeit, Pausen und Urlaub | Urlaubstage im Jahr | 25 Tage |
| Arbeitszeit, Pausen und Urlaub | Übertragener Urlaub verfällt am | 31.03. |
| Arbeitszeit, Pausen und Urlaub | Welche Nachweise die Planung sperren | Nur ein abgelaufener Nachweis sperrt. Ein fehlender sperrt niemanden. |
| Bestätigung, Erinnerung und Weitergabe | Frist für die Bestätigung einer Schicht | 24 Std. |
| Bestätigung, Erinnerung und Weitergabe | Abstand zwischen zwei Erinnerungen | 12 Std. |
| Bestätigung, Erinnerung und Weitergabe | Leistungsnachweis: Weitergabe nach so vielen Ablehnungen | 2 |
| Bestätigung, Erinnerung und Weitergabe | Leistungsnachweis: Weitergabe an | Teamleiter |
| Geld | Ziel für die Marge (%) | 20 % |
| Geld | Kostenmodell (Kosten je Monat, Person oder Stunde) | leer |
| Geld | Preise für Material | leer |
| Bewertung | Startwert der Zuverlässigkeit | 100 |
| Bewertung | Abzug nach einer Stellungnahme | -5 |
| Bewertung | Eigene Regeln der Bewertung | keine: Es gelten die Regeln der App |
| Lohn | Zuschläge | – |
| Lohn | Bezahlter Ausfall mit Zuschlägen | – |
| Lohn | Sätze im Lohnnachweis | – |
| Was die App nicht kennt: Annahmen der Probe | Geschwindigkeit für die Fahrzeit | – |
| Was die App nicht kennt: Annahmen der Probe | Preis für eine Nacht in der Unterkunft | – |
| Was die App nicht kennt: Annahmen der Probe | Kosten für einen Fahrzeugwechsel | – |

### Nombres fixes du code (13)
| Nom | Valeur | Pourquoi fixe |
|---|---|---|
| Heures par semaine, alarme | 48 Std. | la loi |
| Ruhezeit, heures par jour, pauses | 11 Std., 10 Std. | la loi et la paie |
| Minijob, Verpflegung | – | la loi et la paie |
| Lohn, Vorschuss, Lexoffice | – | le Chef seul |
| Material dehors trop longtemps | 7 Tage | le serveur compte les mêmes 7 jours dans son propre code : régler l'app seule ferait deux vérités |
| Fin d'une location | 3 Tage | le serveur a les mêmes 3 jours |
| Unterkunft, « Noch aktuell? » | 7 Tage | le serveur a les mêmes 7 jours |
| Klärung d'un Leistungsnachweis | 2 Werktage | le serveur a les mêmes 2 jours |
| Klage sans réponse (Qualität) | 48 Werkstunden | l'étage fait partie de l'identité de la cloche |
| Contrat : tolérance au-dessus des heures | 15 % | touche aux heures payées : le Chef |
| Certificat jamais reçu, dossier fermé | 30 Tage | touche à la paie |
| Archive des informations | 30 Tage | rangement, rien n'est perdu |
| Attentes réseau (_MS) | – | technique |
