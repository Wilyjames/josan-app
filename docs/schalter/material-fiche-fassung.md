# Schalter `read_from["material.fiche_fassung"]` — die Artikel-Karte (Material › Lager & Bestand) (PR-verw-c-01)

M2.smart-f1, 12.11.2026, Auftrag M2 (Defekte von chef-profils-2, Profil verw-c). Keine Migration (nur Lesen von `app_config.read_from`).
Code: `src/modules/material/repository.js` (`inventarSpeichern`, `inventarFeld`; Funktionen am Dateiende); Leser `readFromKarte` (`src/data/backendFlag.js`). Kein Patch an `src/legacy/App.jsx` und keiner an `src/lib`.
Bänke: `src/__tests__/verw-c-konflikt/verw-c-konflikt.test.js` (vor dem Code 7 rot, danach 12 grün; EIN und AUS) und `src/__tests__/verw-c-konflikt/verw-c-01-pr-ein.test.js` (der Bank von chef-profils-2, unverändert, unter EIN: vorher rot, danach grün).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | Wie heute: `{ ...alt, ...felder }`, nichts wird der Karte hinzugefügt, nichts abgelehnt (Bank ②). |
| `"ein"` | Jede Karte trägt `fassung` (fehlt = 0); jedes Speichern der Karte (Formular und Schnelländerung der Tabelle) erhöht sie um 1. Eine Karte, die OHNE `_fp` (also nicht über die Lesung des Bildschirms) mit einer alten `fassung` kommt, wird abgelehnt: „Der Artikel wurde inzwischen geändert — bitte neu öffnen“. Mit `_fp` entscheidet weiter allein die Garde des Bildschirms (11.11). |

Kein Recht ändert sich, keinem Profil wird etwas genommen. Unter EIN wird höchstens ein veralteter Schreibversuch abgelehnt (mit Namen), statt fremde Arbeit still zu überschreiben.

**Grenze.** Die Zahl `fassung` lebt in der Karte von `state:material`. Ein Lese-Weg, der die Karte aus Spalten neu baut (Tabellen-Weg der Domäne), kennt `fassung` nicht: dann ist sie überall 0 — keine Ablehnung, aber auch kein Schutz. Eine falsche Ablehnung entsteht so nicht.

## Zählung vor dem Umlegen (nur lesend, für A)

```sql
select (select value->>'material.fiche_fassung' from public.app_config where key = 'read_from') as schalter,
       jsonb_array_length(coalesce(value->'inventar', '[]'::jsonb)) as artikel,
       (select count(*) from jsonb_array_elements(coalesce(value->'inventar', '[]'::jsonb)) a where a ? 'fassung') as mit_fassung
from public.app_state where key = 'state:material';
```
AUS: `schalter` = `null`, `mit_fassung` = 0.

## Umlegen

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"material.fiche_fassung": "ein"}'::jsonb where key = 'read_from';
```

## Zurück (ROLLBACK in einer Zeile)

```sql
update public.app_config set value = value - 'material.fiche_fassung' where key = 'read_from';
```

Nach dem Zurückdrehen bleiben die schon geschriebenen `fassung`-Zahlen in den Karten stehen; sie werden von AUS nicht gelesen und stören nichts (AUS schreibt `{ ...alt, ...felder }` wie heute).
