# tagesbericht:vorrat

**Schlüssel:** `app_config.read_from["tagesbericht:vorrat"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server, C1-a: `public.tagesbericht_vorrat_an()` (Migration `supabase/migrations/20261125210000_tagesbericht_vorrat.sql`), gelesen von `tagesbericht_vorrat_lesen()` und von der Op `signal` in `tagesbericht_stamm_schreiben` (über `tagesbericht_signal_anwenden`).
- Client, C1-c: `src/modules/tagesbericht/schalter.js` (`tagesberichtVorratAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:vorrat")`), gelesen von `components/MeinTagesbericht.jsx` (Block „Wochenvorrat“ im Reiter KW).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Schlüssel wird von einer Migration gelesen).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125210000_tagesbericht_vorrat_inverse.sql`.
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 quater. **Coque:** `docs/tagesbericht/C-APP-PATCH.md` (eine Zeile).

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS** (`ETAT-CIBLE.json`: `null`). Die Migration `20261125210000` setzt **D1** (`20261125200000_tagesbericht_vertretung`, M8.ctrl) voraus: ohne `public.tagesbericht_traeger_am(text, date)` bricht sie mit „D1 (20261125200000) doit être posée avant“ ab, nichts wird gesetzt.
- **Zuordnung Signal → Funktion → Aufgabe:** vom Inhaber als gültig erklärt (Bus ayfw): die Tabelle T2 §4.3 (27 Zeilen, geschlossene Liste, keine Lohn-Regel) ist die Konstante `tagesbericht_vorrat_standard()` (Zwilling `VORRAT_STANDARD` in `src/modules/tagesbericht/vorrat.js`). Sie gilt für eine Funktion, deren Kennung im Referenzdatenbestand existiert, und für eine Aufgabe mit genau diesem Titel; eine eigene Zeile der Geschäftsführung (Op `signal`) geht immer vor, auch ausgeschaltet.
- **Einschaltwert `"an"`** — nach der Durchsicht M8.ersatz-m3 (Liste der ausgeschlossenen Lohn-Regeln, P3) und dem visuellen Prüfstand TB.2.

## Warum

Concept v7 §4 „C · Réserve de la KW“, Achse T2: der Tagesbericht **erhält**, was die App schon weiß — die offenen Punkte der Entscheidungs-Warteschlange (`src/lib/entscheidungen.js`), aufgeteilt nach den Funktionen, die die Person diese KW trägt, und nach ihren festen Aufgaben. Ein eigener Schalter: der Block lässt sich ohne Deploy ein- und ausschalten, unabhängig vom Modul.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- Op `signal` von `tagesbericht_stamm_schreiben`: `22023` „Änderung Nr. n ungültig — Signale kommen erst mit Stufe C“ — dieselbe Meldung wie in der Stufe A; `tagesbericht_signale` bleibt unverändert.
- `tagesbericht_vorrat_lesen`: `42501` „Wochenvorrat ist ausgeschaltet“.
- „Mein Tagesbericht“ wie gestern, **dieselben Bytes** (Prüfstand `wochen-vorrat.test.jsx` ①, sha256 des Renderings von `de9a8fbc38`), auch wenn die Coque die drei neuen Props schon übergibt. `tagesbericht_lesen` ist nicht verändert.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Reiter KW** von „Mein Tagesbericht“ (nur die eigene Person, nie in der Leseansicht der GF): Block **„Wochenvorrat“** unter der KW-Leiste — nur für die **laufende KW** (und, wenn die Coque sie übergibt, nur wenn der Wochenplan auf dieser KW steht); je Funktion (Inhaber, dann „Vertretung am …“), je Aufgabe (oder „Ohne feste Aufgabe“): Text der Regel, Anzahl, Objekte, Frist, „nicht gemessen“, „Aufgabe läuft“.
- **Gesten, nur auf Klick:** „In Geplant übernehmen“ (Tag wählen — nur getragene Tage bis heute; die Zeile wird an das Feld Geplant der Aufgabe angehängt und mit der normalen Speicherung des Tages gesendet; Erledigt nie) · „Als Aufgabe“ (bestehender Weg: `uebernahmeAufgabe` → `todoSpeichern`, `refId` = Kennung des Falls, nie zwei Aufgaben).
- **Vertretung (R6):** solange `tagesbericht:vertretung` AUS ist (fehlt oder `"aus"`), zeigt der Block nur Funktionen, die die Person als Inhaber:in trägt (`art = haupt`); die Vertretung erscheint erst mit diesem Schlüssel (Regel von D1).
- **Keine neue Glocke, keine neue Pastille, kein Push**, nichts wird ohne Klick angelegt.
- **Entdoppelung:** nach Kennung des Falls, dann nach Aufgabe, dann gegen die Aufgaben (`refId`) — nie nach dem Text (zwei Fälle mit gleichem Text und verschiedener Kennung bleiben zwei).
- **Op `signal`** (Leitung, `sonder.vollzugriff`, bestehendes Recht): Signal → Funktion → Aufgabe setzen (Upsert auf `typ`), `aktiv:false` zum Abschalten — nie ein DELETE.
- **Lohn: kein Bezug.** Geschlossene Liste (P3), Server und Client zeichengleich: `abwesenheit_offen`, `lohn_abrechnung_ungesehen`, `lohn_ist_abweichung`, `monat_nicht_abschliessbar`; dazu jeder Code mit `lohn`, `urlaub`, `abwesenheit`, `krank`, `arbeitsunfaehig`, `au` (als Wort), `vorschuss`, `zeitbefund`, `zeitmeldung`, `stundenzettel`, `zeit_` (Präfix T2 §4.1-2), `zeiterfassung`, `abzug` (Fuhrpark-Abzug) → `22023` „Signal der Lohnabrechnung … nie im Wochenvorrat“; beim Lesen zusätzlich herausgefiltert. Keine Tabelle, keine Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird gelesen oder geschrieben.
- **Kein neues Recht**, kein Eintrag in `role_permissions`; keine Zeile in `event_log` oder `app_state`.

