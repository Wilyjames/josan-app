# Business-Audit 07 · Fahrgemeinschaft

Agent K3-AUDIT-07 · Basis `ext/train-r363` @ `ad11ace5f` (Prod) · 30.10.2026 · nur lesend.
Rollen: Fahrgemeinschaft, Einsatzleitung, Fuhrpark, Geschäftsführung/Admin (Schreiben); Teamleiter und Unterkunft (nur Lesen); Mitarbeiter (eigene Fahrgemeinschaft in der MA-App).

## Kurzfassung

Der Dispo-Teil ist reif. Der Bereich hat fünf Reiter (Vorschläge, Fahrten, Nicht optimiert, Probleme, Statistik). Analyse, Bestätigen und Ablehnen mit Grund, Fahrerwechsel, Papierkorb mit Wiederherstellen, Monatssperre und Führerschein- und Fahrzeugprüfung an jeder Tür sind vorhanden. Die Rechte prüft eine Wache im Client (`torWache`), und der Server prüft sie ebenfalls (Matrix und MA-Trigger).

Es gibt zwei getrennte Modelle, und darin liegt die Lücke:
- **Fahrten** werden von Hand im Reiter „Fahrten“ angelegt (`state:fahrgemeinschaft`).
- **Fahrgemeinschaften** entstehen aus einem bestätigten Vorschlag (`state:fahrgemeinschaften`).

Der Mitarbeiter sieht nur die zweite Art. Eine von Hand angelegte Fahrt und ein von Hand gesetzter Mitfahrer erreichen ihn nie, weder auf dem Schirm noch über eine Glocke. Außerdem kann eine Fahrt, die ohne „Plätze“ angelegt wurde, niemanden mitnehmen. Das lässt sich nur über einen Fahrzeugwechsel oder durch Löschen und Neuanlegen beheben.

## Urteil: **mit Einschränkungen**

Die Disposition kann ihre tägliche Arbeit erledigen. Der Weg über die Vorschläge ist vollständig, und die Mitarbeiter werden dort informiert. Der Handweg („Fahrten“) ist für den Mitarbeiter eine Sackgasse. Leserollen sehen Schreibknöpfe, die erst beim Klick abgelehnt werden.

## Geschwindigkeit

Gemessen wurde lokal mit `scripts/k4/boot-messung.mjs` (Bank, erfundene Daten, Schein-Supabase auf localhost, `fremd 0`) mit 2 gezählten Läufen nach einem verworfenen Vorlauf. Angegeben ist der Median in ms. „Kalt“ ist der erste Boot nach dem Prozessstart (Vorlauf), „warm“ sind die gezählten Läufe.

Bank-Drossel: RTT 150 ms, 1,5 MB/s, 6 Verbindungen; 390 px mit CPU ×4. Schwelle 5000 ms. „bedienbar“ ist die Zeit vom Seitenaufruf bis zum bedienbaren Menü, einschließlich Login-Maske. „Login→bedienbar“ ist die Zeit ab dem Klick auf Anmelden. Fremdlast 0,05–0,17 Kerne.

| Rolle | Gerät | kalt (Vorlauf) bedienbar | warm Median bedienbar (min–max) | warm Login→bedienbar | Supabase-Anfragen / gz | < 5 s? |
|---|---|---|---|---|---|---|
| fahrgemeinschaft | Desktop | 4447 | 4057 (4057–4242) | ~1716 | 22 / 76 KB | ja |
| einsatzleiter | Desktop | 4366 | 4272 (4272–4324) | ~1654 | 21–23 / 76 KB | ja |
| fuhrpark | Desktop | 4218 | 4417 (4417–4444) | ~1675 | 22 / 76 KB | ja |
| fahrgemeinschaft | 390 px | 5901 | **6413** (6413–6484) | ~2897 | 21 / 76 KB | **nein** |
| einsatzleiter | 390 px | 6203 | **5801** (5801–5981) | ~2665 | 21 / 76 KB | **nein** |
| fuhrpark | 390 px | 4974 | **5773** (5773–5794) | ~2474 | 21 / 76 KB | **nein** |

