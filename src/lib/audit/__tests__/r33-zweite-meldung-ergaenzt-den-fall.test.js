// ============================================================
//  R3.3 · 27.10.2026 — Inhaber-Entscheid (Etappe 2, Punkt 5): eine zweite
//  gleiche Mitarbeiter-Meldung ergänzt den offenen Fall statt verworfen zu
//  werden.
//
//  Vorher: meldete ein zweiter Mitarbeiter denselben Titel zur selben
//  Baustelle, solange das Dossier offen war, lehnte `erfassen` mit
//  „schon_erfasst“ ab. Seine Beschreibung und sein Datum gingen verloren, und
//  er sah den Fall nicht (der Mitarbeiter sieht nur, was er selbst meldete).
//  Jetzt hängt seine Beschreibung (mit Datum und Melder) als Ergänzung am
//  bestehenden Fall, und er sieht ihn. Ein doppelter Klick derselben Person
//  ergänzt nichts doppelt; Kontrollen und andere Herkünfte bleiben beim Nein.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as NK, nkSichtbarFuer } from "../nichtkonformitaeten.js";

const ZIEL = { art: "baustelle", id: "Musterstadt Hbf", bezeichnung: "Musterstadt Hbf" };
const melde = (name, beschreibung, jetzt) => {
  setVerlaufAkteur({ name, drole: "mitarbeiter" });
  return NK.erfassen({ herkunft: "meldung", ziel: ZIEL, titel: "Absperrung fehlt",
    beschreibung, von: name, drole: "mitarbeiter", jetzt });
};

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("R3.3 · zweite gleiche Meldung", () => {
  it("die zweite Meldung ergänzt den Fall, und der zweite Melder sieht ihn", async () => {
    const a = await melde("Adel Muster", "Gleis 3 offen\nVorfall am 2026-10-20", "2026-10-20T07:00:00.000Z");
    expect(a.refus).toBeUndefined();
    const b = await melde("Bert Beispiel", "Auch Gleis 4\nVorfall am 2026-10-21", "2026-10-21T07:00:00.000Z");
    expect(b.refus, "nicht mehr verworfen").toBeUndefined();
    expect(b.art).toBe("ergaenzt");
    const alle = await NK.liste();
    expect(alle).toHaveLength(1);
    expect(alle[0].ergaenzungen).toEqual([expect.objectContaining({
      von: "Bert Beispiel", am: "2026-10-21T07:00:00.000Z",
      // le registre normalise les blancs (clean), comme pour la description d origine
      beschreibung: "Auch Gleis 4 Vorfall am 2026-10-21" })]);
    expect(nkSichtbarFuer(alle, { drole: "mitarbeiter", person: "Bert Beispiel" }).map((n) => n.id))
      .toEqual([alle[0].id]);
  });

  it("derselbe Melder zweimal mit demselben Text ergänzt nichts doppelt", async () => {
    await melde("Adel Muster", "Gleis 3 offen", "2026-10-20T07:00:00.000Z");
    await melde("Bert Beispiel", "Auch Gleis 4", "2026-10-21T07:00:00.000Z");
    await melde("Bert Beispiel", "Auch Gleis 4", "2026-10-21T07:00:05.000Z");
    expect((await NK.liste())[0].ergaenzungen).toHaveLength(1);
  });

  it("eine Kontrolle mit demselben Titel bleibt beim Nein", async () => {
    setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
    const k = { herkunft: "kontrolle", herkunftRef: "KON-1", ziel: ZIEL, titel: "Absperrung fehlt" };
    await NK.erfassen(k);
    expect((await NK.erfassen(k)).refus.code).toBe("schon_erfasst");
  });
});
