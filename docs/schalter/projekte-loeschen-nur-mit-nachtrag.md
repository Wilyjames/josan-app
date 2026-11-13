# Schalter `read_from["projekte:loeschen-nur-mit-nachtrag"]` — ein Projekt löscht nur, wer auch Nachträge einreichen darf

M1.ba-04, 12.11.2026. it.fails C · pd-05. **Entscheidung des Eigentümers** (M2, 13:48Z) : die Löschung wird weggenommen, pj02 wird NICHT erweitert.
EIN Schalter für App UND Server :
- App : `src/modules/projekte/components/ProjekteBereich.jsx` l.692, über `schalterAn` (`src/data/backendFlag.js`). Bank : `src/modules/projekte/__tests__/itfails-c2-pd05-loeschen-nur-mit-nachtrag.test.jsx`.
- Server : Migration `20261112418620_itfails_c2_projekt_loeschen_nur_mit_nachtrag.sql`, Trigger `trg_18c_pd05_projekt_loeschen`. Bank : `src/__tests__/m2-s-chantier/pd-projekte-rechte-pglite.test.js` (pd-05).

## Was der Schalter tut

Ort : `public.app_config`, `key = 'read_from'`, Eintrag `"projekte:loeschen-nur-mit-nachtrag"`.

| | AUS (**Standard**) = heute | `"an"` |
|---|---|---|
| Knopf « Löschen » eines Projekts | wer `projekte` schreiben darf | wer `projekte` UND `nachtrag` schreiben darf |
| REST : ein Projekt mit nicht archivierten Nachträgen aus `state:projekte` nehmen, ohne `schreiben.nachtrag` | geht durch (halbe Löschung : die entschiedenen Nachträge bleiben lebendig, pj02 lehnt ihr Archivieren ab) | 42501 « Nur wer Nachträge einreichen darf, löscht ein Projekt mit Nachträgen » |
| « Archivieren », ein Projekt ohne Nachträge, der Dienst | unverändert | unverändert |

Heute betrifft das nur den Statistiker (`schreiben.projekte` ohne `schreiben.nachtrag`, Produktion und roles.js). Die Regel hängt am RECHT, nicht am Namen der Rolle.

## Vor dem Umlegen (nur lesend)

```sql
select r.rolle from public.role_permissions r where r.permission = 'schreiben.projekte'
except select r.rolle from public.role_permissions r where r.permission = 'schreiben.nachtrag';
```

## Umlegen

```sql
update public.app_config set value = value || '{"projekte:loeschen-nur-mit-nachtrag": "an"}'::jsonb where key = 'read_from';
```
(im Client wirkt es über `read_from` wie P-15/P-16 ; System-Health, Karte `read_from`.)

## Zurück (sofort)

```sql
update public.app_config set value = value - 'projekte:loeschen-nur-mit-nachtrag' where key = 'read_from';
```

## Rollback ganz

```sql
drop trigger if exists trg_18c_pd05_projekt_loeschen on public.app_state;
drop function if exists public.app_state_pd05_projekt_loeschen();
select public.dokumente_probe_wachen_angleichen();
```
und in ProjekteBereich.jsx l.692 die Bedingung `(!schalterAn(…) || darfSchreiben)` entfernen.
