// MA-3 24.12.2026 (F2) — deux appareils, un geste. Règle : lib/nachsendenDoppelt1224.js.
import { describe, expect, it } from "vitest";
import { lnFusion, befundeFusion, glockenOhne, nachsendenDoppelt, zellenFusion, zusagenFusion } from "../lib/nachsendenDoppelt1224.js";

let ein = true; const an = () => ein;
const krank = (id, mehr = {}) => ({ id, typ: "krank", von: "2027-02-08", bis: "2027-02-09", maId: "m1", name: "Erika Muster", status: "eingereicht", erstellt: "2027-02-07T0" + id.length + ":00:00Z", ...mehr });
const alt = { id: "alt-1", typ: "urlaub", von: "2027-01-01", bis: "2027-01-02", maId: "m2", status: "genehmigt" };
const lauf = (meins, server, basis = [alt]) => nachsendenDoppelt("state:antraege", { basis, meins, server, wert: [...meins, ...server.filter((x) => !meins.some((y) => y.id === x.id))] }, an);

describe("Antrag", () => {
  it("dieselbe Krankmeldung vom zweiten Gerät: nur die am Server bleibt", () => {
    const r = lauf([alt, krank("hier-1")], [alt, krank("dort-11")]);
    expect(r.wert.map((x) => x.id)).toEqual(["alt-1", "dort-11"]); expect(r.weg).toEqual(["hier-1"]);
  });
  it.each([
    ["anderer Tag", { bis: "2027-02-10" }], ["andere Person", { maId: "m9" }], ["mit Bemerkung", { grund: "Arzt" }], ["mit Datei", { fileId: "f1" }], ["andere Art", { typ: "urlaub" }],
  ])("%s: beide bleiben", (_, mehr) => { expect(lauf([alt, krank("hier-1", mehr)], [alt, krank("dort-11")])).toBe(null); });
  it("am Server abgelehnt oder schon vorher bekannt: der neue geht raus", () => {
    expect(lauf([alt, krank("hier-1")], [alt, krank("dort-11", { status: "abgelehnt" })])).toBe(null);
    const da = krank("dort-11"); expect(lauf([alt, da, krank("hier-1")], [alt, da], [alt, da])).toBe(null);
  });
  it("Schalter aus: nichts", () => { ein = false; expect(lauf([alt, krank("hier-1")], [alt, krank("dort-11")])).toBe(null); ein = true; });
});

describe("Tankbeleg", () => {
  const b = (id, mehr = {}) => ({ id, transaktionId: "t1", belegBetrag: 40, betragGesendet: 40, status: "eingereicht", dateien: ["f-" + id], dateiId: "f-" + id, dateienSha256: ["h-" + id], teile: [{ id: "p-" + id, betrag: 40 }], ...mehr });
  const s = (belege) => ({ belege, anfragen: [], transaktionen: [] });
  const f = (m, d) => nachsendenDoppelt("state:fuelreq", { basis: s([]), meins: s([m]), server: s([d]), wert: s([m, d]) }, an);
  it("dieselbe Tankung, derselbe Betrag: einer", () => { const r = f(b("hier-1"), b("dort-1")); expect(r.wert.belege.map((x) => x.id)).toEqual(["dort-1"]); expect(r.weg).toEqual(["hier-1"]); });
  it("anderer Betrag, Teilbetrag, Kilometer dazu, andere Tankung: beide", () => {
    expect(f(b("hier-1", { belegBetrag: 38 }), b("dort-1"))).toBe(null);
    expect(f(b("hier-1", { belegBetrag: 20 }), b("dort-1", { belegBetrag: 20 }))).toBe(null);
    expect(f(b("hier-1", { kmStand: 1200 }), b("dort-1"))).toBe(null);
    expect(f(b("hier-1", { transaktionId: "t2" }), b("dort-1"))).toBe(null);
  });
});

