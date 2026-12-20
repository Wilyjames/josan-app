// FIX-VITESSE 1216 · point 3 (audit 3 C1 ①) — xlsx et pdf-lib hors du démarrage, sous `perf:vendor_export_1216`.
// ① lib/xlsxZellen.js rend EXACTEMENT ce que rend SheetJS (encode_cell, decode_range) ;
// ② la clé AUS laisse le plan de découpage tel quel (pas de groupe, plugin seul) ; AN ajoute le groupe et la redirection.
import { describe, it, expect, afterEach } from "vitest";
import * as XLSX from "xlsx";
import { utils } from "../../lib/xlsxZellen.js";
import { chunkPlan, VENDOR_EXPORT, VENDOR_EXPORT_UMLEITUNG, VENDOR_EXPORT_MIT } from "../../../scripts/lib/chunk-plan.mjs";

describe("xlsxZellen = SheetJS", () => {
  it("encode_cell sur une grille (lignes 0..1200, colonnes 0..800)", () => {
    for (let r = 0; r <= 1200; r += 7) for (let c = 0; c <= 800; c++) expect(utils.encode_cell({ r, c })).toBe(XLSX.utils.encode_cell({ r, c }));
  });
  it("decode_range : plages, cellule seule, $ absolus, vide", () => {
    for (const s of ["A1:B2", "A7:AH500", "C3", "$A$1:$Z$99", "XFD1048576", "A1:XFD1048576", "", "AA10:A1"]) expect(utils.decode_range(s)).toEqual(XLSX.utils.decode_range(s));
  });
});

describe("chunk-plan sous la clé", () => {
  const avant = process.env.VITE_PERF_VENDOR_EXPORT_1216;
  afterEach(() => { if (avant === undefined) delete process.env.VITE_PERF_VENDOR_EXPORT_1216; else process.env.VITE_PERF_VENDOR_EXPORT_1216 = avant; });
  it("AUS : aucun groupe vendor-export, un seul plugin (objet)", () => {
    delete process.env.VITE_PERF_VENDOR_EXPORT_1216;
    const p = chunkPlan();
    expect(p.gruppen.map((g) => g.name)).not.toContain("vendor-export");
    expect(Array.isArray(p.plugin)).toBe(false);
    expect(p.plugin.resolveId).toBeUndefined();
  });
  it("« 1 » ou « true » ne valent pas AN", () => {
    for (const v of ["1", "true", "AN"]) { process.env.VITE_PERF_VENDOR_EXPORT_1216 = v; expect(chunkPlan().gruppen.map((g) => g.name)).not.toContain("vendor-export"); }
  });
  it("AN : groupe avant vendor, redirection de registerV5.js seul", async () => {
    process.env.VITE_PERF_VENDOR_EXPORT_1216 = "an";
    const p = chunkPlan();
    const g = p.gruppen.find((x) => x.name === "vendor-export");
    expect(g.priority).toBeGreaterThan(p.gruppen.find((x) => x.name === "vendor").priority);
    expect(g.priority).toBeLessThan(p.gruppen.find((x) => x.name === "vendor-start").priority);
    for (const id of ["/x/node_modules/xlsx/xlsx.mjs", "/x/node_modules/pdf-lib/es/index.js", "/x/node_modules/@pdf-lib/standard-fonts/es/index.js", "/x/node_modules/pako/index.js"]) expect(VENDOR_EXPORT.test(id)).toBe(true);
    for (const id of ["/x/node_modules/qrcode/lib/index.js", "/x/node_modules/react/index.js", "/x/node_modules/exceljs/x.js", "/x/src/lib/excel.js"]) expect(VENDOR_EXPORT.test(id)).toBe(false);
    const [, u] = p.plugin;
    expect(u.enforce).toBe("pre");
    const ctx = { resolve: async (s) => ({ id: s }) };
    expect(await u.resolveId.call(ctx, "xlsx", "/r/src/modules/ln/erloesSchicht.js")).toBeNull();
    expect(await u.resolveId.call(ctx, "pdf-lib", "/r" + VENDOR_EXPORT_UMLEITUNG.von)).toBeNull();
    expect((await u.resolveId.call(ctx, "xlsx", "/r" + VENDOR_EXPORT_UMLEITUNG.von)).id).toBe("." + VENDOR_EXPORT_UMLEITUNG.nach);
  });
  it("C3 (17.12) AN : les modules à la demande des seules bibliothèques d'export, en dernier (après faul-klein) ; AUS : absent", () => {
    process.env.VITE_PERF_VENDOR_EXPORT_1216 = "an";
    const g = chunkPlan().gruppen.filter((x) => x.name === "vendor-export");
    expect(g).toHaveLength(2);
    const [, mit] = g.sort((a, b) => b.priority - a.priority);
    expect(mit.priority).toBeLessThan(chunkPlan().gruppen.find((x) => x.name === "faul-klein").priority);
    for (const k of VENDOR_EXPORT_MIT) expect(mit.test("/r" + k)).toBe(true);
    for (const k of ["/r/src/lib/dokument/original/tabelle.js", "/r/src/lib/dokument/original/unterschriftFelder.js", "/r/src/lib/dokument/pdf.js"]) expect(mit.test(k)).toBe(false);
    delete process.env.VITE_PERF_VENDOR_EXPORT_1216;
    expect(chunkPlan().gruppen.filter((x) => x.name === "vendor-export")).toHaveLength(0);
  });
});
