# Runbook · Schalter `glocke:retrait_attend_envoi_1121` — Unterkunft : der Rückzug einer Glocke wartet auf das noch laufende Senden derselben Kennung

21.11.2026, M8.material (Nacht 20→21.11, Folge von n°15 — Hinweis CTRL 9wal, Punkt 2 ; Vorbild 1dfa15db15, Fahrgemeinschaft). Nur Client, keine Migration, kein Recht geändert. Standard AUS.

Befund : Die Glocken-Warteschlange von Unterkunft (repository.js, n°158) hält einen Aufruf nur UK_GLOCKE_FRIST_MS (4 s). Ein LANGSAMES Senden (> 4 s) einer Kennung lässt deshalb den Rückzug DERSELBEN Kennung vorbei : der Rückzug kommt vor dem Senden beim Server an, findet nichts, dann schreibt das Senden die Glocke — sie bleibt für einen erledigten Fall (Bank : « Kapazität überschritten » nach dem `beenden`).

Bestand der Warteschlangen auf 726322de76 : fahrgemeinschaft (schon korrigiert, 1dfa15db15) ; QM-Freigabe und Statistik-Befunde (kein Rückzug ihrer Kennungen — kein Rennen) ; Unterkunft (dieses Los). Außerhalb von 726322 : durchfuehrung (n°64, m8/nuit-durch-1-1121) und unterkunft/glockenReihe.js (n°158 Rest) — nachzuziehen, wenn sie aufsteigen.

Code : `src/lib/glockeUnterwegs.js` (`RUECKZUG_WARTET_SCHALTER`, `rueckzugWartetAn`, `glockenUnterwegs`, GLOCKE_NACHLAUF_MS = 60 s) ; pour Unterkunft, UNE instance pour la file unique du module : `src/modules/unterkunft/glockenReihe.js` (`unterwegsMerken`, `nachUnterwegs`, `nachlaufZurueckziehen`). Recalage v8f (21.11) : le module `unterkunft/glockenUnterwegs.js` du lot 803f8c3c3f est remplacé par cette mécanique (uk n°212) ; voir aussi `glocke-retrait-attend-envoi-1121-df64-uk212.md`.
- `repository.js` 8+/8− (Ersetzungen am Ende bestehender Zeilen, keine Zeile verschoben — die Datei wird nach Zeilennummer zitiert) : Import l.36 ; Senden l.1025, l.1027 ; Rückzüge l.1089, 1151, 1239, 1250, 2684.
- `bettGlocke.js` 2+/2− und `aufenthaltEntfernen.js` 2+/2− : Rückzüge, die IN der Geste laufen.
Bank : `src/__tests__/m8-nuit-1121/uk-retrait-attend-envoi.test.js`.

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : nichts wird notiert, der Rückzug geht sofort — wie heute.
- EIN (`"an"`) :
  - Jedes Senden der Warteschlange wird pro Kennung notiert, solange es unterwegs ist.
  - Ein Rückzug dieser Kennung in der Warteschlange wartet auf dessen Ende (höchstens 60 s : ein stummes Senden hält ihn nicht ewig). Die Warteschlange behält ihre 4 s : Reihenfolge und Takt der ANDEREN Glocken ändern sich nicht.
  - Rückzüge in der Geste (bettGlocke, aufenthaltEntfernen) bleiben, wie sie sind ; ist ein Senden derselben Kennung unterwegs, geht nach dessen Ende ein zweiter Rückzug im HINTERGRUND. Die Geste wartet nie.

## Grenzen
- Ein Senden, das länger als 60 s braucht, kann die Glocke noch hinterlassen (wie vor dem Los, nur viel seltener).
- Die zwei Warteschlangen außerhalb von 726322 sind nicht in diesem Los.

## Einschalten
```sql
update public.app_config set value = value || '{"glocke:retrait_attend_envoi_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen. Nichts ist zu reparieren.
