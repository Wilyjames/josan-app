import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { rentabilitaetJeBaustelle } from "../../statistik/logic.js";
import { kachelGeld, fuhrparkUmgelegt, hauptWort1225 } from "../kachelFuhrparkGanz1225.js";
import { GfAbteilungLeisteSicht } from "../components/GfAbteilungLeiste.jsx";

const pos = (id, kategorie, betrag, mehr = {}) => ({ id, kategorie, betrag, datum: "2026-12-10", verteilungsregel: "pro_kopf_tag", quelle: "fuhrpark_kosten", ...mehr });
const geld = (kostenPositionen, einsaetze) => rentabilitaetJeBaustelle({ einsaetze, kostenPositionen, periode: "jahr", anker: "2026-12-25", ankerIso: "2026-12-25" });

describe("gf:kachel_fuhrpark_ganz_1225", () => {
  const res = { pauschal: { verteilt: 600, items: [
    { id: "fuhrpark:a", betrag: 111.5, posten: "kfz", schluessel: "pro_kopf_tag" },
    { id: "fuhrpark:b", betrag: 12.4, posten: "sonstige", schluessel: "pro_kopf_tag" },
    { id: "fuhrpark:c", betrag: 50, posten: "kfz", schluessel: "leistungszeitraum" },
    { id: "fuhrpark:d", betrag: 7, posten: "kfz", schluessel: "nicht_zugeordnet" },
    { id: "vw:e", betrag: 400, posten: "sonstige", schluessel: "pro_kopf_tag" }], gemein: [{ id: "fuhrpark:f", betrag: 3, posten: "kfz" }] } };
  it("zählt Umlage, offen und Gemeinkosten des Fuhrparks, nicht das schon Gebuchte und nichts Fremdes", () => {
    expect(fuhrparkUmgelegt(res)).toEqual({ dazu: 13390, raus: 13390 });
  });
  it("verschiebt nur : die Summe der zwei Kacheln bleibt", () => {
    const g = kachelGeld({ res, kfz: 50, verwaltung: 1000, an: true });
    expect(g).toEqual({ kfz: 183.9, verwaltung: 866.1 });
    expect(Math.round((g.kfz + g.verwaltung) * 100)).toBe(105000);
  });
  it("eine Umlage ohne Baustelle steckt nicht in den Kosten : sie wird der Verwaltung nicht abgezogen", () => {
    expect(fuhrparkUmgelegt({ pauschal: { ...res.pauschal, verteilt: 0 } })).toEqual({ dazu: 13390, raus: 1000 });
  });
  it("AUS oder ohne Jahr : unverändert", () => {
    expect(kachelGeld({ res, kfz: 50, verwaltung: 1000, an: false })).toEqual({ kfz: 50, verwaltung: 1000 });
    expect(kachelGeld({ res: null, kfz: 50, verwaltung: 1000, an: true })).toEqual({ kfz: 50, verwaltung: 1000 });
    expect(hauptWort1225("fuhrpark", res, false)).toBe("");
    expect(hauptWort1225("fuhrpark", null, true)).toBe("");
  });
  it("am echten Motor : Kfz der Baustellen + Umlage = alles, was der Fuhrpark eingetragen hat", () => {
    const e = [1, 2].map((i) => ({ id: `e${i}`, name: `P${i}`, baustelle: `B${i}`, date: new Date("2026-12-10T12:00:00"), net: 480, wirk: { zaehlt: true } }));
    const r = geld([pos("fuhrpark:1", "steuern", 111.5), pos("fuhrpark:2", "frei", 222.25, { kategorieFrei: "Kfz-Reparatur" }), pos("fuhrpark:3", "frei", 12.4), pos("fuhrpark:4", "steuern", 60, { von: "2026-12-01", bis: "2026-12-31" }), pos("fuhrpark:5", "frei", 6, { zielAnr: null, verteilungsregel: "direkt", baustelle: "B1", wirkung: "direkt" }), pos("fuhrpark:6", "frei", 30, { kategorieFrei: "Kfz-Reparatur", verteilungsregel: "direkt", baustelle: "B1", wirkung: "direkt" }), pos("vw:9", "frei", 900, { quelle: null })], e);
    expect(r.summe.kfz).toBe(90);
    expect(kachelGeld({ res: r, kfz: r.summe.kfz, verwaltung: 5000, an: true }).kfz).toBe(442.15);
  });
  it("die Leiste nennt, was die Zahl zählt ; ohne Wort bleibt sie wie bisher", () => {
    const w = { rolle: "fuhrpark", titel: "Fuhrpark", ic: "", ampel: "gelb", ampelText: "beobachten", haupt: "1,00 €", metriken: [], aufgaben: {}, ziele: {}, berichte: {}, gesten: [] };
    const wort = hauptWort1225("fuhrpark", res, true);
    expect(renderToStaticMarkup(<GfAbteilungLeisteSicht w={{ ...w, hauptWort: wort }} />)).toContain(wort);
    expect(renderToStaticMarkup(<GfAbteilungLeisteSicht w={{ ...w, hauptWort: "" }} />)).toBe(renderToStaticMarkup(<GfAbteilungLeisteSicht w={w} />));
  });
});
