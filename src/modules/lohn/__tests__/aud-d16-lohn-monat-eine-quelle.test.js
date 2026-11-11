// ============================================================
//  04.11.2026 · Business-Audit, lot d16-lohn — AUD-D16-G5-012 / -013 / -010.
//
//  ① DEUX ÉCRANS, UN MOIS. Mesuré au staging (novembre 2026) : la sous-vue
//     « Lohn-Monat » (App.jsx, LohnMonatView) 3.357,60 € ; « Lohn
//     (automatisch) › Lohn-Monat » (LohnBereich) 2.556,80 €. Les deux
//     appelaient `berechneLohnMonat`, chacun avec SES entrées (statusMap
//     null, catégories d'une autre source). Ce banc rejoue le mécanisme sur
//     un mois complet (30 jours, deux hommes) et exige qu'il n'y ait plus
//     qu'UN jeu d'entrées : `lohnMonatQuelle.js`, lu par les deux écrans.
//  ② « Kein Bestellung » (remarque de la Dispo) n'est jamais une ligne de paie.
//  ③ Une Schicht postérieure au jour de Berlin ne compte pas (zaehltMit).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../../lib/woche.js", async (orig) => {
  const m = await orig();
  const aus = (data) => (data && data.__einsaetze) || []; return { ...m, allEinsaetze: aus, allEinsaetzeGemerkt: aus };   // PR-lohn-l-01 : lohnEinsaetzeAus lit par allEinsaetzeGemerkt (même contrat, cache du 03.11)
});

import { berechneLohnMonat } from "../logic.js";
import { lohnMonatEinheitlich } from "../einheit.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { lohnEinsaetzeAus, lohnMonatArgumente, lohnMonatKonfig, kategorienJeMaBauer } from "../lohnMonatQuelle.js";

const SD = Object.freeze({
  mitarbeiter: [
    { id: "aud-a", name: "AUD-A", vertrag: "vollzeit_168", steuerklasse: "1" },
    { id: "aud-b", name: "AUD-B", vertrag: "vollzeit_168", steuerklasse: "1" },
  ],
  loehne: { "aud-a": { std: 20 }, "aud-b": { std: 24 } },
  funktionsZusaetze: {},
  zuschlaege: { feiertage: [], regeln: [] },
  vertragStunden: {},
});
const MONAT = "2026-09";   // un mois PASSÉ, complet : la borne du jour n'y joue pas
const ST = "Erfolgreich";
// Un mois entier : AUD-A travaille chaque jour ouvré (confirmé), AUD-B aussi,
// mais SES Schichten du 21 au 25.09 ne sont PAS confirmées ; AUD-B a un
// Urlaub accordé du 28 au 30.09.
const tage = [];
for (let d = 1; d <= 30; d++) {
  const dt = new Date(2026, 8, d);
  if (dt.getDay() === 0 || dt.getDay() === 6) continue;
  tage.push(d);
}
const sch = (name, d) => ({ id: `${name}-${d}`, name, funktion: "100 SI", date: new Date(2026, 8, d),
  von: "07:00", bis: "15:30", net: 480, status: ST, wirk: statusWirkung(ST) });
const EINS = [
  ...tage.map((d) => sch("AUD-A", d)),
  ...tage.filter((d) => d < 28).map((d) => sch("AUD-B", d)),
];
const statusMap = new Map(EINS.map((e) => [e.id, { st: (e.name === "AUD-B" && e.date.getDate() >= 21) ? "offen" : "bestaetigt" }]));
const ANTRAEGE = [{ id: "u1", typ: "urlaub", status: "genehmigt", maId: "aud-b", name: "AUD-B", von: "2026-09-28", bis: "2026-09-30" }];
const katFuer = kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: { schulungen: [] }, sd: SD, einsaetze: EINS });

