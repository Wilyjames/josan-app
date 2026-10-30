# 37 · Fehlermeldungen und leere Zustände

- **Bereich:** stille Fehler (`catch`, die schlucken), Meldungstexte (Sprache, Technik im Text), leere Listen und Lade-Skelette, Erklärung von Rechte-Absagen (42501/403).
- **Betroffene Rollen:** alle; am häufigsten Mitarbeiter (Baustelle, schwaches Netz), danach Teamleiter/Disposition, Büro/Lohn.
- **Basis:** `ad11ace5f` (`ext/train-r363`), **nur lesend**.
- **Methode:** statische Suche über `src/` (`catch`, `.catch`, `toast(`, `.message`, `useQuery`, `<Empty>`, Texte in `tt()`), Verfolgung der MA-Pfade in `legacy/App.jsx` bis in Repository und `lib/storage.js`, Abgleich mit `supabase/migrations` (Texte der `RAISE EXCEPTION`) und `@supabase/postgrest-js` 2.110.2 (Form der Netzwerkfehler). Kein Browser-Lauf, keine Prod- oder Staging-Lesung.

## Urteil

**Mit Einschränkungen.** Die Arbeit lässt sich erledigen, und die UI-Texte sind deutsch. Geht aber etwas schief (Netz, Server, Recht), sieht der Nutzer oft rohe technische oder englische Texte, oder eine leere Liste, die wie „keine Einträge“ aussieht.

## Befunde

