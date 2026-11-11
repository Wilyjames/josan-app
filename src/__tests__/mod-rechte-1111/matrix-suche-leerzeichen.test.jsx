// ============================================================
//  MOD-RECHTE-1111 · ② « Alle Rechte » : die Suche.
//
//  Fehler : die Suche nahm das Wort MIT seinem Leerzeichen. Die Tastatur
//  des Telefons hängt nach einem Wortvorschlag ein Leerzeichen an :
//  « schreiben.plan␣ » fand nichts, « Lohn␣ » fand 4 statt 17 Rechte (jeder
//  Treffer, in dem das Wort am Ende oder vor einem Satzzeichen steht, fiel
//  weg). Nur Leerzeichen (« ␣␣␣ ») leerte die ganze Liste.
//  Soll : Leerzeichen am Rand zählen nicht.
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
const rechte = (k) => haken(k).map((x) => x.props["data-anker"].slice(6, -(R.length + 1)));
const suchen = (wort) => { spiel().find((x) => x.type === "input" && x.props.type === "search").props.onChange({ target: { value: wort } }); return spiel(); };

beforeAll(() => { setRechteZeilen([]); setRechteKatalog(null); });
beforeEach(() => neuesSpiel());
afterAll(() => { setRechteZeilen([]); setRechteKatalog(null); });

describe("MOD-RECHTE-1111 ② die Suche zählt Leerzeichen am Rand nicht", () => {
  const recht = rechteKatalog().find((e) => e.art === "lesen" || e.art === "schreiben").recht;
  it("der Name eines Rechts mit angehängtem Leerzeichen findet dieses Recht", () => {
    expect(rechte(suchen(recht)), "ohne Leerzeichen").toContain(recht);
    expect(rechte(suchen(recht + " ")), "mit Leerzeichen danach").toEqual(rechte(suchen(recht)));
    expect(rechte(suchen("  " + recht)), "mit Leerzeichen davor").toEqual(rechte(suchen(recht)));
  });
  it("ein Wort mit Leerzeichen danach findet dieselben Rechte wie ohne", () => {
    for (const wort of ["Rechte", "Lohn", "ändern"]) {
      const ohne = rechte(suchen(wort));
      expect(ohne.length, wort).toBeGreaterThan(0);
      expect(rechte(suchen(wort + " ")), wort + "␣").toEqual(ohne);
    }
  });
  it("nur Leerzeichen ist keine Suche : die Gruppen bleiben zu wie ohne Eingabe", () => {
    const zu = (k) => k.filter((x) => x.type === "details").map((x) => !!x.props.open);
    const leer = zu(spiel());
    expect(leer.some(Boolean)).toBe(false);
    expect(zu(suchen("   "))).toEqual(leer);
  });
  it("die Suche in der Mitte bleibt genau (zwei Wörter mit Leerzeichen dazwischen)", () => {
    const e = rechteKatalog().find((x) => /\S \S/.test(x.label));
    expect(rechte(suchen(" " + e.label + " "))).toContain(e.recht);
    expect(rechte(suchen("zzz qqq"))).toEqual([]);
  });
});
