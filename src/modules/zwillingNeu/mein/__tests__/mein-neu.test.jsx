import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MeinZwillingNeu, { HOECHSTENS } from "../MeinZwillingNeu.jsx";
import { MZN_CSS } from "../stil.js";
import { BUERO, GETAN } from "./beispiel.js";
const nichts = () => {};
const bild = (p) => renderToStaticMarkup(<MeinZwillingNeu liste={BUERO} getan={GETAN} onZiel={nichts} onRueck={nichts} onGruppe={nichts} onAlles={nichts} {...p} />);
const zahl = (h, re) => (h.match(re) || []).length;

describe("Mein digitaler Zwilling, neu (Z1)", () => {
  it("höchstens fünf, in der Reihenfolge der Liste, je ein Knopf, nur der erste hervorgehoben", () => {
    const h = bild();
    expect([...h.matchAll(/data-fall="(\w+)"/g)].map((m) => m[1])).toEqual(["f1", "f2", "f3", "f4", "f5"]);
    expect(zahl(h, /data-geste="mzn-oeffnen"/g)).toBe(HOECHSTENS);
    expect(zahl(h, /data-art="prim"/g)).toBe(1);
    expect(h).toContain("Alle ansehen (6)");
  });
  it("die drei Teile stehen in der Reihenfolge des Auftrags", () => {
    const h = bild(), o = ["mzn.jetzt", "mzn.getan", "mzn.danach"].map((a) => h.indexOf(a));
    expect(o.every((x) => x > 0)).toBe(true); expect([...o].sort((a, b) => a - b)).toEqual(o);
  });
  it("« Rückgängig » nur, wo es einen Rückweg gibt", () => { expect(zahl(bild(), /data-geste="mzn-rueck"/g)).toBe(1); });
  it("nicht gelesen ist weder leer noch 0", () => {
    const h = bild({ liste: { eintraege: [], gruppen: [], danach: [], nichtGelesen: ["Wochenplan"] }, getan: null });
    expect(h).toContain("nicht gelesen: Wochenplan"); expect(h).toContain("nicht gelesen: Aufträge des Zwillings");
    expect(h).not.toContain("Gerade liegt nichts bei dir."); expect(h).not.toContain("noch nichts für dich erledigt");
  });
  it("leer sagt es und zeigt, was kommt", () => {
    const h = bild({ liste: { ...BUERO, eintraege: [] } });
    expect(h).toContain("Gerade liegt nichts bei dir."); expect(h).toContain("Wochenplan KW 53 freigeben");
  });
  it("die Karte des Tagesberichts zeigt nur das Erste", () => {
    const h = bild({ karte: true });
    expect(zahl(h, /data-fall=/g)).toBe(1); expect(h).not.toContain("mzn.getan");
  });
  it("Stil: keine px außer 1px, keine Farbe im Klartext", () => {
    expect((MZN_CSS.match(/[\d.]+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    expect(MZN_CSS).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
