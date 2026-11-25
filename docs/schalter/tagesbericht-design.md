# tagesbericht:design

**Schlüssel:** `app_config.read_from["tagesbericht:design"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser (nur Client):** `src/modules/tagesbericht/schalter.js` (`tagesberichtDesignAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:design")`, unter try/catch → sonst falsch). Gelesen von `components/TagesberichteTeam.jsx` (`nachDesign`).
**Server:** keiner. Keine Migration, keine RPC, kein Recht, keine Ansicht, kein Menüeintrag.
**Eintrag in `ETAT-CIBLE.json`:** keiner (nur Client) — Vermerk in `docs/schalter/ETAT-CIBLE.md`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in keiner Migration und in keinem Seed → **AUS**.
- **Einschaltwert `"an"`** — nach der Durchsicht k97p und dem Bildschirm-Banc (390 / 360 / 1500 px, hell und dunkel).

## Warum

Design-Entscheidungen TB.2 (Bus `travail/TB.2/design/DECISIONS.md`), nach der Produktion der Stufen 1 und 2 (Ordnung der Eigentümerin: erst die Produktion, dann das Design). Ein eigener Schalter, damit das Design ohne Deploy ein- und ausgeschaltet werden kann.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- „Tagesberichte · Team“ wie gestern: dieselben Reiter in derselben Reihenfolge, „Vorschläge“ heißt weiter „Vorschläge“, die Bande bekommt dieselben Bereiche (Banc `design-reiter.test.jsx` ①).

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Entscheidung 4 — Reihenfolge der Reiter** (Reiter und Pastillen der Bande): Cockpit · Kalender · Lesen · Vertretung · Aufträge · Abläufe · Ziele · Stand · Lernen · Stamm. Nur die eingeschalteten Reiter erscheinen (jede Stufe behält ihren eigenen Schlüssel); der Stamm steht zuletzt.
- **Entscheidung 4/9 — „Lernen“:** der Reiter von G3 heißt „Lernen“ statt „Vorschläge“ (kein Doppelsinn mit dem „Vorschlag aus dem Cockpit“). Die Kennung `vorschlaege` bleibt (Sprungziele, Banc).
- Die Liste bleibt von Render zu Render dasselbe Objekt (die Bande malt nicht umsonst neu).

## Rückweg

`read_from["tagesbericht:design"] = "aus"` (oder entfernen): sofort die Ansicht von gestern; nichts wird gespeichert.
