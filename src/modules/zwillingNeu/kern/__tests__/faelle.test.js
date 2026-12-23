// Les cas calculés hors du Planspiel : gardés d'abord, recalculés ensuite, jamais un faux 0. Le moteur est le vrai dauerlauf sur de petits Teile inventés.
import { describe, it, expect, beforeEach } from "vitest";
import { ALT_MS, ZIEL, berechnetNeu, teileLaden, teileNamen, vergessen } from "../faelle.js";
import { alleTeile, ordnen } from "../../../planspielFassung/direkt/lauf.js";
import { dauerlaufNeu } from "../../../planspielFassung/direkt/dauerlauf.js";
import { kontextNeu } from "../../../planspielFassung/direkt/kontext.js";

const J = Date.parse("2030-01-09T09:00:00Z"), warte = async (f, ms = 2000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error("zu spät"); await new Promise((r) => setTimeout(r, 5)); } };
const teil = (name, w, tab, fn) => ({ name, braucht: [], liefert: [w], tabellen: tab, rechne: async () => ({ [w]: fn() }) });
let n = 0, kaputt = false;
const welt = (o = {}) => { let D = null; const B = berechnetNeu({ wer: "k|chefin", ruhe: (f) => { f(); }, jetzt: () => J, laden: async () => ({ teile: [teil("faelle", "FAELLE", ["schichten"], () => { if (kaputt) throw new Error("weg"); return { faelle: [], nr: ++n }; }), teil("dran", "DRAN", ["x"], () => ({ vorgaenge: [] }))] }),
  lauf: (x) => (D = dauerlaufNeu({ ...x, ruheMs: 0, wiederMs: [], zeuge: null, kontext: (alt) => kontextNeu({ jetzt: J + n, profil: "chefin", alt }) })), ...o }); return { B, D: () => D }; };
beforeEach(() => { vergessen(); n = 0; kaputt = false; });

describe("welche Teile", () => {
  it("genau die, die FAELLE und DRAN brauchen, keiner fehlt und keiner ist zu viel", async () => {
    const { teile } = await alleTeile(), { von } = ordnen(teile), da = new Set(), geh = (w) => { const t = von.get(w); if (!t || da.has(t.name)) return; da.add(t.name); for (const b of [...t.braucht, ...(t.gern || [])]) geh(b); };
    for (const z of ZIEL) geh(z); expect((await teileLaden()).teile.map((t) => t.name).sort()).toEqual([...da].sort()); expect(teileNamen().length).toBe(da.size);
  }, 60000);
});
describe("die Reihenfolge", () => {
  it("zuerst das Aufgehobene mit seiner Uhrzeit, dann die Rechnung, die aufgehoben wird", async () => {
    const weg = []; let los; const alt = { FAELLE: { faelle: [1] }, DRAN: {}, gelesen: J - 6e5 }, { B } = welt({ ruhe: (f) => { los = f; }, ablage: { holen: async () => alt, ablegen: (x) => weg.push(x) } });
    expect(B.stand()).toMatchObject({ FAELLE: null, rechnet: true }); await warte(() => B.stand().gelesen); expect(B.stand()).toMatchObject({ gelesen: J - 6e5, frisch: false, rechnet: true });
    los(); await warte(() => B.stand().frisch); expect(B.stand().gelesen).toBe(J); await warte(() => weg.length); expect(Object.keys(weg[0]).sort()).toEqual(["DRAN", "FAELLE", "gelesen"]); B.halt();
  });
  it("älter als ein Tag, oder kaputt aufgehoben: nichts gezeigt", async () => { for (const x of [{ FAELLE: {}, DRAN: {}, gelesen: J - ALT_MS }, { FAELLE: {} }, null]) { const { B } = welt({ ruhe: () => {}, ablage: { holen: async () => x } }); await new Promise((r) => setTimeout(r, 10)); expect(B.stand().FAELLE).toBe(null); B.halt(); } });
  it("fällt die Rechnung aus: der alte Wert bleibt mit seiner alten Uhrzeit ; ohne alten Wert null, und es wird nicht aufgehoben", async () => {
    const a = welt(); await warte(() => a.B.stand().frisch); kaputt = true; a.D().geaendert(["schichten"]); await warte(() => !a.B.stand().frisch); expect(a.B.stand()).toMatchObject({ gelesen: J, FAELLE: { nr: 1 } }); a.B.halt();
    vergessen(); const weg = [], b = welt({ ablage: { holen: async () => null, ablegen: (x) => weg.push(x) } }); await warte(() => !b.B.stand().rechnet); expect(b.B.stand().FAELLE).toBe(null); expect(b.B.stand().DRAN).toBeTruthy(); expect(weg).toEqual([]); b.B.halt();
  });
  it("der nächste Bildschirm hat es sofort ; ein anderes Konto nie", async () => {
    const a = welt(); await warte(() => a.B.stand().frisch); a.B.halt(); const b = welt({ ruhe: () => {} }); expect(b.B.stand()).toMatchObject({ FAELLE: { nr: 1 }, frisch: false }); b.B.halt(); const c = welt({ wer: "k2|chefin", ruhe: () => {} }); expect(c.B.stand().FAELLE).toBe(null); c.B.halt();
  });
  it("eine Änderung in der App kommt an ; nach dem Schließen rechnet nichts mehr", async () => {
    let wecken, zu = 0; const a = welt({ horcher: (o) => { wecken = o.wecken; expect(o.tabellen).toContain("schichten"); return { stop: () => { zu++; } }; } }); await warte(() => a.B.stand().frisch);
    wecken(new Set(["schichten"])); await warte(() => a.B.stand().FAELLE.nr === 2); a.B.halt(); expect(zu).toBe(1); wecken(new Set(["schichten"])); await new Promise((r) => setTimeout(r, 30)); expect(n).toBe(2);
  });
});
