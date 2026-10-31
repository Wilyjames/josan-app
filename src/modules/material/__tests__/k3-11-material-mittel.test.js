// ============================================================
//  K3-MATERIAL · Audit Business 30.10, Bereich 11 (11-M1, 11-M2, 11-M3,
//  11-K1, 11-K2, 11-K3). Chaque bloc est ROUGE sur ad11ace5f et VERT après
//  la correction. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { offeneRueckgaben, lagerInventar, materialDokumentVerlauf } from "../logic.js";
import { radarWertDraussen, verlaufNoetig, VERLAUF_AUS } from "../radarWert.js";

const lies = (p) => readFileSync(new URL("../../../../" + p, import.meta.url), "utf8");
const APP = lies("src/legacy/App.jsx");
const POSTFACH = lies("src/modules/dateien/components/BaustellenPostfach.jsx");
const VERFOLGUNG = lies("src/modules/material/components/MaterialVerfolgung.jsx");
const STYLES = lies("src/styles.js");
const appZeile = (re) => APP.split("\n").find((l) => re.test(l)) || "";

// Une Bake à 12 €, 40 dehors sur deux Baustellen, sorties il y a 20 jours.
const vor = (tage) => new Date(Date.UTC(2026, 9, 30) - tage * 864e5).toISOString();
const JETZT = new Date(Date.UTC(2026, 9, 30, 12));
const INV = [{ id: "a1", name: "Bake", preis: 12, bestand: 100 }, { id: "a2", name: "Leuchte", preis: 5, bestand: 10 }];
const BEW = [
  { id: "b1", artikelId: "a1", typ: "ausgabe", menge: 30, baustelle: "A7 Nord", ts: vor(20) },
  { id: "b2", artikelId: "a1", typ: "ausgabe", menge: 10, baustelle: "B2 Süd", ts: vor(20) },
];
const RUECK = [{ id: "r1", artikelId: "a1", baustelle: "B2 Süd", menge: 4, status: "pruefung", ts: vor(1) }];

