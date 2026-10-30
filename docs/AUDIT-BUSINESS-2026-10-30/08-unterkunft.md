# Business-Audit 08 · Unterkunft

K3-AUDIT-08 · Basis `ext/train-r363` @ `ad11ace5f` · 30.10.2026 · nur lesend (Code, Migrationen, lokale Messbank). Keine echten Daten gelesen.

## Kurzfassung

Betroffene Rollen: **Unterkunft** (Hauptnutzer, schreibt), **Verwaltung**, **Einsatzleitung**, **GF/Admin** (schreiben), **Teamleiter** und **Fahrgemeinschaft** (sehen, schreiben nicht), **Mitarbeiter** (Profil „Meine Unterkunft“ und Schicht-Karte).

Der Schirm ist fachlich vollständig. Er hat fünf Reiter (Entscheidung, Übersicht, Unterkünfte, Baustellen, Verträge & Zahlungen) und Rückwege zwischen ihnen. Aus der Übersicht öffnet „Haus öffnen“ das richtige Haus. Monatssperren halten, und Doppelklicks sind abgefangen. Es gibt keinen Knopf, der nur in der Demo wirkt, denn der Demo-Samen `seedeDemoUnterkunft` wird nur im Demo-Modus gesät. Die Texte sind deutsch.

Drei Dinge bremsen die tägliche Arbeit in Prod:

1. **Bei einem Lesefehler oder offline zeigt der Schirm ein Skelett ohne Ende.** Es gibt weder eine Meldung noch einen Knopf „Neu laden“.
2. **Der Hintergrund-Wächter läuft in jeder Dispo-Sitzung, ohne Rollenbedingung.** Jede Rolle liest dadurch beim Boot 10 Schlüssel, darunter `state:fuelreq` ganz. Ab dem Öffnen von Unterkunft liegt dieser Schlüssel zweimal im Cache.
3. **Der Mitarbeiter liest `state:unterkunft` ganz.** Im Code findet sich dafür keine MA-Projektion. Damit erreichen alle Häuser, die Belegungen mit Kollegennamen, Miete, Eigentümer, Notizen und Zahlungen seinen Browser. Das ist noch auf Staging zu belegen.

Auf 390 px liegt der Boot über der Schwelle von 5 s, wie bei allen Rollen.

**Urteil: mit Einschränkungen.** Die Rolle Unterkunft kann ihre Arbeit vollständig erledigen, solange das Netz hält. Schnell ist sie auf dem Telefon nicht.

## Geschwindigkeit

Gemessen lokal mit `scripts/k4/boot-messung.mjs --laeufe 2 --rollen unterkunft,teamleiter,mitarbeiter --geraete desktop,390 --bloecke vor`. Bedingungen der Messbank: Schein-Supabase, erfundene Daten, RTT 150 ms, 1,5 MB/s, 390 px = CPU ×4. Es lief nur ein Block (vorwärts); die Gegenprobe rückwärts entfällt aus Zeitgründen.

- „kalt“ ist der verworfene Vorlauf je Rolle und Gerät, mit frischem Browser-Profil.
- „warm“ ist der Median der gezählten Läufe. Warm heißt hier: Prozess und Bank warm, nicht der Browser-Cache.

| Rolle | Gerät | Boot kalt (ms) | Boot warm, Median (ms) | Netto (ms) | JS gz (KB) | SB-Anfragen | Long Tasks (ms) | Erste Interaktion „Unterkunft öffnen“ |
|---|---|---|---|---|---|---|---|---|
| unterkunft | Desktop | 4287 | 4141 | 2825 | 1967 | 23 | 549 | Landesicht = Unterkunft, im Boot enthalten |
| unterkunft | 390 px | 6614 | **6440** | 4993 | 1964 | 21 | **2605** | dto. |
| teamleiter | Desktop | 4396 | 4119 | 2758 | 1967 | 23 | 748 | Schätzung: +0,3–0,6 s |
| teamleiter | 390 px | 6402 | **6376** | 4913 | 1964 | 21 | 2453 | Schätzung: +0,8–1,5 s |
| mitarbeiter | Desktop | 4000 | 4072 | 3768 | 2044 | 37 | 289 | Profil „Meine Unterkunft“, 1 Abfrage |
| mitarbeiter | 390 px | 6676 | **6713** | 6376 | 2044 | 37 | 2291 | dto. |

Die Spalte „Erste Interaktion“ ist für den Teamleiter **geschätzt**, nicht gemessen. Die Schätzung beruht auf dem faulen Chunk `UnterkunftBereich` mit 126 KB roh und 31 KB gz und auf den 13 Abfragen beim Öffnen (siehe B4). Die meisten Schlüssel liegen dann schon im Cache, weil der Wächter sie beim Boot gelesen hat (B2). Auf 390 px kommt der Rechenaufwand von `faelleAusPlan` und `verbundeBilden` über alle Wochen hinzu.

