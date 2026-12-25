// S5 25.12 — une maison dite à une lettre près, ou en deux mots ; deux maisons possibles : aucune. Monde inventé.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { hausIm } = await import("../../modules/assistent/voll1224/haus-unterkunft.js");
const H = ["Haus Übungsblick", "Pension Probe", "Wohnung Modell"].map((name, id) => ({ id, name }));
it("wohnung model, aus übungs blick", () => {
  for (const [s, n] of [["Buche Dario Beispiel in wohnung model, ab montag", "Wohnung Modell"], ["Buche Dario in aus übungs blick, ab montag", "Haus Übungsblick"], ["Buche Dario in Pension Probe", "Pension Probe"]]) expect(hausIm(s, H).haus?.name, s).toBe(n);
  expect(hausIm("Buche Dario in die Wohnung", H)).toEqual({}); expect(hausIm("in model", [{ id: 1, name: "Haus Modell" }, { id: 2, name: "Pension Modele" }])).toEqual({});
});
