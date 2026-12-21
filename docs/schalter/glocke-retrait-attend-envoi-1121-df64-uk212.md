# Runbook · Schalter `glocke:retrait_attend_envoi_1121` — Nachzug auf Durchführung (n°64) und unterkunft/glockenReihe.js (n°212)

21.11.2026, M8.material (Nacht 20→21.11, Folge von n°15 ; Vorbild 1dfa15db15 und 803f8c3c3f). Nur Client, keine Migration, kein Recht geändert. Standard AUS. Dieselbe Kennung wie das Los 803f8c3c3f (Unterkunft-Repository) : EIN Schalter für alle Glocken-Warteschlangen.

Befund : Die Warteschlangen halten einen Aufruf nur 4 s. Ein LANGSAMES Senden (> 4 s) lässt den Rückzug derselben Kennung vorbei ; der Rückzug findet nichts, dann schreibt das Senden die Glocke — sie bleibt für einen erledigten Fall.

Gemeinsamer Code : `src/lib/glockeUnterwegs.js` — `glockenUnterwegs(wo)` liefert pro Warteschlange `unterwegsMerken`, `nachUnterwegs`, `nachlaufZurueckziehen` (GLOCKE_NACHLAUF_MS = 60 s). Datei auf beiden Zweigen byte-gleich.

- Durchführung (Zweig m8/nuit-retrait-attend-envoi-df64-1121, Basis e195a4b21d) : `durchfuehrung/repository.js` 4+/4−, Ersetzungen in bestehenden Zeilen (53 Senden, 65 und 73 Rückzüge, 75 Import) — keine Zeile verschoben. Bank `src/__tests__/m8-nuit-1121/df64-retrait-attend-envoi.test.js`.
- glockenReihe (Zweig m8/nuit-retrait-attend-envoi-uk212-1121, Basis c4b129b563) : siehe Bank `src/__tests__/m8-nuit-1121/uk212-retrait-attend-envoi.test.js`.

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : nichts wird notiert, der Rückzug geht sofort — wie heute.
- EIN (`"an"`) : jedes Senden der Warteschlange wird pro Kennung notiert, solange es unterwegs ist ; ein Rückzug dieser Kennung wartet auf dessen Ende (höchstens 60 s). Die Warteschlange behält ihre 4 s ; die Geste wartet nie.

## Grenzen
- Ein Senden, das länger als 60 s braucht, kann die Glocke noch hinterlassen.
- Ein stummes Senden verzögert unter EIN den Rückzug derselben Kennung um bis zu 60 s (im Hintergrund).

## Einschalten
```sql
update public.app_config set value = value || '{"glocke:retrait_attend_envoi_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen. Nichts ist zu reparieren.
