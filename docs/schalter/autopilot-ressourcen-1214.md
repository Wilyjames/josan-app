# autopilot:ressourcen_1214 — die Ressourcen laufen von allein (außer Lohn)

- Schlüssel: read_from["autopilot:ressourcen_1214"] = "an" UND read_from["zwilling:autopilot_1214"] = "an" (Hauptschlüssel, AUTO). Einer AUS = die App von heute, Bit für Bit.
- Migration: supabase/migrations/20261214170000_autopilot_ressourcen_1214.sql (Journal + Einspruch-Warteschlange, RPC), Inverse: supabase/rollback/20261214170000_autopilot_ressourcen_1214_inverse.sql.
- Logik: src/modules/autopilotRessourcen/ (schalter.js, inventar.js, planer.js). Bänke: __tests__/ (UTC und Europe/Berlin).
- Nichts wird hier gesetzt, eingeschaltet oder ausgerollt: Z1 entscheidet unter Lohnkontrolle.

## Inventar (28 Stellen)
| Modul | Stelle | wartet auf | wird | Profil | warum |
|---|---|---|---|---|---|
| fuhrpark | Entscheidungs-File › Übernehmen (TÜV läuft ab, Führerschein läuft ab, Fahrzeug-Bedarf) | Klick „Übernehmen“, damit aus dem Fakt eine Aufgabe wird | automatisch, sofort | fuhrpark | Idempotent (clientRequestId = Fakt-ID), Aufgabe an die Rolle, rücknehmbar |
| material | Entscheidungs-File › Übernehmen (Rückgabe überfällig, Bestand niedrig) | Klick „Übernehmen“ | automatisch, sofort | material | Idempotent, Aufgabe an die Rolle, rücknehmbar |
| psa | Verwaltung › PSA › „PSA unter Mindestbestand“ | Jemand muss die Liste sehen und „＋ Bestellung“ klicken | automatisch, sofort | verwaltung | Bestellentwurf „offen“, intern; nichts geht an den Lieferanten, bevor ein Mensch „geliefert“ bucht |
| fahrgemeinschaft | Fahrgemeinschaft › Vorschläge › „Analyse aktualisieren“ | Manueller Lauf je Baustelle und Tag | automatisch, sofort | fahrgemeinschaft | Rechnet nur Vorschläge; nichts wird bestätigt |
| material | Material › Mietmaterial: Rückgabe fällig / Kaution offen | Glocken nur bei geöffnetem Browser (Server-Ticker hinter AUS-Schlüssel) | Server-Familie unter dem Schlüssel (Lot 2) | material | material_miete_ende_ticken existiert |
| fuhrpark | Fuhrpark › „braucht ein Fahrzeug“ / „ohne Übergabe-Protokoll“ | Browser-Wächter; 99 alte Glocken nie geräumt | Server-Familie unter dem Schlüssel (Lot 2) | fuhrpark | Muster fuhrpark_glocken_ticken |
| fuhrpark | Fuhrpark › TÜV / Führerschein 60 Tage | Server-Ticker hinter AUS-Schlüssel | Server-Familie unter dem Schlüssel (Lot 2) | fuhrpark | fuhrpark_tuev60_ticken / fs60 existieren |
| unterkunft | Unterkunft › Bedarf offen / Leerstand / Freigabe | Nur wenn ein Profil mit schreiben.unterkunft online ist | Server-Familie unter dem Schlüssel (Lot 2) | unterkunft | waechter_uhr kann uk-bedarf, uk-leerstand, uk-freigabe führen |
| psa | PSA-Ausgabe: Unterschrift des MA | Eine Erinnerung nach 7 Tagen, danach nichts | Server-Familie unter dem Schlüssel (Lot 2) | verwaltung | psa_ausgabe_erinnern_ticken existiert; nach der Erinnerung an die Verwaltung |
| fuhrpark | Panne gemeldet → Fahrzeug bleibt „verfügbar“ | Schlüssel AUS | automatisch, sofort | fuhrpark | Fahrzeug auf „Werkstatt“, rücknehmbar |
| unterkunft | Unterkunft › „auszieht heute“ (offener Aufenthalt nach Planende) | Manueller Klick | automatisch nach 24 Std. Einspruch | unterkunft | Bett frei nach Planende; Daten bleiben änderbar |
| unterkunft | Unterkunft › „Noch aktuell?“ nach 168 Std. | Bestätigung | automatisch, sofort | unterkunft | Der Plan sagt, ob der Bedarf noch besteht |
| material | Material › Miete bei Baustellenende abschließen | Schlüssel AUS | automatisch nach 24 Std. Einspruch | material | Geht an den Vermieter |
| fuhrpark | Fuhrpark › Anfrage: Zuordnen & beantworten | Mensch wählt das Fahrzeug | automatisch, sofort | fuhrpark | Nur wenn genau EIN passendes freies Fahrzeug und gültiger Führerschein; Zuordnung beendbar |
| fuhrpark | Fuhrpark › Fahrzeug-Bedarf: Zuordnen | Mensch wählt unter bis zu 3 Fahrzeugen | automatisch, sofort | fuhrpark | Nur bei eindeutigem Vorschlag und gültigem Führerschein |
| fahrgemeinschaft | Fahrgemeinschaft › Vorschlag bestätigen | Einsatzleitung bestätigt, MA werden benachrichtigt | automatisch nach 24 Std. Einspruch | fahrgemeinschaft | Geht an die MA; „Bestätigung zurücknehmen“ existiert |
| fuhrpark | Fuhrpark › Versicherung „bis“ | Keine Glocke, Frist läuft still ab | automatisch, sofort | fuhrpark | Neue Erinnerung an Fuhrpark |
| fuhrpark | Fuhrpark › Bußgeld/Schaden: Lohnabzug vorschlagen | Lohnbuchhaltung entscheidet | bleibt beim Menschen (Lohn) | lohn | Paie |
| unterkunft | Unterkunft › Kaution einbehalten mit Lohnabzug | Lohn entscheidet | bleibt beim Menschen (Lohn) | lohn | Paie |
| material | Material › Verlust verschuldet (Kosten) | Büro entscheidet | bleibt beim Menschen (Lohn) | verwaltung | Kosten können beim MA landen (Paie) |
| fuhrpark | Fuhrpark › Reparatur freigeben | Kostenfreigabe | bleibt beim Menschen | chefin | Geld an die Werkstatt, Recht sonder.reparatur_freigeben |
| fuhrpark | Übergabe-/Rückgabe-Protokoll unterschreiben | Unterschrift des MA | bleibt beim Menschen | fuhrpark | Unterschrift ist einer Person vorbehalten |
| material | Material › Rückgabe des MA freigeben (Foto, Menge) | Prüfung durch das Büro | bleibt beim Menschen | material | Automatisch würde fehlendes Material verdecken |
| material | Material › Radar „Rückgabe fällig“ übernehmen (= zurückgebucht) | Mensch | bleibt beim Menschen | material | Würde fehlendes Material verdecken |
| unterkunft | Unterkunft › Entscheidung festhalten / buchen | Unterkunft-Manager | bleibt beim Menschen | unterkunft | Entscheidung der Inhaberin (Klausel 317): Buchung bleibt menschlich; Geld an den Vermieter |
| unterkunft | Plan › „Unterkunft fehlt“ melden | Einsatzleiter | bleibt beim Menschen | unterkunft | Regel der Inhaberin (elPrime): erst nach Freigabe des Unterkunft-Managers |
| material | Material › Kaution erstattet | Zahlungseingang beim Vermieter | bleibt beim Menschen | material | Geld von außen, nur ein Mensch sieht den Eingang |
| psa | PSA › „geliefert“ (Bestand, Kosten) | Ware kommt an | bleibt beim Menschen | verwaltung | Physischer Wareneingang |

Zählung: 9 sofort, 3 nach Einspruch, 5 Server-Familien, 11 menschlich (davon 3 Lohn).
