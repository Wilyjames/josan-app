# Le Régleur : la preuve, réglage par réglage (Z3, 25.12.2026, 19:42)

Ordre du Chef : « tous les moteurs doivent être précis, optimisés, corrigés, calibrés. Le régleur également. »

**4 423 réglages mesurés. 4 418 agissent. 5 sont fermés et disent pourquoi.** Méthode : lire le résultat chez celui qui se sert du réglage, changer la valeur, relire, remettre, relire. Tout se passe au banc (monde inventé, toutes les migrations). La liste entière : REGLER-PREUVE-1225.tsv, une ligne par réglage.

Deux forces de preuve, dites honnêtement. La plupart : le résultat du calcul change (une date, une liste, un niveau). Là où « avant » commence par « true » : la fonction du serveur lit bien ce réglage dans son texte et la valeur qu'elle reçoit change ; son passage entier n'est pas rejoué pour chacune. De bout en bout, avec la cloche qui sort ou non, sont prouvés : tâche sans réponse, TÜV, permis, étape d'un Ablauf (src/__tests__/regler-beweis-1225).

## Ce qui n'agissait pas, et qui est réparé

| Défaut | Preuve | Réparé par | État |
|---|---|---|---|
| Six fonctions du serveur ne lisaient aucun délai réglé : relances du Netz, tâche sans réponse, confirmations, étape d'un Ablauf, TÜV, permis | lu en production par COORD, puis au banc | migration 20261224022200 | en production (COORD, 16:05) |
| Une étape à 0 jour aurait reçu 1 jour | banc, avant et après | 20261224022200 | en production |
| La paie : le Regler ne proposait que le niveau 1, alors que le serveur accepte plus | 1 539 tâches comparées | 20261224022300 | en production (COORD, 19:05) |
| La paie : l'app refusait un objectif et un délai que le serveur accepte | 8 réglages | app, a861753079d | en production (train 54, 19:12) |
| Niveau affiché et niveau jugé différents (messages, décisions, tâches « zentral ») | banc, clés de production | 20261224022300 ; aucun automate ne monte | en production (COORD, 19:05) |
| Conseil « retour au standard » contre une valeur mesurée | essais | app, e612dadb687 | en production |
| Autre appareil : jusqu'à cinq minutes pour deux familles de valeurs | deux appareils, app montée | 022200 et app | voir « Temps » |

## Ceux qui restent fermés

| Réglage | Pourquoi |
|---|---|
| Ziel: Tankbelege geprüft | Diese Bedingung blockiert keine Stunden. Ein Ziel würde hier nichts ändern. |
| Ziel: Zugänge in Ordnung | Diese Bedingung blockiert keine Stunden. Ein Ziel würde hier nichts ändern. |
| Vertretung für Lohnbuchhaltung | Wer den Lohn sieht, ist ein Recht. Das ändert der Administrator bei den Konten. |
| Wer ist Lohnbuchhaltung? | Wer den Lohn sieht, ist ein Recht. Das ändert der Administrator bei den Konten. |
| Keine fehlende AU nach 3 Tagen | Gesundheitsdaten werden vom Zwilling nicht gelesen. |

En production s'ajoutent les 72 Abläufe de la paie : le serveur les refuse tant que `vernetzung:wirkung_lohn_1217` est éteinte. Au banc, clé allumée, ils agissent tous. L'écran le dit.

## Par sorte

