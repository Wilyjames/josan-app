// N6 · 24.12.2026 — die Bürobildschirme lesen, was da ist : echte Werte aus Plan, Anträgen, Fuhrpark, Kosten. Alles erfunden.
import { describe, expect, it } from "vitest";
import { bezugStand, schichtenAusBezug } from "../conceptReste/stundenBezug.js";
import { kurzHash } from "../../zwillingZustand/kurzHash.js"; import { schichtKette } from "../../zwillingZustand/objektSchluessel1213.js";
import { bandMitStunden } from "../conceptReste/bandReste.js";
import { kmImMonat, mitGelesenem, plaetzeImMonat, stillstandImMonat } from "../../fuhrpark/effizienzQuellen.js";
import { tagImMinus, seitMinus } from "../../statistik/wirtschaftLage.js";
import { fzKostenBefund } from "../verhalten/fuhrparkGeldZwilling.js";
import { kennzahlZeile } from "../../audit/parcours.js";
import { kennzahlenMehr } from "../../audit/components/AuditKennzahlen.jsx";
const H = "2026-12-24", W = "21.12-27.12.26";
const s = (id, name, iso, x = {}) => ({ id, name, iso, stunden: 7.5, geplant: true, bestaetigt: true, weekTag: W, block: 0, tag: 3, baustelle: "Übung A", ...x });
const S = [s("1", "Anna Beispiel", "2026-12-24"), s("2", "Anna Beispiel", "2026-12-28"), s("3", "Bernd Muster", "2026-12-25", { bestaetigt: false }), s("4", "Bernd Muster", "2026-12-22", { bestaetigt: false }), s("5", "Clara Probe", "2026-12-23", { ln: { st: "eingereicht" }, block: 1 })];
const ids = (e, x) => { const l = schichtenAusBezug(e, S, { heute: H, ...x }); return l && l.map((y) => y.id); };

