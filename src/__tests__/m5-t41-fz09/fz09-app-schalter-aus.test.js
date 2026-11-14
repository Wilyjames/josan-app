// FZ-09 (T41, C6b) — la carte « Meine Fahrgemeinschaft » ne lit le Handweg « Fahrten » que sous le Schalter
// `fahrgemeinschaft:handfahrten_ma` EIN. AUS (Standard) : pas de lecture (enabled:false), aucune Hand-Fahrt,
// et la phrase « keiner » d'hier, à la même place. Lignes App.jsx posées par M4 (travail/M4/lignes/T41/FZ-09.txt,
// après FZ-08.txt) : ce banc est ROUGE sans elles (attendu).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const i = APP.indexOf("function MaFahrgemeinschaftPanel(");
const FG = APP.slice(i, APP.indexOf("\nfunction ", i + 10));

describe("FZ-09 · Hand-Fahrten derrière fahrgemeinschaft:handfahrten_ma (AUS = hier)", () => {
  it("le Schalter se lit dans un try → AUS", () => {
    expect(i).toBeGreaterThan(0);
    expect(FG).toContain('const handAn=(()=>{try{return schalterAn("fahrgemeinschaft:handfahrten_ma");}catch{return false;}})();');
  });
  it("AUS : la lecture ne part pas et la liste reste vide", () => {
    expect(FG).toContain("queryFn:()=>fahrgemeinschaftRepository.liste(),enabled:handAn});");
    expect(FG).toContain("const hand=(handAn&&!fgQ.isLoading)?meineHandFahrten(handQ.data,{maId:me?.id,name},heuteIso):[];");
  });
  it("AUS : la phrase « keiner » d'hier reste à sa place", () => {
    expect(FG).toContain(':(handAn?null:<div className="hint">{tt("Aktuell bist du in keiner bestätigten Fahrgemeinschaft.")}</div>)}');
    expect(FG).toContain("{handAn&&!fgQ.isLoading&&!handQ.isLoading&&!meine.length&&!hand.length&&");
  });
});
