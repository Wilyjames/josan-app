// M2.chef-serveur-2 · 12.11.2026 — P023-D1, part App.jsx KraftstoffView « Woche » (prognose / Ist) et
// « Verlauf & Bericht » (tableau, KPI, rapports WhatsApp de semaine et de mois, tirés de state:fuelwk) :
// les € suivent `read_from["kraftstoff:geld_einsatzleitung_maske"]` (même règle eKf que FuelSec). AUS = euro.
// Le prix au litre (`euro(sd.preis)`) et le montant du budget (paramètre) restent : ce ne sont pas des coûts.
// Les VRAIES lignes d'App.jsx sont exécutées (trouvées par leur contenu) ; UAPP2_APP=<fichier> juge une version corrigée.
import { describe, it, expect, vi, beforeEach } from "vitest";

const schalter = vi.hoisted(() => ({ an: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => schalter.an && k === "kraftstoff:geld_einsatzleitung_maske" }));

import { APP, zeileNr, ausfuehren, klammerAb } from "../u-app2-1111/_app.js";
import { euro } from "../../lib/format.js";
import { betragFormat } from "../../modules/dateien/postfachGeld.js";
import { kfGeldMaske } from "../../modules/fuhrpark/kfGeld.js";

const KOPF = zeileNr("function KraftstoffView({data,week,fuelwk,setFuelwk,toast,drole,setStammdaten,anfragen,onBeleg}){");
const kopfRumpf = () => APP[KOPF].slice(APP[KOPF].indexOf("){") + 2);   // ce qui suit l'accolade du corps

/** La règle eKf telle que la tête de KraftstoffView la définit (null si la ligne n'en définit pas). */
function eKfVon(drole) {
  return ausfuehren(`${kopfRumpf()}\nreturn typeof eKf==="undefined"?null:eKf;`, { drole, kfGeldMaske, betragFormat, euro });
}

/** Les deux rapports, par les vraies lignes (de proTagVon à sendWA exclu). */
function berichte(drole) {
  const von = zeileNr("const proTagVon=(rec)=>");
  const bis = zeileNr("const sendWA=(msg)=>");
  expect(bis - von).toBeLessThan(100);
  expect(von).toBeGreaterThan(KOPF);
  const rumpf = APP.slice(von, bis).join("\n");
  const rec = { n: 2, km: 100, l: 8, eur: 123.45, proTag: { "2026-11-02": { km: 50, l: 4, eur: 61.7 }, "2026-11-03": { km: 50, l: 4, eur: 61.75 } } };
  return ausfuehren(`${kopfRumpf()}\n${rumpf}\nreturn { wk: wkBericht("w1"), mo: moBericht("2026-11") };`, {
    drole, kfGeldMaske, betragFormat, euro, tt: (x) => x,
    data: { weeks: [{ tag: "w1", monday: "2026-11-02" }] }, sd: { fuelBudget: 1000, verbrauch: 8, preis: 1.8 },
    fuelwk: { w1: rec }, rowsAll: [{ monday: "2026-11-02", rec }], months: ["2026-11"],
    monthKey: () => "2026-11", monthLabel: (x) => x, isoWeek: () => 45, revDate: (s) => new Date(s), weekTagFor: () => "w0",
    wochenMonatsAnteile: () => [{ mk: "2026-10", tage: 1, eur: 20.5 }, { mk: "2026-11", tage: 6, eur: 102.95 }],
    normTel: (x) => x, toast: () => {},
  });
}

/** Une expression `{…}` de l'écran : la ligne qui contient `anker`, l'accolade qui suit `nach`. */
function ausdruck(anker, nach) {
  const z = APP[zeileNr(anker)];
  const s = z.indexOf(nach) + nach.length;
  expect(z[s]).toBe("{");
  return klammerAb(z, s).slice(1, -1);
}
function anzeigen(drole) {
  const namen = { eKf: eKfVon(drole) || euro, euro, tt: (x) => x, pg: { prognoseEur: 234.5 }, ist: { eur: 55.5 }, r: { rec: { eur: 77.7 } }, s: { eur: 88.8 }, budget: 1000 };
  return [
    ausdruck('{tt("Prognose Kosten")}</span><b className="prog-v">', '<b className="prog-v">'),
    ausdruck('title={ist?wochenMonatsTitel(ist)', '<b className="prog-v">'),
    ausdruck('<td className="r pet">{r.rec?', '<td className="r pet">'),
    ausdruck('<Kpi l="Kosten" v=', 'v='),
    ausdruck('<Kpi l={budget?`Budget ', 'v='),
  ].map((x) => String(ausfuehren(`return (${x});`, namen))).join(" | ");
}

beforeEach(() => { schalter.an = false; });

describe("M2 · P023-D1 — KraftstoffView (Woche, Verlauf & Bericht) suit le masque Geld Kraftstoff", () => {
  it("① AUS (défaut), Einsatzleitung : écran et rapports d'aujourd'hui", () => {
    const t = anzeigen("einsatzleiter");
    for (const x of ["234,50 €", "55,50 €", "77,70 €", "88,80 €", "9 %"]) expect(t).toContain(x);
    const { wk, mo } = berichte("einsatzleiter");
    for (const x of ["123,45 €", "20,50 €", "102,95 €"]) expect(wk).toContain(x);
    for (const x of ["KW 45 · 100 km · 123,45 €", "Summe", "12 % verbraucht"]) expect(mo).toContain(x);
  });
  it("② AN, Einsatzleitung : « ••• » partout où un coût apparaît (écran)", () => {
    schalter.an = true;
    const t = anzeigen("einsatzleiter");
    expect(t).not.toContain("€");
    expect(t.split("•••").length - 1).toBe(5);
  });
  it("③ AN, Einsatzleitung : rapports WhatsApp sans aucun coût (le prix au litre et le budget restent)", () => {
    schalter.an = true;
    const { wk, mo } = berichte("einsatzleiter");
    for (const x of ["123,45", "20,50", "102,95"]) expect(wk).not.toContain(x);
    for (const x of ["123,45", "12 %"]) expect(mo).not.toContain(x);
    expect(wk).toContain("1,80 €");   // Preis €/l
    expect(mo).toContain("1.000,00 €: ••• % verbraucht");
  });
  it("④ AN, profil kraftstoff : tout reste lisible", () => {
    schalter.an = true;
    expect(anzeigen("kraftstoff")).toContain("88,80 €");
    const { mo } = berichte("kraftstoff");
    expect(mo).toContain("123,45 €");
  });
});
