# Schalter `glocke:meneurs_keine_auferstehung_1130` — die letzten Server-Läufer ohne Garde 1064

30.11.2026, M3 Welle 4 G4 (Punkt 1). Migration `20261130198000_g4_meneurs_garde_1064.sql`, Inverse
`supabase/rollback/20261130198000_g4_meneurs_garde_1064_inverse.sql`. Standard AUS (Eintrag fehlt).

## Befund
Drei Server-Funktionen setzen Glocken per Upsert, dessen `do update … where` eine ZURÜCKGEZOGENE Zeile auch bei
gleichem Inhalt wiederbelebt (`or n.zurueckgezogen_am is not null`) — « gelesen » gelöscht, Push neu :
- `e6_glocke_setzen` — die gemeinsame Tür von zehn Cron-Läufern (Dokument-Ablauf, Unterweisung, LN-Unterschrift ×2,
  Bestätigungs-Erinnerung ×2, notify_auto_taeglich, push_abo_erinnern, L1 abgelehnt ohne Ersatz, Aufgaben-Eskalation) ;
- `uk_fristen_glocken` (Cron « unterkunft-fristen-glocken ») ;
- `ks_schaetz_glocken_fuehren` (Edge ks-schaetz-waechter).

Alle anderen Türen tun es unter `glocke:keine_auferstehung_1064` (AN in Prod) nicht mehr : glocke_senden,
notification_upsert, ks_beleg_mahnungen_fuehren, uk_bedarf_fuehren, material_rueckgabe_fuehren, planungsfall_offen_erinnern.
Nicht erfasst : `glocke_uebernehmen` (KV-Übernahme, nur von Hand aufgerufen).

## Was der Schalter tut
- AUS (Standard, Eintrag fehlt, jeder andere Wert als `"an"`) : Byte für Byte wie vorher.
- `"an"` UND `glocke:keine_auferstehung_1064` = `"an"` : eine zurückgezogene Zeile mit GLEICHEM Inhalt (typ, prioritaet,
  titel, text, ziel, daten, deadline) bleibt zurückgezogen (e6/uk zählen sie « unveraendert ») ; geänderter Inhalt kommt
  wie bisher zurück. Das Muster von `planungsfall_offen_erinnern` (20261130197000) : `not v_1064`.

## Vor dem Einschalten (offen)
Ein legitimer Fall wird unter AN still : `bestaetigung_erinnern` / `bestaetigung_einsatzplanung_erinnern` ziehen nach einem
NEU GESENDETEN Plan die Erinnerung der Stufe 1 zurück (created_at < gesendet) und setzen sie am Folgetag mit derselben
Kennung und demselben Text neu. Unter AN bliebe sie zurückgezogen (Stufe 2 kommt weiterhin, andere Kennung). Entscheiden :
(a) so hinnehmen, (b) die beiden Läufer schreiben `gesendet` in `daten` (dann gilt der Inhalt als neu). Die Wirkung ist
ohne Lesen der Abwesenheiten nicht messbar (diesem Los verboten).

## Einschalten
```sql
update public.app_config set value = value || '{"glocke:meneurs_keine_auferstehung_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
`value - 'glocke:meneurs_keine_auferstehung_1130'` (nie DELETE). Vollständig : die Inverse (die drei Prod-Körper).

## Bank
`src/__tests__/v4-g4/meneurs-garde-1064-pglite.test.js` — ohne die Migration 3 rot (die Wiederbelebung bei gleichem Inhalt),
mit ihr 17/17 grün.
