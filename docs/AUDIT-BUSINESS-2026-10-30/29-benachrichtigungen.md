# 29 · Benachrichtigungen und Glocke — Business-Audit 30.10.2026

- **Bereich:** Glocke (NotificationBell/-Center), Senden/Rückzug (`glocke_senden`, `glocke_zurueckziehen`, `glocke_unveraendert_lesen` = `serverHatSchon`), Glocken-Wächter, Bank-Ausnahme `glocken_waechter`, KV-Kopie `state:notifv2` gegen Tabelle `notifications`, Server-Glocken aus Triggern.
- **Betroffene Rollen:** alle Dispo-Profile (jedes Profil hat `meldungen` schreibend und montiert alle sechs Wächter), Mitarbeiter (MA-Glocke, Push).
- **Basis:** `ad11ace5f` (`ext/train-r363`).
- **Methode:** Code gelesen (Client-Repository, Wächter, Migrationen bis 20261029180800); drei bestehende Bänke lokal gespielt (19/19 grün); Staging **nur lesend** über die Management-API in `begin transaction read only … rollback` abgefragt, nur Zählungen und Strukturen. Produktion **nicht** gelesen (Lesezugriff in dieser Sitzung verweigert).
- **Nur lesend.** Keine Schreibung auf Staging oder Produktion.

## Urteil

**Mit Einschränkungen.** Jede Rolle bekommt ihre App-Glocken, liest sie geräteübergreifend konsistent und kann sie quittieren; aber die Datenbank-Trigger legen parallel eine zweite, nie zurückgezogene Schicht-Glocke ohne Ziel an, ein Rückzug mit Wiederaussendung setzt Lesestand, Quittung und Push zurück, und die Glocke wächst ohne Ablaufregel (Staging: bis 1 926 offene Glocken je Konto), was die Volllesung teuer macht.

### Antworten auf die drei Fragen

