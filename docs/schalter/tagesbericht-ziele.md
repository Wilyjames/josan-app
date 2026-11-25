# tagesbericht:ziele

**Schlüssel:** `app_config.read_from["tagesbericht:ziele"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, E1: `public.tagesbericht_ziele_an()` (Migration `supabase/migrations/20261125240000_tagesbericht_ziele.sql`), über `public.tagesbericht_ziele_konto()` von jeder Ziele-RPC gelesen: `tagesbericht_ziele_lesen`, `tagesbericht_ziele_schreiben`, `tagesbericht_messpunkt_schreiben`, `tagesbericht_zielbezug_schreiben`, `tagesbericht_ziele_jauge`, `tagesbericht_hindernis_auszuege`.
- Client, E2/E3: `src/modules/tagesbericht/schalter.js` (`tagesberichtZieleAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:ziele")`), gelesen von `TagEditor` (Bezug zu Ziel, Hindernis), `MeinTagesbericht` (Meine Ziele), `StatusSpiegel` (Spalte „Zielbezüge“ je Person), `TagesberichteTeam` (Reiter „Ziele“).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json`.
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125240000_tagesbericht_ziele_inverse.sql` (Funktionen weg, Tabellen und Spalten bleiben).
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 quinquies.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS** (`ETAT-CIBLE.json`: `null`).
- **Einschaltwert `"an"`** — nach der Durchsicht durch M8.ersatz-m3 (Leistungskontrolle: keine Skala, keine Note, keine Rangfolge, kein Bezug zu Vergütung; Zählungen nur je Funktion, Schwelle 2 Personen).

## Warum

Konzept v7 §4 „E“ (vom Inhaber angenommen), Achse T4; Entscheid §0 Q4 des Inhabers (Funktionsziele **und** persönliche Entwicklungsziele); Entscheide TB.2: Funktionsziele je Quartal; kleine Funktionen (eine Person): Zählungen entfallen; Ziele anderer Module nicht verknüpft.

## AUS

- Alle Ziele-RPC lehnen ab (`42501` „Ziele sind ausgeschaltet“); nichts wird gelesen oder geschrieben.
- Client: Mein Tagesbericht, die Aufgabenkarte, der Status-Spiegel und Tagesberichte Team wie gestern (dieselben Objekte): kein „Bezug zu Ziel“, kein „Hindernis“, kein „Meine Ziele“, kein Reiter „Ziele“, die Spalte „Zielbezüge“ je Person bleibt.
- `tagesbericht_tag_schreiben`, `tagesbericht_lesen`, `tagesbericht_team`: unverändert (die Migration definiert sie nicht neu).

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Funktionsziel**: je Funktion, genau ein Kalenderquartal, von der Leitung (`sonder.vollzugriff`, bestehendes Recht) gesetzt; Messung: Messpunkt (von Hand, datiert; Leitung oder Inhaber/in der Funktion), Meilensteine oder Ja/Nein; Abschluss mit Ergebnis und „Warum“ (Pflicht, wenn nicht erreicht). Keine Personenspalte.
- **Entwicklungsziel**: je Person (aktives Büro-Konto), mit ihr vereinbart, von der Leitung festgehalten; **kein Ergebnis**, keine Kennzahl; den Stand führt **nur die Person**; lesbar nur für sie und die Leitung.
- **Aufgabe des Tages**: „Bezug zu Ziel“ (höchstens eins) und „Hindernis“ + Art (geschlossene Liste); der Text bleibt frei und wird nie ausgewertet. Die Version des Tages ändert sich nicht.
- **Reiter „Ziele“** (Leitung): Zielkarten, Hindernis-Tafel (Funktion × Art, Tage, „wiederkehrend“ ≥ 3 Arbeitstage in 10), Auszüge ohne Namen, Entwicklungsziele (ohne Zahl, ohne Quote). Die Spalte „Zielbezüge“ je Person im Status-Spiegel entfällt.
- **Schwelle**: weniger als 2 schreibende Personen in einer Funktion im Quartal → „kleine Gruppe — im Teamwert enthalten“ (Zahl nur in der Teamsumme; eine Zeile „kleine Gruppe“ für **jede** kleine Funktion, mit oder ohne Hindernis). Die Jauge-RPC gibt nie `profil_id` und nie eine Personenzahl zurück.
- **Schwelle je Zelle (Korrektur E, Befund be-2b08 Nr. 1)**: eine Zelle Funktion × Art mit weniger als 2 schreibenden Personen wird nicht gezeigt (wie eine leere Zelle), ihre Tage zählen nur im verdeckten Teil der Teamsumme; Auszüge: keine; „zuletzt“ auf der Zielkarte nennt sie nicht (Befund k97p cl36, R1).
- **R2 (Durchsicht M8.ctrl k97p, M3-3b)**: Jauge und Auszüge nur für **ein ganzes Kalenderquartal** (sonst 22023: keine zwei Fenster, deren Differenz die Tage einer Person zeigt). Die Teamsumme (`team.n_bezuege`, `team.hindernis_tage[Art]`) wird **ohne den verdeckten Anteil** gezählt, wenn dieser (kleine Funktionen oder kleine Zellen) von **einer einzigen Person** kommt; ist der Rest 0, fehlt die Art ganz (**nie null**, Entscheid TB.2 nach k97p cl36): Teamsumme − sichtbare Felder verrät nie die Zahl einer Person, und die Antwort verrät nicht einmal, dass es sie gibt.
- **R3 (verbleibendes Risiko, angenommen)**: zwei Abfragen zu verschiedenen Zeitpunkten. Bekommt eine verdeckte Zelle (oder kleine Funktion) im laufenden Quartal eine zweite Person, wird sie mit allen Tagen und Auszügen sichtbar; der Vergleich mit der Abfrage vom Vortag kann den Anteil der vorher einzelnen Person zeigen. Derselbe Sprung auch ohne sichtbar werdende Zelle: wächst der verdeckte Anteil einer Art von einer auf zwei Personen (zwei verschiedene verdeckte Zellen oder kleine Funktionen), enthält die Teamsumme auf einmal den ganzen Anteil der ersten (Variante Ra, k97p M3). Dieselbe Grenze wie bei der Schwelle je Funktion seit E1. Ein Hindernis zählt nur mit seinem Text: wird „Zielbezug & Hindernisse“ geleert oder geschwärzt, setzt ein Trigger die Art auf null.
- **Entscheid TB.2 (k97p, Bemerkung 4)**: die Leitung schreibt die Ziele — `sonder.vollzugriff`, **Administration eingeschlossen** (anders als im Dialog B, wo die Administration nur liest). So im Konzept („von der Leitung gesetzt“); kein neues Recht.
- **Brandmauer**: keine Skala, keine Note, keine Rangfolge, kein Vergleich zwischen Personen, kein Bezug zu Vergütung; keine Verbindung zu anderen Zielsystemen oder Bewertungsmodulen (Bank `ziele-pglite` ⑨).
- **Kein neues Recht**, kein Eintrag in `role_permissions`; keine Zeile in `event_log` oder `app_state`.

## Beweise

- `src/modules/tagesbericht/__tests__/ziele-pglite.test.js` — ⓪ ohne Migration / ohne Schlüssel / ohne Modul, ① anon / Mitarbeiter / inaktiv 42501, ② Funktionsziel (Quartal, Positivliste der Schlüssel, alles oder nichts, Version), ③ Entwicklungsziel (Lesen, Stand nur die Person, kein Ergebnis), ④ Abschluss, ⑤ Messpunkt, ⑥ Zielbezug (Fehlerfälle, Vertretung, Version des Tages unverändert, Stufe A unverändert), ⑦ Jauge (keine Kennung, Schwelle, wiederkehrend), ⑧ Auszüge, ⑧ ter (k97p cl36: „zuletzt“ einer verdeckten Zelle, keine null-Schlüssel), ⑨ Brandmauer, ⑩ Rechte / RLS, ⑪ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/ziele-ansichten.test.jsx` — Logik, Demo, Pforte, AUS = gestern, AN.

