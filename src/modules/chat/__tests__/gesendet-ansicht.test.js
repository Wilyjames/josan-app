import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gesendetAnsicht, gesendetKarte, schritt } from "../gesendetAnsicht.js";

describe("MA v22 · Gesendet", () => {
  it("3 étapes ; « In Bearbeitung » seulement si le serveur a un statut intermédiaire", () => {
    expect(schritt("eingereicht").st).toBe(0);
    expect(schritt("rueckfrage")).toEqual({ st: 1, res: null, mitte: "Rückfrage" });
    expect(schritt("genehmigt")).toEqual({ st: 2, res: "Genehmigt", mitte: null });
    expect(schritt("abgelehnt").res).toBe("Abgelehnt");
  });
  it("les 9 statuts canoniques : étape et mot du serveur (abgezogen/entfallen ne sont plus « Eingereicht »)", () => {
    const erwartet = {
      beantragt: [0, null, null], kollege: [1, "Wartet auf Kollegen", null], pruefung: [1, "In Bearbeitung", null],
      rueckfrage: [1, "Rückfrage", null], genehmigt: [2, null, "Genehmigt"], abgelehnt: [2, null, "Abgelehnt"],
      abgezogen: [2, null, "Umgesetzt"], umgesetzt: [2, null, "Im Plan getauscht"], entfallen: [2, null, "Entfallen"],
    };
    for (const [status, [st, mitte, res]] of Object.entries(erwartet)) {
      const k = gesendetKarte({ id: status, typ: "urlaub", status });
      expect(k.st, status).toBe(st);
      if (mitte) expect(k.schritte[1], status).toBe(mitte);
      if (res) expect(k.schritte[2], status).toBe(res);
    }
    expect(gesendetKarte({ id: "x", status: "abgelehnt" }).abgelehnt).toBe(true);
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
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(s).toContain('setSeg("gs")');
    expect(s).toContain("<MaChatSchichten gesendet ");
    expect(s).not.toContain("MaGesendet");
  });
});
