// Der Name einer ärztlichen Untersuchung verlässt den Rechner der Verwaltung nicht; wer das Recht hat, liest ihn in den eigenen Daten. NAMEN ERFUNDEN.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { DROLE_LABEL } from "../../../../lib/roles.js";
import * as Z from "../../../zwillingZustand/zustand.js";
import { entscheidungen, regelVon } from "../../../../lib/entscheidungen.js";
import { serverTyp } from "../../../verwaltung/medizinUrteil.js";
import { fuerAlle, medizinFeld, medizinTyp, nameFuer } from "../nachweisName.js";
import { wasLiegtBei } from "../liste.js";

const ARZT = "Bahnarzt-Untersuchung", TARN = "Nachweis Stufe Zwei", SCHEIN = "Prüfungsschein 100 SI";   // TARN : ein harmloser Name, die Kategorie sagt « medizinisch »
const q = (id, title, mehr = {}) => ({ id, title, person: "Alba Test", baustelle: "Musterort", tag: "2030-01-09", frist: "2030-01-09", stand: "abgelaufen", ...mehr });
const WELT = { pflichtVorEinsatz: [q("a", ARZT), q("b", TARN, { medizinisch: true }), q("c", SCHEIN)], nachweisLaeuftAb: [q("d", ARZT), q("e", TARN, { medizinisch: true }), q("f", SCHEIN)] };
const messung = () => Z.messungAus(entscheidungen(WELT), WELT, [regelVon("pflicht_vor_einsatz"), regelVon("nachweis_laeuft_ab")], (x) => ({ art: Array.isArray(x) ? "liste" : "stumm" }), () => Object.keys(DROLE_LABEL));
beforeEach(() => { Z._zustandZuruecksetzen(); schalterLeserSetzen(() => ({ "zwilling:ein_zustand_1213": "an", "zwilling:nach_planspiel_1223": "an" })); });
afterEach(() => { Z._zustandZuruecksetzen(); schalterLeserSetzen(null); });

describe("der Name eines Nachweises", () => {
  it("was zum Server geht: die Marke statt des Namens; Nummer, Ursache, Stand und Zahl bleiben", async () => {
    const tor = vi.fn(async () => ({})), m = messung(); Z.zustandTorSetzen(tor); Z.zustandBeobachten(m, { planen: () => {} }); await Z.zustandJetztMelden();
    const raus = tor.mock.calls[0][1], text = JSON.stringify(raus); expect(m.fakten).toHaveLength(6); expect(raus.p_fakten).toHaveLength(6);
    expect(text).not.toMatch(/Bahnarzt|Stufe Zwei/); expect(raus.p_fakten.map((f) => f.daten.objekte)).toEqual(expect.arrayContaining([["medizinisch"], [SCHEIN]]));
    expect(raus.p_fakten.every((f) => !("medizinisch" in f))).toBe(true); expect(raus.p_herkunft).toEqual(m.gemessen);
    const ohne = (f) => { const x = { ...f, daten: { ...f.daten } }; delete x.medizinisch; delete x.daten.objekte; return x; }; expect(raus.p_fakten.map(ohne)).toEqual(m.fakten.map(ohne));
  });
  it("wer das Recht hat, liest den Namen aus der eigenen Messung; die anderen nie, auch nicht aus einem alten Fakt", () => {
    const m = messung(); Z.zustandTorSetzen(async () => ({})); Z.zustandBeobachten(m, { planen: () => {} });
    const alt = m.fakten.map((f) => ({ ...f, id: `kompass:${f.id}`, quelle: "kompass" })), neu = m.fakten.map((f) => ({ ...fuerAlle(f), id: `kompass:${f.id}`, quelle: "kompass" }));
    for (const p of Object.keys(DROLE_LABEL)) {
      const les = (fakten) => JSON.stringify(Z.zustandNurServer(p, new Set(["lage", "dokumente", "plan"]), { fakten, ich: [p], gelesenAm: null })), darf = ["master", "chefin", "verwaltung"].includes(p);
      expect([p, /Bahnarzt/.test(les(neu)), /Stufe Zwei/.test(les(neu)), /Bahnarzt/.test(les(alt))]).toEqual([p, darf, darf, darf]); expect(les(neu)).toContain(SCHEIN);
    }
  });
  it("in der Liste: dieselbe Regel für die Erinnerung und für die Sperre", () => {
    const jetzt = Date.parse("2030-01-09T08:00:00Z"), fakt = (regel, i, name) => ({ id: `${regel}:${i}`, regel, schwere: "rot", text: "x", person: "Alba Test", objekte: [name], baustelle: "Musterort", tag: "2030-01-09", stand: "abgelaufen" });
    for (const p of Object.keys(DROLE_LABEL)) for (const regel of ["pflicht_vor_einsatz", "nachweis_laeuft_ab"]) { const l = JSON.stringify(wasLiegtBei({ profil: p, jetzt, teile: { FILES: { [p]: { faelle: [fakt(regel, 1, ARZT), fakt(regel, 2, SCHEIN)] } } } })); expect([p, regel, l.includes("Bahnarzt")]).toEqual([p, regel, ["master", "chefin", "verwaltung"].includes(p)]); }
  });
  it("die Kategorie wie am Server: medizinisch oder ohne Kategorie", () => {
    for (const kategorie of ["medizinisch", "", null, "  ", "schein"]) expect(medizinTyp([{ id: "t", name: "N", kategorie }], "t", "")).toBe(serverTyp({ id: "t", kategorie })); expect(medizinTyp([], "t", "N")).toBe(false);
    expect(nameFuer("qm", { regel: "tausch_offen", daten: { objekte: [ARZT] } }).daten.objekte).toEqual([ARZT]);
  });
});

// ABNAHME-3 und COORD4, 24.12 : ein Typ, den die Stammdaten nicht kennen, behält auch einen harmlosen Namen nicht ; sein Datum bleibt.
describe("ein unbekannter Dokumenttyp", () => {
  const fakt = (mehr) => ({ id: "x", regel: "nachweis_laeuft_ab", frist: "2026-12-30", daten: { person: "Jo Probe", objekte: ["SiPo-Schein", "Jo Probe"] }, ...mehr });
  it("heißt für alle « Dokument », mit Datum ; wer das Recht hat, liest den Namen seines eigenen Postens", () => {
    const f = fuerAlle(fakt(medizinFeld([], "weg", "SiPo-Schein")));
    expect(f).toMatchObject({ frist: "2026-12-30", daten: { objekte: ["Dokument", "Jo Probe"] } }); expect(f.typUnbekannt).toBeUndefined();
    expect(nameFuer("einsatzleiter", f, null)).toBe(f);
    expect(nameFuer("chefin", f, new Map([["x", fakt()]])).daten.objekte).toContain("SiPo-Schein");
  });
  it("ein bekannter harmloser Typ behält seinen Namen", () => expect(fuerAlle(fakt(medizinFeld([{ id: "t", name: "SiPo-Schein", kategorie: "qualifikation" }], "t", "x"))).daten.objekte).toContain("SiPo-Schein"));
});
