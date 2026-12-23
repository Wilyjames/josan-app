# autopilot:res_1214 — die Ressourcen laufen von allein (außer Lohn)

- Schlüssel: read_from["autopilot:res_1214"] = "an" UND read_from["zwilling:autopilot_1214"] = "an" (Hauptschlüssel, AUTO) UND Stufe des Bereichs „res“ ≥ 4 („Selbstständigkeit“, gelesen über den gemeinsamen Leser von AUTO: autopilotDarf('res', 4) / autopilot_darf('res', n), docs/autopilot/INTERFACE-1214.md). Einer AUS, Stufe nicht gelesen oder < 4 = die App von heute, Bit für Bit. (Bis 14.12 hieß der Schlüssel autopilot:ressourcen_1214 — umbenannt nach der Regel autopilot:<code>_1214.)
- Rückweg: autopilot:res_1214 (oder zwilling:autopilot_1214) auf AUS, oder die Stufe des Bereichs „res“ unter 4 (S112 schon unter 1) — sofort die App von heute. Migration 20261214170100 zurück: supabase/rollback/20261214170100_res_psa_netz_inverse.sql (verweigert 55000, solange autopilot_darf('res', 1) gilt; löscht nur die neue Funktion, keine Daten). Kein Eintrag in ETAT-CIBLE.json: keine Migration liest den Schlüssel wörtlich (der gemeinsame Leser von AUTO setzt ihn zusammen).
- Eine Migration: 20261214170100_res_psa_netz.sql — public.tagesbericht_netz_ereignisse_psa() (nur service_role, SECURITY DEFINER, search_path ''), liefert dem Netz den Fakt psa:unter_mindest (PSA-Artikel unter Mindestbestand, ohne offene Bestellung; gleiche Regel wie psaUnterMindest im Browser). Draht S112 (src/lib/zwilling/drahtResPsa1214.js): ereignis:psa:unter_mindest → materialbestellung, „offen“ bis zum „Ja“ der Leitung. Die Edge-Funktion netz-vorschlaege muss dafür neu ausgerollt werden. (14.12: das eigene Journal 20261214170000 wurde zurückgenommen — kein zweiter Motor.) Spur im bestehenden Verlauf („automatisch“).
- Ausgelöst beim Öffnen von Fahrgemeinschaft › Vorschläge (Profil des Moduls); Idempotenz über die bestehende Tür (clientRequestId). PSA wird nicht mehr im Browser ausgelöst (Verwaltung › PSA wie in Prod), sondern über den Netz (S112).
- Logik: src/modules/autopilotRessourcen/ (schalter.js, inventar.js, planer.js, haende.js, ausfuehren.js, RessourcenAutopilot.jsx, RessourcenKarte.jsx), src/lib/zwilling/drahtResPsa1214.js. Karte bei der GF (Zahlen-Cockpit): „Heute automatisch erledigt“ / „Wartet auf dich“ aus je_bereich.ressourcen von netz_automatik_heute (AUTO, 20261214120600, nur Leitung); Schlüssel AUS: nichts gelesen, nichts gezeigt. Bänke: __tests__/ und res-psa-netz-1214-pglite (UTC und Europe/Berlin).
- Nichts wird hier gesetzt, eingeschaltet oder ausgerollt: Z1 entscheidet unter Lohnkontrolle.

## Inventar (28 Stellen)
| Modul | Stelle | wartet auf | wird | Profil | warum |
|---|---|---|---|---|---|
| fuhrpark | Entscheidungs-File › Übernehmen (TÜV läuft ab, Führerschein läuft ab, Fahrzeug-Bedarf) | Klick „Übernehmen“, damit aus dem Fakt eine Aufgabe wird | über den Netz (S50/S54/S57) | fuhrpark | Der Netz trägt diese Fakten bereits — eine einzige Hand |
| material | Entscheidungs-File › Übernehmen (Rückgabe überfällig, Bestand niedrig) | Klick „Übernehmen“ | über den Netz (S84) | material | Der Netz trägt diese Fakten bereits — eine einzige Hand |
| psa | Verwaltung › PSA › „PSA unter Mindestbestand“ | Jemand muss die Liste sehen und „＋ Bestellung“ klicken | über den Netz (S112) | verwaltung | Fakt psa:unter_mindest → Ablauf materialbestellung; „offen“ bis zum Ja der Leitung, nichts geht an den Lieferanten |
| fahrgemeinschaft | Fahrgemeinschaft › Vorschläge › „Analyse aktualisieren“ | Manueller Lauf je Baustelle und Tag | automatisch, sofort | fahrgemeinschaft | Rechnet nur Vorschläge; nichts wird bestätigt |
| material | Material › Mietmaterial: Rückgabe fällig / Kaution offen | Glocken nur bei geöffnetem Browser (Server-Ticker hinter AUS-Schlüssel) | Server-Familie unter dem Schlüssel (Lot 2) | material | material_miete_ende_ticken existiert |
| fuhrpark | Fuhrpark › „braucht ein Fahrzeug“ / „ohne Übergabe-Protokoll“ | Browser-Wächter; 99 alte Glocken nie geräumt | Server-Familie unter dem Schlüssel (Lot 2) | fuhrpark | Muster fuhrpark_glocken_ticken |
| fuhrpark | Fuhrpark › TÜV / Führerschein 60 Tage | Server-Ticker hinter AUS-Schlüssel | Server-Familie unter dem Schlüssel (Lot 2) | fuhrpark | fuhrpark_tuev60_ticken / fs60 existieren |
| unterkunft | Unterkunft › Bedarf offen / Leerstand / Freigabe | Nur wenn ein Profil mit schreiben.unterkunft online ist | Server-Familie unter dem Schlüssel (Lot 2) | unterkunft | waechter_uhr kann uk-bedarf, uk-leerstand, uk-freigabe führen |
| psa | PSA-Ausgabe: Unterschrift des MA | Eine Erinnerung nach 7 Tagen, danach nichts | Server-Familie unter dem Schlüssel (Lot 2) | verwaltung | psa_ausgabe_erinnern_ticken existiert; nach der Erinnerung an die Verwaltung |
| fuhrpark | Panne gemeldet → Fahrzeug bleibt „verfügbar“ | Schlüssel AUS | automatisch, sofort | fuhrpark | Fahrzeug auf „Werkstatt“, rücknehmbar |
| unterkunft | Unterkunft › „zieht heute aus“ (offener Aufenthalt nach Planende) | Manueller Klick | automatisch nach 24 Std. Einspruch | unterkunft | Bett frei nach Planende; Daten bleiben änderbar |
| unterkunft | Unterkunft › „Noch aktuell?“ nach 168 Std. | Bestätigung | automatisch, sofort | unterkunft | Der Plan sagt, ob der Bedarf noch besteht |
| material | Material › Miete bei Baustellenende abschließen | Schlüssel AUS | bleibt beim Menschen | material | Hängt am Projekt (Baustellenende): Projekte laufen nie automatisch (Inhaberin 14.12) — höchstens Vorschlag |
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

Zählung: 6 sofort (davon heute verdrahtet: Fahrgemeinschaft-Analyse), 2 nach Einspruch (nicht verdrahtet), 5 Server-Familien (laufen bereits über ihre eigenen Schlüssel), 3 über den Netz (S50/S54/S57, S84, S112), 12 menschlich (davon 3 Lohn).
