// ============================================================
//  V2 · GLOSSAR (correction A30, 19.12.2026) — concept 19.2 : les pointeurs « Projektierung » et « Netz » corrigés, le
//  glossaire affiché (volet « Begriffe » de la Lage complète) derrière concept:v2_glossar_1219.
//   ① clé AUS (absente, autre valeur, carte en panne) : null ; la Lage complète rendue est celle d'avant, octet pour octet
//      (AN moins le volet = AUS) ; l'hôte n'a reçu aucune ligne
//   ② pointeurs : Projektierung → module Projektierung, Netz → Vernetzung ; chaque export existe
//   ③ AN : les 26 termes et leur sens, sans pointeur de code ; règles d'UI
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";
import { GLOSSAR } from "../../../zeit/glossar.js";
import { GLOSSAR_SCHALTER, glossarAn } from "../schalter.js";
import { V2Glossar, glossarDazu } from "../V2Glossar.jsx";

afterEach(() => schalterLeserSetzen(null));
const LAGE = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an" };
const ansicht = () => r(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} },
  kette: { glieder: [] }, einsaetze: [], heute: "2026-12-14" }));
const mit = (k) => schalterLeserSetzen(() => k);
const DIR = "src/modules/v2/ansicht/glossar";

describe("A30 · ① clé AUS = octet", () => {
  it("AUS (absente, « aus », carte en panne) : null", () => {
    for (const k of [() => false, (x) => x !== GLOSSAR_SCHALTER, () => { throw new Error("x"); }]) {
      expect(glossarAn(k)).toBe(false); expect(glossarDazu(k)).toBe(null);
    }
    mit({ [GLOSSAR_SCHALTER]: "aus" }); expect(glossarDazu()).toBe(null);
    mit({}); expect(glossarDazu()).toBe(null);
  });
  it("la Lage complète : AUS sans volet ; AN moins le volet = AUS, octet pour octet", () => {
    mit(LAGE); const aus = ansicht();
    expect(aus).not.toContain("data-v2-glossar");
    mit({ ...LAGE, [GLOSSAR_SCHALTER]: "an" }); const an = ansicht();
    const volet = r(h(V2Glossar));
    expect(an.split(volet).length).toBe(2);
    expect(an.replace(volet, "")).toBe(aus);
    expect(an.indexOf("data-v2l-experte")).toBeLessThan(an.indexOf("data-v2-glossar"));   // sous « Experte »
  });
  it("l'hôte V2LageVoll : l'import sur une ligne existante, l'appel après le </details> d'« Experte », aucune ligne ajoutée", () => {
    const s = fs.readFileSync("src/modules/v2/ansicht/lage/V2LageVoll.jsx", "utf8");
    expect(s.split("\n").length).toBe(158);   // registre exact : 157 à A30 ; +1 par 4a7d93629a (fix:v2_selbst_lesen_1219, ligne `const selbst = useSelbstStand(…)`), pas par A30
    expect(s).toMatch(/^import \{ V2Dossier \} from "\.\.\/V2Dossier\.jsx"; import \{ glossarDazu \} from "\.\.\/glossar\/V2Glossar\.jsx";/m);
    expect(s.match(/^ {8}<\/details>\{glossarDazu\(\)\}$/gm).length).toBe(1);
    expect(s.match(/glossarDazu\(\)/g).length).toBe(1);
  });
});

describe("A30 · ② pointeurs du glossaire", () => {
  const code = Object.fromEntries(GLOSSAR.map((g) => [g.begriff, g.code]));
  it("Projektierung → le module Projektierung ; Netz → la Vernetzung (plus vertraege.js)", () => {
    expect(code.Projektierung).toBe("src/modules/projektierung/logic.js#planen");
    expect(code["Netz / Abläufe / Ketten"]).toBe("Vernetzung#stufeFuer");   // sans chemin écrit (stufe-v1) ; résolu ci-dessous
    expect(Object.values(code).filter((c) => /pruefeEngagement|pruefeOperation/.test(c))).toEqual([]);
  });
  it("chaque pointeur hors V2 désigne un export qui existe", () => {
    const ORT = { Vernetzung: "src/lib/vernetzung/stufe.js" };
    for (const g of GLOSSAR.filter((x) => x.code.startsWith("src/") || x.code.split("#")[0] in ORT)) {
      const [ort, name] = g.code.split("#"); const datei = ORT[ort] || ort;
      expect(new RegExp(`^export (async )?(function|const|class) ${name}\\b`, "m").test(fs.readFileSync(datei, "utf8")), g.code).toBe(true);
    }
    expect(fs.readFileSync("src/modules/v2/zeit/glossar.js", "utf8")).not.toMatch(/^import /m);   // toujours pur
  });
});

describe("A30 · ③ AN : le glossaire lisible", () => {
  it("les 26 termes et leur sens, sans pointeur de code ; replié", () => {
    const t = r(h(V2Glossar));
    expect(GLOSSAR.length).toBe(26);
    for (const g of GLOSSAR) { expect(t).toContain(`<dt>${g.begriff}</dt>`); expect(t).toContain(`<dd>${g.sinn.replace(/&/g, "&amp;")}</dd>`); }
    expect(t).not.toMatch(/\.js#|src\/|Vernetzung#/);
    expect(t).toContain("<summary>Begriffe</summary>");
    expect(t).not.toMatch(/<details[^>]* open/);
  });
  it("ni <select>, ni px, ni « h », ni paie, ni lookbehind", () => {
    for (const f of ["schalter.js", "V2Glossar.jsx"]) {
      const src = fs.readFileSync(`${DIR}/${f}`, "utf8").replace(/\/\/.*$/gm, "");
      expect(/<select\b/.test(src)).toBe(false); expect(/\b(?!1px)\d+px\b/.test(src)).toBe(false); expect(/\d\s?h\b/.test(src)).toBe(false);
      expect(/lohn|gehalt|stundensatz/i.test(src)).toBe(false); expect(/\(\?<[=!]/.test(src)).toBe(false);
    }
  });
});
