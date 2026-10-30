# Cockpit-Test · Kapitel 12 · Ergebnis Schirm (K1-COCKPIT-01)

Kapitel 12 „Dokumente, Akten und Verlauf“, Beschreibung S. 12 (`docs/cockpit-test` @ `d199b2bca`).
Verteilung: Koordinator (K12 an K1 nach K13/K14/K16), Übernahme #43 6531660283.
Testzweig: `test/cockpit-k1-k12`, Basis r363 `ad11ace5f`. Katalog, Bänke und Schirm-Skript von K3 sind unverändert übernommen (Cherry-pick `a62dbed3c..cc93855be` von `test/cockpit-k3-k12`, siehe `ERGEBNIS-k3-k12.md`).
Bank: erneut gelaufen (`vitest --pool=forks --maxWorkers=1`), 23 bestanden, 1 `it.fails` (K12.8b), 1 rot (K12.15b, erwartet: der Fix `fix/cockpit-k12-verlauf-kopf` ist auf r363 noch nicht drin).
Schirm: Staging (r363), 1280 px und 390 px. Die Schirm-Urteile K12.1–K12.10 und K12.13–K12.16 hat K3 am selben Staging gespielt und sind übernommen. **Neu am Schirm gespielt von K1: K12.11 und K12.12** (QCM K12.11/K12.12 = a) und die Gegenprobe K12.15b.

## K12.11/K12.12 am Schirm (QCM a: ein Aushang, möglichst eng adressiert)

Ein einziger Aushang, Titel „TEST-COCKPIT K12 Aushang Lesestand (K12.11/K12.12)“. Eine Zielgruppe nur für Testkonten gibt es nicht (`ZIELGRUPPEN`: Alle, Alle Mitarbeiter, Sakras, Disposition). Gewählt ist **„Alle Mitarbeiter“**, die engste Gruppe, die das Testkonto `p-rolle-mitarbeiter` sicher erreicht. Damit bekommen die 136 Staging-Mitarbeiter die Glocke, die Disposition nicht. Nichts gelöscht, der Aushang bleibt stehen.

| Schritt | Konto, Breite | Handlung | Am Schirm gelesen |
|---|---|---|---|
| 1 | `p-rolle-teamleiter`, 1280 | Mitteilungen › Schwarzes Brett: Titel, Text „… Fassung 1 …“, Zielgruppe „Alle Mitarbeiter“, Veröffentlichen | Karte „ALLE MITARBEITER“, „0/136 gelesen“, „▸ 136 ohne Lesebestätigung“ |
| 2 | `p-rolle-mitarbeiter`, 390 | Chat › Schwarzes Brett: Aushang lesen | Text Fassung 1 offen vor der Bestätigung, Knopf „gelesen & verstanden ✓“ |
| 3 | `p-rolle-mitarbeiter`, 390 | „gelesen & verstanden ✓“ | Karte zeigt „GELESEN ✓“ und „↩“ (Zurücknehmen) |
| 4 | `p-rolle-teamleiter`, 1280 (neue Anmeldung) | Karte lesen | „1/136 gelesen“, „▸ 135 ohne Lesebestätigung“ |
| 5 | `p-rolle-teamleiter`, 1280 | ✎: Text auf „… Fassung 2 (Text geändert) …“, Grund „TEST-COCKPIT K12.12 Textänderung“, „Änderung speichern“ | „✎ Geändert am 30.10.2026 · p-rolle-teamleiter@… · TEST-COCKPIT K12.12 Textänderung · **1 · Bitte erneut lesen**“, Bilanz „**0/136 gelesen**“, „Die Lesebestätigungen bleiben erhalten.“ |
| 6 | `p-rolle-teamleiter`, 1280 (neue Anmeldung) | Karte lesen | Wie Schritt 5, also gespeichert: 0/136, „1 · Bitte erneut lesen“ (die alte Unterschrift ist noch da, sie zählt nur nicht mehr) |
| 7 | `p-rolle-mitarbeiter`, 390 (neue Anmeldung) | Chat › Schwarzes Brett | Text Fassung 2, „✎ Geändert am 30.10.2026 · … · ✎ **BITTE ERNEUT LESEN**“, der Knopf „gelesen & verstanden ✓“ ist wieder da |
| 8 | `p-rolle-chefin`, 1280 | Verlauf | Zeile „📌 Schwarzes Brett · Aushang geändert · P Rolle Teamleiter · Teamleiter · 30.10.2026, 20:58“ (Ortszeit = 19:58Z), Grund „💬 TEST-COCKPIT K12.12 Textänderung“ |

Fotos `k12-*.png` liegen im Scratchpad und kommen nicht ins Repo.

## Katalog mit Schirm