describe("Zusage", () => {
  const z = (st, ts, v = "A", quelle = "app") => ({ st, ts, v, quelle });
  const w = (schichten, ts = "1") => ({ "w_m1": { ts, name: "Erika Muster", schichten } });
  const B = w({ a: z("bestaetigt", "1") });
  it("eine Schicht hier, eine andere dort: beide Antworten", () => {
    const r = zusagenFusion(B, w({ a: z("bestaetigt", "1"), b: z("bestaetigt", "2", "B") }, "2"), w({ a: z("bestaetigt", "1"), c: z("abgelehnt", "3", "C") }, "3"));
    expect(Object.keys(r.wert.w_m1.schichten).sort()).toEqual(["a", "b", "c"]); expect(r.konflikte).toEqual([]); expect(r.wert.w_m1.ts).toBe("3");
  });
  it("dieselbe Antwort zweimal: die am Server, kein Konflikt", () => {
    const S = w({ a: z("bestaetigt", "1"), b: z("bestaetigt", "3", "B") }, "3"), r = zusagenFusion(B, w({ a: z("bestaetigt", "1"), b: z("bestaetigt", "2", "B") }, "2"), S);
    expect(r).toEqual({ wert: S, konflikte: [] });
  });
  it("zwei verschiedene eigene Antworten: die spätere, mit Spur", () => {
    const r = zusagenFusion(B, w({ a: z("bestaetigt", "1"), b: z("bestaetigt", "2", "B") }), w({ a: z("bestaetigt", "1"), b: z("abgelehnt", "3", "B") }));
    expect(r.wert.w_m1.schichten.b.st).toBe("abgelehnt"); expect(r.konflikte).toHaveLength(1);
  });
  it("dieselbe Antwort, aber hier später ein Grund dazu: der Grund bleibt, mit Spur", () => {
    const mit = { ...z("abgelehnt", "4", "B"), grund: "Beispielgrund" }, S = w({ b: z("abgelehnt", "3", "B") }), r = zusagenFusion({}, w({ b: mit }), S);
    expect(Object.values(r.wert)[0].schichten.b).toEqual(mit); expect(r.konflikte).toHaveLength(1);
    expect(Object.values(zusagenFusion({}, S, w({ b: mit })).wert)[0].schichten.b).toEqual(mit);
  });
  it("Zweifel bleibt Zweifel: Büro hat geantwortet, Platz verschoben, Eintrag fehlt", () => {
    const M = w({ a: z("bestaetigt", "1"), b: z("bestaetigt", "2", "B") });
    expect(zusagenFusion(B, M, w({ a: z("bestaetigt", "1"), b: z("abgelehnt", "3", "B", "manuell") }))).toBe(null);
    expect(zusagenFusion(B, M, w({ a: z("bestaetigt", "1", "X") }))).toBe(null);
    expect(zusagenFusion(B, M, w({ a: z("bestaetigt", "1"), b: z("bestaetigt", "3", "Y") }))).toBe(null);
    expect(zusagenFusion(B, M, w({}))).toBe(null);
    expect(zusagenFusion(B, {}, B)).toBe(null);
  });
  it("die Kollegen am Server bleiben, auch ohne Eintrag hier", () => {
    const r = zusagenFusion({}, w({ b: z("bestaetigt", "2", "B") }), { "w_m2": { ts: "9", schichten: {} } });
    expect(Object.keys(r.wert).sort()).toEqual(["w_m1", "w_m2"]);
  });
});

it("Platz 1 ist nicht Platz 12: die Glocke des Kollegen geht raus", () => {
  const l = [{ id: "ist-abweichung:w_0_1_1" }, { id: "ist-abweichung:w_0_1_12" }]; expect(JSON.parse(glockenOhne(JSON.stringify(l), ["w_0_1_1"]))).toEqual([l[1]]);
});
it("die Glocken der doppelten Meldung gehen nicht raus, die anderen bleiben", () => {
  const l = [{ id: "antrag:hier-1:gf" }, { id: "antrag:dort-11:gf" }];
  expect(JSON.parse(glockenOhne(JSON.stringify(l), ["hier-1"]))).toEqual([l[1]]); expect(glockenOhne(JSON.stringify(l), ["anders-1"])).toBe(null); expect(glockenOhne("kaputt", ["hier-1"])).toBe(null);
});