Sortiert nach Schwere, innerhalb der Schwere nach Häufigkeit.

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/lib/storage.js:333`, `src/i18n.js:17`, `src/legacy/App.jsx:1197-1198`, `src/modules/ln/repository.js:248`, `src/modules/chat/repository.js:699`, `src/modules/bestaetigung/repository.js:312`, `src/modules/kraftstoff/repository.js:2427,2442` | `schreibFehlerText` gibt `e.message` bewusst roh weiter, `tt()` ist seit 26.10. eine Identität, und **489 Stellen** reichen `.message` direkt an `toast`/`setFehler`. Bricht das Netz während eines RPC ab, liefert postgrest-js `"TypeError: Failed to fetch"` (iOS: `"TypeError: Load failed"`), und die Repositories hängen noch den Funktionsnamen davor. Ergebnis zum Beispiel: `ln_einreichen: TypeError: Failed to fetch`. Nur die Anmeldung übersetzt Netzfehler (`src/lib/sessionMeldungen.js:59`). | Eine zentrale `fehlerKlartext(e)` in `toastText` (App.jsx:3688), die vor jeder Anzeige läuft: Netz → „Keine Verbindung — bitte erneut versuchen“; 408 → „Server antwortet nicht“; 42501/403 → Rechte-Satz (siehe Nr. 6); Präfix `fn: ` abschneiden; Englisch oder Französisch → allgemeiner deutscher Satz und Original nur in die Diagnose. | M, 4–6 h |
| 2 | hoch | `src/lib/storage.js:469-472`, `src/lib/kvEigen.js:65`, `src/legacy/App.jsx:21232-21233, 21486, 21557`, `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:99-104` | `sGet` wirft nie. Bei Zeitüberschreitung, 5xx oder Absage gibt es den Spiegel oder den Standardwert `[]` zurück, und die Liste sagt „Noch keine Anträge.“ oder „Keine Einträge.“. Einen Hinweis gibt es nur ohne Netz (`OfflineLeiste.jsx:360`) und bei `quelle_fehlt` der Eigen-Projektion (`OfflineLeiste.jsx:228`). Dazu kommen ausdrückliche `.catch(()=>{})` auf MA-Lesungen (Stunden: Anträge/Büro; Anträge: LN-Anforderungen). Bei react-query zeigen nur **8 von 242** `useQuery` einen Fehler an. | Im `catch`-Zweig von `sGet` ohne Spiegel `quelleFehltMelden(key)` auslösen (der Banner existiert schon). `<Empty>` bekommt die Variante „Konnte nicht geladen werden — erneut laden“, sobald die Quelle als fehlend markiert ist. | M, 4 h |
| 3 | mittel | `src/legacy/App.jsx:406, 591, 20039-20042`, `src/lib/maStartVorladen.js:10-14`, `src/components/FaulerBildschirm.jsx:158-164`, `src/modules/notation/components/MaStellungnahme.jsx:92`, `src/modules/audit/components/MaNkErklaerungen.jsx:50` | MA „Anträge“: `MaStellungnahme` und `MaNkErklaerungen` sind `faul()`-Chunks und fehlen in `MA_START_MODULE`. Beim ersten Öffnen erscheinen deshalb **zwei** Skelett-Karten „Wird geladen …“. Danach rendern beide meist `null`, und die Seite springt. Dasselbe gilt für Kraftstoff, LN und Tausch/Vorschuss (App.jsx:636, 639, 718) beim ersten Tipp. | Beide in `MA_START_MODULE` aufnehmen oder beim Rendern der Tab-Leiste vorladen. Für Karten, die meist leer bleiben, den Fallback `null` statt Skelett verwenden. | S, 1 h |
| 4 | mittel | `src/legacy/App.jsx:19755-19764, 20619-20624`, `src/modules/notifications/repository.js:1641-1661, 1896-1915` | Nach einer Krankmeldung oder einem Urlaubsantrag wird die Glocke an die Einsatzleitung mit `.catch(e=>console.warn)` verschluckt, während der Toast „Krankmeldung gesendet — gute Besserung!“ zeigt. Im Backend `tables` (RPC `glocke_senden`) gibt es nur ein Gedächtnis im Speicher (`fehlversuche`) und keine dauerhafte Warteschlange. Dasselbe passiert bei der Glocke „Abweichung Ist/Soll“. Insgesamt hat `src/` **137** `.catch(→console)`. | Bei `krank` und `urlaub` nach einem Glockenfehler einen Warn-Toast zeigen („Gespeichert, aber die Einsatzleitung wurde nicht benachrichtigt — bitte anrufen“), oder die Glocke über die KV-Warteschlange schicken. | S–M, 2–3 h |
| 5 | mittel | `src/components/FaulerBildschirm.jsx:115-121`, `src/main.jsx:97`, `src/AuthGate.jsx:87` | Die einzige Fehlergrenze zeigt bei einem Renderfehler „Dieser Bereich konnte nicht geladen werden.“ und darunter den rohen JS-Text, zum Beispiel `Cannot read properties of undefined (reading 'map')` (englisch). Weil die ganze App ein einziger `faul()` ist, ersetzt ein Absturz in einem Reiter die ganze App. | Deutscher Satz („Ein Fehler ist aufgetreten — er wurde gemeldet“); Meldung nur in die Diagnose; eine `Grenze` pro Reiter oder Bereich. | S, 1–2 h |
| 6 | mittel | `src/lib/nullZeilenRefus.js:37-38`, `src/legacy/App.jsx:2429`, `src/lib/storage.js:876`, `src/supabase.js:420`, Migrationen (`RAISE 'Keine Berechtigung (ln.bearbeiten)'` u. a.) | Rechte-Absagen sind meist deutsch erklärt („…darf die Daten lesen, aber nicht ändern“). Aber: Stammdaten hängen an den guten Satz noch `— <roher Servertext>` an. Die Server-Texte nennen technische Rechte-Schlüssel (6 Varianten `Keine Berechtigung (x.y)`) und nie, wen man fragen soll. Der Upsert-Pfad von `app_state` reicht über `storage.js:876` den PostgREST-Text durch (`new row violates row-level security policy for table "app_state"`). | In `fehlerKlartext` (Nr. 1): 42501 → „Dafür fehlt deinem Profil das Recht „…“ — bitte Admin/Geschäftsführung fragen“, mit einer lesbaren Bezeichnung des Rechts aus `roles.js`. Den rohen Anhang in App.jsx:2429 streichen. | S–M, 2 h |
| 7 | klein | `src/legacy/App.jsx:8138-9840, 14070, 18551-19162, 22462` | Etwa **40** `logEreignis(...).catch(()=>{})`. Fehlt ein Verlaufs-Eintrag, bemerkt das niemand: Die Änderung gilt, aber der Nachweis fehlt. | Fehlversuche in die Diagnose zählen, oder über `spurOhneWarten` in eine Warteschlange stellen. | M, 3 h |
| 8 | klein | `supabase/migrations` (25 französische und 95 mit Funktionsnamen beginnende `RAISE`-Texte, z. B. `app_state_eigen_schreiben : pas de session`, `verlauf_seite : lecture du Verlauf refusée`), `src/supabase.js:278-821`, `src/lib/storage.js:555-2498`, `src/lib/backup.js:797-1393` | Französische und technische Fehltexte (Integritätswächter, Admin-Sicherung „sauvegarde refusée : …“). Sie erreichen den Nutzer nur über den rohen Pfad aus Nr. 1, sind also selten. | Wird mit Nr. 1 abgefangen; die Server-Texte langfristig auf Deutsch umstellen. | S (über Nr. 1) |
| 9 | klein | `src/legacy/App.jsx:21077, 21081` | `abschlussRepository.istGeschlossen(...).catch(()=>false)`: Schlägt die Prüfung fehl, gilt der Monat als offen. Eine LN-Rücknahme läuft dann ohne den Hinweis „Monat abgeschlossen“. | Bei einem Fehler nachfragen oder abbrechen, statt „offen“ anzunehmen. | S, 0,5 h |

**Positiv geprüft:**
- UI-Literale sind deutsch. Von 7 650 `tt("…")`/`toast("…")`-Literalen sind keine französisch oder englisch; nur Lehnwörter wie „offline“. Auch in JSX-Textknoten wurden keine französischen oder englischen Texte gefunden.
- Eine Absage beim Nachsenden ist nicht mehr stumm (`verweigertBeiseitelegen` mit `gesehen:false`, `storage.js:2260-2268`).
- Die Anmeldung erklärt Netz, 429, nicht aktiviertes Konto und gesperrten Dienst (`sessionMeldungen.js`).
- Die MA-Listen haben `<Empty>`-Texte: Plan, Stunden, Chat und Anträge.

## Reihenfolge nach Häufigkeit (wie oft Nutzer es treffen)

1. **Nr. 3:** jeder Mitarbeiter, bei jeder Sitzung, beim ersten Öffnen von „Anträge“ (sicher, aber harmlos).
2. **Nr. 2:** Mitarbeiter mit schwachem Netz („Netz da, aber keine Antwort“): leere Liste statt Fehlerhinweis.
3. **Nr. 1:** jeder Fehler auf einem RPC-Pfad (Chat, Glocke, Bestätigungs-RPC, LN), dazu alle Server-Absagen. Alle Rollen.
4. **Nr. 4:** MA-Krankmeldung oder Urlaub bei schwachem Netz (selten, aber folgenreich).
5. **Nr. 6:** Büro und Disposition nach Rechte-Änderungen.
6. **Nr. 5:** Renderfehler (selten, dann aber die ganze App).
7. Nr. 7, 9 und 8: kaum sichtbar.

## Fehlende Bildschirme (Bereich Fehler und Leere)

1. **Keine Erneut-laden-Aktion bei leerer Liste nach einem Lesefehler.** Nur „Neu laden“ der ganzen Seite in der Fehlergrenze und „Erneut versuchen“ für Sendungen in der OfflineLeiste.
2. **Kein Weg „Recht anfragen“** nach einer 42501-Absage. Der Nutzer erfährt nicht, wen er fragen soll.
3. **Keine Anzeige nicht zugestellter Benachrichtigungen** für den Absender (Krankmeldung, Ist-Abweichung). Nur die Konsole weiß es.

## Messungen

Keine Laufzeitmessung (kein Browser-Lauf). Statische Zählungen, lokal gezählt, kein Prod-Wert:

- 489 Stellen reichen `(e|err|error).message` an `toast`/`setFehler`/`setError`; 12 Stellen reichen `String(e)`.
- 148 Stellen `.catch(()=>{}|null|[]|/*…*/)`, davon 55 in `legacy/App.jsx` (≈40 davon `logEreignis`).
- 137 Stellen `.catch(e=>console.*)` ohne Nutzerhinweis.
- 465 `catch { /* … */ }` mit Kommentar; die meisten sind localStorage- oder Diagnose-Schutz und gewollt.
- 242 `useQuery`, 65 Stellen geben `isLoading` weiter, 8 einen Fehler.
- 337 verschiedene `RAISE EXCEPTION`-Texte: 25 französisch, 95 beginnen mit einem Funktionsnamen, 45 „Keine Berechtigung …“.

## Nicht geprüft / unsicher

- **Prod-Schalter nicht gelesen** (`app_config.read_from`, Benachrichtigungs-Backend `kv`/`tables`, `v2:write_to`). Wie oft der RPC-Pfad aus Nr. 1 und Nr. 4 in Prod wirklich läuft, ist deshalb offen. Der Doppelschreib-Pfad (`dualSchreiben`) ist standardmäßig aus (`storage.js:1707-1712`).
- **Unsicher:** ob eine verlorene Krank-Glocke später von einer Wächter-Neuemission nachgeholt wird (`notifications/waechterTor.js`). Nicht verfolgt.
- **Nicht gelesen:** die Häufigkeit realer Fehler aus dem Diagnose-Journal; dafür wären Prod-Daten nötig.
- **Nicht gemessen:** Dauer des Skeletts in MA „Anträge“ (390 px, kalt/warm); dafür wäre ein Browser-Lauf unter Lock nötig.
- **Nicht geprüft:** Desktop- und Capacitor-Hülle sowie Push-Fehlertexte (`subscribeToPush`, App.jsx:20780).