| Punkt | Aussage (kurz) | Bank | Schirm | Ergebnis |
|---|---|---|---|---|
| K12.1 | Akte für andere Berechtigte auffindbar | GRÜN | GRÜN (K3) | **GRÜN** |
| K12.2 | Datencenter: Kategorien mit Herkunft | GRÜN | GRÜN (K3) | **GRÜN** |
| K12.3 | Datencenter „Ganzes Haus“ | GRÜN | GRÜN (K3) | **GRÜN** |
| K12.4 | Baustellen-Postfach | GRÜN | GRÜN (K3) | **GRÜN** |
| K12.5 | Fahrzeugpostfach | GRÜN | GRÜN (K3) | **GRÜN** |
| K12.6 | Kacheln NEU / IN BEARBEITUNG / BEARBEITET / ARCHIVIERT | GRÜN | GRÜN (K3) | **GRÜN** |
| K12.7 | Umbenennen lässt Datei und Herkunft | GRÜN | GRÜN (K3, Fiche) | **GRÜN** |
| K12.8 | Papierkorb: Rechte je Rolle | GRÜN | GRÜN (K3) | **GRÜN** |
| K12.8b | „nach 30 Tagen endgültig“ wird ausgeführt | ROT (`it.fails`) | n/a | **FRAGE ✓** (QCM a: tägliche Purge nach 30 T mit Sicherung + Admin-Knopf; Bau LOS-T1, offen) |
| K12.9 | Nicht jedes Objekt hat denselben Lebenszyklus | GRÜN | n/a | **GRÜN** |
| K12.10 | Unterlage vor der Bestätigung offen | GRÜN | GRÜN (K3); K1 Schritt 2 bestätigt | **GRÜN** |
| K12.11 | Lesestand, Inhaltsstand und Bestätigung gehören zusammen | GRÜN | **GRÜN (K1)**: Schritte 1–4 | **GRÜN** |
| K12.12 | Textänderung: alte Bestätigung zählt nicht mehr, bleibt gespeichert; MA sieht „geändert“ | GRÜN | **GRÜN (K1)**: Schritte 5–7 | **GRÜN** |
| K12.13 | Verlauf: Bearbeiter, Rolle, Zeit, Kontext | GRÜN | GRÜN (K3); K1 Schritt 8 | **GRÜN** |
| K12.14 | Verlauf: Grund und vorher → nachher | GRÜN | GRÜN (K3) | **GRÜN** (Hinweis 2) |
| K12.15 | Richtigstellen statt Löschen | GRÜN | GRÜN (K3) | **GRÜN** |
| K12.15b | Kopftext widerspricht der Richtigstellung nicht | ROT auf r363 (GRÜN im Fix-Zweig) | ROT: Staging zeigt weiter „Nur Lesen: ein Verlauf wird nie korrigiert.“ über „✎ Diese Eintragung richtigstellen“ (K1, 1280) | **ROT** (Fix `fix/cockpit-k12-verlauf-kopf`, wartet auf Train und Deploy) |
| K12.16 | Keine Behauptung externer Zertifizierung | GRÜN | GRÜN (K3) | **GRÜN** |

## Hinweise (kein ROT)

1. **Änderungsmaske bleibt nach dem Speichern offen.** Nach „Änderung speichern“ stand die Karte nach 8 s schon auf Fassung 2, die Maske mit Grund und dem Knopf „Änderung speichern“ war aber noch offen. `hooks.js` `aendern` wartet nach dem Schreiben auf die Glocken an alle Empfänger (hier 136) und auf `refetch()`, erst danach schließt `setBearb(null)`. Der Knopf ist in dieser Zeit nicht gesperrt (`SchwarzesBrett.jsx`, nur `disabled={!bearb.grund.trim()}`). Ein zweiter Klick würde ein zweites Ändern und eine zweite Glockenrunde auslösen. Außerdem sagt der Kommentar in `hooks.js`, dass nur die Unterzeichner neu benachrichtigt werden. Der Code benachrichtigt aber alle Empfänger (`anschlagEmpfaenger`).
2. **Verlauf zeigt bei einer reinen Textänderung „Titel → Titel“.** Die Zeile „Aushang geändert“ zeigt „TEST-COCKPIT K12 Aushang Lesestand (K12.11/K12.12) → TEST-COCKPIT K12 Aushang Lesestand (K12.11/K12.12)“. Der Grund steht dabei, die eigentliche Änderung (der Text) ist im Verlauf aber nicht zu sehen.

## Stand

- 30.10.2026 ~20:00Z: **18 Punkte · GRÜN 16 · ROT 1 (K12.15b, Fix wartet auf Deploy) · FRAGE 1 (K12.8b ✓ QCM a, LOS-T1) · offen 0.** K12.11/K12.12 mit einem einzigen Aushang „TEST-COCKPIT …“ am Schirm gespielt, nichts gelöscht.
