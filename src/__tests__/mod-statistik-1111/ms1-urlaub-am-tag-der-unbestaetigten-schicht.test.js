// ============================================================
//  mod-statistik 1 (11.11.2026) — LA STATISTIK DU MOIS = LE LOHN-MONAT, AUSSI
//  QUAND UN URLAUB TOMBE SUR UNE SCHICHT NON CONFIRMÉE.
//
//  Monde de démonstration (inventé). Konfig « nur bestätigt ». Un homme a une
//  Schicht planifiée le lundi 19.10.2026 que personne n'a confirmée, et un
//  Urlaub accordé ce jour-là.
//   · Lohn-Monat : la Schicht n'est pas payée (porte `zaehltMit`), donc le jour
//     n'est pas travaillé et l'Urlaub EST payé (8 h) — audit 10.11 URLAUB B1 +
//     LOHN M1 (`lohnZaehltMarkiert`).
//   · Statistik (avant) : la Schicht vaut 0 € (même porte, dans `buildGeld`),
//     mais le seau « Bezahlte Abwesenheiten » lisait la liste NON marquée : le
//     jour passait pour travaillé, l'Urlaub n'était pas payé. Ni l'un ni
//     l'autre : 144,00 € de moins qu'à la paie.
//  Le banc passe par les portes réelles des deux écrans.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { demoData } from "../../lib/demoData.js";
import { normFin, buildGeld } from "../../lib/geld.js";
import { firmenErgebnis, lohnPforteMarkiert } from "../../modules/statistik/firmenkosten.js";
import { lohnPforte } from "../../modules/statistik/lohnPforte.js";
import { lohnEinsaetzeAus, lohnZaehltMarkiert, lohnMonatKonfig, kategorienJeMaBauer, lohnMonatArgumente } from "../../modules/lohn/lohnMonatQuelle.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";

const ct = (x) => Math.round((+x || 0) * 100);
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const ST = { alleKosten: [], zuordnungen: {}, einstellungen: null, echterKraftstoff: new Set() };

let data, sd, roh, opfer;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
  const D = demoData();
  vi.setSystemTime(new Date("2026-11-20T10:00:00.000Z"));   // octobre est derrière nous : la borne « bis heute » de la paie ne joue pas
  data = { weeks: D.weeks, stammdaten: D.stammdaten }; sd = D.stammdaten;
  roh = lohnEinsaetzeAus(data);
  opfer = roh.find((e) => e.date.getMonth() === 9 && e.wirk && e.wirk.lohn && e.date.getDay() >= 1 && e.date.getDay() <= 5);
});
afterAll(() => { vi.useRealTimers(); });

function beideSeiten({ unbestaetigt, urlaub }) {
  const konfig = lohnMonatKonfig({ nurBestaetigt: true });
  const statusMap = new Map(roh.filter((e) => !unbestaetigt || e.id !== opfer.id).map((e) => [e.id, { st: "bestaetigt" }]));
  const antraege = urlaub ? [{ id: "a1", name: opfer.name, typ: "urlaub", status: "genehmigt", von: iso(opfer.date), bis: iso(opfer.date) }] : [];
  const markiert = lohnZaehltMarkiert(roh, konfig, statusMap);
  const paie = berechneLohnMonat(lohnMonatArgumente({ einsaetze: markiert, sd, konfig, ist: {}, monat: "2026-10", statusMap,
    kategorienJeMaFuer: kategorienJeMaBauer({ antraege, verwaltung: null, sd, einsaetze: markiert }) })).summe;
  const stat = firmenErgebnis({ data, fin: normFin(null), fuelwk: {}, rechnreg: { rows: [] }, ist: {}, st: ST,
    quellen: { antraege, schulungen: [], buero: [], bueroKonfig: {} }, periode: "monat", anker: "2026-10-15",
    lohnZaehlt: lohnPforte(konfig, statusMap) }).res.summe;
  // le VMA est un coût de main-d'œuvre du chantier, hors Brutto de la paie : les deux côtés se comparent avec lui
  return { paieCt: ct(paie.brutto) + ct(paie.vma), paieKatCt: ct(paie.katBetrag), statCt: ct(stat.lohn),
    seauKatCt: ct(((stat.seaue || []).find((x) => x.art === "kategorien") || {}).betrag) };
}

describe("mod-statistik 1 · Statistik du mois = Lohn-Monat", () => {
  it("témoin : tout confirmé, sans absence — les deux écrans disent le même Lohn", () => {
    const r = beideSeiten({ unbestaetigt: false, urlaub: false });
    expect(r.paieCt).toBeGreaterThan(0);
    expect(r.statCt).toBe(r.paieCt);
  });
  it("témoin : une Schicht non confirmée, sans absence — ni l'un ni l'autre ne la paie", () => {
    const r = beideSeiten({ unbestaetigt: true, urlaub: false });
    expect(r.statCt).toBe(r.paieCt);
  });
  it("Urlaub accordé le jour de la Schicht NON confirmée : la paie verse l'Urlaub, la Statistik aussi", () => {
    const r = beideSeiten({ unbestaetigt: true, urlaub: true });
    expect(r.paieKatCt).toBeGreaterThan(0);          // la paie paie ce jour d'Urlaub
    expect(r.seauKatCt).toBe(r.paieKatCt);            // ROUGE avant : 0
    expect(r.statCt).toBe(r.paieCt);                  // ROUGE avant : 144,00 € de moins
  });
  it("Urlaub accordé le jour d'une Schicht CONFIRMÉE : « le travail l'emporte » des deux côtés (rien ne change)", () => {
    const r = beideSeiten({ unbestaetigt: false, urlaub: true });
    expect(r.paieKatCt).toBe(0);
    expect(r.seauKatCt).toBe(0);
    expect(r.statCt).toBe(r.paieCt);
  });
});

describe("mod-statistik 1 · lohnPforteMarkiert", () => {
  it("sans porte (aucune Schicht fermée) : la MÊME liste, aucun objet recréé", () => {
    const geld = buildGeld(data, normFin(null), { fuelwk: {}, rechnreg: { rows: [] }, ist: {} });
    expect(lohnPforteMarkiert(geld.all, geld)).toBe(geld.all);
    expect(lohnPforteMarkiert(geld.all, null)).toBe(geld.all);
    expect(lohnPforteMarkiert(geld.all, { all: geld.all })).toBe(geld.all);   // geld ancien, sans rateBy
  });
  it("avec porte : seule la Schicht fermée est marquée, et la liste d'origine n'est pas modifiée", () => {
    const geld = buildGeld(data, normFin(null), { fuelwk: {}, rechnreg: { rows: [] }, ist: {}, lohnZaehlt: (e) => e.id !== opfer.id });
    const m = lohnPforteMarkiert(geld.all, geld);
    expect(m.filter((e) => e.lohnZaehltNicht).map((e) => e.id)).toEqual([opfer.id]);
    expect(geld.all.some((e) => e.lohnZaehltNicht)).toBe(false);
    expect(lohnPforteMarkiert(geld.all, geld)).toBe(m);   // une fois par (geld, liste)
  });
});
