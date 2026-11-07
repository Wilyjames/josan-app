import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gesendetAnsicht, schritt } from "../gesendetAnsicht.js";

describe("MA v22 · Gesendet", () => {
  it("3 étapes ; « In Bearbeitung » seulement si le serveur a un statut intermédiaire", () => {
    expect(schritt("eingereicht")).toEqual({ st: 0, res: null });
    expect(schritt("rueckfrage")).toEqual({ st: 1, res: null });
    expect(schritt("genehmigt")).toEqual({ st: 2, res: "Genehmigt" });
    expect(schritt("abgelehnt").res).toBe("Abgelehnt");
  });
  it("liste : les miens, le plus récent d'abord, sans supprimés", () => {
    const l = [
      { id: "a", typ: "urlaub", name: "X", status: "genehmigt", von: "2026-11-19", bis: "2026-11-20", erstellt: "2026-11-02" },
      { id: "b", typ: "krank", name: "X", status: "eingereicht", erstellt: "2026-11-05" },
      { id: "c", typ: "urlaub", name: "Y", status: "eingereicht", erstellt: "2026-11-06" },
      { id: "d", typ: "urlaub", name: "X", status: "eingereicht", erstellt: "2026-11-07", deletedAt: "x" },
    ];
    const r = gesendetAnsicht(l, (a) => a.name === "X");
    expect(r.map((k) => k.id)).toEqual(["b", "a"]);
    expect(r[1].zeile).toBe("19.11. – 20.11.");
    expect(r[1].schritte[2]).toBe("Genehmigt");
  });
  it("câblage : App.jsx 22520 lignes, 2 lignes, import dans le wrapper seulement", () => {
    const s = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(s.split("\n").length).toBe(22521);
    expect(s).toContain('setSeg("gs")');
    expect(s).toContain("<MaChatSchichten gesendet ");
    expect(s).not.toContain("MaGesendet");
  });
});
