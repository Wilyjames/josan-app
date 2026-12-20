// C2-SEUL-REINHEIT (lot I117, compte 2, 19.12.2026) — kern/__tests__/reinheit.js NE LIT JAMAIS un fichier de paie.
// Contre-épreuve sur une COPIE de kern/zeit.js (fichier pur) écrite dans un dossier temporaire, à laquelle on ajoute un faux
// import vers « ./lohnKopie.js » (fichier inventé, posé à côté) : reinheit rend un `verboten` qui NOMME le chemin, et la trace
// de node:fs (readFileSync espionné) prouve que ce chemin n'a jamais été lu. Les .jsx sans extension sont résolus.
// À lancer seul, --maxWorkers=1, en TZ=UTC puis TZ=Europe/Berlin.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const GELESEN = [];
vi.mock("node:fs", async (orig) => {
  const fs = await orig();
  return { ...fs, readFileSync: (p, ...r) => { GELESEN.push(String(p)); return fs.readFileSync(p, ...r); } };
});
const { reinheit, NIE_OEFFNEN } = await import("./reinheit.js");
const { readFileSync: lesenEcht } = await vi.importActual("node:fs");

let DIR;
const lohnGelesen = () => GELESEN.filter((p) => NIE_OEFFNEN(p));   // la liste de paie, et elle seule
beforeAll(() => {
  DIR = mkdtempSync(join(tmpdir(), "reinheit-paie-"));
  const zeit = lesenEcht(resolve(__dirname, "../zeit.js"), "utf8");
  writeFileSync(join(DIR, "zeit.js"), zeit);                                                   // la copie, telle quelle
  writeFileSync(join(DIR, "zeitPlusP.js"), `${zeit}\nimport { x } from "./lohnKopie.js";\n`);   // la copie + un faux import de paie
  writeFileSync(join(DIR, "lohnKopie.js"), "export const x = 1;\n");                           // inventé ; ne doit JAMAIS être lu
  writeFileSync(join(DIR, "mitJsx.js"), `${zeit}\nimport { B } from "./Bild";\n`);
  writeFileSync(join(DIR, "Bild.jsx"), "export const B = 1;\n");
  writeFileSync(join(DIR, "PBild.js"), 'import { x } from "./lohnKopie.js";\n');           // un départ qui mène à la paie par un .js
  writeFileSync(join(DIR, "mitPJsx.js"), 'import { L } from "./lohnAnsicht";\n');
  writeFileSync(join(DIR, "lohnAnsicht.jsx"), "export const L = 1;\n");                        // lohn* en .jsx, sans extension dans l'import
});
afterAll(() => { if (DIR) rmSync(DIR, { recursive: true, force: true }); });

describe("reinheit · garde de paie (jamais ouverte)", () => {
  it("la copie de kern/zeit.js seule : verdict vide, aucun lohn", () => {
    GELESEN.length = 0;
    const r = reinheit(join(DIR, "zeit.js"), { erlaubtUnter: DIR });
    expect(r.verboten).toEqual([]);
    expect(r.lohn).toEqual([]);
  });
  it("contre-épreuve : un faux import vers lohnKopie.js → ROUGE en le nommant, sans lecture (trace fs)", () => {
    GELESEN.length = 0;
    const r = reinheit(join(DIR, "zeitPlusP.js"), { erlaubtUnter: DIR });
    const ziel = join(DIR, "lohnKopie.js");
    expect(r.verboten).toEqual([`${join(DIR, "zeitPlusP.js")}: Lohn ${ziel} (nie geöffnet)`]);
    expect(r.lohn).toEqual([ziel]);
    expect(r.dateien).not.toContain(ziel);
    expect(GELESEN).toContain(join(DIR, "zeitPlusP.js"));   // la trace est vivante
    expect(lohnGelesen()).toEqual([]);
  });
  it("un départ de paie n'est pas ouvert non plus", () => {
    GELESEN.length = 0;
    const r = reinheit(join(DIR, "lohnKopie.js"));
    expect(r.lohn).toEqual([join(DIR, "lohnKopie.js")]);
    expect(r.dateien).toEqual([]);
    expect(lohnGelesen()).toEqual([]);
  });
  it("« ./Bild » se résout en Bild.jsx (avant : « unauflösbar »)", () => {
    const r = reinheit(join(DIR, "mitJsx.js"), { erlaubtUnter: DIR });
    expect(r.verboten).toEqual([]);
    expect(r.dateien).toContain(join(DIR, "Bild.jsx"));
  });
  it("lohn* en .jsx, importé sans extension : reconnu au nom, jamais lu", () => {
    GELESEN.length = 0;
    const r = reinheit(join(DIR, "mitPJsx.js"));
    expect(r.lohn).toEqual([join(DIR, "lohnAnsicht.jsx")]);
    expect(lohnGelesen()).toEqual([]);
  });
  it("NIE_OEFFNEN : la liste de keine-paie, plus tout nom lohn*", () => {
    for (const p of ["/r/src/lib/lohnKontoProfile.js", "/r/src/lib/lohn/x.js", "/r/src/modules/lohn/a/b.jsx", "/r/src/x/lohnsaetze2026.json",
      "/r/src/x/AbwesenheitenView.jsx", "/r/src/lib/woche.js", "/r/src/x/vertretungQuelle.js", "/r/src/x/lohnPruefung.js", "/r/src/x/lohnDaten.json"]) expect(NIE_OEFFNEN(p), p).toBe(true);
    for (const p of ["/r/src/modules/v2/kern/zeit.js", "/r/src/lib/wochen.js", "/r/src/lib/zwilling/machbarkeit.js"]) expect(NIE_OEFFNEN(p), p).toBe(false);
  });
  it("le vrai cas de la tête : machbarkeit.js (Gegenprobe de kern.test) n'ouvre plus aucun fichier de paie", () => {
    GELESEN.length = 0;
    const r = reinheit(resolve(__dirname, "../../../../lib/zwilling/machbarkeit.js"));
    expect(r.verboten.length).toBeGreaterThan(0);
    expect(r.lohn.length).toBeGreaterThan(0);
    expect(GELESEN.length).toBeGreaterThan(10);
    expect(lohnGelesen()).toEqual([]);
  });
});
