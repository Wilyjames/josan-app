// S1 · die Beispiele unter dem Feld nennen, was dieses Profil wirklich im Plan hat ; Schlüssel AUS : die alten Sätze. Erfundene Namen.
import { describe, it, expect, vi } from "vitest";
const an = vi.hoisted(() => ({ wert: true }));
vi.mock("../../../lib/assistent/wissen/fragen/schalter.js", async (o) => ({ ...(await o()), fragenAn: () => an.wert }));
import { beispielSatz } from "../platzhalter.js";
import { FRAGEN, frageStellen } from "../../../lib/assistent/faktenraum.js";
import { welt } from "../../../lib/assistent/wissen/fragen/__tests__/welt.js";

describe("Beispiele aus dem Plan", () => {
  it("AN : Tag, Baustelle und Person stehen im Plan", () => {
    an.wert = true; const w = welt();
    expect(beispielSatz("tageslage", w)).toBe("Wer arbeitet am 16. Dezember?"); expect(beispielSatz("wer_kann", () => w)).toBe("Wer kann am 16. Dezember von 6 bis 14 Uhr in Bahnhof Muster die SA machen?");
    expect(beispielSatz("ln_vorbereiten", w)).toBe("Bereite den LN der KW 51 für Bahnhof Muster vor"); expect(beispielSatz("simulation", w)).toBe("Was wäre wenn Max Muster ausfällt?"); expect(beispielSatz("vergleich", w)).toBe("Vergleiche Dezember mit November");
    for (const i of ["tageslage", "wer_kann", "ln_vorbereiten", "simulation", "vergleich"]) expect(frageStellen(beispielSatz(i, w), { drole: "chefin", person: { name: "Muster" } }, w).frage, i).toBe(i);
  });
  it("AN, ohne Plan : kein erfundener Name", () => { an.wert = true; for (const i of Object.keys(FRAGEN)) for (const w of [null, () => { throw new Error("x"); }, { data: { weeks: [] } }]) expect(beispielSatz(i, w)).not.toMatch(/Muster|2\. Oktober|KW 40/); });
  it("AUS : der Satz von gestern", () => { an.wert = false; for (const i of Object.keys(FRAGEN)) expect(beispielSatz(i, welt())).toBe(FRAGEN[i].beispiel); });
});
