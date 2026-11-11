// ============================================================
//  REV-RECHTE-1111 · « Alle Rechte » : die Suche findet, was der Schirm ZEIGT.
//  Fehler : die Liste zeigt tt(label) (übersetzt), die Suche verglich nur den
//  deutschen Wortlaut. Auf Französisch fand « Menu » nichts, obwohl jede Zeile
//  « Menu : … » hieß. Soll : beide Wortlaute zählen.
// ============================================================
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

vi.mock("react", async (orig) => (await import("../mod-rechte-1111/spiel.js")).reactSpiel(await orig()));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => (await import("../mod-rechte-1111/spiel.js")).josanWahlSpiel());

const { default: RechteMatrix } = await import("../../modules/rechte/RechteMatrix.jsx");
const { rechteKatalog } = await import("../../lib/rechteKatalog.js");
const { rendern, neuesSpiel } = await import("../mod-rechte-1111/spiel.js");
const { welt, leeren } = await import("./welt.js");

const R = "teamleiter";
let server;
const tt = (s) => (typeof s === "string" ? s.replace(/^Menü: /, "Menu : ") : s);
const spiel = (suche) => {
  let k = rendern(RechteMatrix, { supabase: server.supabase, rolleStart: R, c15Scharf: [], tt });
  if (suche !== undefined) { k.find((x) => x.type === "input" && x.props.type === "search").props.onChange({ target: { value: suche } }); k = rendern(RechteMatrix, { supabase: server.supabase, rolleStart: R, c15Scharf: [], tt }); }
  return k.filter((x) => x.type === "input" && x.props.type === "checkbox" && String(x.props["data-anker"] || "").startsWith("recht."));
};

beforeAll(leeren); afterAll(leeren);
beforeEach(async () => { neuesSpiel(); server = await welt(); });

describe("REV-RECHTE-1111 · Suche im übersetzten Wortlaut", () => {
  it("« Menu : » (übersetzt) findet jedes Menü-Recht", () => {
    const menues = rechteKatalog().filter((e) => e.art === "ansicht").length;
    expect(menues).toBeGreaterThan(3);
    expect(spiel("Menu :")).toHaveLength(menues);
  });
  it("der deutsche Wortlaut und der Schlüssel finden weiter", () => {
    expect(spiel("Menü:").length).toBeGreaterThan(3);
    expect(spiel("rechte.write")).toHaveLength(1);
  });
});