Statisch: 14 Dateien, 1967 KB gz (6457 KB roh), dominiert von `geteilt-*.js` (1142 KB). Die 390-px-Überschreitung ist nicht modulspezifisch: Der Bereich Fahrgemeinschaft wird erst nach dem Boot geladen. Zuständig sind die Bereiche 32 und 34 (K4).

**Erste Interaktion im Bereich: geschätzt, nicht gemessen.**
- Grundlage: Der Chunk `FahrgemeinschaftBereich-*.js` hat 59 KB roh und 14,6 KB gz und wird erst beim Öffnen geladen (`faul()`, `legacy/App.jsx:679`).
- Beim Öffnen laufen 8 `useQuery`-Lesungen: 6 FG-Schlüssel, Unterkunft und `state:fuelreq`, dazu die Fuhrpark-Hooks.
- Bei unveränderter Version liefert `sGet` den gespeicherten Wert ohne volle Lesung (`lib/storage.js:447`).
- Schätzung: warm unter 300 ms bis zum Bedienen, kalt 0,5–1 s. Den größten Anteil hat die erste volle Lesung der Blobs, deren Größe mit der Historie wächst (siehe B-06).

## Datenfluss

Die Daten liegen ausschließlich im KV (`app_state`). Es gibt keine eigene Tabelle. Der Spiegel `fahrgemeinschaft_kv_eintraege` ist angelegt, steht aber standardmäßig auf AUS (`supabase/migrations/20261031092100_ext_f2_fahrgemeinschaft_form.sql`).

| Schirm / Geste | Liest | Schreibt |
|---|---|---|
| Bereich öffnen | `state:fahrgemeinschaft`, `_papierkorb`, `_vorschlaege`, `state:fahrgemeinschaften`, `_regeln`, `_probleme`, `state:unterkunft`, `state:fuelreq`, Fuhrpark | – (für Schreibrollen: `aktualitaetPruefen`, schreibt nur bei Änderung, `FgVorschlaege.jsx:64`) |
| Analyse aktualisieren | wie oben | `_vorschlaege` (ganzer Blob), `_probleme`, Glocken an Verwaltung |
| Bestätigen / Ablehnen | – | `state:fahrgemeinschaften` (ganzer Blob), Glocken an MA, Dispo und Fuhrpark |
| Fahrt anlegen / Einsteigen / Aussteigen / Ändern / Löschen | – | `state:fahrgemeinschaft` (ganzer Blob), `_papierkorb`, Verlauf |
| Reiter „Nicht optimiert“ | – | Glocke an `dispo:kraftstoff` **bei jedem Rendern mit Konflikt** (`FgNichtOptimiert.jsx:17`) |
| MA-App (Karte „Fahrgemeinschaft“) | `state:fahrgemeinschaften` (serverseitig auf die eigenen projiziert) | `empfangen`, `absagen`, `empfangZurueckgezogen`, `_probleme` (Trigger W4 beschränkt auf die eigenen Einträge) |

Egress: Jede Schreibgeste schreibt den ganzen Blob hoch. `invalidiere()` lässt danach alle 7 `["fahrgemeinschaft", …]`-Abfragen neu laufen; bei unveränderter Version ist das nur eine Versionsabfrage. Die Blobs werden nie archiviert, Fahrten und Fahrgemeinschaften bleiben dauerhaft in einem Schlüssel.

## Befunde

