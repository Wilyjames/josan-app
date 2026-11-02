// ============================================================
//  26.10.2026 · W2 P17/P21 — LE DÉMARRAGE N'EMPILE PLUS SES LECTURES, LA
//  LOUPE ET LE PLAN NE REFONT PLUS L'HISTOIRE À CHAQUE FRAPPE.
//   P17 ① `bootVorab` lance tout au même instant et rend chaque résultat à
//       sa place ; un échec est rendu tel quel, à l'endroit de l'attente.
//   P17 ② l'hôte branche bien la vague (texte, zéro ligne de plus).
//   P21 ③ `gemerkt` : une fois par version de `data`, recalculé sur une neuve.
//   P21 ④ l'index matériel de la loupe rend le MÊME stock que la liste
//       entière — `verbrauch` égarés d'autres articles compris — et ne se
//       rebâtit pas à la frappe suivante.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs"; import process from "node:process";
import { bootVorab } from "../ladeplan.js";
import { gemerkt } from "../planSelektoren.js";
import { materialIndex, baustellenIndex, sucheAlles } from "../globalSuche.js";
import { artikelStand } from "../../modules/material/logic.js";

describe("P17 · bootVorab", () => {
  it("① tout part ensemble ; chaque valeur revient à sa place", async () => {
    const gestartet = [];
    let loesen;
    const v = bootVorab({
      a: () => { gestartet.push("a"); return new Promise((r) => { loesen = r; }); },
      b: () => { gestartet.push("b"); return 2; },
    });
    await Promise.resolve(); await Promise.resolve();
    expect(gestartet, "b attendait a").toEqual(["a", "b"]);
    loesen(1);
    expect(await v.a()).toBe(1);
    expect(await v.b()).toBe(2);
  });
  it("① un échec se lève à l'attente, sans rejet orphelin entre-temps", async () => {
    const orphelins = [];
    const h = (e) => orphelins.push(e);
    process.on("unhandledRejection", h);
    const v = bootVorab({ x: () => Promise.reject(new Error("tombé")) });
    await new Promise((r) => setTimeout(r, 20));
    await expect(v.x()).rejects.toThrow("tombé");
    process.off("unhandledRejection", h);
    expect(orphelins).toEqual([]);
  });
  it("② l'hôte attend les Stammdaten, la migration et la paie par la vague", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("const sd=await vorab.sd();");
    expect(app).toContain("await vorab.mig();");
    expect(app).toContain("=await vorab.lohn();");
    expect(app).toMatch(/const fenster=wochenFenster\(idx\|\|\[\]\);const vorab=bootVorab\(/);
  });
});

describe("P21 · une fois par version", () => {
  it("③ gemerkt", () => {
    let n = 0;
    const d1 = { weeks: [] };
    expect(gemerkt(d1, "k", () => ++n)).toBe(1);
    expect(gemerkt(d1, "k", () => ++n)).toBe(1);
    expect(gemerkt({ ...d1 }, "k", () => ++n), "une version neuve recalcule").toBe(2);
    expect(gemerkt(d1, "autre", () => ++n)).toBe(3);
  });

  it("④ l'index matériel rend le même stock que la liste entière", () => {
    const inventar = [
      { id: "a1", name: "Bohrer", bestand: 5 },
      { id: "a2", name: "Kabel", bestand: 10, einheit: "m" },
    ];
    const bewegungen = [
      { id: "b1", artikelId: "a1", typ: "ausgabe", menge: 2, baustelle: "P-Muster", ts: "2026-10-01T08:00:00Z", empfaenger: "M1" },
      { id: "b2", artikelId: "a1", typ: "rueckgabe", menge: 1, baustelle: "P-Muster", ts: "2026-10-03T08:00:00Z" },
      { id: "b3", artikelId: "a2", typ: "ausgabe", menge: 4, baustelle: "P-Zwei", ts: "2026-10-02T08:00:00Z" },
      { id: "b4", artikelId: "a2", typ: "verbrauch", menge: 1, baustelle: "P-Zwei", ts: "2026-10-04T08:00:00Z" },
    ];
    const material = { inventar, bewegungen };
    const idx = materialIndex(material);
    for (const e of idx) {
      expect(e.stand).toEqual(artikelStand(e.a, bewegungen));
      const letzte = [...bewegungen].filter((b) => b.artikelId === e.a.id)
        .sort((x, z) => String(z.ts || "").localeCompare(String(x.ts || "")))[0];
      expect(e.letzte).toBe(letzte);
    }
    expect(materialIndex(material), "rebâti à la frappe suivante").toBe(idx);
    expect(materialIndex({ inventar, bewegungen: [...bewegungen] }), "mouvements neufs : index neuf").not.toBe(idx);
  });

  it("④ la loupe trouve toujours le Kasten et l'article", () => {
    const weeks = [{ tag: "26.10-01.11.26", blocks: [{ titles: ["P-Muster"], addr: "Hauptstr. 1", days: [{ anr: "A-77" }] }] }];
    expect(baustellenIndex(weeks)).toBe(baustellenIndex(weeks));
    const r = sucheAlles("a-77", { weeks, allow: ["plan"] });
    expect(r.map((x) => x.titel)).toContain("P-Muster");
    const m = sucheAlles("bohrer", { material: { inventar: [{ id: "a1", name: "Bohrer", bestand: 1 }], bewegungen: [] }, allow: ["material"] });
    expect(m.map((x) => x.titel)).toContain("Bohrer");
  });
});
