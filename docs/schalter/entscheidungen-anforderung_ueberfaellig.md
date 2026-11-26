# entscheidungen:anforderung_ueberfaellig

**Schlüssel:** `app_config.read_from["entscheidungen:anforderung_ueberfaellig"]` — nur `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**.
**Leser:** nur der Client — `src/lib/entscheidungen.js` (`C2_REGELN`, über `regelnMitSchalter`) und `src/hooks/useC2Quellen.js` (Quelle). Kein Server liest ihn → kein Eintrag in `ETAT-CIBLE.json`.
**Regel(n):** `anforderung_ueberfaellig_<fluss> (bestaetigung, ln, kraftstoff, verfuegbarkeit, anschlaege, checkliste)` — Konzept Tagesbericht v7 §4 „C“, Los C2 (Achse T2 §4.3).
**Coque:** `docs/tagesbericht/C2-APP-PATCH.md` (drei ersetzte Zeilen, Träger des Jetons) — ohne den Patch liefert niemand die Quelle: die Regel schweigt auch bei `"an"`.

## AUS (Schlüssel fehlt, `"aus"` oder anderer Wert)

- Keine Regel, keine Abfrage, kein neuer Schlüssel im Monde der Warteschlange (`C2_LEER`, dasselbe eingefrorene Objekt bei jedem Rendern): Warteschlange, Pastillen, Wochenvorrat wie gestern, **dieselben Bytes** (Prüfstände `src/lib/__tests__/c2-regeln.test.js` ①, `c2-quellen.test.jsx` ①).

## AN

- Team-Chat-Anforderungen, deren Frist verstrichen ist und auf die noch nicht alle Empfänger geantwortet haben (Status `ueberfaellig` des Servers, `team_anforderungen_lesen`, nie im Client nachgerechnet). Ein Fall je Anforderung; Besitzer nach Fluss (ln → lnb, kraftstoff → kraftstoff, bestaetigung → einsatzleiter, sonst teamleiter); Ziel: Team (`showroom`). Typen ohne Fluss (`erinnerung`, `dokument_anfordern`) kommen nicht in die Warteschlange.
- Quelle: neue Abfrage `team_anforderungen_lesen` (nur unter dem Schlüssel, Cache 60 s). Noch nicht gelesen → die Regel schweigt; Lesefehler → „nicht gemessen“ (nie eine Null).
- **Keine Pastille im Menü** (`pastille: false`), **keine Glocke**, kein Push: der Fall erscheint in der Warteschlange (Entscheidungsfeld, Kompass) und — wenn die GF das Signal zuordnet — im Wochenvorrat.
- Schließung wie jede Regel der Warteschlange: Fall weg und Quelle hat geantwortet (`erledigt`), oder benannte Entscheidung; „Übernehmen“ = eine Aufgabe (`refId` = Kennung des Falls).
- **Lohn: kein Bezug.** Der Code steht in keiner Lohn-Liste (P3) und geht durch die Lohn-Wache der Op `signal`. Kein neues Recht, keine Migration.

## Zuordnung Signal → Funktion → Aufgabe (Vorschlag T2 §4.3, von der GF in der App zu setzen)

anforderung_ueberfaellig_ln → ln · „Anforderungen nachfassen“; _kraftstoff → tank; _bestaetigung, _verfuegbarkeit, _anschlaege, _checkliste → disposition. **Nicht im Code**: die Tabelle `tagesbericht_vorrat_standard()` bleibt unverändert (27 Zeilen); die GF setzt die Zeile mit der Op `signal` (`tagesbericht_stamm_schreiben`), sobald `tagesbericht:vorrat` an ist. Eine Bildschirmmaske „Signale“ (C1-d) gibt es noch nicht.

## Einschalten / Rückweg

```sql
update public.app_config set value = value || '{"entscheidungen:anforderung_ueberfaellig":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value || '{"entscheidungen:anforderung_ueberfaellig":"aus"}'::jsonb where key = 'read_from';
```
Wirkung im Client nach höchstens 5 Minuten; nichts wird gelöscht.
