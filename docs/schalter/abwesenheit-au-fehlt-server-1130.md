# Runbook · Schalter `abwesenheit:au_fehlt_server_1130` — « AU fehlt » auch vom Server

30.11.2026, M9 (Los L5-v2, H1 / Kreis C21 Krank). **Serverseitig** : gelesen von der Migration `supabase/migrations/20261130170000_abwesenheit_au_fehlt_server.sql` — daher in `docs/schalter/ETAT-CIBLE.json` (Bank t12). Neuer Schlüssel, Standard AUS.

Befund : Die Erinnerungen an eine fehlende AU (3, 7, 14 Tage ; bei 14 Tagen zusätzlich Verwaltung und Lohn) laufen nur im BROWSER eines Büros (`AbwesenheitWaechter.jsx`). Öffnet niemand die App, läutet nichts, und nichts wird zurückgenommen, wenn die AU eingeht.

## Die Regel — die des Clients, unverändert
Quelle : `src/modules/abwesenheit/logic.js` — `krankOhneAU` (l.390), `AU_MAHN_STUFEN` (l.342), `AU_ESKALATION_EMPFAENGER` (l.352), `AU_ABSCHLUSS_TAGE = 30` (l.371), `auMahnungen` (l.464) ; `krankMitAU` und `abwesenheitInKraft` (`regeln.js` l.16, l.32).
- Krank, `genehmigt`, nicht archiviert, ohne AU (`fileId` leer und `auVorhanden` nicht `true`) ;
- Kalendertage in Berlin seit `von` ; höchste erreichte Stufe 3 / 7 / 14 ; 30 Tage nach `bis` (oder `von`) geschlossen ;
- dieselben Ids (`au-fehlt:<Antrag>:<Stufe>`, `…:14:verwaltung`, `…:14:lohn`), dieselben Titel und Texte, dieselbe Priorität (`normal` → `info`, wie `glocke_senden`), dasselbe Ziel ; der Mitarbeiter über die Fiche gleichen Namens in `app:stammdaten` ;
- die Glocke nennt nie das Dokument noch eine Diagnose (nur Daten, Name, Stufe).
Weder eine Frist noch ein Wort ist geändert. Die Bank vergleicht Glocke für Glocke mit `auMahnungen`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : `au_fehlt_server_ticken` liest nichts und schreibt nichts (`{"lauf":"aus"}`).
- EIN (`"an"`) : jede fällige Glocke bei jedem Profil von `glocke_empfaenger(an)`, über die BESTEHENDE Tür `notification_upsert` (aufgerufen, nicht verändert) — eine Glocke pro Fall und Empfänger, ein Wiederholen schreibt nichts ; danach werden `au-fehlt:%`-Glocken, die nicht mehr fällig sind (AU eingegangen, Antrag zurückgezogen, Stufe überschritten, Fall geschlossen), zurückgezogen (`zurueckgezogen_am`, nie ein DELETE). Leere oder unlesbare Quellen : nichts wird beurteilt. Eine Mitarbeiter-Fiche ohne App-Konto : keine Glocke (der Browser leitet sie über `glocke_senden` an die Verwaltung um ; der Server zählt sie `ohne_empfaenger`).
- Auch inaktiv, wenn `waechter_uhr.aktiv = false`.
- Der Browser-Wächter läuft weiter ; gleiche Ids : keine Doppelung.

## Planung
Kein bestehender Tick lässt sich ohne Neuschreiben seines Körpers erweitern. Der eigene Job wird von der Migration `supabase/migrations/20261130170100_abwesenheit_au_fehlt_cron.sql` gesetzt (M9, 30.11 ; gestern : von der Koordination von Hand) — idempotent (der eigene Job wird per `cron.unschedule` entfernt, dann neu gesetzt), ohne pg_cron nur eine NOTICE :
```sql
select cron.schedule('au-fehlt-server', '7 4,5 * * *', $job$ select public.au_fehlt_server_ticken(now(), true) $job$);
```
Solange der Schalter AUS ist, tut der Job nichts : die Funktion liest den Schlüssel zuerst und gibt `{"lauf":"aus"}` zurück, ohne etwas zu lesen oder zu schreiben. Bank : `src/__tests__/l5/au-fehlt-cron-pglite.test.js`.
(04:07 und 05:07 UTC ; die Funktion läuft mit `p_morgens = true` nur um 06:xx Berliner Zeit — eine der beiden, Sommer wie Winter.)

## Rechte
SECURITY DEFINER, `search_path = ''` ; `revoke` public, anon, authenticated ; `grant` nur service_role.

## Einschalten
```sql
update public.app_config set value = value || '{"abwesenheit:au_fehlt_server_1130": "an"}'::jsonb where key = 'read_from';
```
Der Job steht schon (170100). Lokal zuerst, dann Staging, dann Produktion.

## Rücksprung
Eintrag entfernen : der Tick ist sofort inert. Vollständig : `supabase/rollback/20261130170000_abwesenheit_au_fehlt_server_inverse.sql` (JAMAIS JOUÉ D'OFFICE — nimmt den Job und die zwei neuen Funktionen heraus ; gesetzte Glocken bleiben, der Browser übernimmt wie vorher). Nur den Job : `supabase/rollback/20261130170100_abwesenheit_au_fehlt_cron_inverse.sql` (JAMAIS JOUÉ D'OFFICE — `cron.unschedule('au-fehlt-server')`, nichts sonst).
