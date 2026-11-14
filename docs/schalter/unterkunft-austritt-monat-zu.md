# Schalter `read_from["unterkunft:austritt_monat_zu"]` — der Austritt im geschlossenen Monat

M1.ba-18, 14.11.2026. UK-11, Entscheidung des Inhabers. Keine Migration.
Bank : `src/modules/unterkunft/__tests__/uk11-austritt-monat-geschlossen.test.js`.
Ort der Regel : `mitarbeiterEntfernt()` in `src/modules/unterkunft/repository.js`.

## Was der Schalter tut

Verlässt ein Mitarbeiter die Firma, räumt die Unterkunft seine Betten. Traf die Tür dabei auf
EINEN geschlossenen Monat, verweigerte sie den GANZEN Austritt (TRAIN 5 · Tor ⑯) : kein
einziges Bett wurde frei, auch die in offenen Monaten nicht.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : alles oder nichts, der ganze Austritt wird verweigert. |
| `"an"` | das Bett des geschlossenen Monats BLEIBT belegt, die anderen werden frei, und eine Glocke bei der Unterkunft nennt es. |

Die Glocke : `id = uk-austritt-monat-zu:<maId>`, an `dispo:unterkunft`, Typ
`unterkunft_austritt_monat_zu`, « Bett bleibt belegt — Monat geschlossen ». Eine stabile `id` :
ein zweiter Austrittsversuch ersetzt sie, er legt keine zweite dazu. Die Rückgabe trägt dann
zusätzlich `gesperrt: <Anzahl>` ; die bestehende Form (`belegungen`, `haeuser`) bleibt
unverändert, damit die alten Bänke weiter Wort für Wort passen.

Der Monat wird NICHT geöffnet und NICHTS wird in ihm geschrieben : das Bett bleibt einfach
stehen, bis der Monatsabschluss geöffnet wird. Danach räumt ein erneuter Austritt es ab.

Folgewirkung in der Verwaltung (Kaskade C9, von M2.s-noms37 gelegt) : die Kennzahl zählt die
gesperrten Betten getrennt. Die zugehörige Nadel steht in
`travail/M1.ba-18/UK-11-epingle-c9.txt`.

## Vor dem Umlegen (nur lesend)

```sql
select key, value::jsonb from public.app_state where key = 'state:monatsabschluss';
```

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"unterkunft:austritt_monat_zu": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'unterkunft:austritt_monat_zu' where key = 'read_from';
```
