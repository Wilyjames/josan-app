// AUDIT FINAL V2 12-20 (lot I99, compte 2) · 18.6b — « L'évolution d'un volume commercial, du périmètre des projets ou de la
// qualité des données doit apparaître dans le bilan » : audit1820/bilanzKontext.js n'avait aucun écran (V2Nutzen ne l'appelait pas).
// Clé fix:v2_nutzen_bilanz_1219 : AUS (livrée) = écran Nutzen identique à l'octet (empreinte d'hier) ; AN = carte
// « Veränderungen im Zeitraum », trois lignes toujours séparées, « nicht gemessen » sans données, jamais 0, aucun montant.
// UTC ET Europe/Berlin.
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2_ECRAN_NUTZEN, V2_NUTZEN_BILANZ, nutzenBilanzAn } from "../schalter.js";
import { NutzenAnsicht } from "../V2Nutzen.jsx";
import { V2_MESSEN } from "../../../messen/schalter.js";
import { NIVEAU4_SCHALTER } from "../../../autonomie/niveau4.js";

const sha = (s) => createHash("sha256").update(s).digest("hex");
const ALLE = { [V2_ECRAN_NUTZEN]: "an", [V2_MESSEN]: "an", [NIVEAU4_SCHALTER]: "an" };
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });

// Empreintes de l'écran rendu sur la tête f07082ce10 (avant le correctif), karte explicite et carte lue : 29cb74a3…0984.
// I170 (19.12, compte 2) : relevées à nouveau sur la tête f6a860c6f8 (banc sans mode d'écriture : valeur « Received » de ce banc,
// identique à 9f027c75d4 et à la tête, UTC et Berlin). Cause bissectée : 9f027c75d4 (REPRISE, TERRAIN aus-octet 4/19) sort les
// 2 règles 2.75rem de V2E_CSS (sans clé) vers ZUGANG_C1_CSS (concept:v2_zugang_c1_1219), V2E_CSS = octet prod 0cfa530676 ; le HTML
// AUS ne diffère de 29cb74a3… que par ces 257 octets de CSS en moins (19 010 → 18 753), rien de neuf à l'écran.
const HIER_EXPLIZIT = "23cf20fb66b9f6589d829fb010de2aed5368671f68084eb926a00cc03e0bc0c6";
const HIER_GELESEN = "23cf20fb66b9f6589d829fb010de2aed5368671f68084eb926a00cc03e0bc0c6";

describe("I99 · 18.6b bilan : Veränderungen im Zeitraum (fix:v2_nutzen_bilanz_1219)", () => {
  it("① AUS (clé absente, « aus », true, carte illisible) : écran identique à l'octet d'hier", () => {
    for (const extra of [{}, { [V2_NUTZEN_BILANZ]: "aus" }, { [V2_NUTZEN_BILANZ]: true }]) {
      const k = { ...ALLE, ...extra };
      expect(sha(r(h(NutzenAnsicht, { karte: k })))).toBe(HIER_EXPLIZIT);
      schalterLeserSetzen(() => k);
      expect(sha(r(h(NutzenAnsicht)))).toBe(HIER_GELESEN);
    }
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(nutzenBilanzAn()).toBe(false);
  });

  it("② AN sans données : trois lignes séparées, « nicht gemessen », jamais 0", () => {
    const html = r(h(NutzenAnsicht, { karte: { ...ALLE, [V2_NUTZEN_BILANZ]: "an" } }));
    expect(html).toContain("Veränderungen im Zeitraum");
    for (const k of ["auftragsvolumen", "projektumfang", "datenqualitaet"]) expect(html).toContain(`data-bilanz="${k}" data-stand="nicht gemessen"`);
    expect(html).toContain("Referenzzeitraum nicht gelesen");
    expect(html).not.toMatch(/: 0 /);
  });

  it("③ AN avec données lues : l'évolution est écrite, Std. et Prozentpunkte, aucun montant", () => {
    const bilanz = { referenz: { auftragsvolumen: 1200, projektumfang: 4, datenqualitaet: 0.8 }, aktuell: { auftragsvolumen: 1350.5, projektumfang: 5, datenqualitaet: 0.9 } };
    schalterLeserSetzen(() => ({ ...ALLE, [V2_NUTZEN_BILANZ]: "an" }));
    const html = r(h(NutzenAnsicht, { eingaben: { bilanz } }));
    expect(html).toContain("Auftragsvolumen: 1200 Std. → 1350,5 Std. (+150,5 Std.)");
    expect(html).toContain("Projektumfang: 4 Projekte → 5 Projekte (+1 Projekte)");
    expect(html).toContain("+10 Prozentpunkte");
    expect(html).not.toMatch(/€|\d\s?h\b/);
  });

  it("④ interface : pas de <select>, pas de px sauf 1px", () => {
    const html = r(h(NutzenAnsicht, { karte: { ...ALLE, [V2_NUTZEN_BILANZ]: "an" } }));
    expect(html).not.toContain("<select");
    expect(html.replace(/\b1px\b/g, "")).not.toMatch(/\dpx/);
  });
});
