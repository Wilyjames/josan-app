//  PLANSPIEL 1222 · K7 — l'escalier : chaque action une fois, l'historique mesuré, Lohn compté sans nom, Geld fixe.
import { describe, it, expect } from "vitest";
import { probe } from "./_probe.js";
import { treppeModell, sucheAktionen } from "../treppe.js";

describe("K7 · l'escalier des niveaux", () => {
  it("chaque action est sur une seule marche ; signaux exclus ; Lohn compté", () => {
    const q = probe().autonomie, m = treppeModell(q), alle = m.stufen.flatMap((s) => s.aktionen.map((a) => a.id)), soll = q.zeilen.filter((z) => z.art === "aktion" && z.d !== "lohn").map((z) => z.id);
    expect([...alle].sort()).toEqual([...soll].sort()); expect(m.lohn).toBe(1); expect(JSON.stringify(m)).not.toContain("k_lohn"); expect(m.stufen.map((s) => s.n)).toEqual([1, 2, 3, 4, 5]);
  });
  it("historique mesuré, jamais « 0 » sans mesure ; Geld fixe", () => {
    const je = Object.fromEntries(treppeModell(probe().autonomie).stufen.flatMap((s) => s.aktionen).map((a) => [a.id, a]));
    expect(je.k_hoch).toMatchObject({ verlauf: "14 ausgeführt, 1 korrigiert, 0 Fehler in 28 Tagen", urteil: "Stufe 3 möglich" }); expect(je.k_runter.urteil).toBe("Stufe 3 ratsam"); expect(je.k_ohne.verlauf).toBe("noch kein Verlauf in 28 Tagen"); expect(je.k_geld).toMatchObject({ verlauf: null, urteil: "Stufe bleibt fest" });
  });
  it("un niveau illisible n'est mis sur aucune marche ; rien lu : dit", () => {
    const q = probe().autonomie; const m = treppeModell({ ...q, zeilen: [{ ...q.zeilen[0], stufe: null }, { ...q.zeilen[1], verlauf: null }] }); expect(m.ohneStufe).toBe(1); expect(m.stufen.flatMap((s) => s.aktionen)).toHaveLength(1); expect(m.stufen[2].aktionen[0].verlauf).toBe("Verlauf nicht gelesen");
    expect(treppeModell(null).gelesen).toBe(false); expect(treppeModell({ fehler: "x" }).gelesen).toBe(false);
  });
  it("domaine et recherche", () => { expect(treppeModell(probe().autonomie, { bereich: "geld" }).stufen.flatMap((s) => s.aktionen).map((a) => a.id)).toEqual(["k_geld"]); const l = treppeModell(probe().autonomie).stufen[1].aktionen; expect(sucheAktionen(l, "tüv termin").map((a) => a.id)).toEqual(["k_weg"]); expect(sucheAktionen(l, " ")).toBe(l); });
});
