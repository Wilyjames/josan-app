# ERGEBNIS K3 · Kapitel 07 „Einsatzplanung und Wochensteuerung“

Agent **K3-COCKPIT-07** · Auftrag #20 6524717732 · Quelle `docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca` (S. 07/32).

**Basis:** r363 `ad11ace5f`. r363.1b war beim Start nicht als live gemeldet.

**Bank:** `src/__tests__/cockpit-k07-einsatzplanung.test.js` (17 Fälle, Exit 0). Für K07.1 kommt `src/__tests__/cockpit-k07-1-schnelle-eingabe-bleibt.test.js` auf dem Fix-Zweig dazu.

**Schirm:** Staging (`josan-app-staging…workers.dev`), Playwright/Chromium, 390 px und 1440 px.
- **Konten:** `p-rolle-einsatzleiter` (Disposition) und `p-vt2609-m01` (Mitarbeiter, Testfigur „Jonas Weber“ der VT2609-Welt).
- **Testeintrag:** KW 45 (02.11.–08.11.26), Kasten `kasten-47` „TEST-COCKPIT K07 Baustelle“, Mo–Mi. Alle Feldwerte tragen den Präfix TEST-COCKPIT.
- **Nicht gelöscht und keinen fremden Wert überschrieben.** Ausnahme: „Plan an alle senden“ in KW 45. Empfänger waren nur die Testfiguren Andrei Popescu, Jonas Weber und Kamil Nowak, der Dialog hat sie genannt.
- **Bildschirmfotos** liegen im Scratchpad des Agenten (nicht committet) und zeigen nur TEST-COCKPIT-Elemente. Seiten mit echten Namen (Kompass-Band, „verfügbar: …“) wurden nicht fotografiert.

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke | Bank | Schirm |
|---|---|---|---|---|---|---|---|---|---|---|
| K07.1 | Einsatzleitung | Wochenplan › Kasten | Baustelle, Adresse, Kunde, A-Nr., Uhrzeit, Treffpunkt, Ansprechpartner, Funktion/Name, Fahrzeug, Material eintragen und neu laden | alle Angaben einer Schicht bleiben erhalten | ROT | Am Schirm: 12 Felder im 300-ms-Takt, 3 still verloren (bei 2,5 s 0/12). Ursache `src/legacy/App.jsx:2370` (r363): Die Antwort von `writeWeekZusammengefuehrt` ersetzte die Woche am Schirm, die nächste Eingabe verdrängte die wartende (`src/lib/schreibfile.js:149`). Fix: wartende Eingabe auf die Antwort umbasieren (Drei-Wege-Fusion) und neu einplanen. K3-Prüfer GRÜN auf `668ecf98d`, K4-Prüfer ROT (Kollegen-Verlust) → Delta `ed13693b4` | `fix/cockpit-k07-schnelle-eingabe` @ `ed13693b4` | – | GRÜN (Fix-Zweig, 7/7; Basis 5/7 rot) | ROT (r363), nachspielen nach Deploy |
| K07.2 | Einsatzleitung, Mitarbeiter | Kasten (Tage Mo–Mi); MA › Plan | mehrtägigen Kasten anlegen | ein Einsatz je Tag und Person, Wochensumme stimmt | GRÜN | Kasten Mo/Di/Mi aktiv; MA sieht KW 45 „1 Einsätze · 7:30 h“ für seinen Tag | – | – | GRÜN | GRÜN |
| K07.3 | Einsatzleitung | Wochenplan, Wochen-Übersicht, Detailkarte | Woche überblicken, Kasten öffnen | Wochenübersicht und Detailkarte zeigen die Schicht | offen | Detailkarte (Kasten) am Schirm ✓; Wochen-Übersicht noch nicht fotografiert (Seite zeigt echte Namen, nur Ausschnitt möglich) | – | – | – | teilweise |
| K07.4 | Einsatzleitung | Kasten › Namenswahl | Person mit genehmigter Abwesenheit einplanen | Sperre mit Grund und Zeitraum | GRÜN | Bank: `darfEingeplantWerden` → `abwesend`, „Urlaub genehmigt“, von/bis; eingereichter Antrag sperrt nicht | – | – | GRÜN | offen |
| K07.5 | Einsatzleitung | Kasten › Namenswahl | Person mit Verfügbarkeit „nein“ einplanen | Sperre „nicht verfügbar“ | GRÜN | Bank ✓ | – | – | GRÜN | offen |
| K07.6 | Einsatzleitung | Kasten › Namenswahl | Jonas Weber als 100 SI, dann als 150 SA | Funktionsnachweis sperrt nur seine Funktion | GRÜN | Schirm: „⛔ Jonas Weber kann nicht eingeplant werden — SIM5 … (fehlt) — nicht planbar als SI“; als 150 SA angenommen | – | – | GRÜN | GRÜN |
| K07.7 | Einsatzleitung | Kasten › Namenswahl | Person mit abgelaufener Pflichtunterlage | Sperre in jeder Funktion | GRÜN | Bank ✓ (`pflicht: true` → `funktionen: []`) | – | – | GRÜN | offen |
| K07.8 | Einsatzleitung | Einstellungen › Dokumentregel; Kasten | fehlendes Dokument je nach Regel | „nur_abgelaufen“ lässt durch, „auch_fehlend“ sperrt | GRÜN | Bank: beide Regeln. Schirm: Staging steht auf „auch_fehlend“, ein fehlender Nachweis sperrt („(fehlt)“). Umschalten nicht gespielt, weil kein Schalter erlaubt ist | – | – | GRÜN | GRÜN (eine Regel) |
| K07.9 | Einsatzleitung | Kasten, Befund | Schulung, Doppelbuchung | Schulung sperrt; Doppelbuchung wird gezeigt, nicht gesperrt (Inhaber R3.3) | GRÜN | Bank ✓ | – | – | GRÜN | offen |
| K07.10 | Mitarbeiter, Einsatzleitung | MA › Plan; Bestätigungen; Kasten | offen → bestätigen → ablehnen (Grund Pflicht) | drei unterscheidbare Zustände | GRÜN | Schirm: MA-Pille „✓ bestätigt“ / „✕ abgelehnt“ sofort (≤ 300 ms); Ablehnen ohne Grund gesperrt; Board „1 abgelehnt — ERSATZ NÖTIG“. **Aber im Kasten** sehen offen und abgelehnt gleich aus (rot, Titel „nicht bestätigt“, App.jsx:10771) → hängt an der FRAGE K07.12 | – | – | GRÜN | GRÜN (Kasten siehe K07.12) |
| K07.11 | Einsatzleitung | Kasten (live) | Farbe nach Antwort | Grün = bestätigt, Rot = abgelehnt | GRÜN | Schirm: `bst-nm-gruen` „bestätigt“, `bst-nm-rot` nach Absage | – | – | GRÜN | GRÜN |
| K07.12 | Einsatzleitung | Kasten, Wochenboard | offene Zusage ansehen | laut Beschreibung **Orange = offen** | FRAGE | App: offen = **Rot** „nicht bestätigt“, Orange = „unsicher / neu zu bestätigen“ (`src/modules/bestaetigung/logic.js:255`), nach Wortlaut 18.07 „rouge non confirmé / vert confirmé“. Folge: offen und abgelehnt sind im Kasten nicht zu unterscheiden | – | – | Stand festgehalten | Rot (gesehen) |
| K07.13 | Einsatzleitung, Mitarbeiter | Kasten; MA › Plan | Treffpunkt einer bestätigten Schicht ändern | Bestätigung gilt nicht mehr, neu zu bestätigen | GRÜN | Schirm: nach Treffpunkt „Tor 9“ `bst-nm-orange` „unsicher / neu zu bestätigen“ (1440 und 390), MA bekommt wieder „Bestätigen“. Uhrzeit allein bleibt grün mit Hinweis (Inhaber 22.10) | – | – | GRÜN | GRÜN |
| K07.14 | Einsatzleitung | Bestätigungen | Schicht nach Wochenbestätigung hinzufügen | neue Schicht ist offen | GRÜN | Bank ✓ (`neuNachBestaetigung`) | – | – | GRÜN | offen |
| K07.15 | Mitarbeiter → Einsatzleitung | Glocke | Absage mit Grund | Meldung an die Einsatzleitung, wichtig | GRÜN | Schirm: „TEST-COCKPIT K07 Baustelle · 02.11-08.11.26 — Jonas Weber hat abgesagt (TEST-COCKPIT Grund: privater Termin)“ in der Glocke der Einsatzleitung | – | – | GRÜN | GRÜN |
| K07.16 | Einsatzleitung | Glocke, Bestätigungen | Abwesenheit trotz Zusage | Zusage wird wieder geprüft, Einsatzleitung informiert | GRÜN | Bank ✓ (`abwesenheitsKonflikte` → `pendeln`, `dispo:einsatzleiter`) | – | – | GRÜN | offen |
| K07.17 | Einsatzleitung | Kasten, Planungsqualität | abgelaufener Schein, >10 h, <11 h Ruhe | Warnung als Entscheidungsgrundlage, kein Automatismus | GRÜN | Bank ✓; Schirm: Chips „>10h“, „<11h Ruhe“ als Hinweise im Plan | – | – | GRÜN | offen |
| K07.18 | Einsatzleitung | Durchführung | Schicht „nicht durchgeführt“ | Plan bleibt, Einsatz zählt nicht | GRÜN | Bank ✓ | – | – | GRÜN | offen |

**Weitere Beobachtungen**
- Vor „Plan senden“ sieht der Mitarbeiter seine Schicht, kann sie aber nicht bestätigen („Noch nicht freigegeben“). Das entspricht dem 5. Inhaber-Order vom 24.10 (`planSenden.js`) und ist kein Befund.
- Die Mitarbeiter-App von M01 lud beim ersten Aufruf über 90 s („Profil wird geladen …“). Eine Anmeldung sagte einmal „nur die Verbindung fehlt“, danach lief sie normal. Das gehört zu K29.29 und K3-COCKPIT-10 (500er beim ersten MA-Login).

## Fragen an den Inhaber

- **K07.12 (FR):** La description dit « orange = en attente, vert = confirmé, rouge = refusé » ; l'application montre « en attente » en ROUGE (comme un refus) et réserve l'orange à « incertain / à reconfirmer » (règle du 18.07 « rouge non confirmé / vert confirmé »). Laquelle vaut : faut-il passer « en attente » à l'orange (et donc distinguer en attente et refusé sur la grande carte) ?