describe("AUD-D16-G5-012 · deux écrans, un mois, une seule source", () => {
  const args = lohnMonatArgumente({ einsaetze: EINS, sd: SD, konfig: lohnMonatKonfig({}, null), ist: {}, monat: MONAT,
    statusMap, kategorienJeMaFuer: katFuer });
  const auto = berechneLohnMonat(args);                // LohnBereich › MonatTab
  const unter = lohnMonatEinheitlich(args).tot;         // LohnMonatView (App)

  it("les deux totaux sont identiques au centime sur le mois complet", () => {
    expect(unter.brutto).toBe(auto.summe.brutto);
    expect(unter.count).toBe(auto.summe.count);
    expect(unter.net).toBe(auto.summe.netMin);
  });

  it("le mécanisme mesuré au staging existe bien : les ANCIENNES entrées de la sous-vue payaient les Schichten non confirmées", () => {
    const alt = lohnMonatEinheitlich({ einsaetze: EINS.filter((e) => e.wirk.zaehlt), sd: SD, konfig: {}, ist: {}, monat: MONAT,
      statusMap: null, kategorienJeMa: katFuer(MONAT) }).tot;
    // 5 Schichten × 8 h × 24 € = 960 € de trop
    expect(Math.round((alt.brutto - auto.summe.brutto) * 100) / 100).toBe(960);
  });

  const APP = readFileSync("src/legacy/App.jsx", "utf8");
  const debut = APP.indexOf("function LohnMonatView(");
  const vue = APP.slice(debut, APP.indexOf("\nfunction ", debut + 10));
  const BEREICH = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");

  it("LohnMonatView lit les entrées du module (useLohnMonatQuellen + lohnMonatArgumente), plus de statusMap:null", () => {
    expect(vue).toContain("useLohnMonatQuellen(");
    expect(vue).toContain("lohnMonatEinheitlich(lohnMonatArgumente(");
    expect(vue).not.toMatch(/statusMap:null/);
  });

  it("LohnBereich passe par les mêmes fonctions (einsaetze, konfig, statusMap, arguments)", () => {
    expect(BEREICH).toContain("lohnEinsaetzeAus(data)");
    expect(BEREICH).toContain("lohnMonatKonfig(kf.konfig");
    expect(BEREICH).toContain("useLohnStatusMap(data, kfg)");
    expect(BEREICH).toContain("berechneLohnMonat(lohnMonatArgumente(");
  });
});

describe("AUD-D16-G5-013 · « Kein Bestellung » n'est pas un homme", () => {
  it("lohnEinsaetzeAus écarte la remarque de la Dispo", () => {
    const data = { __einsaetze: [
      { id: "x1", name: "Kein Bestellung", monday: "2026-10-26", tag: 0, status: ST, wirk: statusWirkung(ST) },
      { id: "x2", name: "AUD-A", monday: "2026-10-26", tag: 0, status: ST, wirk: statusWirkung(ST) },
    ] };
    expect(lohnEinsaetzeAus(data).map((e) => e.name)).toEqual(["AUD-A"]);
  });
  it("la liste « Schichten nicht bestätigt » de la sous-vue l'écarte aussi", () => {
    const APP = readFileSync("src/legacy/App.jsx", "utf8");
    const vue = APP.slice(APP.indexOf("function LohnMonatView("));
    const i = vue.indexOf("const monatsQuelle=useMemo(");
    expect(vue.slice(i, i + 220)).toContain("!istKeinName(e.name)");
  });
});

describe("AUD-D16-G5-010 · une Schicht future n'est pas payée", () => {
  const nov = [sch("AUD-A", 3), { ...sch("AUD-A", 6), id: "fut", date: new Date(2026, 10, 6) }].map((e, i) => i === 0 ? { ...e, date: new Date(2026, 10, 3) } : e);
  it("bornée au 04.11.2026, la Schicht du 06.11 sort du Brutto", () => {
    const r = berechneLohnMonat({ einsaetze: nov, sd: SD, konfig: lohnMonatKonfig({}, "2026-11-04"), monat: "2026-11" });
    expect(r.summe.count).toBe(1);
    expect(r.summe.grund).toBe(160);
  });
  it("sans borne (calcul pur), rien ne change", () => {
    const r = berechneLohnMonat({ einsaetze: nov, sd: SD, konfig: {}, monat: "2026-11" });
    expect(r.summe.count).toBe(2);
  });
});
