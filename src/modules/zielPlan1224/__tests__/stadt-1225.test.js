// zwilling:drei_plaene_stadt_1225 — la ville demande, l'app ouvre la page des trois plans : seulement la ville, seulement avec le droit, seulement la clé allumée.
import { describe, it, expect } from "vitest";
import { dreiPlaeneAnschliessen } from "../stadt/empfang.js";
import { ART, KANAL, MARKE, dreiStadtAn } from "../stadt/schalter.js";

function fensterNeu() {
  const speicher = new Map(), hoerer = new Set(), seite = { location: { pathname: "/planspiel-fassung/stadt.html" } }, fremd = { location: { pathname: "/anders" } };
  return { seite, fremd, speicher, hoerer, location: { origin: "https://app.test" }, document: { querySelectorAll: () => [{ contentWindow: seite }, { contentWindow: fremd }] },
    sessionStorage: { setItem: (k, v) => speicher.set(k, v), removeItem: (k) => speicher.delete(k) },
    addEventListener: (_, f) => hoerer.add(f), removeEventListener: (_, f) => hoerer.delete(f), sag(d, source = seite, origin = "https://app.test") { for (const f of hoerer) f({ data: d, source, origin }); } };
}
const BITTE = { kanal: KANAL, v: 1, art: ART }, ja = () => true;

describe("la ville ouvre les trois plans", () => {
  it("la demande de la ville ouvre ; une autre page, une autre origine ou un autre message, non", () => {
    const w = fensterNeu(); let n = 0; const stop = dreiPlaeneAnschliessen(() => { n++; }, { fenster: w, darf: ja, an: ja });
    expect(w.speicher.get(MARKE)).toBe("1"); w.sag(BITTE); expect(n).toBe(1);
    w.sag(BITTE, w.fremd); w.sag(BITTE, w.seite, "https://boese.test"); w.sag({ ...BITTE, art: "anders" }); w.sag({ ...BITTE, kanal: "x" }); w.sag(null); expect(n).toBe(1);
    stop(); expect(w.hoerer.size).toBe(0); expect(w.speicher.has(MARKE)).toBe(false);
  });
  it("sans le droit : pas de marque, rien ne s'ouvre ; retiré pendant que l'écran est là : non plus", () => {
    const w = fensterNeu(); let n = 0, recht = false; dreiPlaeneAnschliessen(() => { n++; }, { fenster: w, darf: () => recht, an: ja }); expect(w.speicher.has(MARKE)).toBe(false); w.sag(BITTE); expect(n).toBe(0);
    recht = true; w.sag(BITTE); expect(n).toBe(1); recht = false; w.sag(BITTE); expect(n).toBe(1);
  });
  it("« Neue Baustelle » n'ouvre pas le dossier en main ; seulement si la ville le demande", () => {
    const w = fensterNeu(), l = []; dreiPlaeneAnschliessen((d) => l.push(d), { fenster: w, darf: ja, an: ja }); w.sag(BITTE); w.sag({ ...BITTE, dossier: true }); w.sag({ ...BITTE, dossier: "ja" }); expect(l).toEqual([false, true, false]);
  });
  it("deux clés : la ville sans la page des trois plans ne montre rien", () => {
    const an = (...k) => (d) => k.includes(d); expect(dreiStadtAn(an("zwilling:drei_plaene_stadt_1225"))).toBe(false); expect(dreiStadtAn(an("zwilling:ziel_drei_plaene_1224"))).toBe(false);
    expect(dreiStadtAn(an("zwilling:drei_plaene_stadt_1225", "zwilling:ziel_drei_plaene_1224"))).toBe(true); expect(dreiStadtAn(() => { throw new Error("x"); })).toBe(false);
  });
});
