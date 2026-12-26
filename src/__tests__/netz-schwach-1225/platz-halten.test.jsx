// A5 · 26.12.2026 — der Platz der Karte « Scheine » steht von Anfang an (PlatzHalter.jsx, platzHalten1226.js) : die Seite springt nicht, wenn sie kommt.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup as bild } from "react-dom/server";
import { ERSTE_HOEHE, platzHoehe, platzHoeren, platzMelden, platzStand, _platzVergessen } from "../../lib/platzHalten1226.js";
import { nachDerLage, lageZeigt, _lageVergessen } from "../../lib/nachDerLage.js";

let speicher, breite; const lies = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
beforeEach(() => { speicher = {}; breite = { innerWidth: 1440 }; vi.stubGlobal("window", breite); vi.stubGlobal("localStorage", { getItem: (k) => speicher[k] ?? null, setItem: (k, v) => { speicher[k] = v; } }); _platzVergessen(); });
afterEach(() => { vi.unstubAllGlobals(); _platzVergessen(); });

describe("die Höhe", () => {
  it("erster Besuch : gemessen ; danach die vom letzten Mal, je Breite ; ein unsinniger Wert zählt nicht", () => {
    expect(platzHoehe("scheine")).toBe(ERSTE_HOEHE.scheine.breit); platzMelden("scheine", "karte", 141.4); expect(platzHoehe("scheine")).toBe(141);
    breite.innerWidth = 390; expect(platzHoehe("scheine")).toBe(ERSTE_HOEHE.scheine.schmal);
    for (const x of ["abc", "-4", "5000"]) { speicher["josan:platz:scheine:schmal"] = x; expect(platzHoehe("scheine")).toBe(ERSTE_HOEHE.scheine.schmal); }
    expect(platzHoehe("anderes")).toBe(0);
  });
  it("keine Karte : beim nächsten Mal nichts frei halten ; eine gescheiterte Lesung merkt sich nichts", () => {
    platzMelden("scheine", "nichts", null); expect(speicher).toEqual({}); platzMelden("scheine", "nichts", 0); expect(platzHoehe("scheine")).toBe(0);
  });
  it("ohne Speicher : die erste Höhe, kein Fehler", () => { vi.stubGlobal("localStorage", { getItem() { throw new Error("zu"); }, setItem() { throw new Error("zu"); } }); platzMelden("scheine", "karte", 99); expect(platzHoehe("scheine")).toBe(ERSTE_HOEHE.scheine.breit); });
  it("wer zuhört, erfährt es einmal", () => { const f = vi.fn(), ab = platzHoeren(f); platzMelden("scheine", "karte"); platzMelden("scheine", "karte", 130); expect(f).toHaveBeenCalledTimes(1); expect(platzStand("scheine")).toBe("karte"); ab(); platzMelden("scheine", "nichts"); expect(f).toHaveBeenCalledTimes(1); });
});
describe("der Platz", () => {
  it("sagt « wird geladen », so hoch wie die Karte ; ist nichts frei zu halten, ist er leer", async () => {
    const { default: PlatzHalter } = await import("../../components/PlatzHalter.jsx"); const s = bild(<PlatzHalter name="scheine" />); expect(s).toContain("wird geladen …"); expect(s).toContain('role="status"'); expect(s).toContain("min-height:120px");
    speicher["josan:platz:scheine:breit"] = "0"; expect(bild(<PlatzHalter name="scheine" />)).toBe("");
  });
  it("die Karte geht vor den späten Schirmen, und hält ihre Höhe, bis ihr Knopf bekannt ist", async () => {
    vi.useFakeTimers(); _lageVergessen(); const los = []; nachDerLage(() => { los.push("spät"); }); nachDerLage(() => { los.push("Karte"); }, { zuerst: true }); lageZeigt(); await vi.advanceTimersByTimeAsync(10); expect(los).toEqual(["Karte", "spät"]); _lageVergessen(); vi.useRealTimers();
    expect(lies("legacy/App.jsx")).toContain('{view==="lage"&&<PlatzHalter name="scheine"/>}<NachDerLage zuerst an={view==="lage"}'); expect(lies("modules/verwaltung/components/ScheineEnde.jsx")).toContain("halten = offen && hoehe ?");
  });
});