describe("11-M1 · DRAUSSEN € = Menge × Preis, über alle Baustellen", () => {
  it("40 Baken à 12 € überfällig ergeben 480 €, nicht 12 €", () => {
    const radar = offeneRueckgaben(INV, BEW, [], JETZT).filter((r) => r.ueberfaellig);
    expect(radar.length).toBe(2);
    expect(radarWertDraussen(radar, lagerInventar(INV, [], { bewegungen: BEW }))).toBe(480);
  });
  it("Rückgaben in Prüfung zählen nicht als draußen (wie Wächter und QR-Verfolgung)", () => {
    const radar = offeneRueckgaben(INV, BEW, [], JETZT, RUECK).filter((r) => r.ueberfaellig);
    const inP = radar.reduce((s, r) => s + (r.inPruefung || 0), 0);
    expect(inP).toBe(4);
    expect(radarWertDraussen(radar, INV)).toBe(432);
  });
  it("App.jsx rechnet radarW über radarWertDraussen", () => {
    expect(appZeile(/const radarW=/)).toMatch(/radarWertDraussen\(radar,/);
  });
});

describe("11-M2 · Bestand & Radar und Postfach kennen die Rückgaben in Prüfung", () => {
  it("App.jsx: offeneRueckgaben mit mat.rueckgaben, Memo hängt daran", () => {
    const z = appZeile(/const radar=useMemo\(\(\)=>offeneRueckgaben/);
    expect(z).toMatch(/offeneRueckgaben\(mat\.inventar,mat\.bewegungen,data\.weeks,heute,mat\.rueckgaben\)/);
    expect(z).toMatch(/\[mat\.inventar,mat\.bewegungen,data\.weeks,heute,mat\.rueckgaben\]/);
  });
  it("App.jsx: die Radarzeile nennt die Menge in Prüfung", () => {
    const i = APP.indexOf('anker="mat.rueckgabe-radar"');
    expect(APP.slice(i, i + 1200)).toMatch(/v\.inPruefung>0/);
  });
  it("BaustellenPostfach: offeneRueckgaben mit matHook.rueckgaben", () => {
    expect(POSTFACH).toMatch(/offeneRueckgaben\(matHook\.inventar, matHook\.bewegungen, weeks, undefined, matHook\.rueckgaben\)/);
    expect(POSTFACH).toMatch(/\[matHook\.inventar, matHook\.bewegungen, matHook\.rueckgaben, weeks, kasten\]/);
    expect(POSTFACH).toMatch(/o\.inPruefung > 0/);
  });
});

describe("11-M3 · Leserollen sehen „+ Artikel“, ✎ und 🗑 nicht", () => {
  it("+ Artikel hängt an kannMaterial", () => {
    expect(appZeile(/setInvForm\(\{name:"",kategorie:"sonstiges"/)).toMatch(/\{kannMaterial&&!invForm&&/);
  });
  it("✎ und 🗑 hängen an kannMaterial", () => {
    const z = appZeile(/onClick=\{\(\)=>invLoeschen\(a\)\}>🗑/);
    expect(z).toMatch(/<td className="no-print">\{kannMaterial&&<>/);
  });
});

describe("11-K1 · QR-Verfolgung liest die Stammdaten-Überschreibung", () => {
  it("darfIchSchreiben mit schreibRechteAktuell()", () => {
    expect(VERFOLGUNG).toMatch(/const darfIchSchreiben = darfSchreiben\("material", drole, schreibRechteAktuell\(\)\);/);
  });
});

describe("11-K2 · Sieben Reiter auf 390 px: eine Zeile, die waagerecht scrollt", () => {
  it("der Reiter-Streifen trägt mat-reiter", () => {
    const i = APP.indexOf('data-anker="mat-volet-woche"');
    expect(APP.slice(Math.max(0, i - 120), i)).toMatch(/<div className="seg2 mat-reiter">/);
  });
  it("≤ 430 px: eigener Block nowrap + overflow-x; ln-Block unberührt; das Raster ≤ 620 px lässt mat-reiter aus", () => {
    const i = STYLES.indexOf("@media(max-width:430px){.seg2.mat-reiter{");
    expect(i).toBeGreaterThan(0);
    const block = STYLES.slice(i, STYLES.indexOf("}}", i) + 2);
    expect(block).toMatch(/\.seg2\.mat-reiter\{flex-wrap:nowrap;overflow-x:auto;/);
    expect(block).toMatch(/\.seg2\.mat-reiter>button\{flex:none\}/);
    expect(STYLES).toContain("@media(max-width:430px){\n .seg2.wrap.ln-reiter{flex-wrap:nowrap;");
    expect(STYLES).toMatch(/\.seg2:not\(\.ln-reiter\):not\(\.mat-reiter\)\{display:grid/);
    expect(STYLES).toMatch(/\.seg2:not\(\.ln-reiter\):not\(\.mat-reiter\)>button\{min-width:0/);
  });
});

describe("11-K3 · Verlauf nur, wenn der Reiter offen ist", () => {
  it("verlaufNoetig: nur Reiter Verlauf, oder ohne bewegungen (Rückfall von lagerInventar)", () => {
    expect(verlaufNoetig("verlauf", [])).toBe(true);
    for (const s of ["woche", "bestand", "verbrauch", "verfolgung", "lage", "abgleich"]) expect(verlaufNoetig(s, [])).toBe(false);
    expect(verlaufNoetig("bestand", undefined)).toBe(true);
  });
  it("lagerInventar braucht den Verlauf nicht, wenn bewegungen da sind", () => {
    const mit = lagerInventar(INV, [{ name: "Bake", status: "auf Baustelle", menge: 99, baustelle: "X" }], { bewegungen: BEW });
    expect(lagerInventar(INV, [], { bewegungen: BEW })).toEqual(mit);
  });
  it("VERLAUF_AUS: kein Durchlauf über Wochen, Ergebnis leer", () => {
    const weeks = new Proxy([], { get: () => { throw new Error("Wochen gelesen"); } });
    expect(materialDokumentVerlauf(weeks, VERLAUF_AUS)).toEqual([]);
  });
  it("App.jsx: das Memo rechnet nur bei verlaufAn", () => {
    expect(appZeile(/const planVerlauf=useMemo/)).toMatch(/const verlaufAn=verlaufNoetig\(seg,mat\.bewegungen\);$/);
    expect(appZeile(/const verlauf=useMemo/)).toMatch(/const verlauf=useMemo\(\(\)=>materialDokumentVerlauf\(data\.weeks,verlaufAn\?\{inventar:.*plan:planVerlauf\}:VERLAUF_AUS\)/);
    expect(APP).toMatch(/\[verlaufAn,data\.weeks,mat\.inventar,mat\.bewegungen,mat\.rueckgaben,mat\.audit,planVerlauf\]/);
  });
});
