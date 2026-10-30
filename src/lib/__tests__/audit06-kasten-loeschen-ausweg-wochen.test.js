// ============================================================
//  AUDIT BUSINESS 30.10.2026 · Bereich 06 — Kasten löschen.
//   06-M3 : bricht das Löschen ab, weil ein NACHFOLGENDER Kasten einen LN oder
//           eine Checkliste mit Stand trägt, nennt die Meldung einen Ausweg
//           (Kasten leeren statt löschen), statt nur „nichts gelöscht“.
//   06-M4 : „Baustelle überall löschen“ nennt im Dialog die betroffenen Wochen
//           (auch die Archivwochen außerhalb des Fensters), nicht nur eine Zahl,
//           und „Löschung wird geprüft …“ steht VOR dem Lesen der Archivwochen.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const reihe = vi.hoisted(() => ({ wochen: {} }));
vi.mock("../../data/repositories/planung.js", async (orig) => {
  const echt = await orig();
  const repo = Object.create(echt.planungRepository);
  repo.listWeeks = async () => Object.keys(reihe.wochen);
  repo.writeWeek = async () => {};
  return { ...echt, planungRepository: repo,
    wochenLesen: async (tags) => tags.map((t) => JSON.parse(JSON.stringify(reihe.wochen[t]))) };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom) => {
      if (nom === "baustelle_loeschen_vorschau") return { data: { simulation: true, gesperrt: [], details: {} }, error: null };
      if (nom === "baustelle_lohnmonate_gesperrt") return { data: [], error: null };
      return { data: null, error: null };
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, sSet, setDemo, setGlobalDemo } = await import("../storage.js");
const cascade = await import("../baustelleCascade.js");
const { baustellenLoeschplan, baustellenLoeschplanAlle, baustelleSidecarsLoeschen } = cascade;
const { lnUmnummerierungText } = await import("../../modules/ln/kastenNummern.js");

const W1 = "05.10-11.10.26";   // am Schirm
const W2 = "12.10-18.10.26";   // Archiv, außerhalb des Fensters
const W0 = "28.09-04.10.26";   // Archiv, früher
const ZIEL = "( A06 ) Bahnhof Nord";
const block = (titel) => ({ addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: Array(7).fill(null).map((_, d) => ({ uhrzeit: d === 0 ? "07:00 - 15:00" : "", kunde: "Kunde", anr: "", ln: "", lo: "", re: "", status: "" })),
  pers: [], mat: [] });
const woche = (tag, monday, bloecke) => ({ tag, monday, blocks: bloecke });
const fenster = () => [woche(W1, "2026-10-05T00:00:00.000Z", [block(ZIEL), block("Nachbar"), block(ZIEL)])];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  reihe.wochen = { [W1]: fenster()[0],
    [W2]: woche(W2, "2026-10-12T00:00:00.000Z", [block(ZIEL)]),
    [W0]: woche(W0, "2026-09-28T00:00:00.000Z", [block("Anders"), block(ZIEL)]) };
});

describe("06-M3 · Abbruch wegen späterer LN nennt einen Ausweg", () => {
  it("der Satz nennt „Kasten leeren statt löschen“", () => {
    const satz = lnUmnummerierungText([{ id: "d1", art: "leistungsnachweis", key: `${W1}|1`, neu: `${W1}|0`, bezeichnung: "X" }]);
    expect(satz).toMatch(/Es wurde nichts gelöscht\./);
    expect(satz).toMatch(/Kasten leeren statt löschen/);
    expect(satz).toMatch(/behält seine Nummer/);
  });

  it("die Kaskade bricht mit diesem Ausweg ab, bevor etwas geschrieben wird", async () => {
    setDemo(true);
    const doks = [{ id: "d1", wurzel: "d1", version: 1, vorlage: "LNW-INFRAGO", baustelle: `${W1}|1`, anr: "X-1", zustand: "unterschrieben", entscheidungen: [] }];
    await sSet("state:dokumente", doks);
    const plan = baustellenLoeschplan(fenster(), { weekTag: W1, bi: 0 });
    await expect(baustelleSidecarsLoeschen(plan, { wer: "Test" })).rejects.toThrow(/nichts gelöscht.*Kasten leeren statt löschen/s);
  });
});

describe("06-M4 · der Dialog nennt die betroffenen Wochen", () => {
  it("loeschplanWochen listet jede Woche mit Zahl der Kästen, Archivwochen markiert, nach Datum", async () => {
    expect(typeof cascade.loeschplanWochen).toBe("function");
    const plan = await baustellenLoeschplanAlle(fenster(), { weekTag: W1, bi: 0, baustelle: ZIEL });
    const liste = cascade.loeschplanWochen(plan);
    expect(liste.map((w) => w.tag)).toEqual([W0, W1, W2]);
    expect(liste.map((w) => w.kaesten)).toEqual([1, 2, 1]);
    expect(liste.map((w) => w.archiv)).toEqual([true, false, true]);
    expect(liste[1].label).toMatch(/KW 41/);
  });

  it("loeschplanWochenText ist ein lesbarer Block, ein Kasten im Singular", async () => {
    const plan = await baustellenLoeschplanAlle(fenster(), { weekTag: W1, bi: 0, baustelle: ZIEL });
    const text = cascade.loeschplanWochenText(plan);
    expect(text).toMatch(/^Betroffene Wochen \(3\):/);
    expect(text).toMatch(/KW 41 .*2 Kästen/);
    expect(text).toMatch(/KW 42 .*1 Kasten · Archiv/);
    expect(cascade.loeschplanWochenText({ refs: [] })).toBe("");
  });

  it("App.jsx: der Helfer bei loeschLaeuft prüft sichtbar und hängt die Wochen an den Dialog", () => {
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const h = src.indexOf("const geprueft=async(lade,o)=>{");
    expect(h).toBeGreaterThan(0);
    const helfer = src.slice(h, src.indexOf("\n", h));
    // „wird geprüft …“ steht VOR dem Lesen der Archivwochen
    expect(helfer.indexOf("Löschung wird geprüft …")).toBeGreaterThan(0);
    expect(helfer.indexOf("Löschung wird geprüft …")).toBeLessThan(helfer.indexOf("await lade(data.weeks,o)"));
    expect(helfer).toContain("loeschplanWochenText(p)");
    expect(helfer).toMatch(/p\.zaehlung=/);
    // delB nutzt den Helfer, und der Dialog zeigt `plan.zaehlung`
    const d = src.indexOf("const delB=async(bi,{nurZeile=false}={})=>{");
    const delB = src.slice(d, d + 4000);
    expect(delB).toContain(":await geprueft(baustellenLoeschplanAlle,{weekTag:week.tag,bi,baustelle:originalTitel})");
    const i = delB.indexOf("tt(\"Baustelle wirklich vollständig löschen?\")");
    expect(delB.slice(i, i + 400)).toContain("${plan.zaehlung||\"\"}");
  });
});
