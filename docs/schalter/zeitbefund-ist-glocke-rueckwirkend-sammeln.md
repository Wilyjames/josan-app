# Schalter `read_from["zeitbefund:ist_glocke_rueckwirkend_sammeln"]` — rückwirkende Ist-Zeiten: eine Glocke je Autor und Erfassungstag

M2, 12.11.2026. Code: `src/modules/zeitbefund/repository.js` (`istSetzen`, ZF-04; Helfer `istGlockeKopf` am Dateiende, Konstanten `ISTGLOCKE_RUECKWIRKEND_SCHALTER`, `ISTGLOCKE_RUECKWIRKEND_TAGE` = 7, `ISTGLOCKE_RUECKWIRKEND_ID`). Keine Migration.
Bänke: `src/__tests__/m2-ist-glocke-1112/ist-glocke-rueckwirkend.test.js` (ohne Korrektur rot, mit grün; AUS = heutiges Verhalten) und `…/ist-glocke-rueckwirkend-6-empfaenger-pglite.test.js` (Server wie er ist: grün ohne Änderung).

## Anlass

Prod, 12.11.2026 10:06–10:10Z: die Einsatzleitung bekam 8 Glocken « Abweichung Ist/Soll » für EINEN Mitarbeiter, eine je vergangenem Tag (22.10.–30.10.). Jede Ist-Zeit « offen » eines Nicht-MA-Profils (Sakra, Einsatzleitung) läutet je Zelle (`ist-abweichung:<Zelle>`); 6 Konten `dispo:einsatzleiter` × 8 = 48 Zeilen und 48 Push.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | genau wie heute: eine Glocke je Zelle. |
| `"an"` | Schicht **mehr als 7 Tage** vor heute (Berliner Tag): id `ist-abweichung-rueckwirkend:<Autor>:<Erfassungstag ISO>`, Titel « Abweichung Ist/Soll (rückwirkend) », Text « N rückwirkende Ist-Zeiten zu prüfen · zuletzt <Name> <TT.MM.JJJJ> v–b ». Schicht der letzten 7 Tage: Glocke je Zelle, unverändert. |

- **Autor** = `clean(akteur)` der Erfassung (Entscheid M2 11:00Z: gruppiert nach Autor, nicht nach Mitarbeiter). Ein zweiter Autor bekommt eine zweite Zeile.
- **N** = Zellen in `state:ist`, die nach dem Schreiben noch `st = "offen"` sind und deren Schicht mehr als 7 Tage zurückliegt (über alle Autoren). Der Tag einer Zelle wird aus ihrem Schlüssel gelesen (`weekTag_bi_d_pi` → Montag + d); ein unlesbarer Schlüssel wird nicht gezählt (sichere Untergrenze). Eine entschiedene Zelle (`ok`) zählt nicht mehr.
- **Ziel**: `{ view: "durchfuehrung" }` wie heute. Ein Filter « offen » existiert im Board, aber nur als lokaler Zustand (Standard schon « offen »), nicht über das Ziel ansteuerbar.
- `glocke_senden` (20261107170000, `on conflict (empfaenger_id, quelle_id)`) aktualisiert die Zeile und setzt `push_gesendet_am` auf null; der Push trägt das Tag `josan-<id>` (sw.js) — das Telefon **ersetzt** die Anzeige statt zu stapeln.

## Wer gewinnt, wer verliert

- **Gewinnt**: die Einsatzleitung — statt einer Glockenzeile und eines Push je altem Tag eine Sammelzeile je Autor und Tag, bei jeder Erfassung aktualisiert. 8 rückwirkende Glocken werden 1.
- **Verliert**: die Glocke nennt nur noch die letzte Zelle; die einzelnen Tage stehen nicht mehr als eigene Zeilen in der Glocke. **Alle Zellen bleiben offen** und werden in Durchführung einzeln entschieden — nichts anderes ändert sich.

## Umlegen

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"zeitbefund:ist_glocke_rueckwirkend_sammeln": "an"}'::jsonb where key = 'read_from';
```
Der Cache der App liest `read_from` alle 5 Minuten neu, ohne Auslieferung.

## Beobachten (nur lesend)

```sql
select quelle_id, count(*) zeilen, max(text) text, max(created_at) zuletzt, count(*) filter (where push_gesendet_am is null) push_offen
  from public.notifications
 where typ = 'ist_abweichung' and created_at > now() - interval '1 day'
 group by quelle_id order by 4 desc limit 20;
``` Erwartet nach dem Umlegen: rückwirkende Erfassungen unter `ist-abweichung-rueckwirkend:%`, je id so viele Zeilen wie Empfänger (6), nicht 6 × Tage.

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'zeitbefund:ist_glocke_rueckwirkend_sammeln' where key = 'read_from';
```
Ab dem nächsten Neulesen wieder eine Glocke je Zelle. Bereits geschriebene Sammelzeilen bleiben stehen und sind normal quittierbar.

## Rollback (Code)

Revert des Korrektur-Commits auf `m2/ist-glocke-sammeln-1112`: `istSetzen` sendet wieder direkt `ist-abweichung:<Zelle>`. Keine Daten-, Schema- oder Rechteänderung rückgängig zu machen.
