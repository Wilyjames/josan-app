// A1 (17.11.2026) · côté LECTURE : un jour ajouté par l'ancien éditeur « + Feiertag » (une date seule, sans le calendrier
// de l'année) n'éteint plus les fériés du calendrier de cette année — le FZ de Neujahr, Karfreitag, Weihnachten reste.
// Clé lohn:feiertag_zusatz_behaelt_kalender_1117 — AUS = comme avant (l'année ne garde que la date ajoutée). MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { normSd, zuschlaegeFuer, netMinutes, feiertageFuerJahr, deutscheFeiertage, FEIERTAG_ZUSATZ_SCHALTER } from "../../lib/lohn.js";
import { feiertagHinzufuegen, feiertagEntfernen, feiertageJahr } from "../../lib/feiertagListe.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const sd0 = normSd({ mitarbeiter: [{ id: "m1", name: "Probe Alpha", vertrag: "vollzeit_168" }], loehne: { m1: { std: 20 } } });
// le geste de l'ancien éditeur (legacy/App.jsx, addF) : la date seule, triée
const addF = (sd, d) => { const Z = sd.zuschlaege; return { ...sd, zuschlaege: { ...Z, feiertage: [...(Z.feiertage || []), d].sort() } }; };
const fz = (sd, tag) => { const net = netMinutes("08:00", "16:00", tag);
  return zuschlaegeFuer(sd, { von: "08:00", bis: "16:00", net }, tag, 20).list.filter((z) => z.name === "Feiertagszuschlag").reduce((s, z) => s + z.eur, 0); };
const im = (sd, jahr) => feiertageFuerJahr(sd.zuschlaege.feiertage, jahr, sd).filter((d) => d.startsWith(jahr + "-")).sort();
const alt = addF(sd0, "2027-11-01");

afterEach(() => lohnEntscheidSetzen(FEIERTAG_ZUSATZ_SCHALTER, null));

describe("A1 · un jour ajouté seul garde le calendrier de l'année", () => {
  it("témoin : sans geste, Neujahr 2027 paie 150 € de FZ", () => {
    expect(fz(sd0, "2027-01-01")).toBe(150);
  });
  it("AUS (défaut) : après « + Feiertag 01.11.2027 », l'année 2027 ne garde que ce jour — Neujahr 2027 perd son FZ", () => {
    expect(im(alt, 2027)).toEqual(["2027-11-01"]);
    expect([fz(alt, "2027-01-01"), fz(alt, "2027-11-01")]).toEqual([0, 150]);
  });
  it("AN : le calendrier 2027 reste, le jour ajouté s'y ajoute — Neujahr, Karfreitag, 1. Weihnachtstag et le jour ajouté paient", () => {
    lohnEntscheidSetzen(FEIERTAG_ZUSATZ_SCHALTER, true);
    expect(im(alt, 2027)).toEqual([...deutscheFeiertage(2027, alt), "2027-11-01"].sort());
    expect([fz(alt, "2027-01-01"), fz(alt, "2027-03-26"), fz(alt, "2027-12-25"), fz(alt, "2027-11-01")]).toEqual([150, 150, 150, 150]);
  });
  it("AN : une année que la maison a vraiment écrite (calendrier posé, un jour retiré) n'est pas regonflée", () => {
    lohnEntscheidSetzen(FEIERTAG_ZUSATZ_SCHALTER, true);
    const ohne = feiertagEntfernen(sd0, "2027-12-26").sd;
    expect(im(ohne, 2027)).not.toContain("2027-12-26");
    expect(fz(ohne, "2027-12-26")).toBe(0);
    expect(fz(ohne, "2027-01-01")).toBe(150);
  });
  it("AN : les autres années et la porte neuve ne bougent pas ; la porte neuve réécrit ensuite le calendrier complet", () => {
    const vor = [im(alt, 2026), im(alt, 2028), im(feiertagHinzufuegen(sd0, "2027-11-01", "Probetag").sd, 2027)];
    lohnEntscheidSetzen(FEIERTAG_ZUSATZ_SCHALTER, true);
    expect([im(alt, 2026), im(alt, 2028), im(feiertagHinzufuegen(sd0, "2027-11-01", "Probetag").sd, 2027)]).toEqual(vor);
    expect(feiertageJahr(alt, 2027).tage.map((t) => t.datum)).toContain("2027-01-01");
    const geheilt = feiertagHinzufuegen(alt, "2027-11-02", "Zweiter Probetag").sd;
    expect(geheilt.zuschlaege.feiertage).toContain("2027-01-01");
  });
});
