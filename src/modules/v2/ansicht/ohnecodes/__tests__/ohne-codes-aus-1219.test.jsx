// fix:v2_experte_ohne_codes_1219 AUS = la Lage complète À L'OCTET de la base essai (8e293b7b21). Fixtures écrites par CE
// banc sur la base, AVANT les lignes du correctif (OHNE_CODES_FIXTURE=schreiben). Contre-épreuve : AN change le rendu.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";

afterEach(() => schalterLeserSetzen(null));
const SCHLUESSEL = "fix:v2_experte_ohne_codes_1219";
const BASIS = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an" };
const KOPF = { rechnungsId: "r-7f3a9c2e", von: "2026-12-14", bis: "2026-12-20", datum: "2026-12-14" };
const SZENEN = {
  kopie: () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} }, kette: { glieder: [] }, einsaetze: [], heute: "2026-12-14", dossierAn: true }),
  echt: () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: false, jetzt: KOPIE_JETZT, stand: "2026-12-14", kopf: KOPF, quellen: { Wochenplan: "gelesen" } }, kette: null, einsaetze: null, heute: "2026-12-14" }),
  leer: () => h(LageVollAnsicht, { quelle: null, kette: null, einsaetze: null, heute: "" }),
};
const TZ = String(process.env.TZ || "UTC").replace(/\//g, "_");
const datei = (n) => path.resolve(process.cwd(), "src/modules/v2/ansicht/ohnecodes/__tests__/__fixtures__", `${n}.${TZ}.html`);

describe("fix:v2_experte_ohne_codes_1219 AUS = octet de la base", () => {
  for (const [name, szene] of Object.entries(SZENEN)) {
    it(`AUS · ${name} (${TZ})`, () => {
      schalterLeserSetzen(() => BASIS);
      const html = r(szene());
      if (process.env.OHNE_CODES_FIXTURE === "schreiben") fs.writeFileSync(datei(name), html);
      expect(html).toBe(fs.readFileSync(datei(name), "utf8"));
      schalterLeserSetzen(() => ({ ...BASIS, [SCHLUESSEL]: "aus" }));
      expect(r(szene())).toBe(html);
    });
  }
  it("contre-épreuve : AN change le rendu (kopie, echt)", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [SCHLUESSEL]: "an" }));
    for (const name of ["kopie", "echt"]) expect(r(SZENEN[name]())).not.toBe(fs.readFileSync(datei(name), "utf8"));
  });
});
