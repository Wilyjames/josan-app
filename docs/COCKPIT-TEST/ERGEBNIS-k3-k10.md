# Cockpit-Test · Kapitel 10 — Leistungsnachweise und Unterschriften

Auftrag #20 6524717732 · Agent K3-COCKPIT-10 · Basis r363 `ad11ace5f`; Fix-Zweige auf LN-FILTER `fix/k3-ln-mittel` @ `24aef085e` (Entscheid Leitstand-3) · Quelle `docs/cockpit-test` @ `d199b2bca`, Seite 10/32.
Bank: `src/__tests__/cockpit/k10-ln-unterschriften.test.js` (vitest, echte Türen gegen den echten `storage.js` im Speicher).
Testdaten: Präfix „TEST-COCKPIT“, keine echten Namen.

Profile: **LNB** = `p-rolle-lnb` (LN-Management), **Sakra/MA** = Mitarbeiterkonto `p-vt2609-m..`.

## Katalog

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis | Befund | Fix-Zweig | Lücke |
|---|---|---|---|---|---|---|---|---|---|---|
| K10.1 | LNB | Leistungsnachweise › Postfach | Scan hochladen; LN digital vorbereiten | Scan und digitaler LN im selben Postfach | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: „Alle Leistungsnachweise an einem Ort, digital wie auf Papier“ | — | — |
| K10.2 | LNB | Leistungsnachweise › Postfach › Filter Vorlage | je Modell Entwurf; Filter öffnen | InfraGO, FWD, FSG unterstützt | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: Filter InfraGO, FWD, FSG, Vorlage unbekannt | — | — |
| K10.3 | LNB | Postfach › Zuordnen | Scan ohne Zuordnung → Zuordnen | Baustelle/ANr, Schicht, Leistungszeitraum; Mensch bestätigt | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: Dialog Baustelle, Zeitraum von/bis, Vorlage, Grund (am TEST-COCKPIT-Scan, nicht bestätigt) | — | — |
| K10.3b | LNB | Postfach | „Annehmen“ an Scan ohne Zuordnung | ? | FRAGE | FRAGE | FRAGE | Annahme vor Zuordnung möglich (`ablage.js:1444`) | — | — |
| K10.3s | LNB | Leistungsnachweise › Kompass | Schirm öffnen | gleiche Zahl wie Postfach, lesbarer Name | GRÜN auf Fix | ROT | ROT | Kompass 3× „ohne Zuordnung“ mit `kl:05.10-11.10.26\|0#0`, Postfach 0 (`postfachLage.js:132`, `postfach.js:1301/1324`); Staging-Retest offen | `fix/cockpit-k10-kompass-name-lnf` (Basis `24aef085e`) | — |
| K10.4 | LNB | Postfach | Kette Vorbereiten → Abdeckung | jede Stufe für sich, am Ende gedeckt | GRÜN | offen | offen | Bank grün (Kette); Schirm nur lesend (Reiter Zu tun / Nach Zeitraum / Deckung) | — | — |
| K10.4b | LNB | Postfach | Papier-Rücklauf eines digitalen LN | nächste Handlung „Prüfen“? | FRAGE | FRAGE | FRAGE | heute „Unterschrift anfordern“ (`postfach.js:712`) | — | — |
| K10.5 | LNB | LNW-Vorbereitung | Entwurf aus Einsätzen | Person, Von/Bis aus dem Plan | GRÜN | offen | offen | Bank grün | — | — |
| K10.6 | MA | Heute › Zur Unterschrift | LN öffnen | Unterschrift selbst am Gerät | GRÜN | GRÜN | GRÜN | Bank grün; Schirm lesend: „In der App unterschreiben“ (Kampagnen-LN nicht unterschrieben) | — | — |
| K10.6b | MA | Heute › Zur Unterschrift | LN öffnen | Unterschrift erst nach Freigabe? | FRAGE | FRAGE | FRAGE | Entwurf nicht freigegeben, Unterschrift angeboten (`unterschrift.js:335`) | — | — |
| K10.7 | MA | LN-Ansicht | LN öffnen | Version, Beteiligte, Schritte zusammen | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: Version 45, Unterschriften 0/2, Lage, Umlauf, Rückgabe, Kontrolle | — | — |
| K10.8 | MA/LNB | LN-Ansicht | LN öffnen | vorbereitet ≠ unterschrieben | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: „ENTWURF — noch nicht freigegeben“ | — | — |
| K10.9 | LNB | Postfach | TEST-COCKPIT-Scan hochladen | nur „eingegangen“, nicht angenommen | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: „Papier erhalten · Prüfung durch den Manager steht aus · nicht zugeordnet“ | — | — |
| K10.10 | LNB | LNW-Vorbereitung › Freigeben | freigeben | Freigabe ≠ Versand ≠ Annahme | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: „Die Vorbereitung ist KEIN angenommener Leistungsnachweis“ | — | — |
| K10.11 | LNB | Versenden | ohne Empfänger / ohne Adresse | kein Versand | GRÜN | offen | offen | Bank grün (`keine_empfaenger`); Schirm nicht gespielt (kein eigener freigegebener LN) | — | — |
| K10.12 | LNB | Postfach › Deckung | angenommen vs. nur unterschrieben | gedeckt / Prüfung erwartet / LN fehlt | GRÜN | offen | offen | Bank grün | — | — |
| K10.12b | LNB | Postfach | klassischer LN „auf der LN-Tafel akzeptiert“ | zweite Annahme nötig? | FRAGE | FRAGE | FRAGE | Karte: akzeptiert UND „Prüfen, dann annehmen“ (`postfach.js:716/1125`) | — | — |
| K10.13 | LNB | Postfach › Deckung | zwei LN je ein Tag | Zeitraum gemeinsam gedeckt | GRÜN | offen | offen | Bank grün | — | — |
| K10.14 | LNB | Postfach › Korrektur anfordern | ohne / mit Grund | Refus ohne Grund; Grund im Dossier | GRÜN | ROT | ROT | Bank grün (Tür); Schirm siehe K10.14s | — | 13-M1 |
| K10.14s | LNB | Postfach › Korrektur anfordern | Klick am TEST-COCKPIT-Scan | Grund wählen/nennen, dann senden | GRÜN auf Fix | ROT | ROT | Klick schrieb sofort mit erfundenem Grund (`LnPostfach.jsx:698/788`); Ablauf in `fix/k3-ln-mittel` (13-M1), Gründe-Liste als Delta; Staging-Retest offen | `fix/k3-ln-mittel` + `fix/cockpit-k10-korrektur-grund-lnf` (Basis `24aef085e`) | 13-M1 |
| K10.15 | LNB | Neue Version | zweimal von v1 | nur eine Folgefassung | GRÜN | offen | offen | Bank grün (`schon_nachfolger`) | — | — |
| K10.16 | LNB | Neue Version | v2 nach Freigabe/Unterschrift/Annahme | nichts ungeprüft übertragen | GRÜN | offen | offen | Bank grün | — | — |
| K10.16b | LNB | Neue Version | Zeiten geändert, Pflichtangabe gleich offen | Freigabe nicht automatisch? | FRAGE | FRAGE | FRAGE | „Freigabe übernommen aus v1“ (R35, `objekt.js:1079`) | — | — |
| K10.17 | alle | alle Schirme | Texte durchsuchen | keine QES-/Rechtsgültigkeits-Aussage | GRÜN | GRÜN | GRÜN | Bank grün (Quelltext durchsucht); Schirm: 23 erfasste Schirmtexte (LN-Postfach, Vorbereitung, Kompass, MA-LN-Ansicht) ohne QES/eIDAS/„rechtsgültig“ | — | — |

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

