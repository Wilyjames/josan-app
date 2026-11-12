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

- Die Phasen 2, 5 und 6 überschreiben Tabellenzeilen per Upsert aus dem KV (Kraftstoff-Anfragen, Tankbelege mit
  `verbucht_differenz`, Fahrzeuge, `leistungsnachweise.status`), ohne zu prüfen, ob die Domäne schon die Tabellen
  liest (S-EDGE-15). Phase 1 hat diese Prüfung seit K4-BACKFILL-SICHER; diese drei nicht.

Alles ist heute erlaubt. Es zu verbieten nimmt der Geschäftsführung / dem Administrator eine Geste: deshalb ein
Schalter, Standard **AUS**.

## Was der Schalter tut
| | AUS (Standard, kein Eintrag) | EIN |
|---|---|---|
| `{"loeschen": true}` | wie bisher (Sicherung, dann Löschen) | **409** `grund: "streng_kein_loeschen"`, vor jeder Schreibung |
| Phase 2, Konto-Bewegungen | wie bisher (Insert, Marke `[kv:<id>]`) | **nicht gelesen, nicht geschrieben**; gezählt in `stats.ksBewegungenGesperrt` |
| Phasen 2 und 5 (Fuhrpark, Kraftstoff) | laufen immer | laufen **nur** unter `read_from.kraftstoff = "kv"`; sonst übersprungen, genannt in `stats.gesperrt.p2` / `.p5` |
| Phase 6 (Leistungsnachweise) | läuft immer | läuft **nur** unter `read_from.ln = "kv"`; sonst übersprungen, `stats.gesperrt.p6` |
| alles andere (Phasen 1, 3, 4, `trocken`) | unverändert | unverändert |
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


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Ligne propre de `app_config` (clé `edge_backfill_streng`, pas dans `read_from`) ; mots EIN lus par la fonction : `"ein"`, `"an"`, `true`… (voir plus haut).

Comptage (lecture seule) :
```sql
select coalesce((select value::text from public.app_config where key = 'edge_backfill_streng'), '(absent = AUS)') as schalter;
select count(*) as konto_bewegungen from public.ma_konto_bewegungen;
```
EIN et RETOUR : les deux blocs plus haut.

Contrôle staging : voir « Prüfen » plus haut.

Droit retiré : la Geschäftsführung / l'Administrator perdent la suppression par le backfill et l'écriture des Konto-Bewegungen (voir plus haut).