describe("Ist-Zeit und Anwesenheit, je Platz", () => {
  const K = "21.12-27.12.26_1_3_0", K1 = "21.12-27.12.26_1_3_1", ALT = "21.12-27.12.26_1_2_0";
  const ist = (bis, ts, mehr = {}) => ({ von: "07:00", bis, st: "offen", maId: "m1", ts, meldung: { von: "07:00", bis, wer: "Erika Muster", ts }, ...mehr });
  const basis = { [ALT]: { von: "07:00", bis: "15:00", st: "ok", maId: "m1", ts: "0" } }, f = (m, s, b = basis, key = "state:ist") => zellenFusion(key, b, m, s);
  const kollege = { von: "07:00", bis: "15:00", st: "offen", maId: "m9", ts: "5" };
  it("ein Kollege trägt inzwischen seine Zeit ein: meine geht raus, seine bleibt", () => {
    expect(f({ ...basis, [K]: ist("15:30", "3") }, { ...basis, [K1]: kollege })).toEqual({ wert: { ...basis, [K1]: kollege, [K]: ist("15:30", "3") }, konflikte: [], weg: [] });
    expect(nachsendenDoppelt("state:ist", { basis, meins: { ...basis, [K]: ist("15:30", "3") }, server: { ...basis, [K1]: kollege }, wert: {} }, an).sicher).toBe(true);
  });
  it("zweimal selbst eingetragen: die spätere gilt, mit Spur; ihre Glocke ist schon da", () => {
    const frueh = f({ ...basis, [K]: ist("15:30", "3") }, { ...basis, [K]: ist("16:00", "4") }), spaet = f({ ...basis, [K]: ist("15:30", "6") }, { ...basis, [K]: ist("16:00", "4") });
    expect([frueh.wert[K].bis, frueh.konflikte[0].gewinner, frueh.weg]).toEqual(["16:00", "server", [K]]);
    expect([spaet.wert[K].bis, spaet.konflikte[0].gewinner]).toEqual(["15:30", "meins"]);
    expect(f({ ...basis, [K]: ist("16:00", "3") }, { ...basis, [K]: ist("16:00", "4") })).toMatchObject({ konflikte: [], weg: [K], wert: { [K]: { ts: "4" } } });
  });
  it("Zweifel bleibt Zweifel: vom Büro geprüft, Woche neu nummeriert, Platz gehört jemand anderem", () => {
    const m = { ...basis, [K]: ist("15:30", "6") };
    expect(f(m, { ...basis, [K]: ist("16:00", "4", { st: "ok" }) })).toBe(null);
    expect(f(m, { ...basis, [K]: ist("16:00", "4", { geprueft: { wer: "Büro" } }) })).toBe(null);
    expect(f(m, {})).toBe(null);
    expect(f(m, { [ALT]: { ...basis[ALT], maId: "m9" } })).toBe(null);
    expect(f(m, { ...basis, [K]: kollege })).toBe(null);
    expect(f({}, basis)).toBe(null);
  });
  it("Anwesenheit: der spätere eigene Stand; ein fremder Eintrag bleibt offen", () => {
    const a = (st, ts, name = "Erika Muster") => ({ [K]: { st, ts, name } });
    expect(f(a("vorort", "1"), a("feierabend", "2"), {}, "state:anwesen").wert[K].st).toBe("feierabend");
    expect(f(a("feierabend", "3"), a("vorort", "2"), {}, "state:anwesen").wert[K].st).toBe("feierabend");
    expect(f(a("vorort", "1"), a("abwesend", "2", "Büro"), {}, "state:anwesen")).toBe(null);
  });
});

it("Zeitbefund zur Ist-Zeit: gleich bis auf die Uhrzeit, der spätere; eine Korrektur bleibt eine Entscheidung", () => {
  const e = (ts, mehr = {}) => ({ "s:x|p:erika": { ts, sid: "x", quellen: { ist: { wer: "Erika Muster", wann: ts, kanal: "ma" } }, korrekturen: [], ...mehr } }), b = { "s:y|p:kai": { ts: "0" } };
  expect(befundeFusion(b, { ...b, ...e("3") }, { ...b, ...e("4") }).wert["s:x|p:erika"].ts).toBe("4");
  expect(befundeFusion(b, { ...b, ...e("5") }, { ...b, ...e("4"), z: 1 }).wert).toEqual({ ...b, ...e("5"), z: 1 });
  expect(befundeFusion(b, { ...b, ...e("5") }, { ...b, ...e("4", { korrekturen: [{ von: 1 }] }) })).toBe(null);
  expect(befundeFusion(b, e("5"), b)).toBe(null);
});

