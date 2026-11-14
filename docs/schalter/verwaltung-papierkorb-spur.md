# Schalter `read_from["verwaltung:papierkorb_spur"]` — das entfernte Dokument behält Grund und Urheber

M1.ba-18, 14.11.2026. VW-02 / AV-19 (Audit M2 fix-verw-2). Keine Migration.
Bank : `src/modules/verwaltung/__tests__/vw02-das-restliche-fix-verw-2.test.js` ⑤.
Ort der Regel : `src/modules/verwaltung/papierkorbSpur.js`.

## Was der Schalter tut

`dokumentEntfernen` schreibt `akteur` und `grund` schon in den Verlauf, aber das Dokument
selbst bekommt nur `deletedAt`. Der Papierkorb des Schirms zeigt darum « entfernt · <Datum> »
und sonst nichts : wer das Dokument entfernt hat und warum, steht nur im Verlauf, und der ist
nicht daneben.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | das Dokument bekommt nur `deletedAt`, wie heute. Die Zeile im Papierkorb zeigt nichts Neues. |
| `"an"` | `geloeschtVon` und `geloeschtGrund` werden mitgeschrieben, und die Zeile zeigt « entfernt · <Datum> · durch <Name> · <Grund> ». |

Dieselben zwei Feldnamen benutzt das Modul `dateien` (BaustellenPostfach) seit Längerem —
gleicher Name, gleicher Sinn. Fehlt beides, wird nichts angehängt. Der Name des Dokumenttyps
steht nie in der Zeile.

Alte Einträge bleiben, wie sie sind : was vor dem Umlegen entfernt wurde, hat die zwei Felder
nicht und zeigt weiter nur das Datum.

## Vor dem Umlegen (nur lesend)

```sql
select value ->> 'verwaltung:papierkorb_spur' from public.app_config where key = 'read_from';
```

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"verwaltung:papierkorb_spur": "an"}'::jsonb where key = 'read_from';
```
Danach in der App (Staging) : ein Dokument mit Grund entfernen — der Papierkorb muss Urheber
und Grund zeigen.

## Zurück (sofort)

```sql
update public.app_config set value = value - 'verwaltung:papierkorb_spur' where key = 'read_from';
```
