import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { REITER, zeileVon, zielReiterHalt, zielReiterStellen } from "../zielReiter1222.js";

const quelle = (p) => fs.readFileSync(`src/modules/${p}`, "utf8");
const DATEIEN = { "fg.": "fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", "kraftstoff.": "kraftstoff/components/KraftstoffLeitstand.jsx", "unterkunft.": "unterkunft/components/UnterkunftBereich.jsx" };

/** Une fausse fenêtre : l'adresse, les horloges de vitest, et les seuls éléments que l'écran a déjà posés. */
function fenster(pfad) {
  const da = new Map(), hoert = new Map();
  class HTMLInputElement { constructor(v) { this._v = v; this.ereignisse = []; } get value() { return this._v; } set value(v) { this._v = v; } dispatchEvent(e) { this.ereignisse.push([e.type, e.bubbles, this._v]); } }
  return { location: { pathname: pfad }, setTimeout: (f, n) => setTimeout(f, n), clearTimeout: (t) => clearTimeout(t), HTMLInputElement, Event: class { constructor(type, o) { this.type = type; this.bubbles = o.bubbles; } },
    document: { querySelector: (q) => { for (const [k, e] of da) if (q.includes(k)) return e; return null; }, addEventListener: (t, f) => hoert.set(t, f), removeEventListener: (t, f) => { if (hoert.get(t) === f) hoert.delete(t); } }, da, hoert };
}
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { zielReiterHalt(); vi.useRealTimers(); });

describe("l'onglet et le jour du geste", () => {
  it("chaque onglet visé existe dans son écran, chaque geste est l'un de ceux des intérieurs", () => {
    const dom = ["fahrgemeinschaft", "kraftstoff", "unterkunft", "material"].map((d) => quelle(`planspiel1215/lesen/innen/modell1222/domaenen/${d}.js`)).join("\n");
    for (const [g, r] of Object.entries(REITER)) {
      expect(dom, g).toContain(`"${g}"`);
      const vor = Object.keys(DATEIEN).find((k) => r.startsWith(k));
      if (vor) expect(quelle(DATEIEN[vor]), r).toContain(`data-anker="${r}"`);
      else expect(quelle("material/components/MaterialVerfolgung.jsx")).toContain(`["${r.replace("material.verfolgung-tab-", "")}", "`);
    }
  });
  it("attend l'écran, appuie sur son onglet et pose le jour une seule fois", () => {
    const w = fenster("/fahrgemeinschaft"), klick = vi.fn(), f = new w.HTMLInputElement("2026-12-22");
    expect(zielReiterStellen("/fahrgemeinschaft", { geste: "fahrgemeinschaft.anlegen", tag: "2026-12-24" }, w)).toBe(true);
    vi.advanceTimersByTime(500); expect(klick).not.toHaveBeenCalled();
    w.da.set("fg.reiter-fahrten", { click: klick }); w.da.set('input[type="date"]', f);
    vi.advanceTimersByTime(3000);
    expect(klick).toHaveBeenCalledTimes(1); expect(f.ereignisse).toEqual([["input", true, "2026-12-24"]]); expect(w.hoert.size).toBe(0);
  });
  it("la ligne de l'objet est amenée au milieu, une fois l'onglet là", () => {
    expect(zeileVon("anfrage:pa-kf-1")).toBe('[data-anfrage="pa-kf-1"]'); expect(zeileVon('panne:x"]')).toBe(null); expect(zeileVon("bett:u:b")).toBe(null);
    expect(quelle("kraftstoff/components/LeitstandAnfragen.jsx")).toContain("data-anfrage={a.id}"); expect(quelle("fuhrpark/components/FuhrparkBereich.jsx")).toContain("data-fuhrpark-key={e.id}");
    const w = fenster("/fuel"), hin = vi.fn(); zielReiterStellen("/fuel", { geste: "kraftstoff.annehmen", id: "anfrage:a1" }, w); vi.advanceTimersByTime(300);
    w.location.pathname = "/fuel/kw52-2026"; w.da.set('data-anfrage="a1"', { scrollIntoView: hin }); vi.advanceTimersByTime(3000); expect(hin).toHaveBeenCalledTimes(1);
  });
  it("la personne touche l'écran avant : plus rien ne bouge", () => {
    const w = fenster("/matverfolgung"), klick = vi.fn(); zielReiterStellen("/matverfolgung", { geste: "material.rueckgabeEntscheiden" }, w);
    w.hoert.get("pointerdown")(); w.da.set("material.verfolgung-tab-pruefung", { click: klick });
    vi.advanceTimersByTime(3000); expect(klick).not.toHaveBeenCalled();
  });
  it("l'écran est quitté : plus rien ne bouge ; sans onglet à lui, rien ne part", () => {
    const w = fenster("/matverfolgung"), klick = vi.fn(); zielReiterStellen("/matverfolgung", { geste: "material.rueckgabeEntscheiden" }, w);
    w.location.pathname = "/mein_zwilling"; vi.advanceTimersByTime(200); w.da.set("material.verfolgung-tab-pruefung", { click: klick }); vi.advanceTimersByTime(3000);
    expect(klick).not.toHaveBeenCalled(); expect(zielReiterStellen("/fuel", { geste: "kraftstoff.annehmen" }, w)).toBe(false);
  });
});

describe("au retour, le bâtiment ouvert se relit avant la ville", () => {
  it("la ville attend sa lecture, au plus le délai", async () => {
    const { innenZuerst, beiNeulesen, INNEN_ZUERST_MS } = await import("../rueckweg1222.js"), app = {}, spur = [], sagt = []; beiNeulesen((v) => sagt.push(v));
    innenZuerst(app).da.then(() => spur.push("a")); await vi.advanceTimersByTimeAsync(INNEN_ZUERST_MS - 1); expect(spur).toEqual([]); await vi.advanceTimersByTimeAsync(1); expect(spur).toEqual(["a"]);
    const z = innenZuerst(app); z.da.then(() => spur.push("b")); z.los(); await vi.advanceTimersByTimeAsync(0); expect(spur).toEqual(["a", "b"]);
    expect(sagt).toEqual([false, true, true, false]);   // « Wird neu gelesen … » jusqu'à la vraie fin de la lecture, pas jusqu'au délai
  });
  it("les deux bouts du signal : le moteur le donne, les données de la ville l'attendent", () => {
    expect(quelle("planspiel1215/host/innenMotor.jsx")).toContain("lesen={lesenZuerst}"); expect(quelle("planspiel1215/host/appDaten.jsx")).toContain("await z.da");
  });
});
