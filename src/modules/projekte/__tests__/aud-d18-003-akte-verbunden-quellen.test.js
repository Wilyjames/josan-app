// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-D18-003 (suite).
//  « Verbunden · 3 von 11 Gruppen gelesen » à l'Akte : Material, Auftrag,
//  Unterkünfte, Lektionen n'étaient pas passés au volet. Le monde de l'Akte
//  (akteVerbundenWelt) les porte ; Unterkünfte et Lektionen se lisent au clic.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { verbundenFuer } from "../../../lib/smart/verbunden.js";
import { akteVerbundenWelt } from "../akteVerbundenWelt.js";

const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const woche = { tag: "02.11-08.11.26", monday: "2026-11-02T00:00:00.000Z", blocks: [{
  addr: "", rechnr: "", titles: ["Baustelle Muster A", "", "", "", "", "", ""],
  days: [{ uhrzeit: "07:00-15:00", kunde: "DB", anr: "A-1", status: "", pnr: "", ...tagFelder }, ...Array(6).fill(leerTag)],
  pers: [{ perDay: [{ funktion: "100 SI", gemeldet: "Lili", abgerechnet: "", auto: "" },
    ...Array(6).fill({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })] }],
  mat: [{ tag: 0, name: "ATWS", menge: 2, status: "", standort: "" }],
}] };
const gelesen = (e, titel) => {
  const g = e.gruppen.find((x) => x.titel === titel);
  expect(g, titel).toBeTruthy();
  return g.gelesen !== false;
};

describe("AUD-D18-003 · l'Akte passe ses sources au volet Verbunden", () => {
  it("avant le clic : Material et Auftrag lus, Unterkünfte et Lektionen « nicht gelesen »", () => {
    const w = akteVerbundenWelt({ jetzt: "2026-11-04", weeks: [woche], lnState: {}, projekte: [] });
    const e = verbundenFuer({ art: "baustelle", name: "Baustelle Muster A" }, w);
    expect(gelesen(e, "Material")).toBe(true);
    expect(gelesen(e, "Auftrag & Machbarkeit")).toBe(true);
    expect(gelesen(e, "Unterkünfte")).toBe(false);
  });
  it("après le clic : Unterkünfte et Lektionen lus", () => {
    const w = akteVerbundenWelt({ jetzt: "2026-11-04", weeks: [woche], lnState: {}, projekte: [],
      unterkuenfte: [{ id: "u1", name: "Pension", baustelle: "Baustelle Muster A" }], lehren: [] });
    const e = verbundenFuer({ art: "baustelle", name: "Baustelle Muster A" }, w);
    expect(gelesen(e, "Unterkünfte")).toBe(true);
    expect(gelesen(e, "Lektionen")).toBe(true);
  });
  it("l'écran de l'Akte construit son monde par akteVerbundenWelt, et lit au clic", () => {
    const src = readFileSync(new URL("../components/AkteAnsicht.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/akteVerbundenWelt\(/);
    expect(src).toMatch(/enabled:\s*mehrQuellen/);
  });
});
