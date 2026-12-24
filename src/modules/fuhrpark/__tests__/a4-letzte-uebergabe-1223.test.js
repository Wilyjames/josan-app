// A4 · 23.12.2026 — ressourcen:info_1223 : la carte du bas de la page dit, par voiture, km, réservoir et défauts du dernier protocole valable.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LetzteUebergaben from "../components/LetzteUebergaben1223.jsx";
import { letzteUebergabeText } from "../letzteUebergabe1223.js";
const p = (o) => ({ id: "1", fahrzeugId: "f", art: "uebernahme", km: 48200, tank: "1/2", maengel: "Kratzer hinten", ts: "2026-11-13T23:30:00Z", ...o });
describe("letzte Übergabe", () => {
  it("sagt Tag (Berlin), km, Tank und Mängel", () => expect(letzteUebergabeText([p()], "f")).toBe("Übergabe am 14.11.2026 · 48.200 km · Tank 1/2 · Mängel: Kratzer hinten"));
  it("ein widerrufenes Protokoll zählt nicht", () => expect(letzteUebergabeText([p({ km: 1 }), p({ km: 9, widerrufen: true })], "f")).toMatch(/· 1 km ·/));
  it("fehlt etwas, steht es da; nicht gelesen ist kein Satz", () => {
    expect(letzteUebergabeText([p({ km: 0, tank: null, maengel: "", art: "rueckgabe" })], "f")).toBe("Rückgabe am 14.11.2026 · km-Stand nicht eingetragen · keine Mängel eingetragen");
    expect(letzteUebergabeText([], "f")).toMatch(/^Noch kein Übergabe-Protokoll/); expect(letzteUebergabeText(null, "f")).toBe("");
  });
  it("ganz unten, zu : ein Satz, dann jedes Fahrzeug; nicht gelesen : nichts", () => {
    const html = (protokolle) => renderToStaticMarkup(h(LetzteUebergaben, { fahrzeuge: [{ id: "f", kennzeichen: "XX 1" }, { id: "g", kennzeichen: "XX 2" }], protokolle }));
    expect(html([p()])).toMatch(/^<details class="gu" data-anker="fp.letzte-uebergaben"><summary class="gu-kopf"><b>[^<]+<\/b><span>1 von 2 Fahrzeugen haben ein Übergabe-Protokoll\.<\/span>/); expect(html([p()]).match(/fp.fahrzeug-letzte-uebergabe/g)).toHaveLength(2); expect(html(null)).toBe("");
  });
});
