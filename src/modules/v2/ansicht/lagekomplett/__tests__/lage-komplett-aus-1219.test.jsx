// K-LAGE (compte 3, 19.12) — concept:v2_lage_komplett_1219 AUS = la Lage complète À L'OCTET de la base (essai e47cec2c41).
// Les fixtures ont été écrites par CE banc sur la base, AVANT toute ligne de K-LAGE (LAGE_KOMPLETT_FIXTURE=schreiben),
// une par scénario et par fuseau. Contre-épreuve : la clé AN change le rendu des mêmes scénarios.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";

afterEach(() => schalterLeserSetzen(null));
const SCHLUESSEL = "concept:v2_lage_komplett_1219";
const BASIS = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an" };
const KOPIE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} });
const EINSAETZE = [
  { sid: "s1", iso: "2026-12-14", stunden: 8, baustelle: "A", geplant: true, stufen: { 3: true } },
  { sid: "s2", iso: "2026-12-14", stunden: 8, baustelle: "B", geplant: true, stufen: { 3: false } },
  { sid: "s3", iso: "2026-12-13", stunden: 8, baustelle: "B", geplant: true, stufen: {} },
];
const SZENEN = {
  "kopie-prognose": () => h(LageVollAnsicht, { quelle: KOPIE(), kette: { glieder: [] }, einsaetze: [], heute: "2026-12-14", dossierAn: true }),
  "kopie-festgestellt": () => h(LageVollAnsicht, { quelle: KOPIE(), kette: null, einsaetze: null, heute: "2026-12-14", startModus: "festgestellt" }),
  "kopie-einsaetze": () => h(LageVollAnsicht, { quelle: KOPIE(), kette: { glieder: [{ nr: 3, gemessen: true, wirksam: 8 }] }, einsaetze: EINSAETZE, heute: "2026-12-14", dossierAn: false, onGehZu: () => {} }),
  "echt-ungelesen": () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: false, jetzt: KOPIE_JETZT, stand: null, kopf: null, quellen: { Wochenplan: "nicht gelesen" } }, kette: null, einsaetze: null, heute: "2026-12-14" }),
  leer: () => h(LageVollAnsicht, { quelle: null, kette: null, einsaetze: null, heute: "" }),
};
const TZ = String(process.env.TZ || "UTC").replace(/\//g, "_");
const DIR = path.resolve(process.cwd(), "src/modules/v2/ansicht/lagekomplett/__tests__/__fixtures__");
const datei = (n) => path.join(DIR, `${n}.${TZ}.html`);

describe("concept:v2_lage_komplett_1219 AUS = octet de la base", () => {
  for (const [name, szene] of Object.entries(SZENEN)) {
    it(`AUS · ${name} (${TZ})`, () => {
      schalterLeserSetzen(() => BASIS);
      const html = r(szene());
      if (process.env.LAGE_KOMPLETT_FIXTURE === "schreiben") fs.writeFileSync(datei(name), html);
      expect(html).toBe(fs.readFileSync(datei(name), "utf8"));
      schalterLeserSetzen(() => ({ ...BASIS, [SCHLUESSEL]: "aus" }));
      expect(r(szene())).toBe(html);
    });
  }
  it("contre-épreuve : AN change le rendu (au moins les scénarios avec des Einsätze)", () => {
    for (const name of ["kopie-prognose", "kopie-festgestellt", "kopie-einsaetze", "echt-ungelesen"]) {
      schalterLeserSetzen(() => ({ ...BASIS, [SCHLUESSEL]: "an" }));
      expect(r(SZENEN[name]())).not.toBe(fs.readFileSync(datei(name), "utf8"));
    }
  });
});
