import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tauschKarten } from "../tauschAnsicht.js";
import { tauschFuerDich } from "../tauschRepository.js";

describe("MA v22 · Tausch an mich (UI Für dich)", () => {
  it("seuls les Tausch qui attendent MA réponse deviennent des cartes", () => {
    const l = { eintraege: [
      { id: "t1", status: "vorgeschlagen", fuer_dich: true, von: { name: "Max" }, schicht: { woche: "KW45", d: 1 }, grund: "Arzt" },
      { id: "t2", status: "angenommen", fuer_dich: false, von: { name: "Y" }, schicht: { woche: "KW45", d: 2 } },
    ] };
    const k = tauschKarten(tauschFuerDich(l));
    expect(k).toEqual([{ id: "t1", titel: "Tausch an mich", von: "Max", schicht: "KW45 · Di", grund: "Arzt" }]);
  });
  it("entrée incomplète : pas de crash, rien d'inventé", () => {
    expect(tauschKarten([{ id: "x" }])[0].schicht).toBe("");
    expect(tauschKarten(null)).toEqual([]);
  });
  it("le composant répond par antworten(id, ja) ; lecture seule désactive", () => {
    const src = readFileSync(new URL("../components/MaFuerDich.jsx", import.meta.url), "utf8");
    expect(src).toContain("tauschRepo.antworten(t.id, ja)");
    expect((src.match(/disabled=\{nurLesen\} onClick=\{\(\) => antwort/g) || []).length).toBe(2);
  });
});
