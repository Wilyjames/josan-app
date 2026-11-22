# josan:plan_bestaetigt_1122

**Wo:** `app_config.read_from["josan:plan_bestaetigt_1122"]` — nur der Wert `"an"` schaltet ein. Standard: **AUS**.
Nur Client (keine Migration, kein neuer Schreibweg) — daher kein Eintrag in ETAT-CIBLE.json.

## Was der Schalter ändert (n°1021, 22.11.2026)

**Der Fehler:** Nach „Ja" auf einen Plan-Auftrag zeigte Josan „Ausgeführt … durchgeführt" und bot „Rückgängig" an,
obwohl der Server abgelehnt hatte (Plansperre: „… nichts wurde gespeichert") und die Datenbank unverändert war.
Ursache: Die Tür `planSchreiben` schreibt über `updateWeek` auf den Bildschirm und antwortete sofort;
das Speichern läuft 400 ms später über die Schreib-Warteschlange, die Ablehnung kam nur als Toast.

**AN:**

- Die Türen `planSchreiben` und `planZuruecknehmen` warten, bis die Warteschlange die Woche geschrieben hat, und lesen das Ergebnis.
- **Bestätigt** (geschrieben, oder Server ist schon identisch) → „durchgeführt", Verlauf `schicht_zugewiesen`, „Rückgängig" wird angeboten — wie bisher.
- **Server lehnt ab** (Plansperre, 409, 42501, jeder Fehler) → „nicht durchgeführt" mit dem Satz des Servers auf Deutsch,
  immer mit „nichts wurde gespeichert"; kein „Rückgängig", kein Verlaufseintrag, keine Glocke.
  Die Zelle auf dem Bildschirm wird auf den Stand davor zurückgesetzt (nur wenn sie noch genau unseren Eintrag trägt);
  dieses Zurücksetzen schreibt nichts (der Server ist schon gleich: `unveraendert`).
- **Nichts Sicheres** (kein Schreiben ausgelöst, z. B. Kontingent-Sperre des Bildschirms; Warteschlange antwortet nicht)
  → „Der Server hat das Speichern nicht bestätigt. Bitte den Plan neu laden und prüfen." — nie „durchgeführt".
- **Offline** (die Woche wartet in der Geräte-Warteschlange) → „Keine Verbindung: … sie wartet auf diesem Gerät." Die Zelle bleibt, kein „Rückgängig".

**AUS:** exakt das heutige Verhalten (die Tür antwortet vor dem Server).

## Dateien

- `src/modules/assistent/planBestaetigt.js` (neu) — Schalter, Ergebnis-Merker, Adapter.
- `src/lib/assistent/planTuer.js`, `src/lib/assistent/planZurueck.js` — warten unter dem Schalter.
- `src/legacy/App.jsx` — 7 Zeilen ersetzt (Import, 2 Meldungen der Warteschlange, 4 × `bestaetigung:` an den zwei Assistent-Stellen). 22520 Zeilen.

## Beweise

- `src/__tests__/hf-assistent-ausgefuehrt-1122/ausgefuehrt-nur-bestaetigt-pglite.test.js` — PGlite, alle Migrationen, Plansperre Server EIN,
  echtes Repository + echte Warteschlange + echte Tür + echtes Auftragsbuch. Rot auf der Basis (Commit davor), grün mit dem Fix; ④ pinnt AUS.
- `src/modules/assistent/__tests__/plan-bestaetigt-1021-1122.test.jsx` — Schalter, jedes Ergebnis der Warteschlange, die Karte.

## Einschalten / Ausschalten

```sql
-- EIN
update public.app_config set value = jsonb_set(value, '{josan:plan_bestaetigt_1122}', '"an"') where key = 'read_from';
-- AUS (Rückweg)
update public.app_config set value = value - 'josan:plan_bestaetigt_1122' where key = 'read_from';
```

Wirkt ohne Deploy (die Karte wird alle 5 Minuten neu gelesen).

## Bekannte Grenzen

- Betrifft nur die zwei Plan-Türen des Assistenten. Die Hand-Gesten im Wochenplan melden eine Ablehnung weiter per Toast (unverändert).
- Unter AN antwortet der Auftrag erst nach dem Speichern (etwa 0,5–1 s später als heute).
- Offline-Erkennung über die Geräte-Warteschlange (`plan:week:<tag>`); R9 auf Staging: einmal offline „Plane …" ausführen.