describe("Stunden im Spiel : der Bezug wird gelesen", () => {
  it("Bestätigung, Abwesenheit, Führerschein, TÜV, Tausch, Leistungsnachweis", () => {
    expect(ids({ regel: "schicht_unbestaetigt", id: "schicht_unbestaetigt:gesamt" })).toEqual(["3"]);
    const antraege = [{ typ: "urlaub", status: "beantragt", name: "Anna Beispiel", von: "2026-12-27", bis: "2026-12-29" }, { typ: "urlaub", status: "genehmigt", name: "Bernd Muster", von: "2026-12-20", bis: "2026-12-29" }];
    expect(ids({ regel: "abwesenheit_offen", id: "abwesenheit_offen:gesamt" }, { antraege })).toEqual(["2"]);
    expect(ids({ regel: "abwesenheit_offen", id: "abwesenheit_offen:gesamt" })).toBe(null);   // nicht gelesen : keine 0
    expect(ids({ regel: "fuehrerschein_laeuft_ab", id: "x", person: "Anna Beispiel", frist: "2026-12-26" })).toEqual(["2"]);
    expect(ids({ regel: "fahrzeug_tuev_laeuft_ab", id: "fahrzeug_tuev_laeuft_ab:f1", frist: "2026-12-18" }, { fuhrpark: { zuordnungen: [{ fahrzeugId: "f1", mitarbeiterName: "Anna Beispiel", von: "2026-01-01", bis: null }] } })).toEqual(["1", "2"]);
    expect(ids({ regel: "tausch_offen", id: "tausch_offen:t1" }, { sonstige: [{ id: "t1", name: "Clara Probe", schichtRef: { weekTag: W, block: 1, tag: 3 } }] })).toEqual(["5"]);
    expect(ids({ regel: "ln_ruecklauf_zu_pruefen", id: `ln_ruecklauf_zu_pruefen:kl:${W}|1#ln-1` })).toEqual(["5"]);
    expect(ids({ regel: "unbekannt", id: "x" })).toBe(null);
  });
  it("jeder Fall am Leistungsnachweis findet seine Woche ; ein genannter Tag im Plan ohne Schicht ist gelesen, einer außerhalb nicht", () => {
    expect(ids({ regel: "ln_unterschrift_fehlt", id: `ln_unterschrift_fehlt:kl:${W}|1` })).toEqual(["5"]);
    expect(ids({ regel: "ln_abgelehnt", id: `ln_abgelehnt:${W}|1|6` })).toEqual([]);
    expect(ids({ regel: "ln_abgelehnt", id: "ln_abgelehnt:01.06-07.06.26|1" })).toBe(null);   // andere Woche : nicht gelesen
    expect(ids({ regel: "ln_fehlt", id: "ln_fehlt:x", baustelle: "Übung A" })).toEqual(["4"]);
    expect(ids({ regel: "nachweis_laeuft_ab", id: "x", person: "Anna Beispiel", frist: "2026-12-26" })).toEqual(["2"]);
    expect(ids({ regel: "fahrt_nach_planaenderung", id: "x", baustelle: "Übung Z", tag: "2026-12-25" })).toEqual([]);
    expect(ids({ regel: "fahrt_nach_planaenderung", id: "x", baustelle: "Übung Z", tag: "2027-03-01" })).toBe(null);
  });
  it("Schicht ohne Besetzung : die Dauer kommt aus dem Plan, ein vergangener Tag zählt nicht mehr", () => {
    const weeks = [{ tag: W, monday: "2026-12-21", blocks: [{ days: [{}, {}, {}, {}, { uhrzeit: "07:00-15:30" }, {}, {}] }] }];
    const e = (d, iso) => ({ regel: "ausfall", id: `ereignis:ausfall:schicht:${kurzHash(schichtKette(W, 0, d))}`, tag: iso });
    const l = schichtenAusBezug(e(4, "2026-12-25"), S, { heute: H, weeks });
    expect(l).toHaveLength(1); expect(l[0].iso).toBe("2026-12-25"); expect(l[0].stunden).toBe(8);
    expect(schichtenAusBezug(e(1, "2026-12-22"), S, { heute: H, weeks })).toEqual([]);
    expect(schichtenAusBezug(e(4, "2026-12-25"), S, { heute: H })).toBe(null);
    expect(bandMitStunden({ faelle: [e(4, "2026-12-25")], stunden: null }, { schichten: S, weeks }, { heute: H }).stunden).toBe(8);
  });
  it("ohne Stunden steht der wahre Grund : unterwegs, gefallen oder ohne Schicht", () => {
    const f = [{ regel: "tausch_offen", id: "tausch_offen:t1" }];
    expect(bezugStand(f, null)).toBe("wird gelesen");
    expect(bezugStand(f, { fehlt: ["sonstige"] })).toBe("nicht gelesen");
    expect(bezugStand(f, { sonstige: [] })).toBe("Antrag nennt keine Schicht");
    expect(bezugStand([{ regel: "unbekannt", id: "x" }], {})).toBe("kein Bezug zum Plan");
  });
  it("leere Liste : 0 Stunden ; nur Geld oder Bestand : 0 und warum ; Plan unterwegs oder gefallen : gesagt, nie 0", () => {
    const leer = { faelle: [], stunden: null, beste: null };
    expect(bandMitStunden(leer, { schichten: S }, { heute: H }).stunden).toBe(0);
    const geld = bandMitStunden({ ...leer, faelle: [{ id: "b", regel: "bestand_niedrig" }] }, { schichten: S }, { heute: H });
    expect([geld.stunden, geld.stundenBasis]).toEqual([0, "keine Schicht hängt daran"]);
    expect(bandMitStunden({ ...leer, laedt: true }, { schichten: S }, { heute: H }).stunden).toBe(null);
    expect(bandMitStunden({ ...leer, ungemessen: 1 }, { schichten: S }, { heute: H }).stunden).toBe(null);
    expect(bandMitStunden(leer, null)).toMatchObject({ stunden: null, stundenStand: "wird gelesen" });
    expect(bandMitStunden(leer, { schichten: null })).toMatchObject({ stunden: null, stundenStand: "nicht gelesen" });
  });
});