Im Bericht der Bank steht für den Block „vor“: „Bank-Schwelle verfehlt (Bank-Exit 1)“. Gemeint sind alle drei Rollen auf 390 px über 5000 ms.

## Datenfluss (aus dem Code)

| Schirm | Liest | Schreibt | Egress-Anmerkung |
|---|---|---|---|
| Cockpit `UnterkunftBereich` (alle Reiter) | KV `state:unterkunft`, `_zuordnungen`, `_vertraege`, `_zahlungen`, `_regeln`, `_entscheidungen` (zweimal: `liste` und `kandidatenListe` unter zwei Query-Keys), `state:unterkunft:elmarke`, `state:fuelreq` (Leitstand, ganz), Distanzmatrix, `state:fahrgemeinschaften`, FG-Vorschläge, Fuhrpark-Verbrauch | Jede Geste: ganzer Blob lesen, ändern, ganz zurückschreiben (`repository.js:94`, `:127`, `:141` …). Dazu Verlauf und Glocken | KV ist Wahrheit. Die Formtabelle `unterkunft_kv_eintraege` (Migration `20261031092000`) ist **aus** per Standard: kein Spiegel, Lesen aus KV |
| `UnterkunftWaechter` (Hintergrund, jede Dispo-Sitzung) | 10 Schlüssel, darunter `state:fuelreq` ganz | Kandidaten, Glocken (`sendeAlle`, `raeumeAuf`) | Pro Boot jeder Dispo-Rolle, siehe B2 |
| MA-Profil `MaUnterkunftPanel`, `MaUnterkunftKommend`, `SchichtUnterkunft` | `state:unterkunft` ganz (ein Query-Key, geteilt) | Problem melden → Glocke an Unterkunft, Verwaltung, Einsatzleitung | Siehe B3 |

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| B1 | **hoch** | `src/modules/unterkunft/components/UnterkunftBereich.jsx:126`, `:305` | `alleGeladen` prüft nur `isSuccess`. Scheitert eine der fünf Abfragen (offline, Zeitüberschreitung, Rechte), bleibt nach `retry: 2` das Skelett „Lädt …“ stehen, ohne Text und ohne Rückweg. | Einen `isError`-Zweig ergänzen: eine deutsche Meldung, welche Quelle fehlt, und ein Knopf „Neu laden“ (`refetch`). Offline: letzter Stand aus dem Cache mit dem Hinweis „offline“. | 1–2 h |
| B2 | **hoch** | `src/legacy/App.jsx:5571`; `src/modules/unterkunft/components/UnterkunftWaechter.jsx:68` (`aktiv = true`), `:79–:99` | Der Wächter ist ohne Rollenbedingung in der Dispo-Hülle montiert. Jede der 14 Dispo-Rollen (Lohn, Material, QM …) liest beim Boot 10 Schlüssel, darunter `state:fuelreq` ganz. Mehrere offene Sitzungen rechnen dieselbe Prüfung parallel und schreiben Kandidaten und Glocken. Die Kollisionsgefahr ist durch `sSeriell` nur je Tab gebannt. | `aktiv` nur für Rollen mit `schreiben.unterkunft` setzen, besser eine einzige Instanz: Server-Cron oder Edge-Function. Den Tank-Bedarf als Summe je MA serverseitig berechnen, nicht `state:fuelreq` ganz laden. | 2–4 h (Gate), 1–2 Tage (serverseitig) |
| B3 | **hoch** (auf Staging zu belegen) | `src/legacy/App.jsx:20088`; `src/modules/unterkunft/components/MaUnterkunftKommend.jsx:17`; `supabase/migrations/20261029180600_r35_ma_nur_eigene_zeilen.sql:34–48` | Die MA-Projektion r35 nennt E1–E9 (plan, antraege, msgs, material, anwesen, ln, psaq, stammdaten, fahrgemeinschaften), aber nicht `state:unterkunft`. Das Objekt trägt nach `repository.js:101–113` `kostenMonat`, `eigentuemer`, `notiz`, `zahlungen` und alle `belegungen` mit Namen. | Eine Projektion E10 `state:unterkunft` für die MA-Sitzung: nur Häuser mit eigener Belegung, Felder `{id, name, adresse, kontakt}` und die eigene Belegung `{von, bis, bett}`. Mit dem Konto `p-rolle-mitarbeiter` auf Staging gegenprüfen (nur lesen, nur Zählen fremder Namen). | 3–5 h |
| B4 | mittel | `src/modules/unterkunft/components/UnterkunftBereich.jsx:82–110`; `src/modules/unterkunft/repository.js:94`, `:127`; `supabase/migrations/20261031092000_ext_f2_unterkunft_form.sql:1–25` | Das Öffnen löst 13 Abfragen aus. `_entscheidungen` wird zweimal gelesen (`liste`, `kandidatenListe`), `state:fuelreq` ganz nur für die Tankgeld-Zeile. Jede Geste schreibt den ganzen Blob zurück; die Formtabelle ist aus. | Lesen über `kvs:unterkunft` nach grüner Parität einschalten. `kandidatenListe` aus dem `liste`-Ergebnis ableiten (ein Query-Key). Tank-Summen projiziert lesen. | 0,5–1 Tag |
| B5 | mittel (Fachentscheid) | `src/modules/unterkunft/logic.js:1379–1405` (`sollKostenMonat`) | Für einen Teilmonat zählt die **volle** Monatsmiete: Ein Vertrag ab dem 20. findet am 15. nichts, am Monatsende aber den vollen Betrag. Bei einem Vertragswechsel in der Monatsmitte zählt nur der am 15. gültige Vertrag. Daraus folgen Soll, Leerstand und die Kostenumlage je Baustelle zur Statistik. | Mit der Fachseite festlegen: tagesgenau anteilig, oder ausdrücklich „angefangener Monat = voll“. Danach dieselbe Regel in Zahlungsplan (`repository.js:1659`) und Statistik; Bank mit Randfällen 1., 15., 31. und Wechsel am 14./15. | 2–4 h plus Entscheid |
| B6 | mittel | Messung oben; Long Tasks 2605 ms (unterkunft, 390 px) | Der Boot liegt auf 390 px bei 6,4–6,7 s Median und damit über der Schwelle von 5 s. Die Ursache ist gemeinsam: 1,96 MB JS gz in der Ladewelle (Bereich 34). Nur für Unterkunft kommen die 10 Wächter-Lesungen im Boot dazu (B2). | B2 abstellen, dann Bereich 34 (Bundle) übernehmen. Nach dem Fix den Boot der Rolle Unterkunft neu messen. | in B2 und Bereich 34 enthalten |
| B7 | klein | `src/modules/unterkunft/components/UnterkunftUebersicht.jsx:767–770` | Der Knopf „⏰ Noch aktuell“ wird ohne `darfSchreiben` gezeigt. Der Teamleiter darf sehen, aber nicht schreiben (`roles.js:269`, `:1544`). Er drückt und bekommt nur einen roten Fehler-Toast: ein Knopf ohne Wirkung. Die anderen Reiter blenden das aus (`UnterkunftHaeuser.jsx:213`, `UnterkunftEntscheidung.jsx:226`). | Den Knopf wie in den anderen Reitern an `darfSchreiben("unterkunft", drole)` binden und stattdessen den Status zeigen. | 15 min |
| B8 | klein | `src/legacy/App.jsx:6038` gegen `UnterkunftZuordnungen.jsx:33`, `UnterkunftVertraege.jsx:62`, `UnterkunftHaeuser.jsx:213` | `schreibRechte` wird an `FahrgemeinschaftBereich` übergeben, an `UnterkunftBereich` nicht. Zwei Reiter erwarten es, einer nicht. Das wirkt nur ohne geladene `role_permissions` (`roles.js:1807`), also im Rückfall. | Gleich durchreichen oder überall weglassen. | 15 min |
| B9 | klein | `src/modules/unterkunft/components/UnterkunftWaechter.jsx` (ganz); `menue.js:1–30` | Die „automatische“ Prüfung und die Glocken (Unterkunft fehlt, Leerstand, Freigabe an den MA) entstehen nur in einem offenen Browser. Ist abends und am Wochenende niemand angemeldet, kommt keine Glocke. Der MA erfährt „Unterkunft freigegeben“ erst, wenn ein Dispo-Konto online ist. | Mit B2 lösen: eine serverseitige Instanz, zeitgesteuert. | in B2 enthalten |

**Fehlende Schirme:** keine blockierenden.

- Alle sichtbaren Gesten der Rolle Unterkunft haben eine Wirkung und einen Verlaufseintrag.
- Rückwege sind vorhanden: Reiterleiste, Haus-Fokus mit „Fokus löschen“, Haus → „Verträge & Zahlungen“.
- Das Recht „Suchaufgaben sehen“ (`sonder.uk_suche_sehen`) hat seine Tafel in der Übersicht.

**Offline:** Schreiben läuft über die allgemeine Warteschlange (`storage.js`, `ausstehendeSchreibungen`). Lesen siehe B1.

**Texte:** Die geprüften Toasts, Knöpfe und Fehler sind deutsch (`tt(...)`), auch die Monatssperre (`repository.js:70`). Französisch steht nur in den Code-Kommentaren.

## Zählung

blockierend 0 · hoch 3 · mittel 3 · klein 3
