# Schalter `notify:auto_taeglich_vertagung_1130` — eine abgelaufene Vertagung meldet sich

30.11.2026, Lot L7 (C44-ZIEL). Migration `20261130132000_l7_rappels_vertagung_aushang.sql` (Abschnitt ⑤ von `notify_auto_taeglich_soll`). Nur Server. Standard AUS. Wirkt nur, wenn `notify:auto_taeglich` selbst `"an"` ist (Prod : an).

Befund : Eine Vertagung trägt immer ihr Datum (`entscheidungVertagen` verweigert ohne Datum). Am Datum holt der Kompass die Entscheidung zurück auf den Schirm — aber keine Glocke sagt es der Abteilung.

## Was der Schalter tut
- AUS : der Tageslauf wie gestern, Zeile für Zeile.
- EIN (`"an"`) : jeden Morgen (Cron `notify-auto-taeglich`, 06:41 UTC) bekommt der `besitzer` (`dispo:<rolle>`) der jüngsten lebenden Vertagung einer Entscheidung, deren Datum seit 0..6 Tagen erreicht ist und die nicht geschlossen ist, die Glocke « Vertagung abgelaufen — Entscheidung wieder offen » (Typ `entscheidung_vertagung_faellig`, Ziel `koord`). Eine Glocke am Tag, die vom Vortag wird zurückgezogen.

## Einschalten
```sql
update public.app_config set value = value || '{"notify:auto_taeglich_vertagung_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen ; die letzte Glocke fällt beim nächsten Lauf.
