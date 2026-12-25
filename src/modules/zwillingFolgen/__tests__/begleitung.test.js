// ZWILLING-SMART-2 (25.12.2026) · Bett und Fahrt im selben Druck. Erfundene Welt, keine Datenbank.
import { describe, it, expect } from "vitest";
import { ART } from "../../planspiel1215/host/plan1222/hand/_vertrag.js";
import { fahrtVon, begleitungVon, begleitWorte, begleitDienste, begleitAufgaben, schonSo, mitVersprochen } from "../begleitung.js";
import { ohneAbwesenheitSchritt } from "../kette.js";
import { voll, KARTE, materialWerkzeuge, MI, SUED } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js"; import { _readFromFuerBank } from "../../../data/backendFlag.js"; import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js"; import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js"; import { _workerFabrik } from "../rechnen.js";
import { freigabeWege, wegeTun, wegeZurueck } from "../ersatzLoesen.js";
const S1 = "W|1|2", S2 = "W|1|3", s = (id, ...n) => ({ id, bau: "Süd", personen: n.map((x) => ({ name: `Person ${x}`, id: x })) });
const bett = (maId, von = "2026-12-23", bis = "2026-12-25") => ({ art: ART.belegen, objekt: { typ: "unterkunft", id: "H1" }, werte: { unterkunftId: "H1", maId, name: `Person ${maId}`, von, bis } }), mit = (maId) => ({ art: ART.mitfahren, objekt: { typ: "fahrt", id: "f1" }, werte: { fahrtId: "f1", maId, name: `Person ${maId}` } }), raus = { art: ART.aussteigen, objekt: { typ: "fahrt", id: "f1" }, werte: { fahrtId: "f1", maId: "p3", name: "Person p3" } };
const G = { schichten: [s(S1, "p5"), s(S2, "p5", "p6")] }, um = { g: G, teil: G, haeuser: [{ id: "H1", name: "Haus Süd" }], heute: "2026-12-21" };

