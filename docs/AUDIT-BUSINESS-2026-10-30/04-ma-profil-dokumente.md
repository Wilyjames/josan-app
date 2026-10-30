# 04 · MA-Profil und Dokumente — Business-Audit 30.10.2026

**Agent:** K3-AUDIT-04 · **Basis:** `ext/train-r363` @ `ad11ace5f` (Prod) · **Auftrag:** #20 6517617715
**Methode:** nur lesend — Code (`src/legacy/App.jsx` `MaProfil`, `src/ma/*`, `src/lib/files.js`, `src/lib/befaehigungen.js`, `src/modules/lohn/meineAbrechnungen.js`), Server-Regeln in `supabase/migrations/*` (Schreibregeln `app_state_ma_schreibregel`, Projektionen r35), Boot-Bank `scripts/k4/boot-messung.mjs` lokal (erfundene Daten, nur localhost). Keine echten Daten gelesen.

## Kurzfassung

Der Mitarbeiter findet im Reiter **Profil** alles, was er täglich braucht: seine Lohnabrechnungen (ansehen + herunterladen über die enge RPC `meine_lohnabrechnungen`), seine Nachweise mit Ablaufwarnung, seine Unterweisungen (nur lesen), Adresse/Telefon/Notfallkontakt, Verfügbarkeit für drei Wochen, Anzeige, Push und Passwort. Die Server-Seite ist solide: Der MA darf in `app:stammdaten` nur sechs Felder der eigenen Fiche ändern, in `state:qualis` nur eigene Einträge, in `state:verf` nur die eigene Unterkarte, `file:*` nur eigene Dateien.

Schwächen liegen in der **Rückmeldung** und bei **Dokumenten**:
1. **Dokumente der Verwaltung erreicht der MA nicht.** Es gibt keinen Schirm „Meine Dokumente“ (Vertrag, Bescheinigungen, Belehrungen). Von der Verwaltung übernommene Nachweise verlieren im Profil den Knopf „ansehen“.
2. **Erfolg wird gemeldet, bevor der Server antwortet** (Adresse, Telefon, Notfall, Nachweis). Bei einer Ablehnung sieht der MA erst „✓ gespeichert“ und dann einen Fehler, und das Feld behält den abgelehnten Wert.
3. **Nachweis löschen ohne Rückfrage** (ein Tipp auf „×“ bei 390 px). Danach fehlt die Ablaufwarnung bei der Disposition.

**Urteil: mit Einschränkungen.** Die tägliche Arbeit geht, auch schnell genug. Bei Dokumenten fehlt aber ein Schirm, und bei Fehlern sagt die Oberfläche nicht verlässlich die Wahrheit.

## Geschwindigkeit

Gemessen mit `scripts/k4/boot-messung.mjs --rollen mitarbeiter --geraete desktop,390 --laeufe 2 --bloecke vor` (lokal, erfundene Daten, Bank-Drosselung wie boot-zeit). Das „Profil“ braucht in jedem Fall die volle App: Die schlanke MA-Schale (`src/ma/MaSchlank.jsx`) zeigt nur die sieben Reiter, und ein Tipp auf „Profil“ wartet auf `legacy/App.jsx` + `geteilt`.

| Rolle | Gerät | kalt (Boot → Reiter sichtbar) | warm | erste Interaktion „Profil“ | Quelle |
|---|---|---|---|---|---|
| mitarbeiter | Desktop | **3,69 s** Median (3,69–3,78; Login→Netto 2,34 s), gemessen | ~1,5–2 s, **Schätzung** (Chunks im HTTP-Cache, Login→Netto bleibt: 37 SB-Anfragen, 7 Wellen) | ~0,3–0,5 s, **Schätzung** (lokales Rendern + 2 Anfragen à RTT 150 ms) | boot-messung, Block „vor“, 2 gezählte Läufe |
| mitarbeiter | 390 px (CPU ×4) | **4,68 s** Median (4,68–5,10; Lange Tasks 999 ms), gemessen | ~2,5–3 s, **Schätzung** | ~0,5–0,9 s, **Schätzung** (der lange Profil-Baum, CPU ×4) | wie oben |

