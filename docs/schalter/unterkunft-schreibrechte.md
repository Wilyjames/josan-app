# Schalter `read_from["unterkunft:schreibrechte"]` — die Stammdaten-Überschreibung bis zu den Reitern

M1.ba-18, 14.11.2026. Audit 08-B7/B8 (UK-07). Keine Migration.
Bank : `src/modules/unterkunft/__tests__/uk07-schreibrechte-bis-zu-den-reitern.test.jsx`.
Ort der Regel : `src/modules/unterkunft/ukSchreibRechte.js` (das Cockpit hält den Schalter, die Reiter kennen den Schlüssel nicht).

## Was der Schalter tut

`darfSchreiben(bereich, drole, overrides)` liest die in den Stammdaten abgelegte
Schreibrechte-Überschreibung seit dem 10.09.2026. Vier Unterkunft-Bildschirme riefen sie
OHNE drittes Argument, und das Cockpit (`UnterkunftBereich.jsx`) reichte `schreibRechte` an
KEINEN Reiter weiter : die Entscheidung der Geschäftsführung (« Unterkunft : nur die
Verwaltung ») stand in den Stammdaten und schloss hier keinen einzigen Knopf. Vier weitere
Bildschirme (Verträge, Zuordnungen, Kaution, Probleme) nahmen die Prop schon entgegen und
bekamen `undefined` — den Standard, wortlos.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : die Überschreibung kommt als `null` an, der Standard urteilt. Kein Knopf ändert sich. |
| `"an"` | die Überschreibung läuft unverändert bis zu jedem Reiter ; `darfSchreiben` entscheidet. |

Eine LEERE oder unbrauchbare Überschreibung fällt auf den Standard zurück (`schreibRollen`) :
niemand kann sich aussperren. `master` bleibt immer dabei. Ist die Tabelle `role_permissions`
geladen (W4), urteilt sie weiter allein — der Schalter ändert daran nichts.

Betroffene Bildschirme : Übersicht (mit « Haus zuordnen »), Häuser, Entscheidung, Bedarf,
Verträge, Zuordnungen, Kaution, Probleme. `UnterkunftWaechter` ist NICHT betroffen : App.jsx
gibt ihm seine Rechte schon direkt.

> Nachtrag M5 (14.11, …jjrj) : wo die neue Regel in die ANDERE Richtung urteilt als die alte
> Wache, gilt unter AUS der alte Sinn, unter AN der neue.

## Vor dem Umlegen (nur lesend)

```sql
select value ->> 'unterkunft:schreibrechte' from public.app_config where key = 'read_from';
-- Wer wird betroffen : die Überschreibung selbst
select value::jsonb -> 'schreibrechte' -> 'unterkunft' from public.app_state where key = 'state:stammdaten';
```

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"unterkunft:schreibrechte": "an"}'::jsonb where key = 'read_from';
```
Danach in der App (Staging) : mit einem Profil anmelden, das die Überschreibung AUSSCHLIESST —
der Knopf « Haus zuordnen » und die Schreibgesten der Unterkunft müssen weg sein.

## Zurück (sofort)

```sql
update public.app_config set value = value - 'unterkunft:schreibrechte' where key = 'read_from';
```