describe("Fahrzeugliste", () => {
  const A = [{ fahrzeugId: "f1", status: "angenommen", createdAt: "2026-12-03T10:00:00Z", kmBerechnet: 40 }, { fahrzeugId: "f1", status: "angenommen", createdAt: "2026-12-05T10:00:00Z", kmBerechnet: 60 },
    { fahrzeugId: "f1", status: "eingereicht", createdAt: "2026-12-05T10:00:00Z", kmBerechnet: 900 }, { fahrzeugId: "f1", status: "angenommen", createdAt: "2026-11-05T10:00:00Z", kmBerechnet: 900 }];
  const F = [{ fahrzeugId: "f1", datum: "2026-12-02", status: "Bestätigt", fahrer: { maId: "a" }, mitfahrer: [{}, {}] }, { fahrzeugId: "f1", datum: "2026-12-03", status: "Bestätigt", fahrer: { maId: "a" }, mitfahrer: [] }, { fahrzeugId: "f1", datum: "2026-12-30", status: "Bestätigt", fahrer: {}, mitfahrer: [{}] }];
  it("Kilometer, Plätze und Stillstand kommen aus ihren Quellen", () => {
    expect(kmImMonat(A, "2026-12", H)).toEqual({ f1: { km: 100, n: 2 } });
    expect(plaetzeImMonat(F, "2026-12", H)).toEqual({ f1: 2 });
    const v = [{ aktion: "fahrzeug_geaendert", ref: "f1", ts: "2026-12-10T09:00:00Z", vorher: "XX 1 · verfuegbar", details: { status: "werkstatt" } }, { aktion: "fahrzeug_geaendert", ref: "f1", ts: "2026-12-13T09:00:00Z", vorher: "XX 1 · werkstatt", details: { status: "verfuegbar" } }];
    expect(stillstandImMonat({ id: "f1", status: "verfuegbar" }, v, "2026-12", H)).toBe(3);
    expect(stillstandImMonat({ id: "f2", status: "verfuegbar" }, v, "2026-12", H)).toBe(0);
  });
  it("gelesen und leer = null, nicht gelesen = undefined", () => {
    const d = mitGelesenem({}, { fahrzeuge: [{ id: "f9" }], anfragen: A, monat: "2026-12", heute: H }).f9;
    expect(d.km).toBe(null); expect(d.liter).toBe(null); expect(d.personenSchnitt).toBe(undefined); expect(d.stillstandTage).toBe(undefined);
  });
});

describe("Geld und Qualität", () => {
  it("der Tag, an dem die Kosten den Erlös überstiegen", () => {
    const z = { gewinn: -50, erloes: 100, kosten: 150, kostenJeTag: { "2026-12-01": 60, "2026-12-03": 60, "2026-12-08": 30 } };
    expect(tagImMinus(z)).toBe("2026-12-03"); expect(seitMinus([z], "2026")).toMatch(/im Minus seit 03\.12\.2026/);
    expect(tagImMinus({ ...z, kosten: 200, gewinn: -100 })).toBe(null);   // 50 € ohne Tag : nicht geraten
    expect(seitMinus([{ gewinn: 5 }], "2026")).toMatch(/noch nicht im Minus/);
  });
  it("QM-Kennzahlen : nur der Zeitraum, nur Gelesenes", () => {
    const z = { von: "2026-12-01", bis: "2026-12-24" };
    expect(kennzahlenMehr({ ln: [{ festgestelltAm: "2026-12-05" }, { festgestelltAm: "2026-08-05" }], vorschlaege: null, zeitraum: z })).toEqual({ lnDeckung: [{ festgestelltAm: "2026-12-05" }] });
  });
});

describe("die Quelle bleibt gefallen : nie 0, nie « nicht eingetragen »", () => {
  it("Kosten je Fahrzeug ohne Kraftstoff", () => {
    const q = { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 1", status: "verfuegbar" }], plan: [{ fahrzeugId: "f1", datum: "2026-12-28" }], heute: H };
    const weg = JSON.stringify(fzKostenBefund({ ...q, anfragen: null, kraftstoffWeg: true })), leer = JSON.stringify(fzKostenBefund({ ...q, anfragen: [] }));
    expect(weg).toMatch(/nicht gelesen/); expect(weg).not.toMatch(/noch keine Kosten eingetragen/i); expect(leer).not.toMatch(/nicht gelesen/);
  });
  it("QM-Kennzahl : gefallen, unterwegs, nicht auf diesem Schirm", () => {
    const m = { nichtGemessen: true, fehlendeQuelle: "lnDeckung" };
    expect([kennzahlZeile(m).wert, kennzahlZeile(m, { gesucht: true }).wert, kennzahlZeile(m, { gesucht: "laedt" }).wert]).toEqual(["nicht gezählt", "nicht gelesen", "wird gelesen …"]);
  });
});
