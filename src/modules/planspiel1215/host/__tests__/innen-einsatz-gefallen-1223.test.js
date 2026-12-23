// K10 · 23.12.2026 — une clé du magasin tombée n'est pas une liste vide : la source manque, le modèle dit « nicht gelesen ». Données inventées.
import { describe, expect, it } from "vitest";
import { ohneGefallene } from "../innenModellEinsatz1222.js";

const tot = (...k) => (keys) => (keys.some((x) => k.includes(x)) ? { key: keys[0], status: 503 } : null);
describe("Einsatzleitung · eine gefallene Lesung ist keine leere Liste", () => {
  it("die gefallene Quelle fehlt, die anderen bleiben", () => {
    const r = { fahrgemeinschaften: [], vorschlaege: [{ id: "v1" }] };
    expect(ohneGefallene("fahrgemeinschaft", r, tot("state:fahrgemeinschaften"))).toEqual({ vorschlaege: [{ id: "v1" }] });
    expect(ohneGefallene("fuhrpark", { uebersicht: { fahrzeuge: [] } }, tot("state:fuhrpark"))).toEqual({});
    expect(ohneGefallene("unterkunft", { unterkuenfte: [] }, tot("state:unterkunft"))).toEqual({});
  });
  it("gelesen und leer bleibt leer, als dasselbe Objekt", () => {
    const r = { unterkuenfte: [] };
    expect(ohneGefallene("unterkunft", r, () => null)).toBe(r);
    expect(ohneGefallene("unbekannt", r, tot("state:unterkunft"))).toBe(r);
  });
  it("eine kaputte Fehlerliste nimmt nichts weg", () => {
    const r = { unterkuenfte: [] };
    expect(ohneGefallene("unterkunft", r, () => { throw new Error("x"); })).toBe(r);
  });
});