describe("Leistungsnachweis, je Schicht", () => {
  const K = "21.12-27.12.26|1|1", ln = (fileId, ts, mehr = {}) => ({ [K]: { st: "hochgeladen", quelle: "mitarbeiter", wer: "Erika Muster", fileId, fname: fileId + ".pdf", ts, ...mehr } });
  const b = { [K]: { st: "abgelehnt", ts: "0" }, x: { st: "geprueft" } }, f = (m, s) => lnFusion(b, { ...b, ...m }, { ...b, ...s });
  it("zweimal selbst geschickt: der spätere gilt, ganz, mit Spur und Satz", () => {
    const alt = f(ln("a", "3"), ln("b", "4")), neu = f(ln("a", "5"), ln("b", "4"));
    expect([alt.wert[K], alt.konflikte[0].gewinner, alt.still]).toEqual([ln("b", "4")[K], "server", false]);
    expect([neu.wert[K], neu.konflikte[0].gewinner, neu.still]).toEqual([ln("a", "5")[K], "meins", false]);
    expect(f(ln("a", "5"), ln("b", "4", { wer: "Kai Muster" })).still).toBe(true);
  });
  it("vom Büro angenommen bleibt; der abgelehnte alte wird vom neuen ersetzt; ein Zweifel bleibt einer", () => {
    expect(f(ln("a", "5"), ln("b", "4", { st: "geprueft" })).wert[K].fileId).toBe("b");
    expect(lnFusion({}, ln("a", "3"), ln("b", "4", { st: "abgelehnt" })).wert[K].fileId).toBe("a");
    expect(lnFusion({}, ln("a", "3"), ln("b", "4", { st: "abgelehnt", anzahlAblehnungen: 2 })).wert[K].anzahlAblehnungen).toBe(2);
    expect(f(ln("a", "5", { baustelle: "Musterstadt" }), ln("b", "4", { baustelle: "Beispielhausen" }))).toBe(null);
    expect(f(ln("a", "5"), ln("b", "4", { quelle: "management" }))).toBe(null);
    expect(lnFusion(b, ln("a", "5"), b)).toBe(null);
  });
  it("sonst hat niemand etwas geschickt: er geht raus, der Rest bleibt", () => {
    expect(f(ln("a", "3"), { y: { st: "geprueft" } })).toEqual({ wert: { ...b, y: { st: "geprueft" }, ...ln("a", "3") }, konflikte: [], weg: [], still: true });
  });
});

describe("PSA-Bestätigung (state:psaq), par case, au nom", () => {
  const K = "2026-W52_0_3_0", A = "2026-W52_1_3_0", p = (name, ts = "1") => ({ ts, name });
  const f = (basis, meins, server) => nachsendenDoppelt("state:psaq", { basis, meins, server, wert: {} }, () => true);
  it("un collègue confirme entre-temps : les deux restent", () => {
    const z = f({}, { [K]: p("Max") }, { [A]: p("Eva") });
    expect(z.wert).toEqual({ [K]: p("Max"), [A]: p("Eva") }); expect(z.sicher).toBe(true);
  });
  it("la même personne sur deux téléphones : une seule, celle du serveur, sans phrase", () => {
    const z = f({}, { [K]: p("Max", "1") }, { [K]: p("Max", "2") });
    expect(z.wert[K].ts).toBe("2"); expect(z.konflikte).toEqual([]);
  });
  it("ôtée sans réseau : elle s'ôte, celle du collègue reste ; ôtée des deux côtés : rien ne bloque", () => {
    expect(f({ [K]: p("Max") }, {}, { [K]: p("Max"), [A]: p("Eva") }).wert).toEqual({ [A]: p("Eva") });
    expect(f({ [K]: p("Max") }, { [K]: undefined }, {}).wert).toEqual({});
  });
  it("ôtée ici, confirmée de nouveau là-bas : la confirmation reste", () => { expect(f({ [K]: p("Max", "1") }, {}, { [K]: p("Max", "9") }).wert[K].ts).toBe("9"); });
  it("la semaine renumérotée, ou la case à quelqu'un d'autre : null", () => {
    expect(f({ [K]: p("Max") }, { [K]: p("Max"), [A]: p("Max") }, { "2026-W52_2_3_0": p("Max") })).toBe(null);
    expect(f({}, { [K]: p("Max") }, { [K]: p("Eva") })).toBe(null);
  });
  it("clé éteinte : la règle d'hier", () => { expect(nachsendenDoppelt("state:psaq", { basis: {}, meins: { [K]: p("Max") }, server: {}, wert: {} }, () => false)).toBe(null); });
});