## Fragen an den Inhaber

- K10.3b : Un LN scanné sans chantier ni période peut-il déjà être « angenommen » avant sa Zuordnung ? (recommandation : non — griser « Annehmen » tant que la Zuordnung manque)
- K10.4b : Quand un LN préparé en digital revient signé sur papier, le Postfach doit-il proposer « Prüfen » au lieu de « Unterschrift anfordern » ? (recommandation : oui — l'app ne peut pas mesurer une signature papier, un humain la contrôle)
- K10.6b : Le Mitarbeiter peut-il signer un LN encore « Entwurf, noch nicht freigegeben » (décision du 02.10) ou seulement après la Freigabe du LN-Management ? (recommandation : seulement après la Freigabe, comme le décrit le document)
- K10.12b : Un LN déjà « akzeptiert » sur la LN-Tafel doit-il être accepté une seconde fois dans le Postfach pour compter comme couvert ? (recommandation : non — l'acceptation de la Tafel suffit et le Postfach la reprend)
- K10.16b : Quand le contenu d'un LN libéré change (ex. heures 07:00–15:30 → 09:00–19:30), la Freigabe peut-elle passer automatiquement à la nouvelle version (décision R35) ? (recommandation : non — nouvelle Freigabe dès qu'un contenu libéré change)

## Stand

- 24 Punkte. Bank: grün 19 (davon 2 nur auf dem Fix-Zweig), FRAGE 5. Schirm: grün 9, rot 3 (K10.3s, K10.14, K10.14s, Retest nach Staging-Deploy), offen 7, FRAGE 5.
- Ergebnis: GRÜN 9, ROT 3, offen 7 (Schirm), FRAGE 5.
- Fix-Zweige auf `24aef085e`: `fix/cockpit-k10-kompass-name-lnf` @ `5598a160c` (Delta nach ROT K3-PRÜFER-L; K3-PRÜFER-B GRÜN 6527738990 mit Auflage Register im Train, K4 offen), `fix/cockpit-k10-korrektur-grund-lnf` @ `69895d657` (RENDU #36; K3-PRÜFER-D GRÜN 6526285214, K4 offen). Die alten Zweige auf `ad11ace5f` gehen nicht in den Train.
