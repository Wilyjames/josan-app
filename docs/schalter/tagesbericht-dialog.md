# tagesbericht:dialog

**Schlüssel:** `app_config.read_from["tagesbericht:dialog"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser:**
- Server (B1): `public.tagesbericht_dialog_an()` (Migration `supabase/migrations/20261125220000_tagesbericht_dialog.sql`), über `public.tagesbericht_dialog_konto()` von jeder Dialog-RPC gelesen: `tagesbericht_dialog_lesen`, `tagesbericht_rueckmeldung_schreiben`, `tagesbericht_rueckmeldung_korrigieren`, `tagesbericht_rueckmeldung_zuruecknehmen`, `tagesbericht_faden_gelesen`, `tagesbericht_gf_punkt_setzen`, `tagesbericht_gf_punkt_zurueckziehen`, `tagesbericht_gf_punkt_erledigen`, `tagesbericht_gf_punkte_offen`, `tagesbericht_weitergabe_anbieten`, `tagesbericht_weitergabe_entscheiden`, `tagesbericht_weitergabe_zurueckziehen`; und direkt von der Weitergabe-Zweig in `tagesbericht_themen_am`.
- Client (B2/B3): `src/modules/tagesbericht/schalter.js`, Abschnitt B (`tagesberichtDialogAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:dialog")`).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json`.
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125220000_tagesbericht_dialog_inverse.sql` (Funktionen weg, `tagesbericht_themen_am` zurück auf den Körper von 20261124210000, Tabellen und Zeilen bleiben).
**Vertrag für den Client:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 quater.
**Team Dispo (B4, außerhalb des Moduls):** `docs/tagesbericht/B4-APP-PATCH.md`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Bei der Setzung bleibt er AUS** (`ETAT-CIBLE.json`: `null`).
- **Einschaltwert `"an"`** — nach der Durchsicht M3 von B1 (neue Glockentypen, stille Aktualisierung) und nach dem Patch B4 (`AKTIONEN_REGISTRY`, Beschriftungen in Team). Vorher nicht.

## Warum

Konzept v7 §4 „B“ (vom Inhaber angenommen): der Dialog zwischen Geschäftsführung und Person läuft **im Tagesbericht**, nie über die Direktnachrichten von Team Dispo (`state:dispomsgs` ist eine Zeile, die jedes Dispo-Konto lesen kann). Ein eigener Schalter, damit der Dialog ohne Deploy ein- und ausgeschaltet werden kann. Entscheide TB.2 (Delegation, Anhang §7): „Braucht GF“ klingelt nur bei der GF; die erste Glocke des Tages, danach still, „Dringend“ immer; die Kollegin / der Kollege **nimmt** eine Weitergabe an; die Administration liest nur.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- Jede Dialog-RPC lehnt ab (`42501` „Rückmeldungen im Tagesbericht sind ausgeschaltet“); nichts wird gelesen oder geschrieben, keine Glocke.
- `tagesbericht_themen_am` liefert genau die Zeilen der Stufe A: eine angenommene Weitergabe ist nicht mehr beschreibbar (die schon geschriebenen Einträge bleiben lesbar, wie jede Aufgabe mit Eintrag).
- Client: „Mein Tagesbericht“ und „Tagesberichte · Team“ wie gestern, kein Faden, kein „Braucht GF“, kein „Weitergeben“, keine Kachel „Offene Punkte“.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Rückmeldung** (GF = `sonder.vollzugriff` ohne Administrator): ein Faden je Tag oder je Aufgabe eines Tages im Bericht der Person; Korrektur 15 Minuten (der Vermerk sagt nur „geändert“, nie den alten Text), danach Zurücknehmen (die Blase bleibt „zurückgenommen“, der Text wird nicht mehr geliefert; nie gelöscht). Die Person antwortet oder schreibt eine Stellungnahme — nur in ihrem Bericht. Die Administration liest, schreibt nicht, markiert nichts als gelesen.
- **Braucht GF**: von der Person auf ihrem Tag (−30 … +14 Tage) oder einer Aufgabe, optional „Dringend“, Text ≤ 280; höchstens ein offener Punkt je Tag/Aufgabe, höchstens 10 offen je Person. Die GF schließt (mit Antwort oder ohne), die Person kann zurückziehen. Kachel „Braucht GF“ und Liste „Offene Punkte“ im Team-Cockpit (Dringend zuerst, dann die ältesten) — keine Statistik je Person.
- **Weitergeben**: eine Aufgabe der eigenen Funktionen für einen Tag (heute … +14) an ein aktives Büro-Konto; es nimmt an oder lehnt ab; nicht entschieden am Tag = „verfallen“ (berechnet, nichts geschrieben). Angenommen: die Aufgabe steht in den Aufgaben des Tages der Kollegin (`art = 'weitergabe'`). Sie sieht nur Titel, Funktion, Datum, Vorname des Gebers, Notiz — nie seinen Text oder Status; keine Kette.
- **Glocken** (bestehende RPC `notification_upsert`, eine je Fakt und Empfänger, stabile `quelle_id` `tb:rm|aw|gf|gfd|wg|wgd:…`): ungelesen = stille Aktualisierung; abwesend (urlaub/krank/frei im eigenen Tagesbericht) = ohne Push; nie für die eigene Handlung, nie für eine Korrektur, nie an die Administration oder den Teamleiter; zurückgezogen, sobald erledigt. Titel ohne Berichtstext und ohne Status.
- **Zielgespräch**: nicht in diesem Los — Termin über das bestehende `dispo_chat_termin_anlegen` (siehe B4-Patch), keine neue Tabelle.
- **Lohn: kein Bezug.** Keine Tabelle oder Funktion von Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel. **Kein neues Recht.** Keine Zeile in `app_state` (auch nicht `state:dispomsgs`) oder `event_log`.

## Beweise

- `src/modules/tagesbericht/__tests__/dialog-pglite.test.js` — ⓪ ohne Schlüssel / ohne Modul 42501, AUS = themen_am der Stufe A; ① anon / Mitarbeiter / inaktiv 42501; ② Rückmeldung, Glocke, stille Aktualisierung, Wiederholung, Admin / Büro / Teamleiter 42501, Eingaben 22023; ③ Antwort, Glocke an die GF, nie an Admin; ④ Korrektur 15 min, Zurücknehmen; ⑤ Gelesen; ⑥ Braucht GF (Tagesglocke, Dringend, abwesende GF, Grenzen, Liste, Erledigen); ⑦ Weitergabe (Angebot, Annahme, Schreiben, Kette, verfallen, AUS); ⑧ nie „krank“, nie fremder Text; ⑨ `app_state` / `event_log` unverändert; ⑩ Tabellen und interne Funktionen direkt 42501, Rechte, RLS; ⑪ Hin / Rück / Wieder-hin.
- `src/modules/tagesbericht/__tests__/dialog-logic.test.js`, `dialog-ansicht.test.jsx` — Client: AUS identisch, Faden, Braucht GF, Weitergeben, Kachel der GF.

## Vor dem Einschalten

1. Durchsicht M3 (Migration `20261125220000`, Glockentypen, Stille).
2. Patch B4 (`docs/tagesbericht/B4-APP-PATCH.md`) durch den Koordinator.
3. Migration auf Staging, dann Produktion (M8).
4. Schalter EIN:

```sql
update public.app_config set value = value || '{"tagesbericht:dialog":"an"}'::jsonb where key = 'read_from';
```

5. Sonde und `ETAT-CIBLE.json` im selben Zug auf `"an"`.
6. Zurück: `update public.app_config set value = value || '{"tagesbericht:dialog":"aus"}'::jsonb where key = 'read_from';`

## Nachträge (Durchsicht k97p, TB.2)

- Bemerkung 3: Glocken, die die Zeit erledigt (Angebot „verfallen“, „Braucht GF“ eines vergangenen Tages), werden zurückgezogen, sobald die Person einen Faden als gelesen markiert bzw. die GF die offene Liste öffnet (`tagesbericht_dialog_glocken_aufraeumen`).
- Bemerkung 5/6: Rückmeldung der GF nur im Bericht eines aktiven Büro-Kontos; die Kennung `punkt:` ist dem Server vorbehalten.
- Zurücknehmen (A+3-Vorgriff): der Text wird in der Datenbank durch „— zurückgenommen —“ ersetzt; nichts bleibt im Klartext. Auskunft, Schwärzen und Aufbewahrung des Dialogs: Los A+3 (`20261125310000`).
