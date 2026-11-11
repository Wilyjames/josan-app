# Schalter · `edge_backfill_streng` — der Backfill löscht nicht und schreibt keine Konto-Bewegung

M2.s-edge, 11.11.2026 (S-EDGE-13). Zweig `m2/s-edge-1111`. Funktion `supabase/functions/backfill/index.ts` (v14).
Bank: `src/__tests__/m2-s-edge/backfill.test.js`. Umlegen darf nur A (Delegation vom 11.11), erst Staging, dann Prod.

## Warum
Die Edge-Funktion `backfill` (nur `sonder.vollzugriff`) überträgt den KV-Stand in die Tabellen. Zwei ihrer Gesten
widersprechen den Regeln der Kampagne (PROTOCOLE §7: kein DELETE, jede Lohn-Korrektur über die App):
- `{"phase": 1, "loeschen": true}` löscht Schichten, die im KV fehlen (nach Sicherung in `backfill_sicherungen`,
  über `backfill_woche_ersetzen`).
- Phase 2 schreibt Zeilen in `ma_konto_bewegungen` (Konto des Mitarbeiters: Aufrechnung, Korrektur, Auszahlung) aus
  `state:fuelreq.bewegungen`.

Beides ist heute erlaubt. Es zu verbieten nimmt der Geschäftsführung / dem Administrator eine Geste: deshalb ein
Schalter, Standard **AUS**.

## Was der Schalter tut
| | AUS (Standard, kein Eintrag) | EIN |
|---|---|---|
| `{"loeschen": true}` | wie bisher (Sicherung, dann Löschen) | **409** `grund: "streng_kein_loeschen"`, vor jeder Schreibung |
| Phase 2, Konto-Bewegungen | wie bisher (Insert, Marke `[kv:<id>]`) | **nicht gelesen, nicht geschrieben**; gezählt in `stats.ksBewegungenGesperrt` |
| alles andere (Phasen 1–6, `trocken`) | unverändert | unverändert |
| Antwort | `stats.streng: false` | `stats.streng: true` |

Wert unlesbar oder unerwartet = AUS (nie ein Fehler). EIN-Wörter: `true`, `"true"`, `"ein"`, `"an"`, `"on"`, `"1"`.
Kein Recht wird vergeben. Keine bestehende Zeile wird verändert.

## Vorbedingung
`backfill` v14 ist ausgerollt (ohne Schalter ändert v14 nichts; `stats.version` = 14).

## Einschalten (A, erst Staging)
```sql
insert into public.app_config (key, value) values ('edge_backfill_streng', '"ein"'::jsonb)
on conflict (key) do update set value = excluded.value;
```
Prüfen: ein Aufruf `{"phase": 1, "trocken": true}` antwortet mit `stats.streng: true`; ein Aufruf
`{"phase": 1, "loeschen": true}` antwortet 409 `streng_kein_loeschen`.

## Zurück
```sql
update public.app_config set value = '"aus"'::jsonb where key = 'edge_backfill_streng';
```
Wirkt beim nächsten Aufruf (die Funktion liest den Schalter bei jedem Aufruf, kein Cache).

## Grenzen
- Der Schalter betrifft nur die Edge-Funktion. Die RPC `backfill_woche_ersetzen` selbst (M2.s-chantier / A.mig) bleibt,
  wie sie ist.
- Bereits durch frühere Läufe geschriebene Konto-Bewegungen (Marke `[kv:…]` in `notiz`) bleiben stehen.
