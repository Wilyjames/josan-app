// ============================================================
//  MOD-RECHTE-1111 · ③ « Alle Rechte » : der Name der Haken.
//
//  Fehler : der Haken hatte keinen Namen (kein <label>, kein aria-label) :
//  ein Vorleser sagte 192-mal nur « Kontrollkästchen ». Das Suchfeld hatte
//  nur einen Platzhalter. Soll : der Haken heißt wie sein Recht.
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

vi.mock("react", async (orig) => (await import("./spiel.js")).reactSpiel(await orig()));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => (await import("./spiel.js")).josanWahlSpiel());

const { default: RechteMatrix } = await import("../../modules/rechte/RechteMatrix.jsx");
const { setRechteZeilen, setRechteKatalog } = await import("../../lib/rechteSpeicher.js");
const { rechteKatalog } = await import("../../lib/rechteKatalog.js");
const { rendern, neuesSpiel } = await import("./spiel.js");

const R = "teamleiter";
const spiel = () => rendern(RechteMatrix, { supabase: null, rolleStart: R, c15Scharf: [] });
const haken = (k) => k.filter((x) => x.type === "input" && x.props.type === "checkbox" && String(x.props["data-anker"] || "").startsWith("recht."));

beforeAll(() => { setRechteZeilen([]); setRechteKatalog(null); });
beforeEach(() => neuesSpiel());
afterAll(() => { setRechteZeilen([]); setRechteKatalog(null); });

describe("MOD-RECHTE-1111 ③ jeder Haken trägt den Namen seines Rechts", () => {
  it("aria-label = Bezeichnung des Rechts, für jeden Haken", () => {
    const k = spiel();
    const label = new Map(rechteKatalog().map((e) => [e.recht, e.label]));
    expect(haken(k).length).toBe(rechteKatalog().length);
    for (const h of haken(k)) {
      const recht = h.props["data-anker"].slice(6, -(R.length + 1));
      expect(h.props["aria-label"], recht).toBe(label.get(recht));
    }
  });
  it("das Suchfeld hat einen Namen (nicht nur einen Platzhalter)", () => {
    const feld = spiel().find((x) => x.type === "input" && x.props.type === "search");
    expect(feld.props["aria-label"]).toBeTruthy();
  });
});