1. **Bekommt jede Rolle, was sie braucht, ohne Dubletten?** Die App-Glocken: ja — Adressierung `dispo` / `dispo:<profil>` / `ma:<id>` / `konto:<id>` (`logic.js` `passtZuWho`), Zielprüfung je Profil (`wirdGeliefert`, `sicheresZiel`), Idempotenz über deterministische Ids und `serverHatSchon`. **Nein** für die Server-Glocken: der Trigger `trg_70_benachrichtigung` auf `zuweisungen` schickt dem Mitarbeiter zusätzlich „Neue Schicht am …“ (Befund 1) und der Einsatzleitung zusätzlich `zuweisung_status` (Befund 3) — Dubletten zu den App-Glocken. Die Server-Eskalationen gehen an die Rolle `einsatzplaner`, die kein Profil trägt.
2. **Als gelesen markieren auf mehreren Geräten?** **Ja** für Tabellen-Glocken: der Lesestand liegt serverseitig je Konto und Profil (`notification_gelesen`, Migration 20261029130200), jede Änderung berührt `updated_at`, das zweite Gerät holt sie über Realtime (`postgres_changes` auf `notifications`), Fokus-Rückkehr oder den 20-s-Ersatztakt, inkrementell (`glockeZeilen.js`). Einschränkungen: (a) die Planungs-Hinweise (`hinweis:*`) lesen ihren Stand aus dem KV `state:notifstatus` **je Profil, nicht je Person** (Befund 8); (b) eine Wiederaussendung nach Rückzug macht eine gelesene Glocke auf allen Geräten wieder ungelesen (Befund 2).
3. **Egress?** Siehe Messungen: je Volllesung ~727 B je offener Zeile; Master auf Staging ~1,35 MB je Volllesung, die mindestens alle 10 min bei einem Refetch und bei jedem Öffnen der Glocke fällig ist; dazu je Dispo-Profil und Tag einmal die ungefilterte Hauslesung der Ablauf-Prüfung (1,28 MB). Mit KV-Kopie aktiv (Produktion vermutlich noch, nicht geprüft) kommt die Ganzschreibung von `state:notifv2` je Sendegeste hinzu.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `supabase/migrations/20260717100002_p2_notification_triggers.sql:118` (Trigger) neben `src/modules/notifications/ereignisse.js:455` (App) | Der aktive Trigger `trg_70_benachrichtigung` schreibt je neuer Zuweisung „Neue Schicht am …“ mit Zufalls-`quelle_id` und **ohne Ziel**, zusätzlich zur App-Glocke „Neue Schicht zugewiesen“; Staging 14 T: 246 Server- gegen 55 App-Glocken, **246/246 offen und ungelesen**, keine wird bei Bestätigung zurückgezogen. | Benachrichtigungsteil von `zuweisung_benachrichtigen` abschalten (die App ist die Quelle), bestehende Server-Glocken `schicht_zuweisung` mit UUID-`quelle_id` zurückziehen. | M, 2 h |
| 2 | hoch | `supabase/migrations/20261027030300_glocke_ohne_konto_an_dispo.sql:143-150` mit `src/modules/notifications/repository.js:1846` | `glocke_senden` reaktiviert eine zurückgezogene Zeile und setzt dabei `gelesen_am`, `bestaetigt_am` und den Push-Zustand zurück; wenn ein Wächter in einer Rolle mit Teil-Sicht über `raeumeAuf` gegen die **ganze** Hausliste (`glocke_meldungen`) fegt und eine Rolle mit Voll-Sicht neu sendet, wird die Glocke bei allen wieder ungelesen, die kritische Quittung ist weg, der Push kommt erneut (Mechanismus belegt, Auslöser in Produktion nicht beobachtet). | Je Präfix einen Feger-Eigentümer (Profil mit Voll-Sicht der Quelle) festlegen; in `glocke_senden` bei unverändertem Inhalt den Lesestand und die Quittung einer reaktivierten Zeile behalten. Nicht mit der Sweep-Ausnahme des K4-Agenten vermischen. | M, 4 h |
| 3 | mittel | `20260717100002_p2_notification_triggers.sql:155`, `:163`, `:302` | Derselbe Trigger schickt `zuweisung_status` an `einsatzleiter` (Dublette zu `ereignisse.js:438`) und an `einsatzplaner`, eine Rolle, die auf Staging **0 Profile** trägt; die Eskalation `erinnerungen_verarbeiten` hat auf Staging **keinen Cron-Job** (Ausführung für `authenticated` seit 26.10 entzogen), läuft also nie. | Server-Eskalation entweder abschalten oder auf `dispo:`-Adressen umstellen und einplanen; Inhaber-Entscheid, welche Seite die Bestätigungs-Erinnerung trägt. | M, 3 h |
| 4 | mittel | `src/modules/notifications/repository.js:1171` (Lesung ohne Altersgrenze) | Keine Ablaufregel: Staging 9 231 offene Glocken, 7 753 ungelesen, je Konto Median 81 / p90 457 / max 1 926, 7 610 älter als 7 T, 211 kritische ohne Quittung (141 älter als 7 T); „Erledigte aufräumen“ entfernt nur Glocken mit erledigtem Vorgang. | Info-Glocken nach 30 T serverseitig archivieren; kritische ohne Quittung > 7 T an die Leitung eskalieren statt liegen lassen. | M, 3 h |
| 5 | mittel | `src/modules/notifications/glockeZeilen.js:21`, `repository.js:1171` | Jede Volllesung lädt alle offenen Zeilen des Kontos (~727 B/Zeile, p90 1,7 kB, plus Lesestand-Einbettung); fällig ab 10 min bei jedem Refetch und bei **jedem Öffnen** der Glocke → Master auf Staging ~1,35 MB je Lesung. | Öffnen der Glocke inkrementell lassen; Volllesung höchstens stündlich; mit Befund 4 sinkt die Zeilenzahl. | M, 3 h |
| 6 | mittel | `src/modules/verwaltung/ablaufBestand.js:39` | Die Ablauf-Prüfung beim Boot liest `meldungenVomTyp()` **ohne Typfilter**, also alle Glocken des Hauses (Staging 3 020 Zeilen, 1,28 MB), obwohl sie nur `dokument_ablauf` braucht (99 Quellen) — je Dispo-Profil und Tag. | `meldungenVomTyp(["dokument_ablauf"])`. | S, 0,5 h |
| 7 | mittel | `20261027030300_glocke_ohne_konto_an_dispo.sql:82` | `glocke_senden` sperrt nur `ma:*` für Nicht-Dispo; jedes aktive Konto, auch ein Mitarbeiter, kann jede Adresse (`dispo:chefin`, `konto:<id>`, `ma:<andere>`) mit beliebigem Titel beschellen. | Für `role = mitarbeiter` nur `dispo`/`dispo:<d>` und die eigene Adresse zulassen. | S, 1 h |
| 8 | klein | `src/modules/notifications/repository.js:347` (`nsVon`), `:433-438` | Der Lesestand der Planungs-Hinweise steht in `state:notifstatus` unter `dispo:<profil>` ohne Konto: zwei Personen mit demselben Profil markieren einander gelesen — anders als die Tabellen-Glocke (je Konto und Profil). | Hinweis-Lesestand in die Tabelle oder Schlüssel um das Konto ergänzen. | M, 2 h |
| 9 | klein | `20260717100000_p2_notifications_tables.sql:218`, `20260828100000_n389_rolle_folgt_drole.sql:106` | `benachrichtige_rolle` trifft nur das Hauptprofil (`profiles.rolle`); Konten mit Zweitprofil bekommen Server-Glocken nicht, und `rolle` wird nur gesetzt, wenn sie leer ist (nach Profilwechsel veraltet). | Mit Befund 1/3 erledigt, falls die Server-Glocken entfallen; sonst `droles` einbeziehen. | S, 1 h |
| 10 | klein | `src/modules/notifications/repository.js:1171` | Die Volllesung filtert nicht auf `an is not null`; auf Staging liegen 608 offene Altzeilen ohne Adresse (bis 25.09), die geladen und clientseitig verworfen werden (Produktion hat sie am 14.10 zurückgezogen). | Filter in der Abfrage oder Staging bereinigen. | S, 0,5 h |
| 11 | klein | `src/lib/leseAufrufe.js:134` | Die Ausnahme `glocken_waechter` (5 `glocke_zurueckziehen` je Seitenladung) nennt nur Material und Fuhrpark; Abwesenheit-, Kraftstoff-, Koordinations-, Unterkunfts-Wächter (8 Feger) und die Ablauf-Prüfung rufen dieselbe RPC — bei echten Rückzügen zählt die Bank sie als Schreibversuch. | Dem K4-Agenten melden, der die Sweep-Ausnahme baut; nicht hier ändern. | S |

