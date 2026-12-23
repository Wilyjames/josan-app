// A1 (23.12.2026) — le PDF et l'Excel de la semaine portent le matériel de chaque jour.
import { describe, it, expect, vi, afterEach } from "vitest";
import { zeileNr, APP, ausfuehren } from "../../__tests__/lot-c-app-1111/_app.js";
import { emptyBlock } from "../woche.js";
import { materialDesTages } from "../planMaterial1223.js";
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const raus = vi.hoisted(() => ({ blob: null }));
vi.mock("../dateiAusgabe.js", async (orig) => ({ ...(await orig()), dateiAusgeben: async ({ blob }) => { raus.blob = blob; } }));

const woche = () => {
  const b = emptyBlock();
  [0, 1].forEach((d) => { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Musterkunde" }; });
  b.mat = [{ tag: 0, name: "Warnkegel <A>", menge: 3, einheit: "Stück", standort: "LKW 7" }, { tag: 0, name: "Absperrband", menge: 2 }, { tag: 0, name: " " }];
  return { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [b] };
};

describe("matériel de la semaine", () => {
  it("une ligne par article du jour, rien pour un jour sans matériel ni pour une ligne vide", () => {
    const w = woche();
    expect(materialDesTages(w, w.blocks[0], 0)).toEqual(["Warnkegel <A> 3 Stück (LKW 7)", "Absperrband ×2"]);
    expect(materialDesTages(w, w.blocks[0], 1)).toEqual([]);
  });
  it("Excel (Baukasten) : le matériel est dans la feuille, sous l'équipe du jour", async () => {
    const { exportBaukastenExcel } = await import("../excel.js");
    const meldung = vi.fn();
    await exportBaukastenExcel({ weeks: [woche()] }, meldung);
    expect(meldung).toHaveBeenCalledWith("Excel (Baukasten-Format) erstellt");
    const M = await import("exceljs"), wb = new (M.default || M).Workbook();
    await wb.xlsx.load(Buffer.from(await raus.blob.arrayBuffer()));
    const texte = []; wb.worksheets[0].eachRow((r) => texte.push([r.getCell(1).value, r.getCell(2).value]));
    const i = texte.findIndex(([a]) => a === "Material");
    expect(texte[i][1]).toBe("Warnkegel <A> 3 Stück, Aufbau und Abbau (LKW 7)");
    expect(texte[i + 1][1]).toBe("Absperrband ×2, Aufbau und Abbau");
    expect(texte.filter(([a]) => a === "Material")).toHaveLength(1);
  });
});

describe("Plan als PDF", () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  it("le matériel est imprimé, échappé", async () => {
    const a = zeileNr("function printEinsatzplan(week"); let e = a; while (APP[e] !== "}") e++;
    const code = `${APP.slice(a, e + 1).join("\n")}\nreturn printEinsatzplan;`;
    const [D, Fm, Fu, Tm, Wo] = await Promise.all([import("../dates.js"), import("../format.js"), import("../funktionen.js"), import("../tagMarken.js"), import("../woche.js")]);
    let html = ""; const fenster = { open: () => ({ document: { write: (h) => { html = h; }, close() {} }, focus() {}, print() {} }) };
    const namen = { ...D, ...Fm, ...Fu, ...Tm, ...Wo, esc, materialDesTages, tt: (x) => x, activeLocale: () => "de-DE", LOGO: "", FONT_STACK: "sans-serif", window: fenster, setTimeout: () => {},
      treffpunktTeile: () => ({ text: "", url: "" }), sichereUrl: () => "", treffpunktLinkLabel: () => "", tagesSpanne: () => ({ mehrtaegig: false }) };
    delete namen.default;
    const w = woche(), sagen = vi.fn();
    ausfuehren(code, namen)(w, sagen, [w]);
    expect(sagen).not.toHaveBeenCalled();
    expect(html).toContain("📦 Material: Warnkegel &lt;A&gt; 3 Stück, Aufbau und Abbau (LKW 7) · Absperrband ×2, Aufbau und Abbau");
    expect(html.split("📦").length - 1).toBe(1);
  });
});
