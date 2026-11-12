# Schalter `verlauf:lohn_verdeckt` — Runbook

Stand 12.11.2026, Lot verlauf-lohn-verdeckt (M2.smart-f4), Entscheidung des Inhabers (12.11, 16:5xZ, über M2).
**Nur der Deploy-Agent schaltet.** Erst Staging `S`, dann Prod `P`. Standard: **AUS** (Schlüssel fehlt).

## Was der Schalter schließt

Im Verlauf (`event_log`) sind **Lohn-Einträge** nur noch für Profile **mit** `lohn.betraege_lesen` lesbar, also Administrator, Geschäftsführung und Lohn. Alle anderen behalten den Rest des Verlaufs unverändert.

**Was als Lohn-Eintrag gilt** (`verlauf_lohn_zeile`):

- Verlauf-Einträge der Domänen `lohn`, `lohnsaetze`, `abschluss`, `monatsabschluss`, `bueroabschluss` (auch über `payload.domaene_roh`);
- Audit-Zeilen der Lohn-Tabellen: `lohn_*`, `buero_*`, `monatsabschluesse`, `kraftstoff_lohnabzuege`;
- die Stundensatz-Zeilen der Maske n° 26 (`verlauf_lohnsatz_zeile`).

| Weg | Vorher (AUS) | Mit `an` |
|---|---|---|
| direkte Lesung `event_log` (Policy `event_log_select`, Recht `verlauf.select`: Teamleiter, QM) | Lohn-Zeilen lesbar, mit vollem Payload | Lohn-Zeilen nicht mehr lesbar |
| `verlauf_seite`, `verlauf_zu_refs`, `verlauf_richtigstellungen`, `verlauf_nutzung` (SECURITY DEFINER, der Weg der App) | Lohn-Zeilen für Teamleiter, QM und Einsatzleiter (Domäne `lohn` über `lohn.select`) lesbar, Beträge schon maskiert | Lohn-Zeilen nicht mehr geliefert |
| Administrator, Geschäftsführung, Lohn | alles | alles (byte-gleich) |
| alle anderen Profile | ihr Verlauf | derselbe Verlauf (kein Lohn-Eintrag darin) |

Gemessen (PGlite, Produktionsrechte, Bank ②–④): Teamleiter, QM und Einsatzleiter verlieren die Lohn-Zeilen, und nur diese. Die 12 anderen Konten bleiben gleich.

Kein Recht wird geändert (`role_permissions` unberührt), keine Daten werden geschrieben.

## Reihenfolge

1. **Migration** (Nummer von A.mig) einspielen. Ohne Schalter ist jede Lesung gleich (Bank ①).
2. **Staging, Schalter an**:
   ```sql
   update public.app_config set value = value || '{"verlauf:lohn_verdeckt":"an"}'::jsonb where key = 'read_from';
   ```
   Prüfen:
   - als Teamleiter den Verlauf öffnen: keine Zeile der Domäne Lohn;
   - als Lohn den Verlauf öffnen: alle Zeilen der Domäne Lohn;
   - direkt als Teamleiter: `select count(*) from event_log where domaene = 'lohn'` → 0.
3. **Prod**: Schritt 1, dann mit dem OK des Inhabers Schritt 2.

## Zurück

```sql
update public.app_config set value = value - 'verlauf:lohn_verdeckt' where key = 'read_from';
```
Der Server liest den Schalter sofort. Die Migration muss dafür nicht zurückgenommen werden (ohne Schalter = vorher).

## Hinweise

- **Bank:** `src/__tests__/m2-verlauf-lohn-1112/verlauf-lohn-verdeckt-pglite.test.js`.
- **Offen (für den Inhaber):**
  - Der Einsatzleiter verliert die Lohn-Zeilen ebenfalls, obwohl er `lohn.select` hat. So steht es in der Entscheidung („nur mit `lohn.betraege_lesen`“).
  - Die Audit-Zeilen von `mitarbeiter` (Steuerklasse, Vertrag) und `ma_konten` gelten **nicht** als Lohn-Einträge; das ist zu entscheiden.
- **Nicht berührt:** der KV-Weg `state:eventlog*` (alter Modus `kv`). In der Betriebsart `tables` liest die App nur die Tabelle.