**Zählung:** blockierend 0 · hoch 2 · mittel 5 · klein 4.

## Fehlende Bildschirme (Bereich Glocke)

1. **Ziel der Server-Glocken fehlt:** „Neue Schicht am …“ (Trigger) hat kein `ziel` — Klick führt nirgends hin, die Glocke bleibt dauerhaft unter „Zu erledigen“ (Staging: 251 offene Glocken ohne Ziel, davon 246 Server-Glocken).
2. **Keine Archiv-/Ablauf-Verwaltung:** kein Bildschirm, auf dem Admin oder Profil alte Info-Glocken gesammelt archivieren oder eine Aufbewahrungsfrist setzt; nur „Alle als gelesen“ und „Erledigte aufräumen“.
3. **Kein Ort für offene kritische Quittungen:** keine Liste „kritisch, nicht quittiert“ für die Leitung (Staging 211).
4. **Keine Sicht auf Server-Eskalationen:** die Eskalationskette (`erinnerungen`) hat keine Oberfläche und läuft ohne Cron nicht.
5. **Keine Einstellung je Glockentyp:** nur Push an/aus je Gerät (`PushOptIn`), keine Abwahl einzelner Typen — ob gebraucht, ist Inhaber-Entscheid.

Keine Demo-only-Funktion gefunden (`demo`-Backend nur bei `DEMO`); UI-Texte der Glocke sind durchgehend Deutsch (`tt()` ist seit der Sprachreduktion die Identität).

## Messungen

Alle Zahlen **Staging, nur lesend, 30.10.2026, kein Prod-Wert**. Staging trägt Simulationsdaten; Größenordnungen, nicht Produktionsvolumen.

