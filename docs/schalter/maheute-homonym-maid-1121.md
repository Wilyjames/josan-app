# Schalter `read_from["maheute:homonym_maid_1121"]` — « Heute » : zwei Karteikarten mit demselben Namen

M8, Nacht 21.11.2026 (Entscheid M6). Bank: `src/modules/maHeute/__tests__/m8-nuit-1121-heute-homonym.test.js`.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: « Heute » des Mitarbeiters (Schichten des Tages, Wochenband, Team) liest « meine » Schicht am Namen allein. |
| `"an"` | Trägt das Feld im Plan eine maId UND die Sitzung eine Karteikarte, entscheidet die maId (Regel des Plans, `ma/MaPlan.jsx`, `istMeineSchicht`) — nur solange `mae:client` an ist. Ein Feld ohne maId bleibt am Namen. |

Sichtbar nur, wenn zwei Karteikarten denselben Namen tragen: jeder sieht in « Heute » nur seine eigene Schicht, der Namensvetter steht im Team.
Kein Schreiben, kein Recht, keine Abfrage mehr.

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"maheute:homonym_maid_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'maheute:homonym_maid_1121' where key = 'read_from';
```
