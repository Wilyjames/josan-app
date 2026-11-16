// FZ-08 (T41, C6b) — « Meine Meldungen » (MEIN FAHRZEUG, MEINE FAHRGEMEINSCHAFT) derrière le
// Schalter `ma:meine_meldungen` (read_from, "an" = EIN ; Standard AUS). AUS : l'écran reste celui
// d'hier — aucune liste, et la lecture FG ne part même pas (enabled:false). Lecture dans un try → AUS.
// Les lignes App.jsx sont posées par les assembleurs de M4 (travail/M4/lignes/T41/FZ-08-FZ-09.txt) :
// ce banc est ROUGE tant qu'elles ne sont pas posées (attendu), VERT avec elles.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const fn = (name) => { const i = APP.indexOf(`function ${name}(`); expect(i, name).toBeGreaterThan(0); const j = APP.indexOf("\nfunction ", i + 10); return APP.slice(i, j); };
const GARDE = 'try{return schalterAn("ma:meine_meldungen");}catch{return false;}';

describe("FZ-08 · Meine Meldungen derrière ma:meine_meldungen (AUS = hier)", () => {
  it("schalterAn vient de data/backendFlag.js", () => {
    expect(APP).toMatch(/import \{[^}]*\bschalterAn\b[^}]*\} from "\.\.\/data\/backendFlag\.js"/);
  });
  it("MEINE FAHRGEMEINSCHAFT : sous AUS, ni lecture ni liste", () => {
    const FG = fn("MaFahrgemeinschaftPanel");
    expect(FG).toContain(`const meldAn=(()=>{${GARDE}})();`);
    expect(FG).toContain("enabled:meldAn&&!!clean(name)");
    expect(FG).toContain("const meineFg=meldAn?meineFgMeldungen(fgMeldQ.data||[],{maName:name}):[];");
  });
  it("MEIN FAHRZEUG : sous AUS, la liste ne s'affiche pas", () => {
    const FZ = fn("MaFahrzeugPanel");
    expect(FZ).toContain(`const meldAnFz=(()=>{${GARDE}})();`);
    expect(FZ).toContain("{!fp.laedt&&!fp.fehler&&meldAnFz&&(meineMeld.pannen.length||meineMeld.anfragen.length)?");
  });
});