| Größe | Wert | Methode |
|---|---|---|
| Schalter `read_from` | `notifications = tables`, `notifications:kv = aus`, `planung = tables` | `app_config` |
| Tabelle `notifications` | 9 534 Zeilen, 9 231 offen, 7 753 ungelesen, 47 Empfänger, 9,6 MB | `count`, `pg_total_relation_size` |
| Offen je Konto | Median 81, p90 457, max 1 926 | Perzentile über offene Zeilen |
| Offen je Profil (Schnitt) | master 1 851 · einsatzleiter 508 · chefin 408 · verwaltung 243 · lohn 204 · teamleiter 195 · mitarbeiter 56 | Join auf `profiles` |
| JSON je Zeile (Glocken-Spalten + Lesestand) | Schnitt 727 B, p90 1 734 B | `length(row_to_json(...))` |
| Volllesung Master | ≈ 1 851 × 727 B ≈ **1,35 MB** | gerechnet |
| Volllesung Mitarbeiter | ≈ 56 × 727 B ≈ 41 kB | gerechnet |
| `glocke_meldungen()` ungefiltert | 3 020 Quellen, **1,28 MB** | Summe `row_to_json` der RPC-Spalten |
| davon Ablauf-Glocken | 99 Quellen (≈ 40 kB) | `quelle_id like 'dok-ablauf%'` |
| Server- gegen App-Schichtglocken, 14 T | 246 (alle offen, ungelesen) gegen 55 | `quelle_id` als UUID = Server |
| Inhaltsgleiche offene Glocken, 14 T, adressiert | ≈ 230 überzählig (antrag_neu 71, au_fehlt 45, lohn_kondition 34 …) | gleiche Empfänger/Typ/Titel/Text; zum Teil Mehrprofil-Konten, nicht qualifiziert |
| KV-Kopie `state:notifv2` | 806 kB, Version 11 878, letzte Schreibung 29.10 03:56 (danach keine) | `app_state` |
| `notification_gelesen` | 22 395 Zeilen, 15 Profile | `count` |
| Profile mit Rolle `einsatzplaner` | 0 | `profiles` |
| Cron-Jobs | 2, davon 0 für `erinnerungen_verarbeiten` | `cron.job` |
| Bänke lokal | 3 Dateien, 19/19 grün (`glocken-waechter-nur-hinfaellig`, `r34-glocke-ouverture-client`, `r34-glocke-unveraendert-lesen-pglite`) | vitest, `--maxWorkers=1` |

**Egress-Abschätzung Master (Staging-Volumen, lokal gerechnet, kein Prod-Wert):** bei offenem Tab und lebendem Realtime-Kanal höchstens eine Volllesung je 10 min plus je Öffnen der Glocke → bis ≈ 8 MB/h, ≈ 65 MB je 8-h-Tag und Tab; Mitarbeiter ≈ 2 MB/Tag. Bei abgerissenem Kanal liest die Glocke alle 20 s, inkrementell (klein), mit Volllesung je 10 min.
**Produktion (zitiert, nicht selbst gemessen):** Migration 20261026230400 nennt für 26.10 `read_from.notifications = tables`, 1 840 Zeilen, `state:notifv2` 272 kB und 5 638 Ganzschreibungen der Kopie seit 22.10 (≈ 1,5 GB Schreibvolumen in vier Tagen); `r34` nennt 422 `glocke_senden` beim bloßen Öffnen über 16 Rollen (vor `serverHatSchon`).

## Nicht geprüft / unsicher

- **Produktion nicht gelesen** (Zugriff in dieser Sitzung verweigert): ob dort `notifications:kv = aus` gilt, wie viele Server-Schichtglocken und offene Glocken je Konto bestehen, ob ein Cron für `erinnerungen_verarbeiten` läuft. `scripts/k4/notif-kv-messung.mjs` gegen Staging scheiterte zunächst am Proxy (ohne `NODE_USE_ENV_PROXY`), kein Urteil daraus.
- `docs/schalter/notif.md` existiert in `ad11ace5f` nicht (nur `docs/schalter/d2.md`).
- Befund 2: konkrete Rolle mit Teil-Sicht, die in Produktion fegt, nicht beobachtet. Fuhrpark, Kraftstoff, Verwaltung sind laut Lesematrix für alle Dispo-Profile lesbar; `state:antraege` verlangt auf Staging `config.write` (der Abwesenheit-Wächter fegt bei leerer Liste nicht); `state:unterkunft_zahlungen` verlangt `unterkunft.daten_lesen` — ob ein Profil ohne dieses Recht die Unterkunfts-Übersicht öffnet und `uk-zahlung` fegt, nicht geprüft.
- Boot- und Interaktionszeiten der Glocke bei 390 px und Desktop nicht gemessen (kein Browserlauf; Volumen siehe oben).
- Push-Zustellung (Edge-Funktion, `push_uhr_ticken`) nicht geprüft.
- Die ≈ 230 inhaltsgleichen Glocken (14 T) nicht einzeln qualifiziert; ein Teil sind gewollte Einträge je Profil-Adresse eines Mehrprofil-Kontos.
- Die Sweep-Ausnahme für `glocke_senden` beim Boot (datumsabhängige Stufen: Ablauf 60/30/7, TÜV, AU 3/7/14) baut ein anderer K4-Agent; hier nur festgehalten, dass jede Stufe pro Tag einmal je Haus sendet und weitere Profile über `glocke_unveraendert_lesen` (Lesung) abgefangen werden.