| # | Schwere | Ort | Beleg | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| B-01 | **hoch** | `src/legacy/App.jsx:20188`, `src/modules/fahrgemeinschaft/repository.js:281` | Die MA-Karte liest nur `fahrgemeinschaftenRepository.liste()`. `_roh.anlegen`/`einsteigen` (Handweg „Fahrten“) senden keine Glocke. Ein Mitarbeiter, den die Dispo von Hand in eine Fahrt setzt, sieht „Aktuell bist du in keiner bestätigten Fahrgemeinschaft.“ (`App.jsx:20335`). | Die eigenen Fahrten (`state:fahrgemeinschaft`, serverseitig schon projiziert, Migration `20261029180700`) in der MA-Karte zeigen und bei Einsteigen und Aussteigen `meldeTeilnehmer` senden; oder den Handweg in eine Fahrgemeinschaft überführen. | M (1–2 T) |
| B-02 | **hoch** | `src/modules/fahrgemeinschaft/repository.js:142`, `components/FahrgemeinschaftBereich.jsx:573` | `plaetze: +daten.plaetze \|\| 0`: Bleibt „Plätze“ leer, hat die Fahrt 0 Plätze, und jedes „Einsteigen“ endet mit „Kein freier Platz — Auto ist voll.“ (`repository.js:295`). „✎ Fahrt bearbeiten“ hat kein Feld „Plätze“ (`FahrgemeinschaftBereich.jsx:192-205`). | Ohne Angabe beim Anlegen `sitzplaetze(fahrzeug)` als Vorgabe nehmen (wie bei `fahrtAusVorschlag`, `:221`); „Plätze“ in das Bearbeiten-Formular aufnehmen; leer mit Fahrzeug darf nicht 0 ergeben. | S (½ T) |
| B-03 | mittel | `components/FahrgemeinschaftBereich.jsx:400-456, 539-596`; `FgVorschlaege.jsx:248, 365-367`; `FgStatistik.jsx:170` | Nur „✎ bearbeiten“, „Wiederherstellen“ und die Status-Knöpfe fragen `darfIchSchreiben`. „+ Mitfahrer“, „↩ aussteigen“, „🗑“, das Formular „Neue Fahrt“, „Analyse aktualisieren“, „Bestätigen“/„Ablehnen“ und „Regeln ändern“ sehen auch Teamleiter und Unterkunft (Lesen laut `roles.js:269/289`, Schreiben laut `roles.js:1311` nicht). Der Klick endet in „Keine Berechtigung …“ (`lib/torwache.js:77`). | Diese Knöpfe hinter `darfIchSchreiben` stellen und `drole`/`schreibRechte` an `FgStatistik` und `FgNichtOptimiert` weiterreichen. | S |
| B-04 | mittel | `components/FgNichtOptimiert.jsx:17-26` | Ein `useEffect` schickt bei jeder Änderung von `konflikte` eine Glocke an `dispo:kraftstoff`. Das geschieht auch, wenn nur eine Leserolle den Reiter öffnet oder das Datum wechselt (deterministische ID, also nur Überschreiben, aber jedes Mal eine Schreibung). | Die Glocke beim Entstehen des Konflikts senden (Bestätigen, Tank-Anfrage) oder nur für Schreibrollen und einmal je Tag. | S |
| B-05 | mittel | `docs/W4-SCHREIBMATRIX-LUECKEN.md:59-64`, `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:104` | `state:fahrgemeinschaft` ist seit `20261027110200:46` in der Matrix. `state:fahrgemeinschaften` (die bestätigten Fahrgemeinschaften) fällt dagegen weiter auf `lesbar` zurück. Über REST kann ein Dispo-Profil mit Leserecht (Teamleiter, Unterkunft) den ganzen Schlüssel schreiben. Der Client verhindert es (`torWache`), der Server nicht; der MA ist durch den W4-Trigger begrenzt. | Für Dispo-Sitzungen die Regel `fahrgemeinschaft ∪ verwaltung ∪ plan` wie bei `state:fahrgemeinschaft`; der MA-Weg bleibt beim Trigger. | S–M |
| B-06 | mittel | `src/modules/fahrgemeinschaft/repository.js:111-145, 737-795` | Die Blobs `state:fahrgemeinschaft` und `state:fahrgemeinschaften` sammeln alle Fahrten aller Tage ohne Archiv. Jede Geste liest und schreibt den ganzen Blob. Egress und Latenz wachsen damit linear mit der Betriebsdauer, und Konflikte (CAS) treten häufiger auf, wenn zwei Disponenten am selben Tag arbeiten. | Erledigte Monate nach dem Monatsabschluss in einen Archivschlüssel verschieben, oder den F2-Spiegel einschalten und nach Datum lesen. | M |
| B-12 | mittel | Messung oben; `dist/assets/geteilt-*.js` | Auf 390 px (CPU ×4) brauchen alle drei FG-Schreibrollen warm 5,8–6,4 s bis bedienbar, die Schwelle liegt bei 5 s. Auf dem Desktop sind es 4,1–4,4 s. | Kein FG-Fix: an 32/34 (Bündel `geteilt` aufteilen, erste Welle schmaler). | – (K4) |
| B-07 | klein | `components/FahrgemeinschaftBereich.jsx:576-578, 490-492`; `FgVorschlaege.jsx:358-360` | „Abfahrt“ ist ein freies Textfeld (nicht `type="time"`). Werte wie „6.15“ oder „früh“ gehen durch; auf 390 px gibt es keine Uhrzeittastatur. | `type="time"` oder eine Prüfung `HH:MM` in `fahrtFehler`. | XS |
| B-08 | klein | `components/FahrgemeinschaftBereich.jsx:574` | „Plätze“ ist `type="number"` ohne `min`/`max`; negative Zahlen weist erst die Tür ab („Plätze: Zahl ≥ 0“), und 0 wird angenommen (siehe B-02). | `min=1`, Vorgabe aus dem Fahrzeug. | XS |
| B-09 | klein | `src/modules/fahrgemeinschaft/repository.js:107` | Die Meldung „Kein Schreibrecht „Fahrgemeinschaft“ — die Freigabe wurde entzogen“ erscheint auch bei einer Rolle, die das Recht nie hatte. | Neutral formulieren: „Keine Schreibberechtigung für Fahrgemeinschaften“. | XS |
| B-10 | klein | `components/FahrgemeinschaftBereich.jsx:213-233` | `fahrtAusVorschlag` legt die Fahrt an und setzt die Mitfahrer dann einzeln nacheinander. Bricht ein Einsteigen ab (Monat, Doppelfahrt), bleibt eine halb besetzte Fahrt, und der Toast nennt nur den Fehler. | Erfolgreich gesetzte Mitfahrer im Fehlertoast nennen, oder `einsteigen` gebündelt in einer Schreibung. | S |
| B-11 | klein | `components/FahrgemeinschaftBereich.jsx:127-135` | Vorschläge und „nicht dabei“ beruhen auf `weeks` aus dem Boot. Für ein Datum außerhalb der geladenen Wochen gibt es leere Listen und keinen Hinweis „Plan für diesen Tag nicht geladen“. Nicht in Prod geprüft, aus dem Code abgeleitet. | Leeren Zustand unterscheiden: „kein Plan geladen“ statt „niemand zu zweit“. | S |

