# tagesbericht:zielgespraech

**Schlüssel:** `app_config.read_from["tagesbericht:zielgespraech"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` **und** `read_from["tagesbericht:ziele"] = "an"` (`docs/schalter/tagesbericht-modul.md`, `docs/schalter/tagesbericht-ziele.md`): fehlt einer der drei, ist alles AUS.
**Leser:**
- Server, E4: `public.tagesbericht_zielgespraech_an()` (Migration `supabase/migrations/20261125300000_tagesbericht_zielgespraech.sql`), über `public.tagesbericht_zielgespraech_konto()` von jeder RPC gelesen: `tagesbericht_zielgespraech_lesen`, `tagesbericht_zielgespraech_schreiben`, `tagesbericht_zielgespraeche_uebersicht`.
- Client: `src/modules/tagesbericht/schalter.js` (`tagesberichtZielgespraechAn()` = `tagesberichtZieleAn()` und `schalterAn("tagesbericht:zielgespraech")`), gelesen von `MeinTagesbericht` („Mein Zielgespräch“) und `TagesberichteTeam` (Zielgespräche im Reiter „Ziele“).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json`.
**Rückweg komplett (nie von selbst gespielt, VOR den Rückwegen von E und B):** `supabase/rollback/20261125300000_tagesbericht_zielgespraech_inverse.sql` (Funktionen weg, Tabellen und vereinbarte Entwicklungsziele bleiben).
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 decies.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS** (`ETAT-CIBLE.json`: `null`).
- **Einschaltwert `"an"`** — nach der Durchsicht durch M8.ersatz-m3 (Protokoll ohne Skala, ohne Note, ohne Rangfolge, ohne Bezug zu Vergütung — P4 abgelehnt, mit Server-Sperre) und erst, wenn `tagesbericht:ziele` an ist.

## Warum

Konzept v7 §0 Q1 (kein Betriebsrat, keine DSB: E4 wartet nicht mehr auf §94 BetrVG), Q4 (Funktionsziele **und** Entwicklungsziel, ohne Urteil, ohne Note, ohne Rangfolge, ohne Bezug zu einer Prämie), §4 „E“ und „B“, §6 (P4 abgelehnt); Achse T4 §2.4; Entscheid TB.2: Zielgespräch einmal im Jahr (nicht erzwungen, die Übersicht zeigt das letzte Datum).

## AUS

- Alle Zielgespräch-RPC lehnen ab (`42501` „Zielgespräche sind ausgeschaltet“); nichts wird gelesen oder geschrieben, keine Glocke.
- Client: Mein Tagesbericht und der Reiter „Ziele“ wie gestern; kein „Mein Zielgespräch“, keine Zielgespräche-Liste.
- Ziele (E) und Dialog (B): unverändert (die Migration definiert keine ihrer Funktionen neu; sie ruft die Pforte von E und die Glocken von B).

## AN (`"an"`, mit `tagesbericht:modul` und `tagesbericht:ziele` = `"an"`)

- **Eröffnen**: nur die Geschäftsführung (`sonder.vollzugriff` ohne Administrator, wie in B) plant ein Gespräch mit einem aktiven Büro-Konto (nicht mit sich selbst), Datum −30 … +365 Tage, höchstens eines geplant je Person. Nur die eröffnende GF verschiebt, sagt ab (archiviert, nie gelöscht), schreibt das Protokoll und schließt ab. Der Administrator liest.
- **Vorbereitung** (die Person): eigene Ziele markieren, „Meine Punkte“; **privat** bis „Für das Gespräch freigeben“ (danach nicht mehr änderbar). Die Leitung sieht sie erst nach der Freigabe.
- **Protokoll** (geschlossene Struktur, Server-Positivliste, **keine Zahl**): Rückblick (Ziel der Person + ein Satz), Hindernisse & Unterstützung (Maßnahme, wer: Leitung | Person, bis), Entwicklungsziele (Vorschläge: Meilensteine oder Ja/Nein, bis), Vereinbarungen. Jeder andere Schlüssel (Note, Skala, Rang, Gesamteindruck, Prämie …) → `22023`. Die Person sieht das Protokoll erst nach dem Abschluss.
- **Antwort** (die Person, 14 Tage): **bestätigen** — erst jetzt entstehen die vorgeschlagenen Entwicklungsziele in `tagesbericht_ziele` (ohne Ergebnis, Stand „offen“, den Stand führt nur sie); oder **Stellungnahme** — ihr Text bleibt angehängt, die GF ändert ihn nicht, kein Ziel entsteht. Ohne Antwort: „nicht bestätigt“, ohne Folgen.
- **Übersicht** (Leitung): je Person letztes und nächstes Datum, Status — keine Zahl, keine Sortierung nach Wert.
- **Glocken** (bestehende Hilfen von B, neutrale Titel ohne Inhalt): geplant/verschoben → Person; freigegeben → GF; Protokoll zur Bestätigung → Person; bestätigt/Stellungnahme → GF.
- **Kein neues Recht**, kein Eintrag in `role_permissions`; keine Zeile in `event_log` oder `app_state`; kein Bezug zu Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel.

## Beweise

- `src/modules/tagesbericht/__tests__/zielgespraech-pglite.test.js` — ⓪ ohne Migration / ohne Schlüssel / ohne Ziele / ohne Modul, ① anon / Mitarbeiter / inaktiv, ② planen, ③ Vorbereitung privat, ④ Protokoll (Positivliste, P4, keine Zahl), ⑤ Abschluss, ⑥ Bestätigung (vereinbarte Entwicklungsziele), ⑦ Stellungnahme / Frist, ⑧ Absage / Übersicht, ⑨ Brandmauer, ⑩ Rechte / RLS, ⑪ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/zielgespraech-ansichten.test.jsx` — Logik, Pforte, AUS = gestern, AN.

## Vor dem Einschalten

1. Durchsicht M8.ersatz-m3 (Migration, Positivliste, Brandmauer, Entwicklungsziel nur durch Bestätigung).
2. Information der Personen (Art. 13, mit `tagesbericht:datenschutz`): Zweck „Unterstützung und gemeinsame Planung, keine Leistungsbeurteilung“; VVT-Eintrag; Aufbewahrung des Gesprächs (Vorschlag T4: 2 Jahre nach dem folgenden Gespräch) ist **nicht** in der Löschroutine — Entscheid für sich.
3. Code in Produktion; `20261125220000` (B) und `20261125240000` (E) vor `20261125300000`, erst Staging, dann Produktion.
4. Schalter EIN (nur wenn `tagesbericht:ziele` an ist):

```sql
update public.app_config set value = value || '{"tagesbericht:zielgespraech":"an"}'::jsonb where key = 'read_from';
```

5. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:zielgespraech":"aus"}'::jsonb where key = 'read_from';
```

- Wirkung: sofort am Server, im Client nach höchstens 5 Minuten. **Keine Daten werden entfernt**; bereits vereinbarte Entwicklungsziele bleiben in E.
