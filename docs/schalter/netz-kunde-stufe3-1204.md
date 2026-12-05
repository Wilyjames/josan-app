# Schalter `netz:kunde_stufe3_1204` — « kunde » ohne Geld nicht mehr gedeckelt (FRAGE an die Eigentümerin)

04.12.2026, M10-A3 (Los T14, Zweig `m10/a-t14-1204`). Migration `supabase/migrations/20261204200310_netz_kunde_stufe3.sql`,
Inverse `supabase/rollback/20261204200310_netz_kunde_stufe3_inverse.sql` (**nie automatisch**). Standard AUS (Schlüssel
fehlt). **Nicht einschalten** vor der Entscheidung der Eigentümerin **und** der Zeile im Zwilling (siehe unten).

## Warum
Los T0 (`netz:geld_stufe1_1204`) deckelt « geld » **und** « kunde » auf 1. Die Analyse Verteilung (Entscheidung M10
Nr. 5, von der Eigentümerin delegierte Prüfung) beschränkt den Deckel auf **Geld**: « kunde n'est plus plafonné ».
Das ist eine Frage an die Eigentümerin, deshalb ein eigener Schlüssel, AUS, getrennt.

## AUS (Schlüssel fehlt, « aus », « AN », `true`)
`netz_motor_stufe` und `netz_geld_stufe1_verlauf` von T0 **Byte für Byte** (Körper von `20261204200000` + Zeilen
« -- lot T14 » ohne Wirkung). Banc: md5 aller Stufen des Katalogs mit T0 AN = T0 allein; `prosrc` ohne « -- lot T14 » =
Körper von 200000.

## AN (nur mit `netz:geld_stufe1_1204` AN — sonst ist « kunde » ohnehin nicht gedeckelt)
Eine Geste, die T0 deckelte, bleibt gedeckelt (≤ 1, `darf_3` falsch), wenn der Richter « geld » sagt, **oder** ein Teil
(Ablauf, Schritt, Signal) in der Einstufung « geld » ist (lebender Fingerabdruck), **oder** ihr Text (id und Name des
Ablaufs, Funktion und Titel des Schritts — aller Schritte bei einer Ablauf-Geste —, Signal) ein **Geld-Wort** trägt
(Block « geld » von `netz_schutz_wortliste`, Byte für Byte kopiert: « Rechnung bezahlen », « Mahnung … Zahlung » bleiben
≤ 1). Nur « kunde » **ohne** Geld steigt wieder (unter der Entscheidung vom 02.12 auf 3). Lohn, « neu », übrige Klassen:
unverändert.

`netz_geld_stufe1_verlauf` liefert unter beiden Schlüsseln `{ an: true, kunde_frei: true, geld: [nur die Geld-Teile] }`.

### Grenze: der Zwilling
`src/lib/zwilling/reglerSimulation.js` (`geldGeste`, Datei eines anderen Loses) deckelt `schutz === "kunde"` noch.
Mit diesem Schlüssel AN wäre der Zwilling **strenger** als der Motor (« Simulieren » zeigt kunde auf 1, der Motor geht
auf 3). Vorgeschlagene Zeile für den Integrator (A13 / A1), nicht in diesem Los geschrieben:
`|| (schutz === "kunde" && !kundeFrei)` mit `kundeFrei = verlauf.geld_stufe1.kunde_frei === true`.

## Kontrolle nach dem Einschalten (erst nach Entscheidung und Zwillings-Zeile)
```sql
update public.app_config set value = value || '{"netz:kunde_stufe3_1204":"an"}'::jsonb where key = 'read_from';
-- ein kunde-Schritt ohne Geld steigt, ein Geld-Schritt nicht
select public.netz_motor_stufe('weitergeben', 'nachtrag', 1, null, false) ->> 'stufe',
       public.netz_motor_stufe('erinnern', 'mietmaterial', 2, null, false) ->> 'stufe';
```

## Rückweg
Schlüssel AUS (sofort T0 von gestern); ganz zurück: Inverse (55000 unter dem Schlüssel; nach dem Inversen von
20261204200320; vor dem Inversen von T0). Stellt beide Körper von 200000 wieder her, entfernt vier Funktionen.

## Bancs
`src/lib/zwilling/__tests__/netz-paie-schritt-1204-pglite.test.js` ③ (T0 AN, kunde AUS = T0 md5; kunde AN: nur
Steigerungen, nur von ≤ 1, nie eine Geld-Klasse; Geld-Wörter), ⑤ Rechte, ⑥ Inverse.

## Fragen an die Eigentümerin
1. Ist « kunde » ohne Geld (Nachtrag, Angebot, LN, Kundenkontakt) frei (Stufe 3) — oder bleibt alles Kundenbezogene ≤ 1
   wie unter T0?