## Was trägt (geprüft, kein Befund)

- Führerschein (fehlend oder abgelaufen), Fahrzeugsperre und Monatsabschluss werden bei Anlegen, Ändern, Einsteigen und Bestätigen geprüft (`repository.js:118-128, 153-205, 281-295`).
- Ein Fahrzeugwechsel setzt die Plätze aus dem Fahrzeug und lehnt eine Überbelegung ab (`repository.js:1786`).
- Ein zweites Fahrzeug zur selben Baustelle verlangt einen Grund, und die Tür prüft das ebenfalls.
- Löschen legt die Fahrt mit Pflichtgrund in den Papierkorb, Wiederherstellen ist möglich, beides steht im Verlauf.
- In der MA-App gibt es „Ich komme“, „Doch nicht mitfahren“ (Pflichtgrund), „Kann nicht mitfahren“ und „Problem melden“. Die Ansicht ist nur lesend gesperrt (`gesperrt`), und der Server lässt nur die eigenen Einträge zu (W4-Trigger, `20261027035900:1110`).
- Die Mitarbeiter-Projektion liefert dem MA nur die eigenen Fahrten und die selbst gemeldeten Probleme (`20261029180700`).
- Die Statistik zeigt geschätzte und bestätigte Ersparnis getrennt. Die Euro werden aus den angezeigten Litern gerechnet (`logic.js:776`).
- Texte und Fehlermeldungen sind auf Deutsch; die Türen werfen deutsche Sätze.
- Offline gilt der allgemeine Weg (`sSet`-Warteschlange, `sGet` liefert den Spiegel). Es gibt keine Besonderheit des Moduls.

## Zählung

blockierend 0 · hoch 2 · mittel 5 · klein 5