## Datenschutz (R1 → Los A+3 „DSGVO der Etappen“, Migration `20261125310000_tagesbericht_dsgvo_etapes`, eigenes Los)

- Auskunft (Art. 15/20), Schwärzen (Art. 17) und Aufbewahrung (Q5) der Ziele-Daten (Entwicklungsziele mit Stand und Notiz, Bezüge, Hindernis-Arten, Messpunkt-Notizen) kommen mit A+3; bis dahin bleibt `tagesbericht:ziele` AUS.
- Schon hier (R2): wird der Hindernis-Text geleert oder über das bestehende Schwärzen von „Zielbezug“ entfernt, fällt die Art mit (Trigger).

## Vor dem Einschalten

1. Durchsicht M8.ersatz-m3 (Migration, Brandmauer, Schwelle, Entwicklungsziel ohne Ergebnis).
2. Information der Personen (Art. 13, mit `tagesbericht:datenschutz`): Zweck „Steuerung der Arbeit und Unterstützung, nicht Leistungsbeurteilung einzelner Personen“; VVT-Eintrag.
3. Code in Produktion; `20261125240000` auf Staging, dann Produktion.
4. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:ziele":"an"}'::jsonb where key = 'read_from';
```

5. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:ziele":"aus"}'::jsonb where key = 'read_from';
```

- Wirkung: sofort am Server, im Client nach höchstens 5 Minuten. **Keine Daten werden entfernt.**
