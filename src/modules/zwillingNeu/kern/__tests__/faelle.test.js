// Les cas calculés hors du Planspiel : gardés d'abord, recalculés ensuite, jamais un faux 0. Le moteur est le vrai dauerlauf sur de petits Teile inventés.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { ALT_MS, FRISCH_MS, ZIEL, berechnetGeteilt, berechnetNeu, teileLaden, teileNamen, vergessen } from "../faelle.js";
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
    for (const z of ZIEL) geh(z);
    // die Namen hinter den Nummern im Verlauf: neun Lesungen mehr nur für schönere Sätze des Leitwerks; kein Fall hängt daran, und niemand verlangt sie (nur « gern »)
    expect(teile.some((t) => t.braucht.includes("SACHEN"))).toBe(false); expect(da.delete("verlaufSachen")).toBe(true);
    expect((await teileLaden()).teile.map((t) => t.name).sort()).toEqual([...da].sort()); expect(teileNamen().length).toBe(da.size);
  }, 60000);
});
describe("welche Häuser", () => {
  it("jedes Haus, das ein Fall öffnet, wird gelesen ; Finanzen und Projekte geben nur einen Link", () => {
    const D = "src/modules/planspielFassung/direkt/", t = [...readdirSync(D + "faelle").filter((f) => f.endsWith(".js")).map((f) => D + "faelle/" + f), ...["faelle", "faelle_a", "faelle_b", "faelle_werkzeug", "absage_gemeldet"].map((f) => `${D}teile/${f}.js`)].map((f) => readFileSync(f, "utf8")).join("\n");
    const an = readFileSync("src/modules/zwillingNeu/kern/umfang.js", "utf8"), HAEUSER = JSON.parse(/HAEUSER = Object\.freeze\((\[[^\]]*\])\)/.exec(an)[1]);
    const gebraucht = [...t.matchAll(/(?:hausVon\(K, |haus\(|\bobj\()'([a-z/_]+)'/g), ...t.matchAll(/BAU\.([a-z]+)\b/g)].map((m) => m[1]); expect(new Set(gebraucht).size).toBeGreaterThan(7); for (const h of gebraucht) expect(HAEUSER, h).toContain(h);
    expect([...new Set([...t.matchAll(/linkHaus\(K, '([a-z]+)'/g)].map((m) => m[1]).filter((h) => !HAEUSER.includes(h)))].sort()).toEqual(["finanzen", "projekte"]);
  });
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
describe("nicht öfter als nötig", () => {
  const kurz = () => new Promise((r) => setTimeout(r, 40)), voll = (gelesen) => ({ FAELLE: { faelle: [], nr: 77 }, DRAN: {}, gelesen });
  it("aufgehoben und jünger als fünf Minuten: keine Rechnung, bis sich etwas ändert ; älter: eine Rechnung", async () => {
    let wecken; const horcher = (o) => { wecken = o.wecken; return { stop() {} }; }, a = welt({ horcher, ablage: { holen: async () => voll(J - FRISCH_MS + 60000), ablegen() {} } });
    await warte(() => !a.B.stand().rechnet); await kurz(); expect(n).toBe(0); expect(a.B.stand()).toMatchObject({ FAELLE: { nr: 77 }, gelesen: J - FRISCH_MS + 60000, frisch: true });
    wecken(new Set(["schichten"])); await warte(() => a.B.stand().FAELLE.nr === 1); a.B.halt();
    vergessen(); n = 0; const b = welt({ ablage: { holen: async () => voll(J - FRISCH_MS), ablegen() {} } }); await warte(() => b.B.stand().frisch); expect(n).toBe(1); b.B.halt();
  });
  it("eine Entscheidung nach der Lesung: sofort eine neue Rechnung, auch vor fünf Minuten ; dieselbe Entscheidung nie zweimal, eine ältere nie", async () => {
    const a = welt({ ablage: { holen: async () => voll(J - 60000), ablegen() {} } }); await warte(() => !a.B.stand().rechnet); a.B.nach(J - 90000); await kurz(); expect(n).toBe(0);
    a.B.nach(J - 30000); await warte(() => a.B.stand().FAELLE.nr === 1); a.B.nach(J - 30000); await kurz(); expect(n).toBe(1); a.B.nach(J + 9e5); await warte(() => n === 2); a.B.nach(J + 9e5); await kurz(); expect(n).toBe(2); a.B.halt();
  });
  it("verdeckter Bildschirm: nichts rechnet ; sichtbar: einmal", async () => {
    let sichtbar = false, ruf; const a = welt({ sicht: { da: () => sichtbar, hoeren: (f) => { ruf = f; return () => {}; } } }); await kurz(); expect(n).toBe(0); expect(a.B.stand()).toMatchObject({ FAELLE: null, rechnet: true });
    sichtbar = true; ruf(); ruf(); await warte(() => a.B.stand().frisch); await kurz(); expect(n).toBe(1); a.B.halt();
  });
  it("war etwas nicht gelesen, wird beim nächsten Öffnen neu gerechnet", async () => {
    const laden = async () => ({ teile: [teil("faelle", "FAELLE", ["a"], () => ({ nr: ++n })), teil("dran", "DRAN", ["x"], () => ({})), teil("weg", "WEG", ["y"], () => { throw new Error("weg"); })] });
    const a = welt({ laden }); await warte(() => a.B.stand().frisch); a.B.halt(); const m = n, b = welt({ laden }); await warte(() => b.B.stand().frisch); expect(n).toBeGreaterThan(m); b.B.halt();
  });
  it("ein anderes Konto meldet sich an, während gerechnet wird: nichts gezeigt, nichts aufgehoben", async () => {
    let konto = "k"; const weg = [], a = welt({ gilt: () => konto === "k", ablage: { holen: async () => null, ablegen: (x) => weg.push(x) }, laden: async () => ({ teile: [teil("faelle", "FAELLE", ["a"], () => { konto = "z"; n++; return {}; }), teil("dran", "DRAN", ["x"], () => ({}))] }) });
    await warte(() => n === 1); await kurz(); expect(a.B.stand().FAELLE).toBe(null); expect(weg).toEqual([]); expect(a.B.lebt()).toBe(false); expect(welt({ ruhe: () => {} }).B.stand().FAELLE).toBe(null);
  });
  it("zwei Bildschirme, eine Rechnung ; ohne Blick wird nur notiert ; der nächste Blick holt es nach", async () => {
    let wecken, zu = 0; const laeufe = [], porten = () => { let p; const w = { wer: "k|chefin", ruhe: (f) => { f(); }, jetzt: () => J, laden: async () => ({ teile: [teil("faelle", "FAELLE", ["schichten"], () => ({ nr: ++n })), teil("dran", "DRAN", ["x"], () => ({}))] }), horcher: (o) => { wecken = o.wecken; return { stop: () => { zu++; } }; },
      lauf: (x) => { laeufe.push(1); p = dauerlaufNeu({ ...x, ruheMs: 0, wiederMs: [], zeuge: null, kontext: (alt) => kontextNeu({ jetzt: J + n, profil: "chefin", alt }) }); return p; } }; return w; };
    const a = berechnetGeteilt(porten()), b = berechnetGeteilt(porten()); let rufe = 0; a.abonnieren(() => { rufe++; }); await warte(() => b.stand().frisch); expect(laeufe.length).toBe(1); expect(n).toBe(1); expect(rufe).toBeGreaterThan(0);
    a.halt(); a.halt(); const r0 = rufe; wecken(new Set(["schichten"])); await warte(() => n === 2); expect(rufe).toBe(r0);   // b schaut noch
    b.halt(); wecken(new Set(["schichten"])); await kurz(); expect(n).toBe(2); expect(zu).toBe(0);
    const c = berechnetGeteilt(porten()); await warte(() => n === 3); expect(laeufe.length).toBe(1); c.halt();
    const d = berechnetGeteilt({ ...porten(), wer: "k|lnb" }); expect(zu).toBe(1); expect(d.stand().FAELLE).toBe(null); d.halt(); vergessen(); expect(zu).toBeGreaterThanOrEqual(1);
  });
});
