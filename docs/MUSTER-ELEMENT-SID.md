# Muster · stabile Kennung `sid` für Listen-Elemente (Lot C, 11.11.2026)

**Problem.** Eine Liste, deren Elemente der Client über die Stelle (Index) oder über eine
ausgerechnete Kennung erkennt (höchste + 1, Länge + 1, `Date.now()`): zwei Geräte legen gleichzeitig
an und rechnen dieselbe `id` aus. Beim Zusammenführen (Warteschlange offline, `dreiWege` /
`zeilenVereinigen` in `src/lib/storage.js`) galt das als EIN Element, eines ging verloren.

**Regel.** `src/lib/elementSid.js`:

| Geste | Aufruf |
|---|---|
| Geburt | `sid: neueElementSid()` am neuen Element (einmal, nie wieder geändert) |
| technische `id` (nicht angezeigt) | `neueTechnischeId("<präfix>")` statt `"<präfix>" + Date.now()` |
| Finden / Ändern | `elementFinden`, `elementErsetzen`, `gleichesElement` — `sid` zuerst, sonst die alte `id` |
| logisch Entfernen | `elementLogischEntfernen` (Marke `geloeschtAm`), Leser filtern mit `istLogischEntfernt` |

- `sid` beginnt mit `e1-`. Die Schicht-Kennung (`s1-` / `s0-`, `src/lib/schichtId.js`) steht an
  vielen Elementen ebenfalls im Feld `sid`; nur `e1-` ist die Kennung des Elements selbst.
- **Alte Daten werden nicht umgeschrieben.** Ein Element ohne `sid` wird über seine `id` gefunden
  und zusammengeführt wie bisher. Ein Normalisierer muss die `sid` durchreichen
  (`...(istElementSid(x.sid) ? { sid: x.sid } : {})`), sonst fällt sie bei der ersten Änderung weg
  (dann gilt wieder die alte `id`; nichts geht verloren).
- **Zwei Geburten, dieselbe ausgerechnete `id`:** beim Zusammenführen bleiben beide. Das Element, das
  der Server noch nicht trägt, bekommt die abgeleitete `id` `<id>~<8 Zeichen der sid>`; so bleibt
  jede Suche über `id` eindeutig, und die Zeilen-Tür (`kv_zeilen`, Kennung `id`) bleibt nutzbar.
- **Nicht verwenden**, wenn die ausgerechnete `id` ABSICHTLICH gleich ist (Idempotenz): Dossier je
  Fakt (`dossierIdFuer`), Glocken-Kennungen, `clientRequestId`. Dort ist „dieselbe `id`“ dasselbe Element.
- Eine **laufende Nummer** (K-…, N-…, Rechnungsnummer) ist keine Kennung: zwei gleichzeitige
  Geburten bekommen weiter dieselbe Nummer oder einen Refus. Das löst nur eine Server-Sequenz
  (Inventar B6, Frage 7).

Bänke: `src/__tests__/lot-c-sid-1111/`.
