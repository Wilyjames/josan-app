# Schalter `lo_setzen_nur_schreiber` — „übernehmen“ (Kosten & Erlöse) und „LO setzen“ (Lohn-Monat) nur für Profile, die den Plan oder die LN schreiben

Fiche nachgereicht von M2.reste-partiel (12.11.2026, p078 F2). Der Code liegt seit LOT C (A.u-app1, 70bdcc54d4) in der Prod 33a; eine Fiche fehlte.
Bank (Quelle): `src/__tests__/lot-c-app-1111/p078-f1-f2-lohn-und-erloes-nur-mit-recht.test.js`, `…/p078-f3-lo-setzen-nur-mit-recht.test.js`.

## Der Fehler (p078 F2, Navigatorbank, Falle N = 0)
QM › Controlling › Kosten & Erlöse › „Vorschlag: Nr. … übernehmen“ → „Rechnung … zugeordnet — auf N Kasten übertragen“ und
„Zuordnung gespeichert — der Verlauf konnte nicht geschrieben werden“, aber NICHTS ist geschrieben (der Server verweigert die Wochen).
Ursache: `App.jsx:5894` gibt `updateWeek` an FinanzenView auch ohne Schreibrecht ; die Meldungen (App.jsx:17475, 17075) sagen Erfolg.

## Was der Schalter tut (`app_config.read_from["lo_setzen_nur_schreiber"] = "ein"`)
| Zustand | Verhalten |
|---|---|
| fehlt / jeder andere Wert (**Standard, AUS**) | wie heute: alle Profile mit der Ansicht sehen „übernehmen“ und „LO setzen ✓“. |
| `"ein"` | nur Profile mit Schreibrecht `plan` ODER `ln` sehen „Vorschlag … übernehmen“ (App.jsx:5894) und können „LO setzen“ (App.jsx:16856). |

Gemessen (p078 F2, 33a) : AUS rot (2 Erfolgsmeldungen, nichts geschrieben), EIN grün (der Knopf wird nicht angeboten, nichts geschrieben).

## Wer bekommt dann weniger (Standard-Rechte, lib/roles.js, gemessen)
| Profil | „übernehmen“ (Finanzen) | „LO setzen“ (Lohn-Monat) |
|---|---|---|
| qm | fällt weg | fällt weg |
| teamleiter | fällt weg | — (keine Ansicht) |
| statistiker | fällt weg | — (keine Ansicht) |
| **lohn** | — (keine Ansicht) | **fällt weg** (Lohn hat weder `plan` noch `ln`) |
| master, chefin | bleibt | bleibt |
Der Server verweigert diesen Profilen das Schreiben der Wochen schon heute ; es fällt also kein wirksames Recht weg — AUSSER, falls die
Lohnbuchhaltung „LO setzen“ heute erfolgreich benutzt : **vor EIN prüfen** (Zählung unten). Eigene Schreibrechte (`schreibrechte`) zählen mit.

## Zählen (NUR LESEN, für A)
```sql
-- Konten je Profil, die die Gesten verlieren würden (drole und Zusatzprofile)
select d as profil, count(*) from public.profiles p, lateral unnest(array[p.drole] || coalesce(p.droles, '{}')) d
 where d in ('qm','teamleiter','statistiker','lohn') group by 1 order by 1;
-- Wer hat zuletzt LO gesetzt ? (state:lohnabschluss, die Einträge mit ihrem Akteur)
select value from public.app_state where key = 'state:lohnabschluss';
```
(Spalten `profiles.drole` / `profiles.droles` : vor dem Lauf mit `\d public.profiles` prüfen.)

## Ein / Aus (nur A)
```sql
update public.app_config set value = coalesce(value,'{}'::jsonb) || '{"lo_setzen_nur_schreiber":"ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'lo_setzen_nur_schreiber' where key = 'read_from';
```
