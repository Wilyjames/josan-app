# entscheidungen:tausch_offen

**Schlüssel:** `app_config.read_from["entscheidungen:tausch_offen"]` — nur `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**.
**Leser:** nur der Client — `src/lib/entscheidungen.js` (`C2_REGELN`, über `regelnMitSchalter`) und `src/hooks/useC2Quellen.js` (Quelle). Kein Server liest ihn → kein Eintrag in `ETAT-CIBLE.json`.
**Regel(n):** `tausch_offen` — Konzept Tagesbericht v7 §4 „C“, Los C2 (Achse T2 §4.3).
**Coque:** `docs/tagesbericht/C2-APP-PATCH.md` (drei ersetzte Zeilen, Träger des Jetons) — ohne den Patch liefert niemand die Quelle: die Regel schweigt auch bei `"an"`.

## AUS (Schlüssel fehlt, `"aus"` oder anderer Wert)

- Keine Regel, keine Abfrage, kein neuer Schlüssel im Monde der Warteschlange (`C2_LEER`, dasselbe eingefrorene Objekt bei jedem Rendern): Warteschlange, Pastillen, Wochenvorrat wie gestern, **dieselben Bytes** (Prüfstände `src/lib/__tests__/c2-regeln.test.js` ①, `c2-quellen.test.jsx` ①).

## AN

- Schichttausch-Anträge (`state:sonstige_antraege`, Typ `tausch`), die auf eine Entscheidung warten (`antragWartetAufEntscheidung`); nur für ein Profil, das Tausch entscheiden darf (`kannBearbeiten`). Vorschuss: nie (Lohn). Ziel `antr`, Besitzer einsatzleiter.
- Quelle: Cache der Anträge-Übersicht (dieselbe Abfrage wie das Menü). Noch nicht gelesen → die Regel schweigt; Lesefehler → „nicht gemessen“ (nie eine Null).
- **Keine Pastille im Menü** (`pastille: false`), **keine Glocke**, kein Push: der Fall erscheint in der Warteschlange (Entscheidungsfeld, Kompass) und — wenn die GF das Signal zuordnet — im Wochenvorrat.
- Schließung wie jede Regel der Warteschlange: Fall weg und Quelle hat geantwortet (`erledigt`), oder benannte Entscheidung; „Übernehmen“ = eine Aufgabe (`refId` = Kennung des Falls).
- **Lohn: kein Bezug.** Der Code steht in keiner Lohn-Liste (P3) und geht durch die Lohn-Wache der Op `signal`. Kein neues Recht, keine Migration.

## Zuordnung Signal → Funktion → Aufgabe (Vorschlag T2 §4.3, von der GF in der App zu setzen)

tausch_offen → disposition · „Tauschanträge entscheiden“. **Nicht im Code**: die Tabelle `tagesbericht_vorrat_standard()` bleibt unverändert (27 Zeilen); die GF setzt die Zeile mit der Op `signal` (`tagesbericht_stamm_schreiben`), sobald `tagesbericht:vorrat` an ist. Eine Bildschirmmaske „Signale“ (C1-d) gibt es noch nicht.

## Einschalten / Rückweg

```sql
update public.app_config set value = value || '{"entscheidungen:tausch_offen":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value || '{"entscheidungen:tausch_offen":"aus"}'::jsonb where key = 'read_from';
```
Wirkung im Client nach höchstens 5 Minuten; nichts wird gelöscht.
