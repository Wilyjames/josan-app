// N1 / N2 (c-lohn1, 11.11.2026) — paie, derrière deux interrupteurs AUS.
// N1 : le Feiertag chômé lisait le contrat d'AUJOURD'HUI, pas celui en vigueur à la fin du mois.
// N2 : `kategorienVerlauf` ne découvrait pas les fériés CALCULÉS (la liste de la maison s'arrête à 2026).
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));   // T40 B : nachweis lit le lecteur pur
const { normSd } = await import("../../../lib/lohn.js");
const { kategorienAusDaten, kategorienVerlauf, NACHWEIS_FEIERTAG_VERTRAG_AM_SCHALTER, NACHWEIS_VERLAUF_FEIERTAGE_SCHALTER } = await import("../nachweis.js");

beforeEach(() => { schalter.an = {}; });
const feiertag = (out) => out.filter((k) => k.kuerzel === "Feiertag").map((k) => k.datum);

describe("N1 · le Feiertag suit le contrat du mois", () => {
  // Aujourd'hui Vollzeit ; jusqu'au 31.12.2026 Minijob (Verlauf).
  const ma = { id: "n1", name: "N1-ERFUNDEN", vertrag: "vollzeit_168", vertragVerlauf: [{ vertrag: "geringfuegig_40", bis: "2026-12-31" }] };
  const sd = normSd({ mitarbeiter: [ma] });
  const arg = { monat: "2026-12", ma, feiertage: ["2026-12-25"], einsaetze: [], sd, stundenProTag: 8 };
  it("interrupteur AN : décembre 2026 (Minijob) — pas de Feiertag payé", () => {
    schalter.an[NACHWEIS_FEIERTAG_VERTRAG_AM_SCHALTER] = true;
    expect(feiertag(kategorienAusDaten(arg))).toEqual([]);
  });
  it("interrupteur AUS : comme avant (contrat d'aujourd'hui)", () => {
    expect(feiertag(kategorienAusDaten(arg))).toEqual(["2026-12-25"]);
  });
});

describe("N2 · le Verlauf voit les fériés calculés", () => {
  const ma = { id: "n2", name: "N2-ERFUNDEN", vertrag: "vollzeit_168" };
  const sd = normSd({ mitarbeiter: [ma] });
  // Un seul fait en 2027 (Urlaub en février) : le 01.01.2027 n'est dans aucune source.
  const antraege = [{ name: ma.name, typ: "urlaub", von: "2027-02-08", bis: "2027-02-09", status: "genehmigt" }];
  const arg = { ma, antraege, feiertage: ["2026-12-25"], einsaetze: [], sd, stundenProTag: 8 };
  it("interrupteur AN : le 01.01.2027 (calculé) est au Verlauf", () => {
    schalter.an[NACHWEIS_VERLAUF_FEIERTAGE_SCHALTER] = true;
    expect(feiertag(kategorienVerlauf(arg))).toContain("2027-01-01");
  });
  it("Z4 24.12. : sans aucun Antrag en 2027, le 01.01.2027 y est aussi ; un mois à venir ne s'ouvre pas", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2027-01-02T09:00:00Z")); schalter.an[NACHWEIS_VERLAUF_FEIERTAGE_SCHALTER] = true;
    try { const f = feiertag(kategorienVerlauf({ ...arg, antraege: [] })); expect(f).toContain("2027-01-01"); expect(f.filter((x) => x > "2027-01-31")).toEqual([]);
      expect(feiertag(kategorienVerlauf({ ...arg, ma: { ...ma, aktiv: false }, antraege: [] }))).not.toContain("2027-01-01"); } finally { vi.useRealTimers(); }
  });
  it("interrupteur AUS : comme avant", () => {
    expect(feiertag(kategorienVerlauf(arg))).not.toContain("2027-01-01");
  });
});
