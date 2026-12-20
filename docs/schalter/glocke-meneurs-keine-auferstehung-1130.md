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

## Vor dem Einschalten — erledigt (G4-fix, Migration `20261130198600_g4fix_glocke_neues_senden.sql`)
Der legitime Fall (Option (b), von der Relecture empfohlen) : `bestaetigung_erinnern` und
`bestaetigung_einsatzplanung_erinnern` ziehen nach einem NEU GESENDETEN Plan die Erinnerung der Stufe 1 zurück
(created_at < gesendet) und setzen sie am Folgetag mit derselben Kennung und demselben Text neu — unter AN blieb sie still.
Jetzt :
- beide Läufer geben `gesendet` (das Senden der Woche, UTC, feste Form `YYYY-MM-DDTHH:MI:SS.USZ`) in `daten` mit — je eine
  Zeile, sonst nichts ; die acht anderen Aufrufer von `e6_glocke_setzen` geben diesen Schlüssel nicht ;
- `e6_glocke_setzen` (Ausgangskörper 198000, md5 `d5ca3aa0…` → `118627f2…`) :
  - AUS (eine der beiden Schlüssel fehlt) : `gesendet` wird vor dem Schreiben entfernt — Zeile, Vergleich und Zählung wie
    vorher, Byte für Byte ;
  - AN : eine ZURÜCKGEZOGENE Zeile kommt wieder, wenn ihr `gesendet` vom ankommenden abweicht (neues Senden = neue
    Episode) ; derselbe `gesendet` → bleibt zurückgezogen (ein einfaches Zurückziehen wird respektiert) ;
  - immer : der Inhalt wird OHNE `gesendet` verglichen — eine OFFENE Glocke wird nicht nur wegen des Sendens neu
    geschrieben (kein Schwall beim Einschalten, Stufe 2 bleibt nach einem Neusenden still wie bisher, Ausschalten
    nach einer AN-Zeit läutet nichts neu). Prod 30.11 : 0 Zeilen mit `gesendet` in `daten`, 0 `daten` kein Objekt.
- Übergang AUS → AN : eine VOR dem Einschalten zurückgezogene Zeile (ohne `gesendet`), die unter AN wieder gerufen
  wird, kommt einmal zurück (wie heute unter AUS) — nichts geht verloren, höchstens eine Erinnerung mehr.
- Bank : `src/__tests__/v4-g4-fix/glocke-neues-senden-pglite.test.js` — die ECHTEN Läufer (nur ihre Quelle
  `bestaetigung_offen_anwesend` ist ersetzt) : Neusenden unter AN → Stufe 1 läutet wieder (ohne 198600 rot) ;
  Zurückziehen ohne Neusenden → keine Auferstehung ; AUS : beide Welten schreiben dieselben Zeilen.

## `glocke_uebernehmen` — bewusst ohne Garde (nicht trivial)
Das Übernahme-Werkzeug KV → Tabelle (nur von Hand, EXECUTE nur service_role) hat KEINEN Inhaltsvergleich : sein
`do update` schreibt immer (ohne `where`), mischt `daten` mit dem Melder (`anrufen_ma`), behält gelesen/bestätigt per
`coalesce` und setzt `zurueckgezogen_am = null`, weil es den Stand des Magazins spiegeln soll. Die Garde 1064 bräuchte
einen eigenen Inhaltsbegriff (welcher `daten`-Teil zählt ?) und änderte den Sinn des Werkzeugs — keine Ein-Zeilen-Änderung.
Nicht angefasst ; vor einem erneuten Lauf mit `p_anwenden = true` entscheiden.

## Einschalten
Erst wenn 198600 in Prod liegt (md5 `e6_glocke_setzen` = `118627f21e850f7740535aed5ee09a20`).
```sql
update public.app_config set value = value || '{"glocke:meneurs_keine_auferstehung_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
`value - 'glocke:meneurs_keine_auferstehung_1130'` (nie DELETE). Vollständig : ERST die Inverse von 198600
(`supabase/rollback/20261130198600_g4fix_glocke_neues_senden_inverse.sql` → Stand 198000), DANN die von 198000 (die drei
Prod-Körper). Nie die Inverse von 198000 allein : sie überschriebe `e6_glocke_setzen` mit dem Körper von vor 198000,
während die Läufer weiter `gesendet` mitgeben — es landete dann in jeder Zeile und schriebe jede offene Erinnerung
einmal neu. Nach einer AN-Zeit schreibt auch die Inverse von 198600 (Körper 198000 vergleicht `daten` ganz) die offenen
Erinnerungen mit `gesendet` einmal neu — eine Erinnerung mehr, nichts verloren.

## Bank
`src/__tests__/v4-g4/meneurs-garde-1064-pglite.test.js` — ohne die Migration 3 rot (die Wiederbelebung bei gleichem Inhalt),
mit ihr 17/17 grün.
G4-fix (198600) : `src/__tests__/v4-g4-fix/glocke-neues-senden-pglite.test.js` — ohne die Migration 3 rot, mit ihr 15/15 grün.
