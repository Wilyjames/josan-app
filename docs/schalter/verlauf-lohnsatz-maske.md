# Schalter `verlauf:lohnsatz_maske` — Runbook

Stand 11.11.2026, rev-verlauf-1111, Entscheidung n° 26 (Koordinator, auf Anweisung von Wilfrid).
**Nur der Deploy-Agent schaltet.** Erst Staging `S`, dann Prod `P`. Standard: **AUS** (Schlüssel fehlt).

## Was der Schalter schließt

Für jedes Profil **ohne** `lohn.betraege_lesen` / `sonder.verdienst_je_person` (also nicht Administrator, Geschäftsführung, Lohn):

| | Vorher (AUS) | Mit `an` |
|---|---|---|
| n° 26 — Stundensätze je Person im Verlauf (`grundlohn_geaendert`, `fester_stundensatz_geaendert`, `funktions_zusatz_geaendert`, `verwaister_stundenlohn_entfernt`, `lohn_kondition_gesetzt/_zurueckgenommen`, auch die Formen mit Leerzeichen) | Betrag lesbar (Bildschirm, Suche, CSV, Server) | vorher/nachher „—“, `details.wert/std/feste/zusaetze` „—“; Zeile, Person, Zeit, Akt bleiben |
| H1 — Richtigstellung einer Fixgehalt- oder Stundensatz-Zeile (Server) | `nachher` und `details.richtig` im Klartext über das Netz | „—“; `vorher` wie die Originalzeile maskiert |
| H2 — Richtigstellung einer `dokument_*`/`medizinisch*`-Zeile ohne Kategorie-Marke | nie geprüft | folgt der Sichtbarkeit der Originalzeile |
| H5 — direkte Lesung `event_log` (Policy `event_log_select`, Recht `verlauf.select`: Teamleiter, QM) | rohe vorher/nachher, auch Fixgehalt: die Masken der RPC sind umgehbar | diese Zeilen (Fixgehalt, Stundensatz, ihre Korrekturen) nicht mehr direkt lesbar; die RPC liefern sie maskiert |

Regeln ohne Person (Zuschläge, Funktions-Zusatz-Ausgangswert, Vertragsvolumen) bleiben lesbar. Kein Recht wird geändert (`role_permissions` unberührt), keine Daten werden geschrieben.

## Reihenfolge

1. **Code** (Zweig `a/rev-verlauf-1111`) geht in den Train. Der Schalter fehlt → keine Änderung.
2. **Migrationen** (Nummern vom Koordinator): `20261111304000` (H1 + n° 26, Masken), `20261111304100` (H2), `20261111304200` (H5, direkte Lesung; der H4 des Koordinators — `current_date` sante-prod, n° 32 — liegt beim Lot H), `20261111304300` (Pfropfung in `verlauf_seite` / `verlauf_richtigstellungen` / `verlauf_zu_refs`). Alle unter `ausstehend` im Manifest; `node scripts/db-manifest.mjs vergleich` → 0. Bank: `src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js` (spielt die Kette ohne die vier, nimmt das Bild, dann die vier). In dieser Reihenfolge einspielen.
3. **Staging**: Migration einspielen. Ohne Schalter ist jede Lesung byte-gleich (Bank ①).
4. **Staging, Schalter an**:
   ```sql
   update public.app_config set value = value || '{"verlauf:lohnsatz_maske":"an"}'::jsonb where key = 'read_from';
   ```
   Prüfen: als Teamleiter Verlauf öffnen, eine `grundlohn_geaendert`-Zeile zeigt „— → —“; als Lohn den Betrag. Direkte Lesung als Teamleiter: `select count(*) from event_log where aktion = 'buero_kondition'` → 0.
5. **Prod**: Schritt 3 (Migration), dann mit dem OK des Inhabers Schritt 4.

## Zurück

```sql
update public.app_config set value = value - 'verlauf:lohnsatz_maske' where key = 'read_from';
```
Die Clients lesen `read_from` alle 5 Minuten neu, der Server sofort. Die Migrationen selbst müssen dafür nicht zurückgenommen werden (ohne Schalter = vorher).

