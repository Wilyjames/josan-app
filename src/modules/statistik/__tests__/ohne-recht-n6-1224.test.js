// N6 · 24.12.2026 — fehlt der Kraftstoff, weil das Profil ihn nicht sehen darf, oder weil die Lesung gefallen ist ? Erfunden.
import { describe, expect, it } from "vitest";
import { fehltWeil, kraftstoffOhneRecht } from "../quellenGelesen1224.js";
import { verhindertBefund } from "../../zwillingRegler/verhalten/appZwilling.js";
describe("warum etwas fehlt", () => {
  it("gefallene Lesung : bleibt « nicht gelesen »", () => {
    expect(kraftstoffOhneRecht({ rollen: ["projektmanager"], fehlerFuer: () => ({ status: 503 }) })).toBe(false);
    expect(kraftstoffOhneRecht({ rollen: [], fehlerFuer: () => null })).toBe(false);
    expect(fehltWeil({ ohne: ["material"] })).toMatch(/nicht gelesen/);
  });
  it("Bilanz : gelesen und leer, unterwegs, gefallen", () => {
    expect(verhindertBefund({ fotos: 0 }).ruhigText).toMatch(/noch kein Vergleich/); expect(verhindertBefund({ fotos: 0 }).ruhigSub).toMatch(/noch keine Woche gespeichert/);
    expect(verhindertBefund({ fotos: 3 }).ruhigSub).toMatch(/3 gespeicherte Wochen/);
    expect(verhindertBefund({ fotos: 1, bilanz: { zeitraum: {} }, verlaufLaedt: true }).ruhigText).toMatch(/wird gelesen/);
    expect(verhindertBefund({ fotos: null }).ruhigText).toBe("Verhindert: nicht gemessen");
  });
});
