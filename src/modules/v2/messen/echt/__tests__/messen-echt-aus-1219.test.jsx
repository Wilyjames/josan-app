// K-MESSEN-ECHT (compte 3, 19.12) — concept:v2_messen_echt_1219 AUS = l'écran Nutzen (relais nutzenDazu) À L'OCTET de la
// base essai 95f36ee9b1. Fixtures écrites par CE banc sur la base, AVANT le lot (MESSEN_ECHT_FIXTURE=schreiben).
// Contre-épreuve : la clé AN fait lire les sources (rendu différent : « wird gelesen »).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { nutzenDazu } from "../../../ansicht/nutzen/V2Nutzen.jsx";

afterEach(() => schalterLeserSetzen(null));
const SCHLUESSEL = "concept:v2_messen_echt_1219";
const SZENEN = {
  "nutzen-messen-an": { "concept:v2_ecran_nutzen_1219": "an", "concept:v2_messen_1219": "an" },
  "nutzen-messen-aus": { "concept:v2_ecran_nutzen_1219": "an" },
  "nutzen-aus": {},
};
const CHEFIN = { drole: "chefin" }, MA = { drole: "mitarbeiter" };
const TZ = String(process.env.TZ || "UTC").replace(/\//g, "_");
const datei = (n) => path.resolve(process.cwd(), "src/modules/v2/messen/echt/__tests__/__fixtures__", `${n}.${TZ}.html`);
const rendu = (ich) => r(h("div", null, nutzenDazu(h("p", null, "Pilot"), ich)));

describe("concept:v2_messen_echt_1219 AUS = octet de la base", () => {
  for (const [name, karte] of Object.entries(SZENEN)) {
    it(`AUS · ${name} (${TZ})`, () => {
      schalterLeserSetzen(() => karte);
      const html = rendu(CHEFIN);
      if (process.env.MESSEN_ECHT_FIXTURE === "schreiben") fs.writeFileSync(datei(name), html);
      expect(html).toBe(fs.readFileSync(datei(name), "utf8"));
      schalterLeserSetzen(() => ({ ...karte, [SCHLUESSEL]: "aus" }));
      expect(rendu(CHEFIN)).toBe(html);
    });
  }
  it("MA : rien de l'écran, clé AN ou AUS (l'élément de l'hôte seul)", () => {
    for (const k of [SZENEN["nutzen-messen-an"], { ...SZENEN["nutzen-messen-an"], [SCHLUESSEL]: "an" }]) {
      schalterLeserSetzen(() => k);
      expect(rendu(MA)).toBe("<div><p>Pilot</p></div>");
    }
  });
  it("contre-épreuve : AN change le rendu de la Geschäftsführung", () => {
    schalterLeserSetzen(() => ({ ...SZENEN["nutzen-messen-an"], [SCHLUESSEL]: "an" }));
    expect(rendu(CHEFIN)).not.toBe(fs.readFileSync(datei("nutzen-messen-an"), "utf8"));
  });
});