Bank: RTT 150 ms, 1,5 MB/s, JS 2044 KB gz, 37 Supabase-Anfragen, 54 KB, Schwelle 5000 ms **grün**. Bei 390 px liegt ein Einzellauf bei 5,10 s, also über der Schwelle. Warm und „erste Interaktion“ wurden nicht eigens gemessen, die Bank kennt diesen Schritt nicht; die Werte sind deshalb als Schätzung gekennzeichnet.

Egress je Öffnen des Profils (aus dem Code, Schätzung): 1 Tabellen-Lesung `eigeneUnterweisungen` + 1 RPC `meine_lohnabrechnungen` bei **jedem** Einhängen des Reiters (kein Cache, `App.jsx:21607-21615`), dazu `MaUnterkunftPanel` und `MaFahrgemeinschaftPanel` (nur bei `tab==="profil"`). `MaFahrzeugPanel` hängt immer (`App.jsx:20049`). „ansehen“/„Herunterladen“ lädt das ganze Binär `file:<id>` (bis ~3,4 MB Daten-URL, `src/lib/files.js:17`) — beim zweiten Tipp noch einmal (kein Cache). Größenordnung je Öffnen: wenige kB; je Lohnabrechnung ansehen: 0,1–3 MB.

## Datenfluss (aus dem Code)

| Abschnitt | Lesen | Schreiben | Server-Regel |
|---|---|---|---|
| Profilfoto | `foto:<id>` | `sSet("foto:"+id)` direkt | `foto:*` nur `foto:{eigene id}` |
| Lohnabrechnungen | RPC `meine_lohnabrechnungen` (Fallback `state:lohn`, für MA gesperrt), Datei `file:<id>` | — | RPC auf `auth.uid()` |
| Meine Daten | `app:stammdaten` (Projektion r35/EXT-15: Fremde nur id/name) | ganzer Blob über `setStammdaten` → `stammdatenFolge` | Projektion: nur `start, tel, geburtstag, notfallName, notfallTel, setupOk` der eigenen Fiche |
| Nachweise | `state:qualis` + eigene `state:verwaltung.maDokumente` (`nachweisSicht`) | `file:<id>` (`saveFile`) + `state:qualis` ganz (`spiegelSchreiben`) | `liste`, eigen = `maId` |
| Unterweisungen | Tabelle über `eigeneUnterweisungen` (Policy `schulungen_eigene_select`) | — | nur eigene Zeilen |
| Verfügbarkeit | `state:verf` | `state:verf` ganz, je Tipp | `karte`, Schlüssel = eigene id |
| Passwort | — | `supabase.auth.updateUser` | Auth |
| MA-Boot (alle Reiter) | `useVerwaltung()` → `state:verwaltung` (eigener Teil) **und** `state:personalakte` | — | Personalakte für MA nicht lesbar → eine verlorene Lesung je Boot |

## Befunde

