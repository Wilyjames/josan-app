// P64 (t43, 14.11.2026) — les deux clés de paie du Nachweis, NOMMÉES en clair.
// Le banc lohn1-n1-n2 les joue par leurs constantes ; ici chaque clé est écrite
// telle qu'elle vit dans app_config.read_from, et le banc vérifie que la
// constante du code est bien cette clé. AUS = le comportement d'aujourd'hui,
// AN (valeur "an") = le comportement voulu (docs/schalter/lohn-c-lohn1-1111.md, n° 8 et 9).
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === "an" }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === "an" }));
const { normSd } = await import("../../../lib/lohn.js");
const N = await import("../nachweis.js");

const VERTRAG_AM = "lohn:nachweis_feiertag_vertrag_am";
const VERLAUF_BERECHNET = "lohn:nachweis_verlauf_feiertage_berechnet";

beforeEach(() => { schalter.an = {}; });
const feiertag = (out) => out.filter((k) => k.kuerzel === "Feiertag").map((k) => k.datum);

describe("P64 · les deux clés portent bien ces noms", () => {
  it("la constante du code est la clé lohn:nachweis_feiertag_vertrag_am", () => {
    expect(N.NACHWEIS_FEIERTAG_VERTRAG_AM_SCHALTER).toBe(VERTRAG_AM);
  });
  it("la constante du code est la clé lohn:nachweis_verlauf_feiertage_berechnet", () => {
    expect(N.NACHWEIS_VERLAUF_FEIERTAGE_SCHALTER).toBe(VERLAUF_BERECHNET);
  });
});

describe("P64 · lohn:nachweis_feiertag_vertrag_am — le Feiertag suit le contrat du mois", () => {
  // Aujourd'hui Vollzeit ; jusqu'au 31.12.2026 Minijob (Verlauf).
  const ma = { id: "p64a", name: "P64-ERFUNDEN-A", vertrag: "vollzeit_168", vertragVerlauf: [{ vertrag: "geringfuegig_40", bis: "2026-12-31" }] };
  const sd = normSd({ mitarbeiter: [ma] });
  const arg = { monat: "2026-12", ma, feiertage: ["2026-12-25"], einsaetze: [], sd, stundenProTag: 8 };
  it("AUS (aujourd'hui) : le contrat d'aujourd'hui (Vollzeit) paie le 25.12", () => {
    expect(feiertag(N.kategorienAusDaten(arg))).toEqual(["2026-12-25"]);
  });
  it("AN : le contrat de fin de mois (Minijob) ne paie pas de Feiertag", () => {
    schalter.an[VERTRAG_AM] = "an";
    expect(feiertag(N.kategorienAusDaten(arg))).toEqual([]);
  });
  it("l'autre clé seule ne change pas ce comportement", () => {
    schalter.an[VERLAUF_BERECHNET] = "an";
    expect(feiertag(N.kategorienAusDaten(arg))).toEqual(["2026-12-25"]);
  });
});

describe("P64 · lohn:nachweis_verlauf_feiertage_berechnet — le Verlauf voit les fériés calculés", () => {
  const ma = { id: "p64b", name: "P64-ERFUNDEN-B", vertrag: "vollzeit_168" };
  const sd = normSd({ mitarbeiter: [ma] });
  // Un seul fait en 2027 (Urlaub en février) : le 01.01.2027 n'est dans aucune liste de la maison.
  const antraege = [{ name: ma.name, typ: "urlaub", von: "2027-02-08", bis: "2027-02-09", status: "genehmigt" }];
  const arg = { ma, antraege, feiertage: ["2026-12-25"], einsaetze: [], sd, stundenProTag: 8 };
  it("AUS (aujourd'hui) : le 01.01.2027 manque au Verlauf", () => {
    expect(feiertag(N.kategorienVerlauf(arg))).not.toContain("2027-01-01");
  });
  it("AN : le 01.01.2027 (calculé) est au Verlauf", () => {
    schalter.an[VERLAUF_BERECHNET] = "an";
    expect(feiertag(N.kategorienVerlauf(arg))).toContain("2027-01-01");
  });
  it("l'autre clé seule ne change pas ce comportement", () => {
    schalter.an[VERTRAG_AM] = "an";
    expect(feiertag(N.kategorienVerlauf(arg))).not.toContain("2027-01-01");
  });
});
