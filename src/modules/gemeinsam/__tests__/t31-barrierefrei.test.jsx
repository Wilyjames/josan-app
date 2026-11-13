// T31 reste (M3.css37b, 13.11, train 38) — read_from["ui:barrierefrei"], standard AUS.
// ① AUS : tous les aides rendent {} (HTML d'aujourd'hui). ② EIN : htmlFor/id, ligne au clavier, fenêtre nommée.
// ③ la source porte les aides aux endroits dits. Rouge sans le correctif, vert avec.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

async function lade(an) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(an ? { "ui:barrierefrei": "an" } : {});
  return import("../barrierefrei.js");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("T31 reste · ui:barrierefrei", () => {
  it("① AUS : bezug, klickZeile, fenster, schliessen rendent {}", async () => {
    const B = await lade(false);
    expect(B.bezug("x")).toEqual({ lbl: {}, feld: {} });
    expect(B.klickZeile(() => {})).toEqual({});
    expect(B.fenster("F")).toEqual({});
    expect(B.schliessen()).toEqual({});
  });
  it("② EIN : étiquette ↔ champ, et un nom vide ne lie rien", async () => {
    const B = await lade(true);
    expect(B.bezug("kfa-1")).toEqual({ lbl: { htmlFor: "bf-kfa-1" }, feld: { id: "bf-kfa-1" } });
    expect(B.bezug("")).toEqual({ lbl: {}, feld: {} });
  });
  it("② EIN : ligne au clavier — Entrée et Espace cliquent, une touche venue d'un enfant non", async () => {
    const B = await lade(true);
    let n = 0; const z = B.klickZeile(() => { n++; });
    expect(z.role).toBe("button"); expect(z.tabIndex).toBe(0);
    const ev = (key, eigen = true) => { const t = {}; return { key, target: t, currentTarget: eigen ? t : {}, preventDefault() {} }; };
    z.onKeyDown(ev("Enter")); z.onKeyDown(ev(" ")); z.onKeyDown(ev("a")); z.onKeyDown(ev("Enter", false));
    expect(n).toBe(2);
  });
  it("② EIN : fenêtre nommée (rôle dialog) et « × » nommé", async () => {
    const B = await lade(true);
    const f = B.fenster("Problem melden");
    expect(f.role).toBe("dialog"); expect(f["aria-modal"]).toBe("true"); expect(f["aria-label"]).toBe("Problem melden");
    expect(B.schliessen()).toEqual({ "aria-label": "Schließen" });
  });
  it("③ source : 20 paires étiquette ↔ champ dans les modules, ligne Lohn, fenêtres MaPlan", () => {
    const D = { "../../kraftstoff/components/KraftstoffAnfrage.jsx": 5, "../../kraftstoff/components/LeitstandAnfragen.jsx": 4, "../../kraftstoff/components/RevisionKnopf.jsx": 1,
      "../../ma/MaPlan.jsx": 5, "../../antraege/components/SonstigeAntraegeBereich.jsx": 2, "../../verwaltung/components/VerwaltungBereich.jsx": 1, "../../fuhrpark/components/FuhrparkBereich.jsx": 2 };
    let total = 0;
    for (const [p, n] of Object.entries(D)) {
      const s = src(p);
      const lbl = (s.match(/\{\.\.\.bezug\("[a-z]+-\d+"\)\.lbl\}/g) || []).length, feld = (s.match(/\{\.\.\.bezug\("[a-z]+-\d+"\)\.feld\}/g) || []).length;
      expect([p, lbl, feld]).toEqual([p, n, n]); total += n;
    }
    expect(total).toBe(20);
    expect(src("../../lohn/components/LohnBereich.jsx")).toContain('onClick={onToggle} {...klickZeile(onToggle)}>');
    const mp = src("../../ma/MaPlan.jsx");
    expect(mp).toContain('<div className="modal" {...fenster(tt("Leistungsnachweis hochladen"))}>');
    expect(mp).toContain('<div className="modal" {...fenster(tt("Problem melden"))}>');
    expect((mp.match(/<button className="m-x" \{\.\.\.schliessen\(\)\} onClick=/g) || []).length).toBe(2);
  });
});
