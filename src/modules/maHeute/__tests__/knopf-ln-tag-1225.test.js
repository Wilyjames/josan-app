// MA-TELEFON · 25.12.2026 — la photo d'un Leistungsnachweis va au jour que la ligne nomme (vu au banc : le mercredi refusé, la photo rangée au lundi).
import { describe, expect, it, vi } from "vitest";
import { KNOEPFE, knopfFuer, knopfFuerTyp, springen } from "../knoepfe1224.js";

const seite = (mitBlatt) => {   // la page : la carte du lundi d'abord ; la fiche du mercredi quand la porte l'a ouverte
  const montag = { click: vi.fn() }, mittwoch = { click: vi.fn() }, datei = { click: vi.fn() };
  return { montag, mittwoch, datei, addEventListener() {}, removeEventListener() {},
    querySelector: (q) => (q.startsWith(".mx-sd-r") ? (mitBlatt ? mittwoch : null) : q.includes("lnDatei") ? datei : q.includes("mc-ln-nachweis") ? montag : null) };
};
describe("Leistungsnachweis hochladen", () => {
  it("der Knopf drückt im geöffneten Blatt, nie auf die erste Karte der Woche", async () => {
    const doc = seite(true); expect(await springen(KNOEPFE.ln.sprung, { doc, takt: 1 })).toBe(true);
    expect(doc.mittwoch.click).toHaveBeenCalledTimes(1); expect(doc.datei.click).toHaveBeenCalledTimes(1); expect(doc.montag.click).not.toHaveBeenCalled();
  });
  it("ohne Blatt wählt er keinen Tag für die Person", async () => {
    const doc = seite(false); expect(await springen(KNOEPFE.ln.sprung, { doc, takt: 1, frist: 20 })).toBe(false); expect(doc.montag.click).not.toHaveBeenCalled(); expect(doc.datei.click).not.toHaveBeenCalled();
  });
  it("eine Schicht ohne Zusage hat den Teil nur auf ihrer Karte: genau diese Karte", async () => {
    const k = knopfFuer({ id: "ln-ein", tuer: () => {}, bezug: { ln: "21.12-27.12.26|0|2" } }, { an: true }), karte = { click: vi.fn() }, datei = { click: vi.fn() }, gefragt = [];
    const doc = { addEventListener() {}, removeEventListener() {}, querySelector: (q) => { gefragt.push(q); return q.includes('[data-ln="21.12-27.12.26|0|2"]') ? karte : q.includes("lnDatei") ? datei : null; } };
    expect(await springen(k.sprung, { doc, takt: 1 })).toBe(true); expect(karte.click).toHaveBeenCalledTimes(1); expect(datei.click).toHaveBeenCalledTimes(1);
  });
  it("von der Glocke aus: das Formular mit dem Tag, die Datei wählt die Person selbst", async () => {
    const k = knopfFuerTyp("ln_anfordern", { an: true }), doc = seite(false); expect(await springen(k.sprung, { doc, takt: 1 })).toBe(true);
    expect(doc.montag.click).toHaveBeenCalledTimes(1); expect(doc.datei.click).not.toHaveBeenCalled();
  });
});
