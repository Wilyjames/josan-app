// S4-VERBUNDEN · 23.12.2026 — « Warum? » sur les nombres qui n'en avaient pas, et l'appui long. Montants inventés.
import { describe, it, expect, vi } from "vitest";
import { herkunftRentab, herkunftGewinn, herkunftRadar, herkunftUnterkunftFaelle, herkunftVerbunden } from "../herkunftZahlen.js";
import { langDruck, LANG_MS } from "../../../modules/smart/langDruck.js";

const SUMME = { erloes: 1000, lohn: 400, kraftstoff: 50, material: 30, unterkunft: 20, sonstige: 10, pauschalUmlage: 5, kosten: 515, gewinn: 485, marge: 48.5 };
describe("la même valeur que l'écran, jamais recalculée", () => {
  it("Rentabilität : la ligne Summe, telle quelle", () => {
    const h = herkunftRentab(SUMME); expect(h.wert).toBe(48.5); expect(h.stand).toBe("gemessen");
    expect(h.rechnung.map((r) => r.zahl)).toEqual([1000, 400, 50, 30, 20, 10, 5, 515, 485]);
  });
  it("sans le droit de lire la paie : pas de ligne Lohn, et « teilweise »", () => {
    const h = herkunftRentab(SUMME, { ohneLohn: true }); expect(h.stand).toBe("teilweise"); expect(h.rechnung.some((r) => r.text === "Lohn")).toBe(false);
    const g = herkunftGewinn({ erloese: 9, gewinn: 3, posten: [{ label: "Lohn", betrag: 6 }] }, { ohneLohn: true });
    expect(g.stand).toBe("teilweise"); expect(g.rechnung.map((r) => r.text)).toEqual(["Erlöse"]);
  });
  it("rien de lu : pas de nombre", () => { expect(herkunftGewinn({ erloese: 0, gewinn: 0, posten: [] }, { geldStumm: true })).toMatchObject({ wert: null, stand: "nicht_gemessen", rechnung: [] }); });
  it("Radar, Unterkunft-Fälle, Verbunden", () => {
    expect(herkunftRadar({ gelesen: true, gemessen: true, score: 50, gedeckt: 3, gesamt: 6, luecken: 3, baustellen: 1 }).rechnung.map((r) => r.zahl)).toEqual([3, 6, 3]);
    expect(herkunftRadar({ gelesen: false })).toMatchObject({ wert: null });
    expect(herkunftUnterkunftFaelle({ offen: 2, ueberfaellig: 1, unklar: 4 })).toMatchObject({ wert: 2, stand: "teilweise" });
    const v = herkunftVerbunden({ gruppen: [{ titel: "A", stand: "voll", eintraege: [{ ton: "rot" }, { ton: "ok" }] }, { titel: "B", stand: "gesperrt", eintraege: [] }] });
    expect(v).toMatchObject({ wert: 1, stand: "gemessen" }); expect(v.quellen[1].gelesen).toBeNull();
  });
});

describe("l'appui long", () => {
  const el = () => { const H = {}; return { H, addEventListener: (n, f) => { H[n] = f; }, removeEventListener: (n) => { delete H[n]; } }; };
  const ev = (x = {}) => ({ pointerType: "touch", clientX: 0, clientY: 0, target: { closest: () => null }, preventDefault: vi.fn(), ...x });
  it("un demi-seconde au doigt ouvre ; la souris, un glissé, un bouton : non", () => {
    vi.useFakeTimers(); const e = el(), tun = vi.fn(), weg = langDruck(e, tun);
    const druck = (x, dann) => { e.H.pointerdown(ev(x)); if (dann) dann(); vi.advanceTimersByTime(LANG_MS + 10); };
    druck({ pointerType: "mouse" }); druck({}, () => e.H.pointermove(ev({ clientY: 40 }))); druck({}, () => e.H.pointerup(ev())); druck({ target: { closest: () => ({}) } }); expect(tun).not.toHaveBeenCalled();
    druck({}); expect(tun).toHaveBeenCalledTimes(1); const m = ev(); e.H.contextmenu(m); expect(m.preventDefault).toHaveBeenCalled();
    weg(); expect(Object.keys(e.H)).toEqual([]); vi.useRealTimers();
  });
});
