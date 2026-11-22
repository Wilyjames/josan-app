# plan:schicht_entfernt_maid_1122

**Wo:** `app_config.read_from["plan:schicht_entfernt_maid_1122"]` — nur der Wert `"an"` schaltet ein. Standard: **AUS**.
Nur Client (keine Migration) — kein Eintrag in ETAT-CIBLE.json.

## Der Fehler

Wird eine Zelle im Wochenplan geleert, schreibt der Verlauf nur den NAMEN, ohne `maId`:

| Stelle (App.jsx) | Geste | Verlaufszeile |
|---|---|---|
| `setP` (Feld von Hand geleert / ersetzt) | l. 9749 | `plan / schicht_entfernt` |
| `delP` (Papierkorb der Zelle) | l. 9839 | `plan / schicht_entfernt` (`quelle: "zelle_geleert"`) |
| `meldeEntfernt` (bestätigte Schicht entzogen) | l. 9556 | `planung / aus_schicht_entfernt` |

Bei zwei Mitarbeitern mit gleichem Namen ist die Zeile mehrdeutig.
Referenz: `StammdatenSchirm.jsx` (`plan / aus_schicht_entfernt`, Austritt) schreibt `details.maId` schon.

## AN

`details.maId` wird HINZUGEFÜGT. Der Name (`vorher` / `nachher`, `betroffene`) bleibt, nichts wird entfernt.

- Die Kennung ist die, die die ZELLE trägt: `zellenKennung(zelle, feld)` in `setP` (nicht `e.entferntId` — das rät bei einer Zelle ohne Kennung den ersten Namensvetter; Review M8), `effektivePerson(zelle).maId` in `delP`, `altId` in `meldeEntfernt`.
- Trägt die Zelle keine Kennung: der Name zählt nur, wenn er genau EINE Person bezeichnet; sonst `maId: null` (ein Namensvetter wird nie geraten).

**AUS:** exakt die `details` von heute (dasselbe Objekt, kein Feld `maId`).

## Wichtig: `verlauf:ganz = "aus"` (Produktion)

In der Produktion steht `read_from["verlauf:ganz"] = "aus"` (Hotfix 15.11). Dann gibt `logEreignis` seinen Eintrag zurück, **ohne ihn zu senden**
(`src/lib/verlauf.js`, eine Sperre für alle Domänen — auch für das begrenzte Journal VW-03, das nur eine LESE-Sicht ist).
Diese drei Zeilen werden also in der Produktion derzeit **gar nicht geschrieben**, mit oder ohne diesen Schalter.
Der Schalter wirkt erst, wenn der Verlauf wieder eingeschaltet wird; ihn vorher einzuschalten ist gefahrlos und ohne sichtbare Wirkung.
Alte Zeilen werden nicht nachgetragen.

## Dateien

- `src/modules/einsatzsteuerung/entferntMaId.js` (neu).
- `src/legacy/App.jsx` — 5 Zeilen ersetzt (Import l. 143 ; l. 9558, 9561, 9750, 9840), 22520 Zeilen.

## Beweis

`src/__tests__/hf-schicht-entfernt-maid-1122/schicht-entfernt-maid.test.js` — zwei Namensvettern, jeder mit seiner Kennung; rot auf der Basis, grün mit dem Fix; AUS gepinnt.

## Einschalten / Ausschalten

```sql
-- EIN
update public.app_config set value = jsonb_set(value, '{plan:schicht_entfernt_maid_1122}', '"an"') where key = 'read_from';
-- AUS (Rückweg)
update public.app_config set value = value - 'plan:schicht_entfernt_maid_1122' where key = 'read_from';
```

## Grenzen

- Kein Schreiben außerhalb des Verlaufs, keine Lohnberechnung, keine Migration.
- Leser des Verlaufs, die `details.maId` schon auswerten (wie beim Austritt), sehen die Kennung; andere ignorieren das Feld.
