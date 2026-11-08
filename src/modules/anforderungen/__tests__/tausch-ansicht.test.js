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
  it("d de 0 à 13 : semaine suivante marquée KW+1 ; hors plage rien", () => {
    const k = (d) => tauschKarten([{ id: "x", schicht: { woche: "KW45", d } }])[0].schicht;
    expect(k(0)).toBe("KW45 · Mo"); expect(k(6)).toBe("KW45 · So");
    expect(k(7)).toBe("KW45 · Mo (KW+1)"); expect(k(13)).toBe("KW45 · So (KW+1)");
    expect(k(14)).toBe("KW45"); expect(k(-1)).toBe("KW45");
  });
  it("entrée incomplète : pas de crash, rien d'inventé", () => {
    expect(tauschKarten([{ id: "x" }])[0].schicht).toBe("");
    expect(tauschKarten(null)).toEqual([]);
  });
  it("le composant répond par antworten(id, ja) ; lecture seule désactive", () => {
    const src = readFileSync(new URL("../components/MaFuerDich.jsx", import.meta.url), "utf8");
    expect(src).toContain("tauschRepo.antworten(t.id, ja)");
    expect((src.match(/disabled=\{nurLesen \|\| !!sendet\[t\.id\]\}[^\n]*onClick=\{\(\) => antwort/g) || []).length).toBe(2);
    expect(src).toContain("if (laufend.current.has(t.id)) return;");
  });
  it("viewAs / Nur-Ansicht : aucune lecture RPC (auth.uid = compte connecté), rien d'affiché", () => {
    const src = readFileSync(new URL("../components/MaFuerDich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/if \(nurLesen\) return undefined;\s*\n\s*repo\.fuerDich\(\)/);   // la garde précède les deux lectures
    expect(src).toContain("if (nurLesen || (offenAnf === 0 && tausch.length === 0)) return null;");
  });
  it("fuerDichAnsicht : la Fälligkeit du serveur est lue telle quelle (aucun objet de remplacement)", () => {
    const src = readFileSync(new URL("../fuerDichAnsicht.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/faelligkeit\s*(\|\||\?\?)\s*\{/);
  });
});
