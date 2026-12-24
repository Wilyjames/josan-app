// MA-3 · 24.12.2026 — « Abbrechen » vide le brouillon de la Kraftstoff-Anfrage ; ✕ (fermer) et une correction le gardent.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import TankBlattNeu from "../TankBlattNeu.jsx";
import { entwurfKey } from "../../kraftstoff/anfrageEntwurf.js";

const alt = globalThis.localStorage; let lager;
beforeEach(() => { lager = new Map([[entwurfKey("m1"), "{}"]]); Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k) => lager.get(k) ?? null, setItem: (k, v) => lager.set(k, v), removeItem: (k) => lager.delete(k) } }); });
afterEach(() => { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: alt }); });
const knopf = (el, name) => { const s = [el]; while (s.length) { const x = s.pop(); if (Array.isArray(x)) s.push(...x); else if (x && x.props) { if (x.props["data-a"] === name) return x; s.push(x.props.children); } } return null; };
const blatt = (korrektur, zu) => TankBlattNeu({ me: { id: "m1" }, name: "Mara", onClose: zu, korrektur });

describe("le brouillon", () => {
  it("Abbrechen : fermé et vidé", () => { let zu = 0; knopf(blatt(null, () => { zu++; }), "nkAbbrechen").props.onClick(); expect(zu).toBe(1); expect(lager.has("v2:kraftstoff:entwurf:m1")).toBe(false); });
  it("✕ : fermé, gardé ; annuler une correction : gardé", () => { knopf(blatt(null, () => {}), "close").props.onClick(); knopf(blatt({ id: "a1" }, () => {}), "nkAbbrechen").props.onClick(); expect(lager.size).toBe(1); });
});
