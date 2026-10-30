# Cockpit-Test · Kapitel 10 — Leistungsnachweise und Unterschriften

Auftrag #20 6524717732 · Agent K3-COCKPIT-10 · Basis r363 `ad11ace5f` · Quelle `docs/cockpit-test` @ `d199b2bca`, Seite 10/32.
Bank: `src/__tests__/cockpit/k10-ln-unterschriften.test.js` (vitest, echte Türen gegen den echten `storage.js` im Speicher).
Testdaten: Präfix „TEST-COCKPIT“, keine echten Namen.

Profile: **LNB** = `p-rolle-lnb` (LN-Management), **Sakra/MA** = Mitarbeiterkonto `p-vt2609-m..`.

## Katalog

| Punkt | Aussage (Beschreibung) | Profil · Schirm | Handlung | Erwartet | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|
| K10.1 | Ein gemeinsames LN-Postfach für Scans und digital vorbereitete Dokumente | LNB · LN-Management › Postfach | Scan hochladen; LN digital vorbereiten | Beide im selben Postfach | grün | grün: Reiter „Postfach“ „Alle Leistungsnachweise an einem Ort, digital wie auf Papier“, Filter „Digital und Papier“, 390 px + Desktop | GRÜN |
| K10.2 | Vorlagen InfraGO, FWD, FSG | LNB · LN-Vorbereitung | je Modell einen Entwurf | Modell erkannt | grün | grün: Filter „Alle Vorlagen“ → InfraGO, FWD, FSG, Vorlage unbekannt | GRÜN |
| K10.3 | Zuordnung zu Auftrag, Baustelle, Schicht, Leistungszeitraum | LNB · Postfach › Zuordnen | Scan ohne Zuordnung → zuordnen | Erst „Zuordnen“, danach Baustelle/ANr/Schicht/Zeitraum | grün | grün: TEST-COCKPIT-Scan → „Zuordnen“ öffnet Baustelle, Leistungszeitraum von/bis, Vorlage, Grund; „bestätigen muss ein Mensch“ (nicht bestätigt) | GRÜN |
| K10.3b | Annahme eines nicht zugeordneten Scans | LNB · Postfach | „✔ Annehmen“ an Scan ohne Baustelle/Zeitraum | ? | Probe | Knopf aktiv; Tür nimmt an | **FRAGE** |
| K10.3s | (Schirm) LN ohne Zuordnung im Kompass | LNB · Leistungsnachweise › Kompass | Schirm öffnen | gleiche Zahl wie Postfach-Reiter, lesbarer Name | rot → grün auf Fix | **rot**: Kompass 3× „ohne Zuordnung“ mit `kl:05.10-11.10.26\|0#0`, Postfach-Reiter „0 nicht zugeordnet“ | **ROT** → `fix/cockpit-k10-kompass-name` @ `e0a2da668`, K3-PRÜFER-B **GRÜN** (6525696520), K4 offen |
| K10.4 | Sechs Stufen Vorbereiten → Prüfen → Freigeben → Adressieren → Annahme → Abdeckung | LNB · Postfach | ganze Kette | jede Stufe für sich, am Ende „gedeckt“ | grün | offen | GRÜN (Bank) |
| K10.4b | (Teil von K10.4) Papier-Rücklauf eines digital vorbereiteten LN | LNB · Postfach | Rücklauf als Papier | nächste Handlung „Prüfen“? | skip | – | **FRAGE** |
| K10.5 | Angaben aus dem Plan fließen in die Vorbereitung | LNB · LN-Vorbereitung | Entwurf aus Einsätzen | Person, Von/Bis aus dem Plan | grün | offen | GRÜN (Bank) |
| K10.6 | Beteiligte unterschreiben selbst auf dem Gerät | Sakra · Mappe › Unterschrift | fremde Person / ohne Strich / richtig | 2× Refus, 1× Unterschrift mit Gerätezeit | grün | grün (lesend): MA „Heute › Zur Unterschrift › Öffnen und unterschreiben“ → „✍ In der App unterschreiben“, „✍ Bauüberwacher unterschreiben lassen“; Kampagnen-LN nicht unterschrieben | GRÜN |
| K10.6b | Unterschrift „im vorgesehenen Ablauf“ | MA · Heute › Zur Unterschrift | LN öffnen | Unterschrift erst nach Freigabe? | – | Entwurf „noch nicht freigegeben“, trotzdem „In der App unterschreiben“ angeboten | **FRAGE** |
| K10.7 | Dokumentversion, Beteiligte, Bearbeitungsschritte zusammengeführt | Sakra · Mappe | unterschreiben | Version, Name, Ereignis-Id, Inhalts-Empreinte, Verlaufsschritt | grün | grün: „Version 45“, „Unterschriften 0 / 2“, Lage, Umlauf, Rückgabe, Kontrolle | GRÜN |
| K10.8 | Vorbereitete Datei ≠ unterschriebene Fassung | LNB · Postfach | vor/nach Unterschrift lesen | Träger leer → „digital“, Fassung eingefroren | grün | grün: Kopf „ENTWURF“, „Entwurf — noch nicht freigegeben“, „Unterschrift fehlt noch“ | GRÜN |
| K10.9 | Upload = nur „Datei eingegangen“ | LNB · Postfach | Scan hochladen | Kontrolle „offen“, Abdeckung „Prüfung erwartet“, nicht gedeckt | grün | grün: TEST-COCKPIT-Scan → „Nicht zugeordnet · Papier erhalten · Prüfung durch den Manager steht aus“, nächste Handlung „Zuordnen“ | GRÜN |
| K10.10 | Interne Freigabe bestätigt nur ihre Stufe | LNB · LN-Vorbereitung › Freigeben | freigeben | „Bereit zur Unterschrift“, Zustand „Entwurf“, Kontrolle „offen“ | grün | grün (Text): „Die Vorbereitung ist KEIN angenommener Leistungsnachweis … sie geht zur Unterschrift“ | GRÜN |
| K10.11 | Versand braucht Empfänger und Kanal | LNB · Versenden | ohne Empfänger / ohne Adresse | Refus `keine_empfaenger` | grün | offen | GRÜN (Bank) |
| K10.12 | Kundenannahme und Abdeckung gesondert | LNB · Postfach › Abdeckung | angenommen vs. nur unterschrieben | gedeckt / Prüfung erwartet / LN fehlt | grün | offen | GRÜN (Bank) |
| K10.12b | Klassischer LN „auf der LN-Tafel akzeptiert“ | LNB · Postfach | Karte lesen | ? | – | Karte sagt „akzeptiert / im klassischen Ablauf geprüft“ UND „Nächste Handlung: Prüfen, dann annehmen“; Abdeckung „Prüfung erwartet“ | **FRAGE** |
| K10.13 | Mehrere Unterlagen decken einen Zeitraum | LNB · Postfach › Abdeckung | zwei LN je ein Tag | einer allein: 1 offen; beide: 0 offen | grün | offen | GRÜN (Bank) |
| K10.14 | Fehlende/unpassende Unterlagen begründet zurück | LNB · Postfach › Korrektur anfordern | ohne / mit Grund | Refus `ohne_genannten_mangel`; Grund im Dossier; abgelehnt deckt nicht | grün | siehe K10.14s | GRÜN (Bank) |
| K10.14s | (Schirm) Korrektur anfordern am TEST-COCKPIT-Scan | LNB · Postfach | „✎ Korrektur anfordern“ | Grund wählen/nennen, erst dann senden | rot → grün auf Fix | **rot**: Klick schreibt sofort mit erfundenem Grund „Der Manager hat einen Mangel festgestellt.“ | **ROT** → Dublette von Audit 13-M1 (`fix/k3-ln-mittel`, K3-LN-FILTER); eigener Zweig `fix/cockpit-k10-korrektur-grund` @ `1664964ef` zurückgezogen, Vorschlag (b) an den Koordinator (#36 6525686167) |
| K10.15 | Korrektur auf dem richtigen Dokumentstand | LNB · Neue Version | zweimal von v1 | v2 mit Vorgänger; zweites Mal `schon_nachfolger` | grün | offen | GRÜN (Bank) |
| K10.16 | Geänderter freigegebener Inhalt: Bestätigungen nicht ungeprüft übertragen | LNB · Neue Version | v2 nach Freigabe+Unterschrift+Annahme | v2 ohne Unterschriften, Entscheidungen, Freigabe | grün | offen | GRÜN (Bank) |
| K10.16b | dito, wenn offene Pflichtangaben gleich bleiben | LNB · Neue Version | Zeiten geändert, Pflichtangabe offen | Freigabe nicht ungeprüft auf v2? | skip | – | **FRAGE** |
| K10.17 | Keine Aussage über QES / automatische rechtliche Anerkennung | alle · alle Schirme | Texte durchsuchen | kein QES/eIDAS/„rechtsgültig unterschrieben“ | grün | offen | GRÜN (Bank) |

„Schirm offen“: das Spielen auf Staging folgt (Playwright, 390 px und Desktop); die Spalte wird nachgetragen.

## ROT · K10.3s — Kompass „Leistungsnachweis ohne Zuordnung“

Am Schirm (Staging, `p-rolle-lnb`, Leistungsnachweise, KW 44): Der Kompass zeigt drei LN „ohne Zuordnung“, benannt mit dem internen Schlüssel (`kl:02.11-08.11.26|37#…`, `kl:05.10-11.10.26|0#0`). Der Postfach-Reiter daneben zählt „0 nicht zugeordnet“.
- Ursache 1: `useLnMenueQuellen` (`src/modules/ln/postfachLage.js:132`) liest nur die offene Woche. Klassische LN anderer Wochen finden ihren Kasten nicht, haben dadurch keinen Zeitraum und landen in `postfachQuellen` (`src/modules/ln/postfach.js:1324`).
- Ursache 2: Der Name fällt auf `d.id` zurück (`postfach.js:1301`).
- Fix: `fix/cockpit-k10-kompass-name` @ `e0a2da668` (Basis `ad11ace5f`), Bank `src/__tests__/cockpit/k10-3s-kompass-ln-name.test.js` (Basis 2 rot, Fix 4/4 grün).

## Nebenbefunde (nicht Kapitel 10, weitergegeben)

- MA-Anmeldung (`p-vt2609-m01`) beim ersten Versuch: 500 auf `rpc/app_state_eigen_lesen`, `kv_tabellen_lesen`, `dokumente_wahlkoepfe_lesen`. Der Schirm sagt „Dein Konto ist in Ordnung — nur die Verbindung fehlt“. Der zweite Versuch kommt durch.

## ROT · K10.14s — „Korrektur anfordern“ ohne genannten Grund

Am Schirm (Staging, `p-rolle-lnb`, LN-Postfach, am eigenen TEST-COCKPIT-Scan): Ein Klick auf „✎ Korrektur anfordern“ schreibt sofort. Als Grund geht der vom Schirm erfundene Text „Der Manager hat einen Mangel festgestellt.“ mit (`src/modules/ln/components/LnPostfach.jsx:698`, `:788`). Der Manager kann keinen Grund nennen, und die Gründe-Liste `ABLEHNUNG_GRUENDE` (`management.js:49`) wird nirgends angeboten. Die Tür-Regel `ohne_genannten_mangel` läuft damit ins Leere. Beschreibung: „begründet zurückgegeben“.
- Fix: `fix/cockpit-k10-korrektur-grund`. Der Klick öffnet ein Feld mit der Gründe-Liste und einer Notiz; ein Vorschlag wird nur aus Fakten vorbelegt. Senden geht erst mit gewähltem Grund. `LnPostfach.jsx` bleibt zeilenneutral.

## FRAGEN an den Koordinator

**K10.6b · Unterschrift vor der Freigabe.** Am MA-Schirm ist ein LN „Entwurf — noch nicht freigegeben“, und „✍ In der App unterschreiben“ wird trotzdem angeboten. Grundlage ist der Inhaber-Entscheid vom 02.10. (`src/lib/dokument/unterschrift.js:335`): Gesperrt wird nur, solange Pflichtangaben offen sind. Die Beschreibung reiht die Unterschrift „im vorgesehenen Ablauf“ nach Prüfen → Freigeben → Adressieren ein. Gilt der Entscheid vom 02.10. weiter?

**K10.3b · Annahme vor Zuordnung.** Ein TEST-COCKPIT-Scan ohne Baustelle, Zeitraum und Vorlage zeigt „✔ Annehmen“ aktiv, und `akzeptieren` (`src/lib/dokument/ablage.js:1444`) nimmt ihn an (Probe). Das Konzept kennt „Zuordnung nach Annahme → neu prüfen“ (`postfach.js:398`). Darf ein LN angenommen werden, bevor er zugeordnet ist?

**K10.12b · Tafel-Annahme und Postfach-Annahme.** Ein klassischer LN trägt „Auf der LN-Tafel akzeptiert“ und „Im klassischen Ablauf geprüft“. Trotzdem nennt das Postfach als nächste Handlung „Prüfen, dann annehmen oder Korrektur anfordern“ (`postfach.js:716`), und in der Abdeckung bleibt er „Prüfung erwartet“ (`postfach.js:1125`). Muss eine auf der Tafel akzeptierte Leistung im Postfach ein zweites Mal angenommen werden, bevor sie als gedeckt gilt?


**K10.4b · Papier-Rücklauf eines digital vorbereiteten LN.** Ein FWD-LN wird digital vorbereitet, freigegeben, versendet und kommt auf **Papier** unterschrieben zurück (`rueckgabe`). `naechsteAktion` (`src/modules/ln/postfach.js:712`) liest nur die App-Zonen (`auftraggeber`, `vorgesetzter` digital leer) und nennt **„Fehlende Unterschrift oder fehlende Seite gezielt anfordern“** statt **„Prüfen, dann annehmen oder Korrektur anfordern“**. Die Annahme selbst geht (`akzeptieren` erkennt das Papier). Soll ein Papier-Rücklauf zuerst „Prüfen“ zeigen, weil die App Papier-Unterschriften nicht messen kann? Fachfrage; ich rate nicht.

**K10.16b · Freigabe geht automatisch auf die neue Fassung über.** Die Beschreibung: „Ändert sich ein freigegebener Inhalt, sind die bisherigen Bestätigungen nicht ohne Prüfung auf die neue Fassung übertragbar.“ `neueVersion` (`src/lib/dokument/objekt.js:1079`, R35 · Koordinator-Entscheid 1 vom 28.10.) überträgt die Freigabe auf vN+1, sobald die offenen Pflichtangaben gleich sind. Gemessen: Zeiten 07:00–15:30 → 09:00–19:30, Pflichtangabe „Personalnr“ offen → v2 trägt „Freigabe übernommen aus v1“. Unterschriften und Annahme gehen korrekt nicht über. Gilt der Entscheid R35 (Verlauf nennt die Übernahme), oder die Beschreibung (neue Freigabe nötig)?

## Stand

- 25 Punkte (17 + 8 Teilpunkte): GRÜN 17 (Bank; Schirm grün K10.1, K10.2, K10.3, K10.6, K10.7, K10.8, K10.9, K10.10), ROT 2 (K10.3s, K10.14s, je ein Fix-Zweig, RENDU #36), FRAGE 5 (K10.3b, K10.4b, K10.6b, K10.12b, K10.16b).