| Sorte | Nombre | Agissent | Fermés |
|---|---:|---:|---:|
| Objectif des heures | 15 | 13 | 2 |
| Remplaçant | 15 | 14 | 1 |
| Responsables | 15 | 14 | 1 |
| Délai | 290 | 290 | 0 |
| Niveau par domaine | 11 | 11 | 0 |
| Limites du Netz | 3 | 3 | 0 |
| Bornes du niveau 5 | 3 | 3 | 0 |
| Délai de l'entreprise | 7 | 7 | 0 |
| Objectif d'un profil | 46 | 45 | 1 |
| Niveau d'un Ablauf | 700 | 700 | 0 |
| Qui reçoit la tâche | 1 539 | 1 539 | 0 |
| Niveau d'une tâche | 1 539 | 1 539 | 0 |
| Unterkunft: Entscheidung | 25 | 25 | 0 |
| Unterkunft: Regeln | 3 | 3 | 0 |
| Fahrgemeinschaft: Regeln | 8 | 8 | 0 |
| Kraftstoff: Regeln | 2 | 2 | 0 |
| Statistik: Wirtschaft | 5 | 5 | 0 |
| Statistik: Kostenmodell | 9 | 9 | 0 |
| Bewertung: Regeln | 19 | 19 | 0 |
| Projekte: Nachtrag und Budget | 6 | 6 | 0 |
| Standardwerte | 5 | 5 | 0 |
| Projektierung: Hausregeln | 64 | 64 | 0 |
| Dokumentation: Auffälligkeiten | 10 | 10 | 0 |
| Stammdaten | 6 | 6 | 0 |
| Verwaltung: Dokument-Typen | 2 | 2 | 0 |
| Finanzen | 1 | 1 | 0 |
| Planung nach Vertrag | 3 | 3 | 0 |
| Netz: Signale | 10 | 10 | 0 |
| Netz: Fristen | 1 | 1 | 0 |
| Zwilling: Schutz | 3 | 3 | 0 |
| Lebenslauf | 1 | 1 | 0 |
| Autopilot | 1 | 1 | 0 |
| Tagesbericht | 1 | 1 | 0 |
| Leistungsnachweis | 2 | 2 | 0 |
| Zwilling: Ziele der Abläufe | 53 | 53 | 0 |

## Temps

Du clic « Übernehmen » jusqu'à la nouvelle valeur. App montée, deux appareils ouverts, sans recharger. Le but : moins de 2 s.

| Réglage | Ici | Autre appareil (téléphone) | Autre appareil (ordinateur) | Retour, autre appareil |
|---|---:|---:|---:|---:|
| Wann eine offene Schicht dringend wird | 0,48 s | 1,43 s | 1,38 s | 1,57 s |
| Zeit für die Bestätigung nach dem Versand | 0,12 s | 1,03 s | 1,13 s | 1,76 s |
| Preis einer Nacht je Person | 0,08 s | 0,64 s | 0,62 s | 1,21 s |
| Zeit, einen Tankbeleg zu prüfen | 0,41 s | 1,96 s | 2,03 s | 1,98 s |

Quatre sortes mesurées, celles qui passent par quatre portes différentes. Les autres prennent les mêmes portes, elles ne sont pas chronométrées une à une.

## Valeurs : unité, bornes, standard

Contrôle sur les 1 105 réglages du catalogue : chacun a un nom et une phrase, chaque nombre a son unité, la valeur et le standard sont dans les bornes. 0 faute. À côté de chaque délai l'écran dit « Gemessen an N Fällen » ou « Standard, noch nicht gemessen », et qui l'a changé en dernier.

## Calibré sur la vraie donnée : proposé contre réglé

