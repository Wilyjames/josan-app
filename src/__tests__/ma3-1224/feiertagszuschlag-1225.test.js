// MA-3 · 25.12.2026 : der Feiertagszuschlag, gerechnet wie die Lohnabrechnung, nur für die Person selbst. Erfundene Sätze.
import { describe, it, expect } from "vitest";
import { feiertagszuschlagRechnen } from "../../modules/lohn/meinFeiertagszuschlag.js"; import { lohnVoll, geldLinie, ZUSCHLAG_DEF, lnZuschlagVersionen } from "../../lib/lohn.js";
import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js"; import { schriftlich } from "../../lib/assistent/gesprochen.js"; import { maFrage } from "../../modules/assistent/voll1224/maFrage1225.js";
import { W, id, text, mit } from "../../lib/assistent/wissen/fragen/__tests__/hilfe-neu-1224.js"; import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const e = (iso, von, bis, net, mehr = {}) => ({ name: "Max Muster", funktion: "100 SI", status: "bestätigt", von, bis, net, uhrzeit: `${von}-${bis}`, date: new Date(`${iso}T00:00:00`), ...mehr });
const sd = { mitarbeiter: [{ id: "m1", name: "Max Muster" }] }, tuer = { lohn: { std: 10 }, konditionen: [], zuschlaege: null };
const rechne = (einsaetze, o = {}) => feiertagszuschlagRechnen({ tuer, sd, maId: "m1", einsaetze, istFuer: () => null, heute: "2026-12-31", geleistet: () => true, ...o });
describe("die Rechnung", () => {
  it("derselbe Betrag wie die Lohnabrechnung mit allen Regeln", () => {
    const voll = { ...sd, loehne: { m1: { std: 10 } } }; voll.zuschlaege = { ...ZUSCHLAG_DEF, regeln: lnZuschlagVersionen(ZUSCHLAG_DEF.regeln, voll) };
    for (const s of [e("2026-12-25", "07:00", "15:30", 480), e("2026-12-24", "22:00", "06:00", 450), e("2026-12-26", "20:00", "04:00", 450)]) { const fz = lohnVoll(voll, s, s.date, null).zu.list.filter((z) => /Feiertag/.test(z.name)), r = rechne([s]).zeilen[0]; expect(r ? r.eur : 0).toBe(geldLinie(fz.reduce((n, z) => n + z.eur, 0))); }
    expect(rechne([e("2026-12-25", "07:00", "15:30", 480)]).zeilen).toMatchObject([{ iso: "2026-12-25", stunden: 8, eur: 80, proz: 100, geplant: false }]);
  });
  it("ein neuer Grundlohn ab Datum zählt ; die echte Zeit zählt ; ein Werktag steht nicht da", () => {
    expect(rechne([e("2026-12-25", "07:00", "15:30", 480)], { tuer: { ...tuer, konditionen: [{ id: "a", art: "grundlohn", wert: 12, gueltigAb: "2026-12-01" }] } }).zeilen[0].eur).toBe(96);
    expect(rechne([e("2026-12-25", "07:00", "15:30", 480)], { istFuer: () => ({ st: "ok", von: "07:00", bis: "11:00" }) }).zeilen[0].eur).toBe(40);
    expect(rechne([e("2026-12-22", "07:00", "15:30", 480)]).zeilen).toEqual([]);
  });
  it("geplant heißt geplant ; ungeprüft heißt nicht fest ; ohne Lohn kein Betrag", () => {
    expect(rechne([e("2026-12-25", "07:00", "15:30", 480)], { geleistet: () => false, heute: "2026-12-20" }).zeilen[0]).toMatchObject({ geplant: true, eur: 80 });
    expect(rechne([e("2026-12-25", "07:00", "15:30", 480)], { tuer: { lohn: null } })).toEqual({ fehlt: true });
  });
});
const ich = { drole: null, person: { name: "Max Muster", maId: "m1" } }, z = (iso, mehr = {}) => ({ iso, stunden: 8, eur: 80, proz: 100, geplant: false, wartet: false, ...mehr });
const frag = (t, r) => { const w = r === null ? mit("maFeiertag", null) : mit("maFeiertag", { rechner: () => r }); return fragenStellen(schriftlich(t, W, null), ich, { ...welt(), ...w, maWochen: (w.data || welt().data).weeks }, { roh: t }); };
describe("die Antwort (heute ist der 16.12.2026)", () => {
  const F = "Wie viel Feiertagszuschlag bekomme ich?";
  it("geplant, fest, beides, keiner", () => {
    const a = frag(F, { zeilen: [z("2026-12-25", { geplant: true }), z("2026-12-26", { geplant: true })] }); expect(id(a)).toBe("ma-f43"); expect(text(a)).toMatch(/Du bekommst 160,00\s€ Feiertagszuschlag, wenn du wie geplant arbeitest\./); expect(text(a)).toMatch(/8 h, 80,00\s€ \(100 % mehr\), geplant/);
    expect(text(frag(F, { zeilen: [z("2026-10-03")] }))).toMatch(/03\.10\.2026: Du bekommst 80,00\s€ Feiertagszuschlag\./);
    expect(text(frag(F, { zeilen: [z("2026-12-08"), z("2026-12-25", { geplant: true })] }))).toMatch(/bisher 80,00\s€ Feiertagszuschlag\. Mit den geplanten Schichten sind es 160,00\s€\./);
    expect(text(frag(F, { zeilen: [] }))).toContain("In deinem Plan steht keine Schicht an einem Feiertag."); expect(text(frag("Wie viel Feiertagszuschlag bekomme ich morgen?", { zeilen: [z("2026-12-25")] }))).toContain("Du hast keine Schicht an einem Feiertag.");
  });
  it("kein Lohn, nicht geprüft, nicht gelesen : gesagt, nie ein falscher Betrag", () => {
    expect(text(frag(F, { fehlt: true }))).toContain("noch kein Stundenlohn eingetragen"); expect(text(frag(F, { zeilen: [z("2026-12-08", { wartet: true, eur: 0 })] }))).toContain("steht noch nicht fest"); expect(text(frag(F, { zeilen: [z("2026-12-08")] }))).toContain("brutto"); expect(text(frag(F, { zeilen: [z("2026-12-08", { ohne: true, eur: 0 })] }))).toContain("keinen Feiertagszuschlag"); expect(frag(F, null).antwort.gemessen).toBe(false);
  });
  it("im Büro meint derselbe Satz den Zuschlagssatz der Firma, nicht einen eigenen Betrag", () => expect(schriftlich(F, { ...W, profil: "chefin" }, "chefin")).toMatch(/^⇢koo-f7 zuschlagsatz/));
});
describe("so fragt ein Mitarbeiter", () => {
  it.each([["feiertag morgen arbeit gibt mehr geld ja", "morgen"], ["wieviel zuschlag feiertag dezember", "im Dezember"], ["krieg ich extra geld für weihnachten", "im Dezember"], ["feiertagszuschlag letzten monat wie viel", "letzten Monat"], ["Feiertagszuschlag 25. dezember", "am 25.12."], ["was gibt feiertagszuschlag", ""]])("%s", (q, zeit) => expect(maFrage(q)).toEqual({ satz: `Wie viel Feiertagszuschlag bekomme ich${zeit ? ` ${zeit}` : ""}?` }));
  it.each(["mein feiertagszuschlag fehlt", "Feiertagszuschlag ist falsch", "ist morgen feiertag"])("%s : keine Frage nach dem Betrag", (q) => expect((maFrage(q) || {}).satz || "").not.toMatch(/^Wie viel Feiertagszuschlag/));
});
describe("Wann ist mein nächster Urlaub? (Z0, 25.12.)", () => {
  const U = (antraege) => { const w = mit("maUrlaub", { ma: { id: "m1", name: "Max Muster" }, konto: {}, buero: [], schulungen: [], feiertage: [], antraege: antraege.map((a, i) => ({ id: `u${i}`, typ: "urlaub", maId: "m1", ...a })) }); return text(fragenStellen(schriftlich("Wann ist mein nächster Urlaub?", W, null), ich, { ...welt(), ...w, maWochen: (w.data || welt().data).weeks }, { roh: "Wann ist mein nächster Urlaub?" })); };
  it("der nächste genehmigte, auch im neuen Jahr ; wartende stehen darunter ; keiner heißt keiner", () => {
    expect(U([{ von: "2027-02-08", bis: "2027-02-19", status: "genehmigt" }, { von: "2026-08-03", bis: "2026-08-07", status: "genehmigt" }, { von: "2027-01-04", bis: "2027-01-08", status: "eingereicht" }])).toMatch(/Dein nächster Urlaub: 08\.02\.2027 bis 19\.02\.2027\.[\s\S]*Wartet auf Antwort: 04\.01\.2027 bis 08\.01\.2027/);
    expect(U([])).toContain("Vor dir liegt kein genehmigter Urlaub.");
  });
});
