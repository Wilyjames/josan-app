# Schalter `notify:auto_taeglich_aushang_1130` — « Lesebestätigung fehlt » kommt auch ohne Klick

30.11.2026, Lot L7 (C48-AUSH). Migration `20261130132000_l7_rappels_vertagung_aushang.sql` (Abschnitt ⑥ von `notify_auto_taeglich_soll`). Nur Server. Standard AUS. Wirkt nur, wenn `notify:auto_taeglich` selbst `"an"` ist (Prod : an).

Befund : Ein nicht bestätigter Aushang wurde nur durch den Knopf « Erinnern » am Schwarzen Brett nachgefasst.

## Was der Schalter tut
- AUS : der Tageslauf wie gestern, Zeile für Zeile.
- EIN (`"an"`) : an den Tagen 1..7 nach der Veröffentlichung (bzw. nach der letzten inhaltlichen Änderung) bekommt jedes AKTIVE Mitarbeiter-Konto (`team_ma_konto` : kein Testkonto, nicht deaktiviert, nicht ausgetreten), das ein gültiges Aushang mit Zielgruppe « alle » oder « mitarbeiter » nicht für den heutigen Stand bestätigt hat, die Glocke « Lesebestätigung fehlt » (Typ `anschlag_erinnerung`, Ziel Tab `chat`). Hat die Dispo am selben Tag selbst « Erinnern » gedrückt, kommt keine zweite. Zielgruppe nur « sakra » und die Büro-Profile werden hier nicht nachgefasst.

## Einschalten
```sql
update public.app_config set value = value || '{"notify:auto_taeglich_aushang_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen ; die letzte Glocke fällt beim nächsten Lauf.
