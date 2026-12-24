// Z2 24.12 — abwesend und als abwesend bezahlt : kein Einsatz in Finanzen, Rentabilität und Wirtschaft (buildGeld). Données inventées, vraies fonctions de la paie.
import { describe, it, expect } from "vitest";
import { normSd } from "../../../lib/lohn.js";
import { buildGeld } from "../../../lib/geld.js";
import { berechneLohnMonat } from "../../lohn/logic.js";
import { lohnPforte } from "../lohnPforte.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { ohneAbwesendBezahlte } from "../abwesendBezahlt1224.js";

const SD = normSd({ mitarbeiter: [{ id: "a", name: "Adel Muster", vertrag: "vollzeit_168" }, { id: "b", name: "Bea Beispiel", vertrag: "vollzeit_168" }, { id: "m", name: "Mini Muster", vertrag: "geringfuegig" }], loehne: { a: { std: 20 }, b: { std: 20 }, m: { std: 15 } }, zuschlaege: { feiertage: [], regeln: [] } });
/** Une semaine : lundi 07.12.2026, trois personnes le lundi à Hanau, 7,5 Stunden nettes. */
const HEUTE = "2026-12-20", data = { stammdaten: SD, weeks: [{ tag: "07.12-13.12.26", monday: new Date(2026, 11, 7).toISOString(), blocks: [{ titles: ["Hanau"], kunde: "Musterbahn", rechnr: "R-1", days: [{ uhrzeit: "08:00-16:00", status: "Erfolgreich" }], mat: [],
  pers: SD.mitarbeiter.map((m) => ({ perDay: [{ gemeldet: m.name, status: "Erfolgreich" }] })) }] }] };
const krank = (id, name, o = {}) => ({ id: `k-${id}`, typ: "krank", name, maId: id, von: "2026-12-07", bis: "2026-12-07", status: "genehmigt", ...o });
const rechne = (antraege, o = {}) => { const p = lohnPforte({ nurBestaetigt: false }, null, antraege && { antraege, freigaben: o.freigaben || null, heute: o.heute || HEUTE }); return buildGeld(data, {}, { lohnZaehlt: p, ist: o.ist || {}, rechnreg: { rows: [{ nr: "R-1", eingNetto: 900, netto: 900, status: "bezahlt", baustelle: "Hanau" }] } }); };
const stunden = (G) => G.valid.reduce((s, e) => s + e.net, 0) / 60, summe = (m) => Object.values(m).reduce((s, x) => s + x, 0), namen = (G) => G.valid.map((e) => e.name).sort();

describe("abwesend und als abwesend bezahlt", () => {
  it("la semaine inventée porte trois Schichten", () => { expect(weekEinsaetze(data.weeks[0]).map((e) => e.name).sort()).toEqual(["Adel Muster", "Bea Beispiel", "Mini Muster"]); });
  it("krank et payée comme krank : ni heures, ni Lohn d'Einsatz ; l'Erlös du chantier ne bouge pas d'un centime", () => {
    const vor = rechne(null), nach = rechne([krank("a", "Adel Muster")]);
    expect(namen(nach)).toEqual(["Bea Beispiel", "Mini Muster"]); expect(stunden(vor) - stunden(nach)).toBeCloseTo(vor.valid.find((e) => e.name === "Adel Muster").net / 60);
    expect(summe(vor.erloes)).toBeCloseTo(900); expect(summe(nach.erloes)).toBeCloseTo(900); expect(nach.unmatched).toEqual([]);
    const a = nach.all.find((e) => e.name === "Adel Muster"); expect(a).toMatchObject({ abwesendBezahlt: true, wirk: { zaehlt: false } }); expect(nach.lohnBy[a.id]).toBe(0); expect(vor.lohnBy[a.id]).toBeGreaterThan(0);
  });
  it("la preuve de travail l'emporte (Ist freigegeben) ; un Minijob krank (jour non payé) n'a pas travaillé non plus ; pas accordé : rien", () => {
    const id = rechne(null).all.find((e) => e.name === "Adel Muster").id;
    expect(namen(rechne([krank("a", "Adel Muster")], { ist: { [id]: { von: "08:00", bis: "16:30", st: "ok" } } }))).toHaveLength(3);
    expect(namen(rechne([krank("m", "Mini Muster")]))).toEqual(["Adel Muster", "Bea Beispiel"]); expect(namen(rechne([krank("a", "Adel Muster", { status: "beantragt" })]))).toHaveLength(3); expect(rechne([]).valid).toHaveLength(3);
  });
  it("Urlaub à venir : payé comme Urlaub, donc pas un Einsatz ; refusé par l'Einsatzleitung, la personne travaille : un Einsatz", () => {
    const u = [{ ...krank("b", "Bea Beispiel"), id: "u1", typ: "urlaub" }];
    expect(namen(rechne(u, { heute: "2026-12-01" }))).toEqual(["Adel Muster", "Mini Muster"]); expect(namen(rechne(u, { heute: "2026-12-01", freigaben: { u1: { antragId: "u1", status: "abgelehnt" } } }))).toHaveLength(3);
    expect(namen(rechne(u))).toHaveLength(3);   // jour passé, Schicht payée : la paie paie la Schicht et pas l'Urlaub
  });
  it("un profil qui lit « abwesend » à la place de « krank » (motif tu par le serveur) voit les mêmes chiffres", () => {
    for (const [status, n] of [["genehmigt", 2], ["eingereicht", 3]]) { const G = rechne([krank("a", "Adel Muster", { status })]), S = rechne([krank("a", "Adel Muster", { status, typ: "abwesend" })]); expect(namen(S)).toEqual(namen(G)); expect(S.erloes).toEqual(G.erloes); expect(namen(S)).toHaveLength(n); }
  });
  it("aucun montant de paie ne change", () => { const G = rechne(null), l = () => berechneLohnMonat({ einsaetze: G.all.map((e) => ({ ...e })), sd: SD, konfig: {}, ist: {}, monat: "2026-12" }).summe.brutto, a = l(); rechne([krank("a", "Adel Muster")]); expect(l()).toBe(a); });
  it("sans aucun collègue pour porter la recette, l'Einsatz reste compté", () => {
    const e = { id: "x", net: 60, weekTag: "K", block: 0, baustelle: "H", wirk: { zaehlt: true } }, r = ohneAbwesendBezahlte({ all: [e], valid: [e], erloes: { x: 10 }, erloesQuellen: {}, weg: new Set(["x"]) }); expect(r.valid).toEqual([e]);
  });
});