describe("was die Person begleitet", () => {
  it("Bett und Fahrt werden gesagt und reserviert, das Ersetzen und das Senden bleiben beim Plan", () => {
    const l = begleitungVon({ aktionen: [{ art: ART.ersatz, werte: {} }, bett("p5"), mit("p6"), raus, { art: ART.planSenden, werte: {} }] }, { ...um, faelltAus: [{ id: "p3", name: "Person p3" }] });
    expect(l.map((x) => [x.aktion.art, x.ids])).toEqual([[ART.belegen, [S1, S2]], [ART.mitfahren, [S2]], [ART.aussteigen, [S1, S2]]]); expect(begleitWorte(l)).toEqual(["Bett für Person p5 in Haus Süd, 2 Nächte", "Person p6 fährt mit"]); expect(begleitDienste(l)).toEqual([]);
  });
  it("beginnt heute, ohne Recht, ohne Akte : eine Aufgabe, vorher gesagt, nie ein Eintrag, der nicht zurückgeht", () => {
    expect(begleitungVon({ aktionen: [bett("p5", "2026-12-21")] }, um)[0].nurAufgabe).toBe(true); expect(begleitDienste(begleitungVon({ aktionen: [bett("p5")] }, { ...um, darf: (b) => b !== "unterkunft" }))).toEqual(["Bett"]);
    expect(begleitungVon({ aktionen: [{ ...bett("p5"), werte: { ...bett("p5").werte, maId: "name:person p5" } }] }, { ...um, teil: { schichten: [{ id: S1, personen: [{ name: "Person p5", id: "" }] }] }, g: { schichten: [{ id: S1, personen: [{ name: "Person p5", id: "" }] }] } })[0].nurAufgabe).toBe(true);
  });
  it("nur ein Teil der Schichten : kein Bett für Nächte, die dieser Knopf nicht füllt", () => { expect(begleitungVon({ aktionen: [bett("p5"), raus] }, { ...um, teil: { schichten: [G.schichten[0]] }, faelltAus: [{ id: "p3" }] })).toEqual([]); });
  it("was der Druck selbst einträgt, wird keine Aufgabe", () => { expect(ohneAbwesenheitSchritt({ offen: [{ text: "Im Wochenplan eintragen: 150 SA auf „Süd“" }, { text: "Unterkunft suchen" }, { text: "Zuerst die Abwesenheit eintragen" }] }).offen.map((x) => x.text)).toEqual(["Unterkunft suchen"]); });
  it("die Fahrt : wer kommt, steigt bei derselben Baustelle am selben Tag ein ; wer fehlt, steigt aus ; fehlt der Fahrer, ist es eine Aufgabe", () => {
    const f = (id, m = {}) => ({ id, datum: "2026-12-23", baustelle: "süd", fahrerId: "p4", fahrer: { maId: "p4", name: "Person p4" }, plaetze: 2, mitfahrer: [{ maId: "p3", name: "Person p3" }, { maId: "p8", name: "Person p8" }], ...m }), o = { teil: { schichten: [s(S1, "p5", "p6")] }, faelltAus: [{ id: "p3", name: "Person p3", von: "2026-12-23", bis: "2026-12-23" }], tagVon: () => "2026-12-23" }, art = (l) => l.map((x) => [x.aktion.art, x.aktion.werte.maId, x.nurAufgabe]);
    const l = fahrtVon([f("a"), f("b", { datum: "2026-12-24" }), f("c", { baustelle: "Nord" })], o); expect(art(l)).toEqual([[ART.aussteigen, "p3", false], [ART.mitfahren, "p5", false]]); expect(begleitWorte(l)).toEqual(["Person p5 fährt bei Person p4 mit"]);   // zwei Plätze, einer wird frei : nur eine kommt mit
    expect(art(fahrtVon([f("a", { fahrerId: "p3", fahrer: { maId: "p3", name: "Person p3" }, mitfahrer: [] })], o))).toEqual([[ART.fahrer, "p3", true]]); expect(art(fahrtVon([f("a", { fgId: "x" })], o)).every((x) => x[2])).toBe(true);
    expect(fahrtVon(null, o)).toEqual([]); expect(fahrtVon([f("a", { mitfahrer: [{ maId: "p5" }, { maId: "p6" }] })], { ...o, faelltAus: [] })).toEqual([]); expect(fahrtVon([f("a", { plaetze: null, mitfahrer: [] })], o)).toEqual([]);
  });
  it("versprochen und jetzt nicht mehr da : trotzdem versucht, die Tür nennt den Grund ; ein anderes Bett ersetzt das alte", () => {
    const f = (l) => begleitungVon({ aktionen: l }, um), alt = f([bett("p5"), mit("p6"), raus]), H2 = { ...bett("p5"), werte: { ...bett("p5").werte, unterkunftId: "H2" } };
    expect(mitVersprochen([], alt).map((x) => x.aktion.art)).toEqual([ART.belegen, ART.mitfahren]); expect(mitVersprochen(f([H2]), alt).map((x) => x.aktion.werte.unterkunftId || x.aktion.art)).toEqual(["H2", ART.mitfahren]); expect(mitVersprochen(alt, alt)).toEqual(alt); expect(mitVersprochen(undefined, undefined)).toEqual([]);
    expect(mitVersprochen([], alt.map((x) => ({ ...x, nurAufgabe: true })))).toEqual([]);
  });
  it("eine Aufgabe je Abteilung, mit Grund", () => {
    const l = begleitungVon({ aktionen: [bett("p5"), bett("p6")] }, { ...um, g: { schichten: [s(S1, "p5", "p6")] }, teil: { schichten: [s(S1, "p5", "p6")] } }).map((x) => ({ ...x, grund: "Kein Platz." })), a = begleitAufgaben(l, "Süd");
    expect(a).toHaveLength(1); expect(a[0].werte).toMatchObject({ besitzerRolle: "unterkunft", titel: "Süd · Bett: 2 Punkte klären" }); expect(a[0].werte.beschreibung).toContain("- Bett für Person p5 in Haus Süd eintragen, 23.12. bis 25.12. (Kein Platz)"); expect(schonSo("Person p5 fährt schon mit.")).toBe(true);
  });
});
describe("im selben Druck, mit einem Rückgängig", () => {
  const hand = (halt = {}) => { const ruf = [], STAND = { erledigt: "erledigt", zurueck: "z", wartet: "wartet" }, H = { ART, STAND, kannZurueck: (x) => x.stand === "erledigt", handPlan: async (l) => l, handAusfuehren: async (l) => { ruf.push(...l.map((a) => a.art)); return { l, schritte: l.map((aktion) => ({ aktion, titel: aktion.art, ...(halt[aktion.art] ? { stand: halt[aktion.art] === "Netz weg" ? "wartet" : "gesperrt", grund: halt[aktion.art] } : { stand: "erledigt" }) })) }; },
    handZurueck: async (e) => { ruf.push(...e.l.map((a) => `zurück ${a.art}`)); return { schritte: e.schritte.map((x) => ({ ...x, stand: halt.fest && x.aktion.art === ART.besetzen ? "erledigt" : "z", grund: "geht nicht" })) }; } };
    return { ruf, H, f: async () => ({ H, porten: { fenster: () => ({ weeks: [{ tag: "W" }] }) }, V: { KANAL: "k", VERSION: 1, wahlLesen: (x) => ({ ok: true, wahl: x }) }, U: { uebersetzen: async (w) => ({ selbst: [], aktionen: w.schichten.map((x) => ({ art: ART.besetzen, objekt: { id: x.id }, werte: { name: x.personen[0].name, maId: x.personen[0].id, block: 1, tag: 2, pi: 0 } })) }) } }) }; };
  const g = { schichten: [s(S1, "p5")], offen: [], faelltAus: [] }, auf = (l) => [{ ding: "d", weg: { g, rest: 0, begleit: begleitungVon({ aktionen: l }, { ...um, g, teil: g }) } }], senden = async () => "";
  it("die Aufgabe hat immer ein Datum, sonst nimmt die App sie nicht", async () => {
    const h = hand({ [ART.belegen]: "Kein Platz." }), f = async (t) => { const x = await h.f(t), alt = x.H.handAusfuehren; return { ...x, H: { ...x.H, handAusfuehren: async (l) => { for (const y of l) if (y.art === ART.aufgabe) h.ruf.push(y.werte.deadline); return alt(l); } } }; };
    await wegeTun(auf([bett("p5")]), { hand: f, senden }); expect(h.ruf.at(-1)).toBe(ART.aufgabe); expect(h.ruf.at(-2)).toMatch(/^\d{4}-\d\d-\d\d/);
  });
  it("Person, dann Bett und Fahrt ; zurück : erst die Schicht, dann das Bett", async () => {
    const h = hand(), r = await wegeTun(auf([bett("p5"), mit("p5")]), { hand: h.f, senden }); expect(h.ruf).toEqual([ART.besetzen, ART.belegen, ART.mitfahren]); expect(r.hinweise).toEqual([]); expect(r.dazu).toEqual(["Bett", "Fahrt"]); h.ruf.length = 0;
    expect(await wegeZurueck(r, { hand: h.f, sagen: async () => {} })).toEqual([]); expect(h.ruf).toEqual([`zurück ${ART.besetzen}`, `zurück ${ART.mitfahren}`, `zurück ${ART.belegen}`]);
  });
  it("Bett abgelehnt : Aufgabe und Hinweis ; Person nicht eingesetzt : weder Bett noch Aufgabe", async () => {
    const h = hand({ [ART.belegen]: "Kein Recht." }), r = await wegeTun(auf([bett("p5")]), { hand: h.f, senden }); expect(h.ruf).toEqual([ART.besetzen, ART.belegen, ART.aufgabe]); expect(r.hinweise).toEqual(["Bett nicht eingetragen: Kein Recht. Die Abteilung hat dafür eine Aufgabe"]); expect(r.nachholen).toEqual(["unterkunft"]); expect(r.getan).toEqual(["d"]);
    const a = hand({ [ART.belegen]: "", [ART.mitfahren]: "Die Fahrt ist voll.", [ART.aufgabe]: "Netz" }), q = await wegeTun(auf([bett("p5"), mit("p5")]), { hand: a.f, senden }); expect(q.hinweise.slice(-1)).toEqual(["Fahrt nicht eingetragen: Die Fahrt ist voll. Bitte dort selbst eintragen"]); expect(q.nachholen).toEqual(["fahrgemeinschaft"]);
    const n = hand({ [ART.besetzen]: "Nachweis fehlt." }); await wegeTun(auf([bett("p5")]), { hand: n.f, senden }); expect(n.ruf).toEqual([ART.besetzen]);
  });
  it("kein Netz : die App schickt es selbst ; keine Aufgabe, kein « selbst eintragen », sonst stünde es zweimal da", async () => {
    const h = hand({ [ART.mitfahren]: "Netz weg" }), r = await wegeTun(auf([bett("p5"), mit("p5")]), { hand: h.f, senden }); expect(h.ruf).not.toContain(ART.aufgabe); expect(r.hinweise).toEqual(["Fahrt: noch nicht gesendet, geht von selbst raus, sobald wieder Netz da ist"]); expect(r.nachholen).toEqual([]); expect(r.dazu).toEqual(["Bett"]);
    const x = hand({ [ART.belegen]: "Kein Platz.", [ART.aufgabe]: "Netz weg" }); expect((await wegeTun(auf([bett("p5")]), { hand: x.f, senden })).hinweise).toEqual(["Bett nicht eingetragen: Kein Platz. Die Abteilung bekommt die Aufgabe, sobald wieder Netz da ist"]);
  });
  it("die Schicht geht nicht zurück : das Bett bleibt, und es wird gesagt", async () => { const h = hand({ fest: true }), r = await wegeTun(auf([bett("p5")]), { hand: h.f, senden }); expect((await wegeZurueck(r, { hand: h.f, sagen: async () => {} })).join(" ")).toContain("Bett und Fahrt bleiben"); expect(h.ruf).not.toContain(`zurück ${ART.belegen}`); });
});
describe("Einsatz freigeben", () => {
  it("die Entscheidung ist noch offen : gerechnet wird, was sie frei macht ; nur in der Zeit dieser Abwesenheit", async () => {
    _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, ...materialWerkzeuge }); const z = _workerFabrik(null), o = { standVon: () => voll(), jetzt: Date.parse("2026-12-21T08:00:00Z"), absagen: async () => ({}), darf: () => true };
    try { const x = await freigabeWege({ maId: "p4", maName: "Person p4", von: MI, bis: MI }, o); expect(x.wege[0].schichten).toEqual([SUED]); expect(x.wege[0].namen).not.toContain("Person p4"); expect(x.wege[0].g.faelltAus.map((y) => y.name)).toEqual(["Person p4"]);
      expect((await freigabeWege({ maId: "p4", maName: "Person p4", von: "2026-12-24", bis: "2026-12-24" }, o)).wege).toEqual([]); } finally { z(); _readFromFuerBank({}); _werkzeugeLeeren(); }
  });
});
