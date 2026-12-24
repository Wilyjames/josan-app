// P1 (24.12.2026) — PROJEKTIERUNG → WOCHENPLAN : « angelegt » erst nach der Antwort des Servers, und genau ein Wort je Geste. ERFUNDENE DATEN.
// Echte Datei des Plans (schreibFile), echte Bestätigungstür ; nur der Server ist nachgebaut.
import { describe, it, expect, vi, beforeEach } from "vitest";
let schlange = [];
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), ausstehendeSchreibungen: () => schlange }));
import { schreibFile } from "../../../lib/schreibfile.js";
import { planSchreibGemeldet } from "../../assistent/planBestaetigt.js";
import { WARTET_TEXT } from "../../../lib/ehrlicheRueckmeldung.js";
import { mitAntwort, nachAntwort } from "../wochenplanAntwort1224.js";

const WOCHEN = [{ tag: "2026-03-09", blocks: [] }, { tag: "2026-03-16", blocks: [] }];
function haus(antwort) {
  const gesagt = [], dann = []; let los; const tor = new Promise((r) => { los = r; });
  const datei = schreibFile({ verzoegerung: 1, schreiben: async (tag, w) => { await tor; const r = await antwort(tag, w); planSchreibGemeldet(tag, null, r); return r; }, aufFehler: (e, k) => planSchreibGemeldet(k, e, null) });
  const roh = (woche, m) => { const w = typeof woche === "number" ? WOCHEN[woche] : WOCHEN.find((x) => x.tag === woche); m(w); datei.plane(w.tag, w); };
  return { gesagt, dann, los, tuer: mitAntwort(roh, (t) => datei.fertig(t), WOCHEN), toast: (t, a) => gesagt.push([t, a]) };
}
const geste = (h) => { h.tuer("2026-03-09", () => {}); h.tuer(1, () => {}); return nachAntwort(h.tuer, { toast: h.toast, text: "2 Schichten angelegt", dann: (a) => h.dann.push(a) }); };
beforeEach(() => { schlange = []; });

describe("ein Wort, nach dem Server", () => {
  it("vor der Antwort kein Wort; danach genau eines", async () => {
    const h = haus(async () => ({ gespeichert: true })); const p = geste(h);
    await new Promise((r) => setTimeout(r, 30)); expect(h.gesagt).toEqual([]); expect(h.dann).toEqual([]);
    h.los(); expect(await p).toBe("ok"); expect(h.gesagt).toEqual([["2 Schichten angelegt", undefined]]); expect(h.dann).toEqual(["ok"]);
  });
  it("ohne Netz: die Woche wartet auf dem Gerät → Wartesatz", async () => {
    const h = haus(async () => ({ gespeichert: true })); schlange = [{ key: "plan:week:2026-03-16" }]; h.los();
    expect(await geste(h)).toBe("wartet"); expect(h.gesagt).toEqual([[WARTET_TEXT, "warn"]]);
  });
  it("der Server lehnt eine der zwei Wochen ab: kein « angelegt »; die Plandatei hat es schon gesagt", async () => {
    const h = haus(async (tag) => { if (tag === "2026-03-16") throw Object.assign(new Error("nein"), { code: "42501" }); return { gespeichert: true }; }); h.los();
    expect(await geste(h)).toBe("nein"); expect(h.gesagt).toEqual([]); expect(h.dann).toEqual(["nein"]);
  });
  it("Antwort verloren: « nicht bestätigt », nie « angelegt »", async () => {
    const h = haus(async () => { throw new TypeError("Failed to fetch"); }); h.los();
    expect(await geste(h)).toBe("nein"); expect(h.gesagt).toHaveLength(1); expect(h.gesagt[0][0]).toMatch(/nicht bestätigt/); expect(h.gesagt[0][1]).toBe("err");
  });
  it("Schirm ohne Haus: wie bisher, sofort", () => {
    const g = []; expect(nachAntwort(() => {}, { toast: (t) => g.push(t), text: "a" })).toBe("ok"); expect(g).toEqual(["a"]);
  });
});
