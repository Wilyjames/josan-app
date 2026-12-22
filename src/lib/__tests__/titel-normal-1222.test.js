// ============================================================
//  C2-CSS-RESSOURCEN P5 (22.12.2026, compte 2) — banc de css:v2_titel_normal_1222 (titres en MAJUSCULES → casse normale).
//  ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) : tt, ttSatz et normalTitel rendent chaque texte tel quel ;
//  ② AN : chaque titre de la table en casse normale ; tout autre texte tel quel ; les mots à recopier (LÖSCHEN, ZURÜCKSETZEN)
//    et les formats ne bougent pas ;
//  ③ la table ne change QUE la casse (valeur.toUpperCase() === clé) et chaque clé est un texte réel des modules Kraftstoff,
//    Unterkunft, Material (ou de leurs vues dans legacy/App.jsx) : pas d'entrée morte.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { tt, ttSatz } from "../../i18n.js";
import { TITEL_V2, TITEL_NORMAL, normalTitel, _titelNormalZuruecksetzen } from "../titelV2_1222.js";

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
let karte = {};
const setzen = (k) => { karte = k; schalterLeserSetzen(() => karte); _titelNormalZuruecksetzen(); };
afterEach(() => setzen({}));
const ANDERE = ["Menü schließen", "LÖSCHEN", "ZURÜCKSETZEN", "STORNIEREN", "JJJJ-MM-TT", "M-XXXXXX", "ATWS SE", "", "Anfragen — Freigabe", "KW"];

describe("① AUS : tout tel quel", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`clé = ${JSON.stringify(wert)}`, () => {
      setzen(wert === undefined ? {} : { [TITEL_NORMAL]: wert });
      for (const t of [...TITEL_V2.keys(), ...ANDERE]) { expect(tt(t)).toBe(t); expect(ttSatz(t)).toBe(t); expect(normalTitel(t)).toBe(t); }
    });
  }
  it("lecteur qui lève → tel quel", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); _titelNormalZuruecksetzen();
    expect(tt("ANFRAGEN — FREIGABE")).toBe("ANFRAGEN — FREIGABE");
  });
  it("non-chaînes : rendues telles quelles", () => {
    setzen({ [TITEL_NORMAL]: "an" });
    for (const x of [null, undefined, 3, { a: 1 }]) expect(normalTitel(x)).toBe(x);
  });
});

describe("② AN", () => {
  it("les titres de la table en casse normale", () => {
    setzen({ [TITEL_NORMAL]: "an" });
    expect(tt("ANFRAGEN — FREIGABE")).toBe("Anfragen — Freigabe");
    expect(ttSatz("VERBRAUCHS-VERLAUF — WOCHE FÜR WOCHE")).toBe("Verbrauchs-Verlauf — Woche für Woche");
    expect(tt("MATERIAL-POSTFACH")).toBe("Material-Postfach");
    expect(tt("GEMELDETE PROBLEME")).toBe("Gemeldete Probleme");
    for (const [k, v] of TITEL_V2) expect(tt(k)).toBe(v);
  });
  it("le reste tel quel (mots à recopier, formats, produits)", () => {
    setzen({ [TITEL_NORMAL]: "an" });
    for (const t of ANDERE) expect(tt(t)).toBe(t);
  });
});

describe("③ la table", () => {
  it("ne change que la casse", () => {
    for (const [k, v] of TITEL_V2) { expect(v.toUpperCase()).toBe(k); expect(v).not.toBe(k); }
  });
  it("chaque clé est un texte réel des trois modules (pas d'entrée morte)", () => {
    const quellen = execFileSync("git", ["grep", "-h", "-F", "-e", "\"", "--", "src/modules/kraftstoff", "src/modules/unterkunft", "src/modules/material", "src/legacy/App.jsx", ":!**/__tests__/**"],
      { cwd: WURZEL, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
    for (const k of TITEL_V2.keys()) {
      const roh = k === "MATERIAL-VERLAUF — ALLE WOCHEN" ? "ALLE WOCHEN" : k;   // composé dans App.jsx : `MATERIAL-VERLAUF — ${… "ALLE WOCHEN" …}`
      expect(quellen.includes(`"${roh}"`), k).toBe(true);
    }
  });
});