| # | Schwere | Datei:Zeile | Beleg (ein Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | **hoch** | `src/legacy/App.jsx:21752-21767`, `src/lib/befaehigungen.js:198-213` | Der MA sieht von den Dokumenten der Verwaltung nur Nachweis-Typen (`ausNachweis`) als Zeile ohne `fileId`. Vertrag, Bescheinigungen und Belehrungen erscheinen nirgends, und einen übernommenen Nachweis kann er nicht mehr „ansehen“. | Abschnitt „Meine Dokumente“ im Profil mit den eigenen `maDokumente` (Lesung ist für die eigene Mitarbeiter-ID schon erlaubt, `20261027040700`), mit `fileId` und Knopf „ansehen“. In `nachweisSicht` die `dateiId` der aktuellen Version mitgeben. | M (1–2 T) |
| 2 | **hoch** | `src/legacy/App.jsx:21750`, `:21753`, `:21827-21833` (`updMe` 21576) | Der Toast „… aktualisiert — Stammdaten angepasst ✓“ kommt sofort, unabhängig von der Antwort von `stammdatenFolge`. Bei einer Ablehnung folgt ein zweiter Toast, und das Feld (`defaultValue`, ungesteuert) zeigt weiter den abgelehnten Wert. | `updMe` gibt die Zusage zurück; der Erfolgs-Toast kommt erst nach `ok`. Bei einem Fehler das Feld auf den Server-Wert zurücksetzen (`key` an `me.start`/`me.tel` hängen). | S (0,5 T) |
| 3 | mittel | `src/legacy/App.jsx:21618-21626` | `addQuali` speichert erst die Datei, dann `setQualis` ohne `await`, und meldet sofort „Nachweis gespeichert“. Lehnt der Server `state:qualis` ab (offline oder Kollision), bleibt eine verwaiste `file:<id>`, und der MA glaubt, die Disposition sei gewarnt. | `setQualis` liefert die Zusage aus `spiegelSchreiben`; Toast erst danach. Bei einem Fehler `dateiEntfernen(fileId)`. | S |
| 4 | mittel | `src/legacy/App.jsx:21762` | „×“ löscht einen Nachweis mit einem Tipp, ohne `frage(...)` und ohne Rückgängig. Die Datei bleibt liegen, und die 30-Tage-Warnung bei der Disposition entfällt. | Rückfrage wie bei „Foto entfernen“ (`App.jsx:21664`). Tippfläche ≥ 44 px. Optional: Datei mitlöschen oder in den Papierkorb legen. | S |
| 5 | mittel | `src/legacy/App.jsx:21835` | Der Hinweis „Den Notfallkontakt sehen nur Geschäftsführung, Einsatzleitung und Administrator“ stimmt nicht mit dem Server überein: Die Projektion gibt `notfall*` an `personal.select|mitarbeiter.write` frei, Standard `master, chefin, verwaltung, teamleiter` (`src/lib/roles.js:966`, `20261027040750:22`). | Text aus derselben Liste erzeugen oder korrekt nennen („Geschäftsführung, Verwaltung, Teamleitung, Administrator“). Datenschutzaussage mit dem Inhaber klären. | XS |
| 6 | mittel | `src/legacy/App.jsx:21654` | Bei einem Fehler beim Passwortwechsel erscheint `error.message` von Supabase roh, also englisch (z. B. „New password should be different from the old password.“, „Failed to fetch“ offline). Das verletzt „nur Deutsch“. | Eine Fehlerzuordnung auf deutsche Sätze (wie `schreibFehlerText`) plus Offline-Satz. | XS |
| 7 | mittel | `src/legacy/App.jsx:21616` | Ist das Konto keiner Fiche zugeordnet, endet das Profil bei „Profil nicht gefunden.“. Dann fehlen auch Passwort ändern, Push und Anzeige, und es gibt weder einen Hinweis noch einen Weg zur Disposition. | Push, Anzeige und Passwort vor die frühe Rückkehr ziehen. Text: „Dein Konto ist noch keiner Mitarbeiter-Akte zugeordnet — bitte die Disposition informieren.“ | S |
| 8 | mittel | `src/legacy/App.jsx:21750` (Hinweis 21745) | Der MA ändert „Startpunkt / Adresse“, die Basis der Kraftstoff-Berechnung (`src/modules/kraftstoff/verbrauchSchaetzung.js:172`), ohne Freigabe und ohne Meldung an die Disposition. Im Profil ist kein Verlauf sichtbar. | Glocke/Verlaufszeile „Startpunkt geändert“ an Kraftstoff/Disposition. Die Geschäftsregel klärt der Inhaber (sofort gültig oder nach Bestätigung). | S |
| 9 | mittel | — (fehlender Schirm) | Für die Felder, die die Verwaltung führt (Name, Bankverbindung, Steuerklasse, Meldeadresse, Führerschein), gibt es keinen Weg „Änderung melden“. Der MA muss außerhalb der App Bescheid geben. | Knopf „Änderung melden“, der einen Antrag „Stammdaten“ an die Verwaltung erzeugt (vorhandener Antragsweg). | M |
| 10 | klein | `src/legacy/App.jsx:21646` | Beim Foto führen alle Fehler, auch eine Server-Ablehnung oder offline, zu „Foto konnte nicht verarbeitet werden“. | Verarbeitungs- und Speicherfehler trennen (`schreibFehlerText(err)`). | XS |
| 11 | klein | `src/legacy/App.jsx:21585` (`maAnsehen`), `:21650` (`down`) | Wenn die Datei offline oder durch eine Ablehnung nicht kommt, heißt es „Datei nicht gefunden“. Die Lohnabrechnung wird bei jedem „ansehen“ neu geladen (bis MB). | Offline/Ablehnung eigens melden. Zuletzt geöffnete Abrechnung im Speicher halten. | S |
| 12 | klein | `src/legacy/App.jsx:21607-21615` | `eigeneUnterweisungen` und `meineLohnabrechnungen` laufen bei jedem Wechsel in den Reiter neu (`useEffect` ohne Cache), dazu Unterkunft- und FG-Panels. | Über `useQuery` mit `staleTime` (5 min) cachen. | S |
| 13 | klein | `src/modules/verwaltung/repository.js:531`, `src/legacy/App.jsx:19597` | Der MA-Boot ruft `useVerwaltung()` → liest `state:personalakte` mit, die der MA nie lesen darf: eine verlorene Anfrage je Boot. | Im MA-Zweig nur `state:verwaltung` (eigener Teil) lesen, `akteLesen` nur für Dispo-Profile. | XS |
| 14 | klein | `src/legacy/App.jsx:21736`, `:21759` | Texte: „3 Tage möchte arbeiten“ (Grammatik); `noch ${dl} Tag(e)` läuft nicht durch `tt` (keine Übersetzung). | „3 Tage: möchte arbeiten“ bzw. „an 3 Tagen möchte ich arbeiten“; Satz in `tt`. | XS |
| 15 | klein | `src/legacy/App.jsx:21839-21858` | Jeder Tipp auf einen Verfügbarkeitstag schreibt sofort `state:verf` ganz (bis zu 2 Schreibungen je Tag zum Zurückschalten). Bei 390 px ist das Profil mit Fahrzeug, Unterkunft und FG sehr lang, und es gibt keine Sprungmarken. | Schreiben 1–2 s entprellen. Oben im Profil eine kurze Liste der Abschnitte als Anker. | S |
| 16 | klein | `src/ma/MaSchlank.jsx:57-61` | In der schlanken Schale wartet ein Tipp auf „Profil“ auf die volle App (gleiche Zeit wie ohne Schalter). Für das Profil bringt die Schale also nur den sichtbaren Rahmen. | Nach Messung entscheiden; das Profil hängt an vielen Modulen, Abspaltung lohnt kaum. | — |

