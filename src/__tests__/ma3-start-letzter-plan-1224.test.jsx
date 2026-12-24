// MA-3 24.12.2026 — l'écran « wird geladen » montre la copie gardée avec son heure ; jamais celle d'un autre compte. Monde inventé.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import StartLetzterPlan from "../components/StartLetzterPlan.jsx";
import { hilfeZeigen } from "../lib/startWache.js";
import { LETZTER_PLAN_KEY } from "../modules/ma-design/letzterPlan.js";
const m = new Map();
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-24T05:30:00Z")); m.clear(); vi.stubGlobal("localStorage", { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
  m.set(LETZTER_PLAN_KEY, JSON.stringify({ v: 1, konto: "ma-1", am: "2026-12-24T05:12:00Z", zeilen: [{ tag: "2026-12-24", zeit: "07:00-15:00", ort: "Musterstadt Gbf" }] })); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
describe("pendant le chargement", () => {
  it("sa Schicht et l'heure de la lecture", () => { const x = r(h(StartLetzterPlan, { konto: { role: "mitarbeiter", mitarbeiter_id: "ma-1" } })); expect(x).toContain("Zuletzt gelesen heute 06:12"); expect(x).toContain("07:00 – 15:00 · Musterstadt Gbf"); expect(x).toContain("Das kann sich geändert haben."); });
  it("un autre compte, le bureau, rien de gardé : rien", () => {
    expect(r(h(StartLetzterPlan, { konto: { role: "mitarbeiter", mitarbeiter_id: "ma-2" } }))).toBe(""); expect(r(h(StartLetzterPlan, { konto: { role: "chefin", mitarbeiter_id: "ma-1" } }))).toBe(""); expect(r(h(StartLetzterPlan, {}))).toBe("");
    m.clear(); expect(r(h(StartLetzterPlan, { konto: { role: "mitarbeiter", mitarbeiter_id: "ma-1" } }))).toBe(""); });
  it("sa copie est à l'écran : « Der Start hängt? » ne vient pas ; sans copie, il vient", () => {
    const doc = (da) => { const kinder = []; const el = () => ({ setAttribute() {}, appendChild() {}, addEventListener() {}, style: {} }); return { kinder, body: { appendChild: (x) => kinder.push(x) }, createElement: el, querySelector: (s) => (da && s.includes("start.letzter-plan") ? { nodeType: 1 } : null) }; };
    const mit = doc(true), ohne = doc(false); hilfeZeigen(mit); const weg = hilfeZeigen(ohne); expect(mit.kinder).toHaveLength(0); expect(ohne.kinder).toHaveLength(1); weg(); });
  it("monté sur l'écran de démarrage", () => { expect(readFileSync("src/legacy/App.jsx", "utf8")).toContain("<BootWache/><StartLetzterPlan konto={account}/>"); });
});
