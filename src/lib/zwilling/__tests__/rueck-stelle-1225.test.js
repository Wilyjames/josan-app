// MA-TELEFON 25.12 — zurück aus der Stadt: dieselbe Adresse, derselbe Fall; sonst nichts (zwilling:dossier_1225).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import fs from "node:fs";
import { STELLE_MS, stelleHier, stelleMerken, stelleVon, stelleWo, zurStelle } from "../rueckStelle1225.js";

let hoerer, y; const zeile = () => ({ getAttribute: () => "e1", getClientRects: () => [1], getBoundingClientRect: () => ({ top: 2000 - y, bottom: 2100 - y, height: 100 }) });
beforeEach(() => { vi.useFakeTimers(); hoerer = {}; y = 0; vi.stubGlobal("window", { location: { pathname: "/lage" }, innerHeight: 800, document: { querySelectorAll: () => [zeile()] }, setInterval: (f, n) => setInterval(f, n), clearInterval: (u) => clearInterval(u), addEventListener: (g, f) => { hoerer[g] = f; }, removeEventListener: (g) => { delete hoerer[g]; }, scrollBy: ({ top }) => { y += top; } }); });
afterEach(() => { stelleMerken(null); vi.useRealTimers(); vi.unstubAllGlobals(); });
const knopf = { closest: () => ({ getAttribute: () => "e1" }) };

it("gemerkt wird die Zeile um den Knopf; ohne Zeile nichts", () => { expect(stelleVon(knopf)).toEqual({ eintrag: "e1", pfad: "/lage" }); expect(stelleVon({ closest: () => null })).toBeNull(); expect(stelleVon(null)).toBeNull(); });
it("nur an derselben Adresse und nicht nach einer halben Stunde", () => {
  stelleMerken(stelleVon(knopf)); expect(stelleHier()).toBe("e1"); window.location.pathname = "/plan"; expect(stelleHier()).toBeNull(); window.location.pathname = "/lage"; vi.advanceTimersByTime(STELLE_MS + 1); expect(stelleHier()).toBeNull();
});
it("die Zeile kommt in die Mitte; ist es ruhig, ist alles vergessen", () => { stelleMerken(stelleVon(knopf)); zurStelle("e1"); vi.advanceTimersByTime(300); expect(2000 - y).toBe(350); vi.advanceTimersByTime(2500); expect(stelleHier()).toBeNull(); expect(Object.keys(hoerer)).toEqual([]); });
it("die Person rollt: die Seite bleibt, wo sie ist", () => { stelleMerken(stelleVon(knopf)); zurStelle("e1"); hoerer.wheel(); vi.advanceTimersByTime(1000); expect(y).toBe(0); });
it("die Lage öffnet den Block", () => {
  const l = (p) => fs.readFileSync(p, "utf8"); expect(l("src/modules/smart/components/LageNeu.jsx")).toContain('useState(() => offen || (!!stelleHier() && stelleWo() !== "liegt"))'); expect(l("src/modules/zwillingNeu/kern/Karten.jsx")).toContain("useRueckStelle();");
});
it("wer aus « Bei dir » kam, kommt dorthin zurück", () => { expect(stelleWo()).toBe(""); stelleMerken(stelleVon({ closest: () => ({ getAttribute: () => "e1", closest: () => ({}) }) })); expect(stelleWo()).toBe("liegt"); stelleMerken(stelleVon(knopf)); expect(stelleWo()).toBe(""); });