**Geprüft, ohne Befund:** Server-Projektion `app:stammdaten` (nur sechs eigene Felder, Fremde nur id/name; `20261027035900:662-705`, `20261030150000:282`); `state:qualis`, `state:verf`, `foto:*`, `file:*` nur eigene; Lohnabrechnung über RPC auf `auth.uid()` (`20260924100000`); Sichtmodus `nurLesen` sperrt alle Schreibknöpfe im Profil und meldet `MA_ANSICHT_SPERRWORT`; Sommer/Winterzeit in der Verfügbarkeit (`App.jsx:21841`); Hook-Reihenfolge vor der frühen Rückkehr (`App.jsx:21606-21615`); Dateigröße mit deutschem Fehlertext (`files.js:17`).

**Geschäftslogik:** Lohn, Stunden und Urlaub werden im Profil **nur gezeigt** („Stunden gesamt“ aus `allEinsaetze`, dieselbe Quelle wie `MaStunden`; Abwesenheiten aus `meineAngaben`). Gerechnet oder signiert wird hier nichts. Randfall: Bei `stunden.wert == null` steht „Stunden unbekannt“, nie 0 (richtig). Abrechnung/LN/Signatur: nicht berührt.

**Zählung:** blockierend 0 · hoch 2 · mittel 7 · klein 7.