## Hinweise

- **Der Server zuerst.** Die Bildschirmmaske allein schützt nichts, solange der Server die Werte liefert (H1/H5). Den Schalter nie vor der Migration setzen.
- **H2-Kosten**: nur Zeilen `eintrag_richtiggestellt` einer `dokument_*`/`medizinisch*`-Zeile suchen ihre Originalzeile (über `event_log_aktion_idx` + `payload->>'id'`). Bei sehr vielen solchen Korrekturen: Ausdrucksindex auf `(payload->>'id')` erwägen (nicht Teil dieses Entwurfs).

## Train 32b — F-080-1 (Richtigstellen) hängt ebenfalls an diesem Schalter

Der Gate-Sweep (Kontrolle „LIVE RIGHT REMOVED“) hat `verlaufRepository.richtigstellen` rot gemeldet, als rev-verlauf die Rechteprüfung in eine Hilfsfunktion (`richtigstellenErlaubt`) verlegt hatte. Seit 32b:

- **Die Rechteregel ist in beiden Stellungen die der Produktion**, wortgleich: `darfRichtigstellen(rolle) && darfSchreiben("verlauf", rolle, schreibRechteAktuell())`, bei jedem Aufruf neu gelesen. Kein Recht wird entzogen.
- **AUS (Schlüssel fehlt, Produktion):** Ablehnung mit dem bisherigen Satz „Richtigstellung nicht erlaubt — nur wer den ganzen Verlauf liest, darf ihn richtigstellen.“; der Bildschirm bietet „richtigstellen“ wie bisher an (`!erlaubt`).
- **AN:** ein Profil, das den Verlauf liest, aber nicht schreiben darf (QM), bekommt „… dein Profil liest den Verlauf nur (kein Schreibrecht).“; der Bildschirm bietet den Knopf nur an, wer die Tür passiert (`richtigstellenErlaubt`).
- Bank: `src/modules/verlauf/__tests__/f080-schalter-aus-an.test.js` (AUS = Produktion, AN = Korrektur, Rechtezeile unverändert).

## 13.11.2026 — Austritt : der Stundenlohn eines entfernten Mitarbeiters (Migration 20261113432360)

`mitarbeiter_entfernt` (StammdatenSchirm.jsx) schreibt `details.stundenlohn` ins Verlauf. Der Bildschirm maskiert ihn
seit FAUTE-lohn-03 (`lohnMaske.js`, gleicher Schalter) ; der **Server** lieferte ihn bis hier im Klartext
(`verlauf_seite` über `verlauf_details_maske`, und die direkte Lesung `event_log_select`).

**Wer verliert was (mit `an`)** — jedes Profil ohne `lohn.betraege_lesen` (Teamleiter, QM, Einsatzleitung, Verwaltung …) :

| | AUS (Schlüssel fehlt) | `an` |
|---|---|---|
| `verlauf_seite` / `verlauf_zu_refs` / `verlauf_richtigstellungen` | `details.stundenlohn` lesbar | `details.stundenlohn` = „—“ ; Zeile, Person, Austrittstag, `unbestaetigt` bleiben |
| direkte Lesung `event_log` | Zeile lesbar | diese Zeile (nur mit Stundenlohn) nicht mehr direkt lesbar ; die RPC liefern sie maskiert |

Administrator, Geschäftsführung, Lohn : unverändert. Eine Austritts-Zeile ohne Stundenlohn : unverändert.
Kein Recht geändert, keine Daten geschrieben. Reihenfolge wie oben : erst die Migration (Staging, Sonde, Prod), dann
der Schalter. Ist `verlauf:lohnsatz_maske` schon `an`, greift die Maske mit der Pose der Migration (Entscheidung M1).
Bank : `src/__tests__/m2-a2-droits/a2-verlauf-austritt-stundenlohn-pglite.test.js` (① AUS byte-gleich, ② `an`, ③ Form, ACL, anon → 42501).