## Beweise

- `src/modules/tagesbericht/__tests__/vorrat-pglite.test.js` (auf der ECHTEN Migration D1 als Fixture) — ⓪ ohne D1 / alte Signatur: Abbruch, nichts gesetzt ; ① Schlüssel AUS = Stufe A (gleiche Meldung) ; ② anon / Mitarbeiter / inaktiv / Büro 42501 ; ③ Op `signal` (Upsert, aktiv, je Ablehnung ein Fall) ; ④ Lohn-Wache (je ausgeschlossener Code und je Fragment ein Fall ; die 31 übrigen Regeln gehen durch) ; ⑤ Lesen (nur soi, KW, Vertretung nur an fälligen Tagen, nie ein Status) ; ⑥ Zwillinge SQL = Client ; ⑦ Rechte ; ⑧ `stamm_schreiben` = Körper von D1 außer dem Zweig `signal` ; ⑨ Hin / Rück / Wieder-hin ; ⑪ keine Funktion mit 40001.
- `src/modules/tagesbericht/__tests__/vorrat.test.js` — reine Logik (Zwillinge, Lohn, KW, Entdoppelung, Zeile für Geplant).
- `src/modules/tagesbericht/__tests__/wochen-vorrat.test.jsx` — Bildschirm (AUS = gleiche Bytes, nichts ohne Klick, Gesten, Patch der Coque) ; `tag-editor.test.jsx` (C1 · geplantZusatz) ; `styles.test.js` ⑨ (§19 : 44 px, Kontrast hell und dunkel, 360 px).

## Vor dem Einschalten

1. D1 (`20261125200000`) gesetzt ; Durchsicht M8.ersatz-m3 von `20261125210000` (k97p, Liste P3) ; visueller Prüfstand TB.2.
2. Coque: `docs/tagesbericht/C-APP-PATCH.md` durch den Träger des Jetons ; Code in Produktion.
3. Migration `20261125210000` auf Staging, dann Produktion (M8 allein).
4. Die gültige Tabelle (`tagesbericht_vorrat_standard`) greift von selbst, sobald die Funktionskennungen passen ; Abweichungen setzt die GF mit der Op `signal` (Bildschirm: C1-d, eigener Lot).
5. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:vorrat":"an"}'::jsonb where key = 'read_from';
```

6. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf `"an"`.

## Rückweg — Wert `"aus"`, nie ein Löschen

```sql
update public.app_config set value = value || '{"tagesbericht:vorrat":"aus"}'::jsonb where key = 'read_from';
```

- Wirkung: sofort am Server, im Client nach höchstens 5 Minuten. Die Zeilen von `tagesbericht_signale` bleiben.