Lu en production par COORD, en compteurs, 90 jours (sous 5 cas, le bus ne reçoit pas le nombre ; l'app, elle, compte dès le premier). Stand 2026-12-25 16:22 UTC.

| Délai | Réglé | Proposé | Cas | Raison |
|---|---:|---:|---:|---|
| Störung: Geld | 5 werktage | **10** | 11 | 11 von 18 Meldungen „Geld“ waren in weniger als 10 Werktagen erledigt, mit 5 Werktagen nur 6. Länger als das Doppelte des Standards wird eine Frist nicht. |

Mesurés, aucune autre valeur proposée (« Passt » : la valeur est juste ; « Hier fehlt etwas anderes als Zeit » : changer le délai ne servirait à rien) :

| Délai | Réglé | Cas | Raison |
|---|---:|---:|---|
| Wann die Schichten bestätigt sein sollen | 2 tage | 388 | Nur 22 von 388 Zusagen waren einen Tag vor dem Montag da. Hier hilft früheres Senden, keine andere Frist. |
| Wann der Leistungsnachweis raus sein soll | 4 werktage | 35 | Passt: 30 von 35 Leistungsnachweisen waren in weniger als 4 Werktagen nach dem Ende der Woche da. |
| Zeit, einen Rücklauf zu prüfen | 2 werktage | 10 | Auch nach 30 Werktagen waren erst 7 von 20 Leistungsnachweisen geprüft. Hier fehlt etwas anderes als Zeit. |
| Zeit, einen Tankbeleg zu prüfen | 96 stunden | 88 | Bleibt: 61 von 96 Tankbelegen waren in weniger als 96 Stunden geprüft. Länger als das Doppelte des Standards wird eine Frist nicht. |
| Erste Erinnerung an die Mitarbeiter | 1 tage | 74 | Bleibt: 314 von 388 Zusagen fehlen noch. Später erinnern hilft hier nicht. |
| Zweite Erinnerung an die Mitarbeiter | 3 tage | 74 | Bleibt: 314 von 388 Zusagen fehlen noch. Später erinnern hilft hier nicht. |
| Einsatzplan: erste Erinnerung | 1 tage | 74 | Bleibt: 314 von 388 Zusagen fehlen noch. Später erinnern hilft hier nicht. |
| Einsatzplan: zweite Erinnerung | 3 tage | 74 | Bleibt: 314 von 388 Zusagen fehlen noch. Später erinnern hilft hier nicht. |
| Nachweis: Warnung vor Ablauf | 30 tage | 6 | Bleibt: Erst 6 gemessene Fälle. Das ist zu wenig, um später zu warnen. |
| Ab wann eine Zahl alt ist | 24 stunden | 98 | 19 von 20 Messungen sind bis zu 164,1 Stunden alt. Hier fehlen neue Messungen, keine andere Grenze. |
| Leistungsnachweis: fällig nach der Schicht | 10 tage | 35 | Passt: 32 von 35 Leistungsnachweisen waren in weniger als 10 Tagen nach der Schicht da. |
| Störung: Absage | 2 stunden | 77 | Auch nach 336 Stunden waren erst 12 von 77 Meldungen „Absage“ erledigt. Hier fehlt etwas anderes als Zeit. |
| Störung: eine Person wartet | 1 werktage | 349 | Auch nach 30 Werktagen waren erst 233 von 363 Meldungen „Eine Person wartet“ erledigt. Hier fehlt etwas anderes als Zeit. |
| Störung: Leistungsnachweis | 3 werktage | 4 | Auch nach 30 Werktagen waren erst 0 von 34 Meldungen „Leistungsnachweis“ erledigt. Hier fehlt etwas anderes als Zeit. |
| Störung: Angabe fehlt | 7 tage | 299 | Erst nach 60 Tagen waren genug Meldungen „Angabe fehlt“ erledigt. Hier fehlt etwas anderes als Zeit. |
| Keine Entscheidung länger als 2 Werktage offen (Urlaub, Vorschuss, Son | 0 faelle | 12 | Passt: Zuletzt war nichts zu spät. |
| Jeder Tankbeleg binnen 48 Std. geprüft | 0 faelle | 12 | Passt: Zuletzt war 1 Fall zu spät, die 0 ist in Reichweite. |
| LN der Woche spätestens 3 Werktage danach versendet | 21 faelle | 12 | Passt: Zuletzt waren 42 Fälle offen. |
| Kein Konto ohne Personalakte, keine Dublette | 0 faelle | 12 | Passt: Zuletzt waren 8 Fälle offen, die 0 ist in Reichweite. |
| Material vor jeder Schicht bereit | 0 faelle | 12 | Passt: Zuletzt war nichts offen. |
| Jede Nichtkonformität binnen 5 Werktagen bewertet | 0 faelle | 12 | Passt: Zuletzt war nichts zu spät. |
| Kein Ablaufschritt verspätet ohne Aktion | 0 faelle | 12 | Passt: Zuletzt waren 2 Fälle offen, die 0 ist in Reichweite. |

Pas encore mesurables : la valeur est le standard, l'écran le dit :

| Délai | Réglé | Pourquoi |
|---|---:|---|
| Wann eine offene Schicht dringend wird | 72 stunden | Weniger als 5 Fälle in 90 Tagen. |
| Zeit für eine Entscheidung | 2 werktage | Weniger als 5 Fälle in 90 Tagen. |
| Zeit für eine blockierte Aufgabe | 2 tage | Weniger als 5 Fälle in 90 Tagen. |
| Zeit, eine Abwesenheit einzuordnen | 1 tage | Weniger als 5 Fälle in 90 Tagen. |
| Zeit für einen Vorschuss | 2 werktage | Weniger als 5 Fälle in 90 Tagen. |
| Zeit, einen Mangel zu bewerten | 5 werktage | Weniger als 5 Fälle in 90 Tagen. |
| Erste Erinnerung an einen Schritt | 1 werktage | Folgt den Fristen der Ablauf-Schritte, die oben eigene Vorschläge haben. |
| Schritt an die Vertretung geben | 2 werktage | Folgt den Fristen der Ablauf-Schritte, die oben eigene Vorschläge haben. |
| Schritt an die Leitung geben | 3 werktage | Folgt den Fristen der Ablauf-Schritte, die oben eigene Vorschläge haben. |
| Schritt an die Geschäftsführung geben | 5 werktage | Folgt den Fristen der Ablauf-Schritte, die oben eigene Vorschläge haben. |
| Aufgabe ohne Antwort weitergeben | 24 stunden | Weniger als 5 Fälle in 90 Tagen. |
| TÜV: erste Warnung | 60 tage | Nur ein früher Hinweis. Entscheidend ist die zweite Vorwarnung. |
| TÜV: zweite Warnung | 30 tage | Noch keiner der 7 Fälle ist erledigt, es gibt noch keine Dauer. |
| TÜV: letzte Warnung | 7 tage | Nur der letzte Hinweis. Entscheidend ist die zweite Vorwarnung. |
| Führerschein: erste Warnung | 60 tage | Nur ein früher Hinweis. Entscheidend ist die zweite Vorwarnung. |
| Führerschein: zweite Warnung | 30 tage | Weniger als 5 Fälle in 90 Tagen. |
| Führerschein: letzte Warnung | 7 tage | Nur der letzte Hinweis. Entscheidend ist die zweite Vorwarnung. |
| Beim Nachtrag nachfassen | 14 tage | Weniger als 5 Fälle in 90 Tagen. |
| Nachrichten ohne Antwort | 7 tage | Dafür gibt es noch keine Messung. |
| Störung: hindert eine Schicht | 1 tage | Hat eine feste Uhrzeit. |
| Störung: Tagesbericht | 1 tage | Hat eine feste Uhrzeit. |
| 0 unbesetzte Schichten | 0 faelle | Bleibt bei 0. Eine Schicht ohne Person fällt aus. |
| Jede geplante Person mit bestätigter Fahrt, keine Gruppe ohne Fahrer | 0 faelle | Weniger als 5 Fälle zugleich, oder nur auf dem Schirm gezählt. |
| 0 geplante Fahrzeuge mit abgelaufenem TÜV | 0 faelle | Bleibt bei 0. Ein Fahrzeug ohne TÜV darf nicht fahren. |
| Monatsabschluss zum geplanten Datum | 0 faelle | Bleibt bei 0. Der Lohn muss jeden Monat pünktlich stimmen. |
| Verbrauch jeder LV-Hülle ≤ Baufortschritt | 0 faelle | Weniger als 5 Fälle zugleich, oder nur auf dem Schirm gezählt. |
| Wirtschaftlichkeit jeder aktiven Baustelle aktuell | 0 faelle | Weniger als 5 Fälle zugleich, oder nur auf dem Schirm gezählt. |
| Keine entfernte Schicht ohne Entscheidung Unterkunft oder Tankgeld | 0 faelle | Weniger als 5 Fälle zugleich, oder nur auf dem Schirm gezählt. |
| Kein Nachweis läuft vor einer geplanten Schicht ab | 0 faelle | Bleibt bei 0. Ohne gültigen Nachweis darf niemand arbeiten. |

## Délais, un par un

| Réglage | Agit | Avant → après, chez celui qui s'en sert | Standard | Calibré | Réparé |
|---|---|---|---|---|---|
| Wann eine offene Schicht dringend wird | oui | 25 → 28 | 72 heures | standard, pas encore mesuré |  |
| Zeit für eine Entscheidung | oui | 2 → 3 | 2 jours ouvrés | standard, pas encore mesuré |  |
| Zeit für eine blockierte Aufgabe | oui | 2 → 3 | 2 jours | standard, pas encore mesuré |  |
| Wann die Schichten bestätigt sein sollen | oui | {"plan_bestaetigt":2,"ln_3t":4} → {"plan_bestaetigt":3,"ln_3t":4} | 2 jours | mesuré, 388 cas |  |
| Zeit, eine Abwesenheit einzuordnen | oui | 1 → 2 | 1 jours | standard, pas encore mesuré |  |
| Zeit für einen Vorschuss | oui | 2 → 3 | 2 jours ouvrés | standard, pas encore mesuré |  |
| Wann der Leistungsnachweis raus sein soll | oui | {"plan_bestaetigt":2,"ln_3t":4} → {"plan_bestaetigt":2,"ln_3t":5} | 3 jours ouvrés | mesuré, 35 cas |  |
| Zeit, einen Rücklauf zu prüfen | oui | 2 → 3 | 2 jours ouvrés | mesuré, 10 cas |  |
| Zeit, einen Tankbeleg zu prüfen | oui | 16 → 17 | 48 heures | mesuré, 88 cas |  |
| Zeit, einen Mangel zu bewerten | oui | 7 → 8 | 5 jours ouvrés | standard, pas encore mesuré |  |
| Erste Erinnerung an einen Schritt | oui | [9,true] → [2,true] | 1 jours ouvrés | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| Schritt an die Vertretung geben | oui | [9,true] → [3,true] | 2 jours ouvrés | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| Schritt an die Leitung geben | oui | [9,true] → [4,true] | 3 jours ouvrés | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| Schritt an die Geschäftsführung geben | oui | [9,true] → [6,true] | 5 jours ouvrés | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| Aufgabe ohne Antwort weitergeben | oui | [true,9] → [true,30] | 24 heures | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| Erste Erinnerung an die Mitarbeiter | oui | [true,9] → [true,2] | 1 jours | mesuré, 74 cas | 022200 : le serveur ne la lisait pas |
| Zweite Erinnerung an die Mitarbeiter | oui | [true,9] → [true,4] | 3 jours | mesuré, 74 cas | 022200 : le serveur ne la lisait pas |
| Einsatzplan: erste Erinnerung | oui | [true,9] → [true,2] | 1 jours | mesuré, 74 cas | 022200 : le serveur ne la lisait pas |
| Einsatzplan: zweite Erinnerung | oui | [true,9] → [true,4] | 3 jours | mesuré, 74 cas | 022200 : le serveur ne la lisait pas |
| TÜV: erste Warnung | oui | [[60,30,7],30] → [[61,30,7],30] | 60 jours | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| TÜV: zweite Warnung | oui | [[60,30,7],30] → [[60,31,7],31] | 30 jours | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| TÜV: letzte Warnung | oui | [[60,30,7],30] → [[60,30,8],30] | 7 jours | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| Führerschein: erste Warnung | oui | [[60,30,7],30] → [[61,30,7],30] | 60 jours | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| Führerschein: zweite Warnung | oui | [[60,30,7],30] → [[60,31,7],31] | 30 jours | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| Führerschein: letzte Warnung | oui | [[60,30,7],30] → [[60,30,8],30] | 7 jours | standard, pas encore mesuré | 022200 : le serveur ne la lisait pas |
| Nachweis: Warnung vor Ablauf | oui | {"tage":30,"von":"2026-12-23","bis → {"tage":31,"von":"2026-12-23","bis | 30 jours | mesuré, 6 cas |  |
| Beim Nachtrag nachfassen | oui | 14 → 15 | 14 jours | standard, pas encore mesuré |  |
| Ab wann eine Zahl alt ist | oui | 25 → 31 | 24 heures | mesuré, 98 cas |  |
| Nachrichten ohne Antwort | oui | 7 → 8 | 7 jours | standard, pas encore mesuré |  |
| Leistungsnachweis: fällig nach der Schicht | oui | 10 → 11 | 7 jours | mesuré, 35 cas |  |
| Störung: Absage | oui | innerhalb von 2 Stunden → innerhalb von 8 Stunden | 2 heures | mesuré, 77 cas |  |
| Störung: hindert eine Schicht | oui | am Vortag bis 16:00 Uhr → 2 Tage vorher bis 16:00 Uhr | 1 jours | standard, pas encore mesuré |  |
| Störung: eine Person wartet | oui | innerhalb von 1 Arbeitstag → innerhalb von 2 Arbeitstagen | 1 jours ouvrés | mesuré, 349 cas |  |
| Störung: Tagesbericht | oui | am nächsten Tag bis 10:00 Uhr → nach 2 Tagen bis 10:00 Uhr | 1 jours | standard, pas encore mesuré |  |
| Störung: Leistungsnachweis | oui | 3 Arbeitstage nach dem Einsatz → 4 Arbeitstage nach dem Einsatz | 3 jours ouvrés | mesuré, 4 cas |  |
| Störung: Angabe fehlt | oui | innerhalb von 7 Tagen → innerhalb von 8 Tagen | 7 jours | mesuré, 299 cas |  |
| Störung: Geld | oui | innerhalb von 5 Arbeitstagen → innerhalb von 6 Arbeitstagen | 5 jours ouvrés | mesuré, 11 cas |  |
| Wie weit voraus geprüft wird | oui | 28 → 29 | 28 jours | standard, pas encore mesuré |  |
| Zeit zum Widersprechen | oui | "24.0000000000000000" → "30.0000000000000000" | 24 Stunden | standard, pas encore mesuré |  |
| Höchstens so viele Handgriffe auf einmal | oui | [true,25] → [true,31] | 25 Handgriffe | standard, pas encore mesuré |  |
| Höchstens so viele Meldungen auf einmal | oui | [true,10] → [true,16] | 10 Meldungen | standard, pas encore mesuré |  |
| Nachweis: Warnung vor Ablauf: darf der Zwilling das selbst anpassen? | oui | null → {"id":"32071d350b","vorher":null," | nein, nur du | mesuré par le niveau 5 lui-même |  |
| Beim Nachtrag nachfassen: darf der Zwilling das selbst anpassen? | oui | null → {"id":"816767e15f","vorher":null," | nein, nur du | mesuré par le niveau 5 lui-même |  |
| Aufgabe ohne Antwort weitergeben: darf der Zwilling das selbst anpassen? | oui | null → {"id":"d7cfba763f","vorher":24,"na | nein, nur du | mesuré par le niveau 5 lui-même |  |
| Zeit für die Bestätigung nach dem Versand | oui | [24,"24"] → [25,"25"] | 24 (1 à 168) | mesuré, 388 cas | 022200 : cinq minutes avant, tout de suite maintenant |
| Vor der Abfahrt: Erinnerung | oui | {"einfachAb":96,"prioritaerAb":48, → {"einfachAb":97,"prioritaerAb":48, | 96 (1 à 336) | standard, pas encore mesuré | 022200 : cinq minutes avant, tout de suite maintenant |
| Vor der Abfahrt: dringende Erinnerung | oui | {"einfachAb":96,"prioritaerAb":48, → {"einfachAb":96,"prioritaerAb":49, | 48 (1 à 336) | standard, pas encore mesuré | 022200 : cinq minutes avant, tout de suite maintenant |
| Vor der Abfahrt: Einsatzleitung alarmieren | oui | {"einfachAb":96,"prioritaerAb":48, → {"einfachAb":96,"prioritaerAb":48, | 24 (1 à 336) | standard, pas encore mesuré | 022200 : cinq minutes avant, tout de suite maintenant |
| Vor der Abfahrt: Ersatz vorschlagen | oui | {"einfachAb":96,"prioritaerAb":48, → {"einfachAb":96,"prioritaerAb":48, | 8 (1 à 336) | standard, pas encore mesuré | 022200 : cinq minutes avant, tout de suite maintenant |
| Von der Erinnerung zur Weitergabe | oui | 12 → 13 | 12 (1 à 168) | standard, pas encore mesuré | 022200 : cinq minutes avant, tout de suite maintenant |
| Leistungsnachweis: Weitergabe nach Ablehnungen | oui | [2,true,"2"] → [3,true,"3"] | 2 (2 à 10) | standard, pas encore mesuré | 022200 : cinq minutes avant, tout de suite maintenant |
