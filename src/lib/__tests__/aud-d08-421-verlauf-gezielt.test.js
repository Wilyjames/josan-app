// ============================================================
//  AUDIT 04.11.2026 · LOT B · AUD-D08-421 — la fenêtre vive de l'encart
//  « Erfahrung » se lit en UNE requête ciblée (`verlauf_gezielt`) et non plus
//  en feuilletant `verlauf_seite` page après page. Porte absente (PGRST202) :
//  la lecture d'hier, filtrée de même. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";

const rufe = [];
let antwort = null;
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn, args) => { rufe.push([fn, args]); return antwort(fn, args); } },
}));
const { tabelleGezielt } = await import("../verlaufTabelle.js");
const zeile = (i, aktion) => ({ server_id: i, id: "e" + i, ts: "2026-10-20T08:00:00+00:00", domaene: "ln", aktion, akteur: "Probe", ref: null, details: null, demo: false });

beforeEach(() => { rufe.length = 0; });

describe("AUD-D08-421 · tabelleGezielt", () => {
  it("une seule requête verlauf_gezielt, les lignes rendues comme verlauf_seite", async () => {
    antwort = () => ({ data: { zeilen: [zeile(1, "ln_abgelehnt")], abgeschnitten: false }, error: null });
    const r = await tabelleGezielt({ aktionen: ["ln_abgelehnt"], ids: ["x"], von: "2026-10-01T00:00:00.000Z" });
    expect(rufe.map((x) => x[0])).toEqual(["verlauf_gezielt"]);
    expect(rufe[0][1]).toMatchObject({ p_aktionen: ["ln_abgelehnt"], p_ids: ["x"], p_von: "2026-10-01T00:00:00.000Z" });
    expect(r.eintraege.map((e) => [e.id, e.aktion])).toEqual([["e1", "ln_abgelehnt"]]);
    expect(r.abgeschnitten).toBe(false);
  });
  it("porte absente : verlauf_seite, filtré sur les mêmes critères", async () => {
    antwort = (fn) => (fn === "verlauf_gezielt" ? { data: null, error: { code: "PGRST202", message: "fehlt" } }
      : { data: [zeile(1, "sonstiges"), zeile(2, "ln_abgelehnt")], error: null });
    const r = await tabelleGezielt({ aktionen: ["ln_abgelehnt"] });
    expect(rufe.map((x) => x[0])).toEqual(["verlauf_gezielt", "verlauf_seite"]);
    expect(r.eintraege.map((e) => e.id)).toEqual(["e2"]);
  });
  it("sans critère : aucune requête", async () => {
    expect(await tabelleGezielt({})).toEqual({ eintraege: [], abgeschnitten: false });
    expect(rufe).toEqual([]);
  });
  it("l'encart lit la fenêtre vive ciblée (erfahrungsQuellenLesen)", () => {
    const t = fs.readFileSync(new URL("../erfahrung/lesen.js", import.meta.url), "utf8");
    expect(t).toMatch(/verlaufListeGezielt\(archivBedarf\(lehren(, mitPlan)?\)/);
    expect(t).not.toMatch(/\bverlaufListe\(\)/);
  });
});
