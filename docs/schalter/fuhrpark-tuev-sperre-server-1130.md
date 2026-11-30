# Schalter `fuhrpark:tuev_sperre_server_1130` — der Server verweigert ein Fahrzeug mit abgelaufenem TÜV

30.11.2026, M3 Welle 4 G1 (C36-FZFRI). Migration `20261130196200_fuhrpark_tuev_sperre_server.sql`
(trg_17, `fuhrpark_protokoll_pflicht`, Hilfe `_fz_tuev_tag`). Standard AUS.

Befund : « TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden » verweigerte nur der Browser
(`fuhrpark/repository.js` zuordnen, zuordnungPeriodeSpeichern, protokollAnlegen ; Regel `fahrzeugNutzungssperre`).
Ein alter Tab, die Offline-Warteschlange oder ein REST-Aufruf setzten trotzdem jemanden ans Steuer.

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute (nur der Browser verweigert).
- EIN (`"an"`) : der Server verweigert mit derselben Meldung
  - eine neue Übernahme und eine direkte Zuordnung, wenn der TÜV vor HEUTE (Berliner Tag) liegt ;
  - eine neue Zuordnungs-Periode, wenn der TÜV vor dem Tag von « von » oder von « bis » (ohne « bis » : heute) liegt.
  Widerruf (zurück zur Hand vor dem widerrufenen Protokoll) und Rückgabe gehen immer durch. Ein leerer oder
  unlesbarer `tuevBis` verweigert nichts. Die Führerschein-Sperre (`fuhrpark:fs_sperre_server_1130`) bleibt unverändert.

## Einschalten
Prod 30.11 : 0 Fahrzeuge mit abgelaufenem TÜV (14 mit Datum, 7 ohne). Probe vorher (erwartet 0) :
```sql
select count(*) from public.app_state s, jsonb_array_elements(s.value::jsonb -> 'fahrzeuge') f
 where s.key = 'state:fuhrpark' and f ->> 'tuevBis' ~ '^\d{4}-\d{2}-\d{2}$'
   and (f ->> 'tuevBis')::date < (now() at time zone 'Europe/Berlin')::date;
```
```sql
update public.app_config set value = value || '{"fuhrpark:tuev_sperre_server_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen.
