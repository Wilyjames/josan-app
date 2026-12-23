// ============================================================
//  ST-08 (train 41, C2b Statistik) — reprise de PR-dispo-l-04 (banc du profil M2.p-dispo-l, m2/zero-pr-dispo-l-04-1111 @fb45682837).
//  « Rouvrir le Cockpit ou Kosten & Erlöse ne refait ni buildGeld ni le Gewinn des 12 semaines (useFirmenErgebnisse). »
//  Interrupteur `statistik.ergebnis_gemerkt` (fiche docs/schalter/statistik-ergebnis-gemerkt.md).
//  Le hook est rendu par react-dom/server (un rendu = un montage), ses lectures sont feintes. DONNÉES INVENTÉES.
//   AUS : deux montages, mêmes entrées → deux calculs (comme avant).
//   EIN : deux montages, mêmes entrées → un seul calcul, un seul buildGeld ; une entrée changée → un calcul de plus.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

const calcul = vi.fn(() => ({ perioden: [] }));
const geldBau = vi.fn(() => ({}));
const KARTE = {};
vi.mock("../../data/backendFlag.js", () => ({ schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("@tanstack/react-query", () => ({ useQuery: () => ({ data: [], isLoading: false }) }));
vi.mock("../../modules/statistik/hooks.js", () => ({ useStatistik: () => STAT }));
vi.mock("../../modules/statistik/firmenQuellen.js", () => ({ useFirmenQuellen: () => QUELLEN }));
vi.mock("../../modules/statistik/lohnkosten.js", () => ({ LOHNKOSTEN_QK: ["lk"], lohnkostenRepository: { liste: async () => [] }, lohnkostenServerAn: () => false, lohnkostenLaden: async () => ({}), serverMonate: () => [] }));
vi.mock("../../modules/statistik/lohnPforte.js", () => ({ useLohnPforte: () => true }));
vi.mock("../../modules/statistik/firmenkosten.js", () => ({ firmenErgebnisse: (...a) => calcul(...a), ohneLohnKeinGewinn: (x) => x }));
vi.mock("../../lib/geld.js", () => ({ buildGeld: (...a) => geldBau(...a) }));
vi.mock("../../modules/ln/erloesSchicht.js", () => ({ ERLOES_SCHICHT_QK: ["ez"], schichtRechnungKarte: () => null }));
vi.mock("../../modules/ln/erloesSchichtRepository.js", () => ({ erloesSchichtRepository: { list: async () => [] } }));

vi.mock("../../modules/ln/useRechnregEineQuelle1213.js", () => ({ useRechnregEineQuelle: (r) => r }));   // 23.12.2026 : identité stable prouvée dans statistik/__tests__/c2-offen-netto-1223

const STAT = { laedt: false }; const QUELLEN = { data: {}, isLoading: false };
const DATA = { weeks: [{ tag: "09.11-15.11.26", monday: "2026-11-09T00:00:00.000Z", blocks: [] }], stammdaten: { mitarbeiter: [] } };
const ENTREES = { data: DATA, fin: {}, fuelwk: {}, rechnreg: {}, ist: {}, perioden: [{ periode: "woche", anker: "2026-11-09" }], befund: null };

let mod;
beforeEach(async () => {
  calcul.mockClear(); geldBau.mockClear(); for (const k of Object.keys(KARTE)) delete KARTE[k];
  vi.resetModules(); mod = await import("../../modules/statistik/useFirmenErgebnisse.js");
});
const Cockpit = (p) => { mod.useFirmenErgebnisse(p); return null; };
const montiere = (p = ENTREES) => renderToString(createElement(Cockpit, p));

describe("ST-08 · rouvrir le Cockpit ne refait pas le Gewinn", () => {
  it("la clé est celle de la fiche", () => { expect(mod.ERGEBNIS_GEMERKT_SCHALTER).toBe("statistik.ergebnis_gemerkt"); });

  it("AUS (défaut) : un montage = un calcul, deux montages = deux calculs (comme avant)", () => {
    montiere(); expect(calcul).toHaveBeenCalledTimes(1);
    montiere(); expect(calcul).toHaveBeenCalledTimes(2); expect(geldBau).toHaveBeenCalledTimes(2);
  });

  it("EIN : deux montages, entrées identiques → un seul calcul et un seul buildGeld", () => {
    KARTE[mod.ERGEBNIS_GEMERKT_SCHALTER] = "an";
    montiere(); montiere();   // l'Einsatzleitung quitte puis rouvre le Cockpit : rien n'a changé
    expect(calcul).toHaveBeenCalledTimes(1);
    expect(geldBau).toHaveBeenCalledTimes(1);
  });

  it("EIN : une entrée changée (autre objet) refait le calcul", () => {
    KARTE[mod.ERGEBNIS_GEMERKT_SCHALTER] = "an";
    montiere(); montiere({ ...ENTREES, fin: { neu: 1 } });
    expect(calcul).toHaveBeenCalledTimes(2);
  });

  it("EIN : une période de plus (autre clé) refait le calcul ; revenir à la première ne le refait pas", () => {
    KARTE[mod.ERGEBNIS_GEMERKT_SCHALTER] = "an";
    const zwei = { ...ENTREES, perioden: [...ENTREES.perioden, { periode: "woche", anker: "2026-11-16" }] };
    montiere(); montiere(zwei); montiere();
    expect(calcul).toHaveBeenCalledTimes(2);
  });

  it("EIN : un calcul qui échoue n'est pas gardé (le montage suivant réessaie)", () => {
    KARTE[mod.ERGEBNIS_GEMERKT_SCHALTER] = "an";
    vi.spyOn(console, "warn").mockImplementation(() => {});
    calcul.mockImplementationOnce(() => { throw new Error("kaputt"); });
    montiere(); montiere();
    expect(calcul).toHaveBeenCalledTimes(2);
  });
});
