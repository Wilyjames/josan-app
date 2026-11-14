# Schalter `read_from["leerstand:eine_regel"]` — eine einzige Regel für das leere Haus

ST-14 (Vorschlag g4a). Übersicht-Hälfte : M1.ba-18, 14.11.2026, Zweig `m5/t42-leerstand-1114`.
Statistik-Hälfte : **Korridor C2a** (`src/modules/statistik/sammler.js`) — NICHT von M1.ba-18 gelegt.
Keine Migration.
Bank (Übersicht-Hälfte) : `src/modules/unterkunft/__tests__/st14-leerstand-eine-regel.test.js`.
Gemeinsame Bank beider Seiten : `src/modules/unterkunft/__tests__/aud-g4a-ein-monat-am-cent.test.js`.

## Was heute passiert

Ohne Zuordnung und ohne Belegung lesen ZWEI Stellen dasselbe Haus verschieden :

| Stelle | heute |
|---|---|
| Unterkunft › Übersicht | 100 % **Leerstand** (`aufteilungJeBaustelle`, `leerstand.anteil = 1`) — « leer, Miete für niemanden ». |
| Statistik (`sammler.kostenAusUnterkunft`) | die GANZE Miete auf die Heimat-Baustelle der Karteikarte (Wortlaut 45), sonst pauschal auf alle. |

`leerstandStatistikAbweichung` NENNT diesen Unterschied Haus für Haus in der Übersicht. Das ist
ein Pflaster, keine Regel : der Betrag ändert sich nirgends.

## Die Regel

Was niemand bewohnt, ist Leerstand — Gemeinkosten, nie umgelegt (Simulation s.164/177, Konzept
Statistik §B.4). Die Statistik-Hälfte schreibt die Position dann als `Leerstand <Haus> · <Monat>`,
`betrag = teilung.leerstand.betrag`, `baustelle: null`, `leerstand: true`,
`wirkung: "nicht_umlegen"`, und nennt die Heimat-Baustelle nur noch in `heimatBaustelle`.
**Die `id` der Position bleibt `unterkunft:<id>:<monat>`** : eine schon getroffene
Kosten-Zuordnung (« manuell → Speyer ») liest sich über diese id und behält ihre Wirkung.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | beide Hälften wie heute : zwei Lesungen, und die Übersicht nennt den Unterschied. |
| `"an"` | eine Regel ; es gibt keinen Unterschied mehr zu nennen, die Meldung verschwindet. |

## WICHTIG — beide Hälften tragen DENSELBEN Schlüssel

Die zwei Hälften lesen einander NICHT. Wird nur die Übersicht-Hälfte angelegt und der Schalter
umgelegt, verstummt eine Meldung über einen Unterschied, den es noch GIBT. Deshalb :

1. zuerst die Statistik-Hälfte (C2a) auf demselben Schlüssel liegen haben ;
2. dann erst umlegen.

Die Übersicht-Hälfte löscht `leerstandStatistikAbweichung` nicht — sie gibt nur sofort eine leere
Liste zurück. Zurückdrehen ist deshalb eine Zeile SQL, kein Zweig.

## Vor dem Umlegen (nur lesend)

```sql
select value ->> 'leerstand:eine_regel' from public.app_config where key = 'read_from';
```
Und in der App (Staging) : Unterkunft › Übersicht, die Zeilen « Statistik ≠ Leerstand » zählen —
genau die verschwinden.

## Umlegen (Geste von A, nach Zustimmung des Inhabers, BEIDE Hälften gelegt)

```sql
update public.app_config set value = value || '{"leerstand:eine_regel": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'leerstand:eine_regel' where key = 'read_from';
```
