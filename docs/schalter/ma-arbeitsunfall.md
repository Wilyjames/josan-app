# Runbook · Schalter `ma:arbeitsunfall` (T01 · Arbeitsunfall melden + Verbandbuch, 12.11.2026)

Client: `src/modules/arbeitsunfall/logic.js` (`ARBEITSUNFALL_SCHALTER`, gelesen über `data/backendFlag.js#schalterAn`).
Server: Migration `20261112418460_t01_arbeitsunfall_verbandbuch.sql` (Funktion `public.arbeitsunfall_an()`, von allen vier RPC geprüft).
Bänke: `src/modules/arbeitsunfall/__tests__/t01-arbeitsunfall-client.test.jsx` (Client AUS/EIN), `src/modules/arbeitsunfall/__tests__/t01-arbeitsunfall-pglite.test.js` (Server AUS/EIN, Rechte).

**Gelesener Wert:** genau `read_from["ma:arbeitsunfall"] = "an"`. Jeder andere Wert und kein Eintrag = AUS.

- **AUS** (Standard, kein Eintrag): die App wie heute. In « Problem melden » gibt es keine Kategorie « Arbeitsunfall / Verletzung », in der Krankmeldung kein Kästchen « Arbeitsunfall », in Verwaltung und Lohn kein Verbandbuch. Jede der vier RPC (`arbeitsunfall_melden`, `arbeitsunfall_krank_verknuepfen`, `arbeitsunfaelle_eigene`, `verbandbuch_lesen`) lehnt mit 42501 ab. Es wird nichts geschrieben.
- **EIN** (`"an"`):
  - Der Mitarbeiter meldet einen Arbeitsunfall (Datum und Uhrzeit, Baustelle, Hergang, Körperteil, Zeuge, Erste Hilfe, Arbeitsunfähigkeit, Foto freiwillig) und kann ihn mit seiner Krankmeldung verknüpfen.
  - Verwaltung und Dispo bekommen sofort eine Glocke.
  - Der Verlauf zeigt nur Name, Baustelle und Uhrzeit, nichts Medizinisches.
  - Das Verbandbuch (Register und PDF) sieht nur, wer `lesen.verbandbuch` hat: Verwaltung, Lohn, Geschäftsführung, Administrator.
  - Andere Profile bekommen 42501, ohne medizinische Daten.
- Wird später wieder AUS geschaltet: alles verschwindet aus der Oberfläche, die gespeicherten Zeilen bleiben unberührt (kein DELETE, `archiviert_am`).

Voraussetzung: die Migration 20261112418460 ist gelegt (Staging vor Prod, nach dem OUI von A.mig). Ohne Migration bleibt EIN wirkungslos: die RPC fehlen, und der Client zeigt den Fehler an.

```sql
-- EIN (Geste von A, erst Staging, dann Prod)
update public.app_config set value = value || '{"ma:arbeitsunfall": "an"}'::jsonb where key = 'read_from';
-- AUS (Rückweg, jederzeit)
update public.app_config set value = value - 'ma:arbeitsunfall' where key = 'read_from';
```
Der Client liest `read_from` alle fünf Minuten neu.

**Nachweis:**
- vitest (Client): AUS zeigt den Bildschirm wie heute; EIN deckt das Formular, die Ablehnung, die Glocke und den Verlauf ab.
- PGlite (Server): AUS bedeutet jede RPC 42501; EIN deckt die Rechte je Profil ab.
- Ein Nachweis je Profil im Staging ist **noch nicht** erbracht und gehört zur Geste von A.
