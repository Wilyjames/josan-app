// S1 · N1 « nicht gelesen » (24.12.2026) : Josan holt selbst, was fehlt ; vier Lagen, vier Sätze ; nie eine Schleife, nie eine falsche Null.
import { describe, it, expect, vi } from "vitest";
import { selbstLesen, nichtEingetragen, keinRecht, panne } from "../../../lib/assistent/selbstLesen1224.js";
import { fragenVorrat } from "../wissen/fragenLaden.js";
import { fragenStellen } from "../../../lib/assistent/wissen/fragen/index.js";
import { formulieren } from "../../../lib/assistent/formulierung.js";
import { welt as W } from "../../../lib/assistent/wissen/fragen/__tests__/welt.js";
import { schriftlich } from "../../../lib/assistent/gesprochen.js";

const K = { drole: "chefin", person: { name: "Muster Chef" } };
/** Fragt wie der Schirm : liest, was fehlt, und stellt die Frage neu, bis nichts mehr fehlt. */
async function fragen(satz, { quellen = {}, app = async () => {}, welt = {}, k = K } = {}) {
  const v = fragenVorrat({ quellen, pause: 0, app, neu: async () => {}, jetzt: () => new Date("2026-12-16T10:00:00+01:00") }); let e, runden = 0;
  const stelle = () => fragenStellen(schriftlich(satz, null, k.drole), k, { ...W(), ...(typeof welt === "function" ? welt() : welt), fragen: v.welt, nachgelesen: v.nachgelesen });
  for (e = stelle(); e && e.laedt && e.laedt.length && runden < 9; runden++) { await v.holen(e.laedt, { drole: k.drole }, e.frageGelesen); e = stelle(); }
  return { e, runden, v };
}
describe("selbstLesen", () => {
  it("liest beim ersten Fehlschlag von selbst noch einmal", async () => { const f = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce([1]); expect(await selbstLesen(f, { pause: 0, dazwischen: async () => {} })).toEqual({ da: true, wert: [1] }); expect(f).toHaveBeenCalledTimes(2); });
  it("vor dem zweiten Versuch wird neu geholt, was der App gefallen ist", async () => { const d = vi.fn(async () => {}), f = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce(1); await selbstLesen(f, { pause: 0, dazwischen: d }); expect(d).toHaveBeenCalledTimes(1); });
  it("zwei Fehlschläge : ein dritter, späterer Versuch", async () => { const f = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce(null).mockResolvedValueOnce([1]); expect(await selbstLesen(f, { pause: 0, dazwischen: async () => {} })).toEqual({ da: true, wert: [1] }); expect(f).toHaveBeenCalledTimes(3); });
  it("eine leere Liste ist gelesen", async () => { const f = vi.fn().mockResolvedValue([]); expect(await selbstLesen(f, { pause: 0, dazwischen: async () => {} })).toEqual({ da: true, wert: [] }); expect(f).toHaveBeenCalledTimes(1); });
  it("zweimal nichts, eine Ausnahme oder die Frist : nicht da, und es wirft nie", async () => { vi.spyOn(console, "warn").mockImplementation(() => {}); expect((await selbstLesen(async () => { throw new Error("weg"); }, { pause: 0, dazwischen: async () => {} })).da).toBe(false); expect((await selbstLesen(() => new Promise(() => {}), { pause: 0, frist: 5, dazwischen: async () => {} })).da).toBe(false); });
});
describe("Die Frage holt selbst, was ihr fehlt", () => {
  const projekte = { projekte: [{ id: "p1", titel: "Muster-Projekt", kunde: "Muster AG", zeitraum: { von: "2026-12-01", bis: "2026-12-31" } }], nachtraege: [] };
  it("die Quelle fällt einmal : die Antwort kommt trotzdem, ohne ein Wort davon", async () => { let n = 0; const { e } = await fragen("Welche Projekte laufen gerade?", { quellen: { projekteListe: async () => (n++ ? projekte : null) } }); expect(e.antwort.gemessen).toBe(true); expect(JSON.stringify(e.antwort)).not.toContain("nicht gelesen"); });
  it("die Quelle fällt immer : ein Satz und « Nochmal lesen », keine Schleife", async () => {
    const q = vi.fn().mockResolvedValue(null), { e, runden } = await fragen("Welche Projekte laufen gerade?", { quellen: { projekteListe: q } });
    expect(e.antwort).toMatchObject({ gemessen: false, panne: true }); expect(e.antwort.grenze).toContain("mehrmals versucht"); expect(runden).toBeLessThan(4); expect(q.mock.calls.length).toBeLessThan(4);
    expect(formulieren(e, "de").vorschlaege).toEqual([expect.objectContaining({ art: "nochmal", text: "Nochmal lesen" })]);
  });
  it("nach einer Panne liest der nächste Versuch sofort neu", async () => { const { v } = await fragen("Welche Projekte laufen gerade?", { quellen: { projekteListe: async () => null } }); v.vergessen(); expect(Object.keys(v.welt)).toEqual([]); expect(v.nachgelesen.has("projekteListe")).toBe(false); });
  it("der Wochenplan der App fehlt : die App liest ihn neu, dann kommt die Antwort", async () => {
    let da = false; const app = vi.fn(async () => { da = true; }), { e } = await fragen("Wie viele Baustellen hatten wir dieses Jahr?", { app, welt: () => ({ ungelesen: { fehlt: (n) => n === "plan" && !da, teil: () => "" } }) });
    expect(app).toHaveBeenCalledWith("plan"); expect(e.antwort.gemessen).toBe(true);
  });
  it("fehlen einige Wochen, holt die App sie, bevor eine Zahl genannt wird", async () => {
    let da = false; const app = vi.fn(async () => { da = true; }), { e } = await fragen("Wie viele Baustellen hatten wir dieses Jahr?", { app, welt: () => ({ ungelesen: { fehlt: () => false, teil: (n) => (n === "plan" && !da ? "einige Wochen im Wochenplan" : "") } }) });
    expect(app).toHaveBeenCalledWith("plan"); expect(JSON.stringify(e.antwort)).not.toContain("nicht gelesen");
  });
  it("kein Recht wird nie zweimal gelesen", () => { expect(keinRecht("Das sieht die Verwaltung.").recht).toBe(true); const e = fragenStellen("⇢frei-f3 ln offen", { drole: "statistiker" }, { ...W(), nachgelesen: { has: () => false } }); expect(e.refus.code).toBe("kein_recht"); expect(e.laedt).toBeUndefined(); });
  it("ein leeres Feld ist kein Fehler der Lesung", () => { const a = nichtEingetragen("Der Eintritt", { namen: ["Max Muster"], ziel: { view: "stamm" } }); expect(a.gemessen).toBe(true); expect(a.kopf).toBe("Der Eintritt ist nicht eingetragen, bei 1 Person."); expect(JSON.stringify(a)).not.toContain("nicht gelesen"); expect(panne({ kopf: "x" }).gemessen).toBe(false); });
});
