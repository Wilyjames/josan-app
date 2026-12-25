// JUMEAU-2 (25.12.2026) · Unterkunft, Fahrt, Adresse : dieselbe Rechnung wie der Bildschirm « Bedarf », die Türen von Wily, der Weg zurück.
import { afterAll, beforeEach, describe, it, expect } from "vitest";
import { knoepfeFuer } from "../register.js";
import { LOESUNGEN, wohnDing } from "../u-wohnen-fahrt.js";
import { TUEREN, WF_HAUS } from "../u-wohnen-fahrt-tueren.js";
import { berlinTag, berlinTagPlus } from "../../../dates.js";
const echt = { ...WF_HAUS }; afterAll(() => Object.assign(WF_HAUS, echt));
const heute = berlinTag(new Date()), mo = berlinTagPlus(heute, 7 - ((new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7)), di = berlinTagPlus(mo, 1);
const wer = { drole: "chefin", name: "Test", jetzt: new Date() };
const pers = (name, maId) => ({ name, maId, perDay: Array.from({ length: 7 }, (_, d) => (d === 1 ? { gemeldet: name, von: "08:00", bis: "16:00", abMaId: maId } : null)) });
const woche = (ort, leute) => ({ tag: "W1", monday: mo, blocks: [{ titles: Array.from({ length: 7 }, (_, d) => (d === 1 ? ort : "")), days: Array.from({ length: 7 }, (_, d) => (d === 1 ? { uhrzeit: "08:00-16:00" } : {})), pers: leute.map(([n, id]) => pers(n, id)) }] });
let W, rufe;
beforeEach(() => {
  rufe = []; W = { weeks: [woche("Testort Gleis", [["Ada Muster", "a1"], ["Bo Muster", "b1"]])], zuordnungen: [], regeln: null, haeuser: [{ id: "h1", name: "Haus Beispiel", plaetze: 4, adresse: "Weg 2, 79100 Freiburg", belegungen: [{ id: "x1", maId: "c1", name: "Cy Muster", bett: "Bett 1", von: berlinTagPlus(heute, -20), bis: "" }] }, { id: "h2", name: "Haus Eng", plaetze: 1, adresse: "", belegungen: [] }],
    sd: { mitarbeiter: [{ id: "a1", name: "Ada Muster", start: "" }, { id: "b1", name: "Bo Muster", start: "Allee 1, 10115 Berlin" }], baustellenAdr: { "Testort Gleis": "Testort" } } }; W.leute = W.sd.mitarbeiter;
  const ja = (porte) => async (a) => { rufe.push([porte, a]); return { ok: true, neu: [{}], id: "e1" }; };
  Object.assign(WF_HAUS, { welt: async () => W, haeuser: async () => W.haeuser, fahrten: async (a) => { rufe.push(["rechnen", a]); return { fest: 1, ohne: [], ziele: [{ tag: a.tage[0] }] }; },
    tueren: async () => ({ tueren: Object.fromEntries(["unterkunftBelegen", "unterkunftBelegenZurueck", "wfFaehrt", "wfFaehrtZurueck", "unterkunftAufenthaltBestaetigen", "unterkunftAuszug", "unterkunftAuszugZurueck", "fahrtenPlanen", "fahrtenPlanenZurueck", "fahrtAnlegen", "fahrtAnlegenZurueck", "wfOrtSetzen", "wfOrtZurueck", "personFeldSetzen", "personFeldZurueck"].map((p) => [p, ja(p)])), zurueck: { unterkunftBelegen: "unterkunftBelegenZurueck", wfFaehrt: "wfFaehrtZurueck", unterkunftAuszug: "unterkunftAuszugZurueck", fahrtenPlanen: "fahrtenPlanenZurueck", fahrtAnlegen: "fahrtAnlegenZurueck", wfOrtSetzen: "wfOrtZurueck", personFeldSetzen: "personFeldZurueck" } }) });
});
const ZEILE = "zeile:Testort Gleis: 2 Personen ohne Unterkunft";
describe("Der Zwilling löst · Unterkunft, Fahrt, Adresse", () => {
  it("umziehen : der alte Aufenthalt endet zuerst, dann wird gebucht ; ohne Ende des alten wird nichts gebucht", async () => {
    const D = { dinge: ["ohnebett:Ada Muster"], namen: { "ohnebett:Ada Muster": "Ada Muster" } }; W.haeuser[1] = { ...W.haeuser[1], plaetze: 3, belegungen: [{ id: "alt", maId: "a1", name: "Ada Muster", von: berlinTagPlus(heute, -9), bis: "" }] }; const T = await WF_HAUS.tueren(), zu = T.tueren.unterkunftAuszug;
    expect((await TUEREN.wfBettBuchen({ ...D, eingabe: "h1" }, wer)).getan).toEqual([]); rufe = [];
    WF_HAUS.haeuser = async () => W.haeuser; expect((await TUEREN.wfBettBuchen({ ...D, eingabe: `h1|h2|${heute}` }, wer)).nicht[0][1]).toContain("noch offen"); expect(rufe.map((x) => x[0])).toEqual(["unterkunftAuszug", "unterkunftAuszugZurueck"]); rufe = [];   // das neue Bett ging nicht : der alte Aufenthalt steht wieder da
    W = { ...W, haeuser: W.haeuser.map((u) => ({ ...u, belegungen: u.belegungen.map((b) => ({ ...b })) })) }; const lebt = W.haeuser; WF_HAUS.haeuser = async () => lebt; WF_HAUS.tueren = async () => ({ ...T, tueren: { ...T.tueren, unterkunftAuszug: async (a) => { lebt[1].belegungen[0].bis = a.tag; return zu(a); } } });
    const r = await TUEREN.wfBettBuchen({ ...D, eingabe: `h1|h2|${heute}` }, wer); expect(rufe.map((x) => x[0])).toEqual(["unterkunftAuszug", "unterkunftBelegen"]); expect(rufe[0][1]).toMatchObject({ unterkunftId: "h2", belegungId: "alt", tag: heute }); expect(r.text).toMatch(/^1 Person wohnt in Haus Beispiel/u); expect(r.zurueck.args.schritte.map((x) => x.porte)).toEqual(["unterkunftAuszugZurueck", "unterkunftBelegenZurueck"]);
  });
  it("jedes Ding der Stadt sagt, was es meint", () => {
    expect(wohnDing("bedarf:a1:Testort Gleis")).toEqual({ art: "bedarf", ma: "a1", ort: "Testort Gleis" }); expect(wohnDing(ZEILE)).toEqual({ art: "bedarf", ort: "Testort Gleis" }); expect(wohnDing("bedarf:Ort|artikel")).toBeNull();
    expect(wohnDing({ id: "ohnehaus:9", name: "Testort Gleis: 2 Personen ohne Unterkunft" }).ort).toBe("Testort Gleis"); expect(wohnDing("signal:x")).toBeNull();
  });
  it("jede Ursache hat einen echten Knopf, nicht nur die Aufgabe ; jede Tür gibt es", () => {
    const k = (u, d) => knoepfeFuer(u, [d], wer).knoepfe.map((x) => x.id); expect(k("bett", { id: ZEILE })[0]).toBe("bett-buchen"); expect(k("aufenthalt", { id: "bett:h1:Bett 1" })[0]).toBe("aufenthalt-ja"); expect(k("fahrt", { id: `ohnefahrt:${di}:Testort Gleis` })[0]).toBe("fahrt-planen");
    expect(k("adresse", { id: "bedarf:a1:Testort Gleis", grund: "Es fehlt: Startadresse." })[0]).toBe("adresse-person"); expect(k("adresse", { id: "bedarf:a1:Testort Gleis", grund: "Es fehlt: PLZ/Ort der Baustelle." })[0]).toBe("adresse-eintragen"); expect(k("adresse", { id: ZEILE, grund: "Es fehlt: PLZ/Ort der Baustelle." })[0]).toBe("adresse-zeile");
    for (const l of LOESUNGEN) for (const t of [l.porte, l.kann, l.eingabe && l.eingabe.quelle]) if (t) expect(typeof TUEREN[t], t).toBe("function");
  });
  it("buchen : zuerst das Haus mit Platz für alle ; alle ohne Bett, an ihren Schichttagen ; und zurück", async () => {
    expect((await TUEREN.wfHaeuser({ dinge: [ZEILE] }, wer)).map((x) => x.slice(0, 2))).toEqual([["h1", "Haus Beispiel, 3 frei"], ["h2", "Haus Eng, 1 frei für 2 Personen"]]); const r = await TUEREN.wfBettBuchen({ dinge: [ZEILE], eingabe: "h1" }, wer);
    expect(r.nicht).toEqual([]); expect(r.text).toMatch(/^2 Personen wohnen in Haus Beispiel, \d\d:\d\d$/); expect(rufe[0][1]).toMatchObject({ unterkunftId: "h1", zeit: { von: di, bis: di } }); expect(r.zurueck.porte).toBe("wfZurueck"); expect((await TUEREN.wfZurueck(r.zurueck.args, wer)).getan).toEqual([ZEILE]);
  });
  it("fährt täglich : eine Entscheidung je Person", async () => { const r = await TUEREN.wfKeinBett({ dinge: [ZEILE] }, wer); expect(r.text).toMatch(/^2 Personen fahren täglich/); expect(rufe.map(([, a]) => a.daten.wahl)).toEqual(["fahrt", "fahrt"]); });
  it("eine Entscheidung ohne Bett : es geht um ihre Person, ihre Baustelle und ihre Tage, und danach ist sie erledigt", async () => {
    const id = "unterkunft:e7", name = "Ada Muster", von = berlinTagPlus(heute, 1), bis = berlinTagPlus(heute, 2), D = { dinge: [id], namen: { [id]: name } }; let n = 0;
    let liste = [{ id: "e7", mitarbeiterId: "a1", mitarbeiterName: name, baustelle: "Nordweg", von, bis, wahl: "unterkunft", schritt: "bedarf_bestaetigt", entschiedenVon: "Test" }];
    const R = { liste: async () => liste, entscheidungZuruecknehmen: async ({ id: x }) => { liste = liste.map((e) => (e.id === x ? { ...e, zurueckgenommen: true } : e)); }, entscheidungFesthalten: async (d) => { const e = { ...d, id: `n${++n}`, zurueckgenommen: false }; liste = [...liste, e]; return e; } };
    const E0 = WF_HAUS.entscheidung, T0 = WF_HAUS.tueren; WF_HAUS.entscheidung = async () => R;
    try {
      expect(await TUEREN.wfBettKann(D, wer)).toEqual([id]);
      await TUEREN.wfBettBuchen({ ...D, eingabe: "h1" }, wer); const b = rufe.find(([p]) => p === "unterkunftBelegen")[1]; expect([b.zeit, b.leute]).toEqual([{ von, bis }, [{ maId: "a1", name }]]);
      WF_HAUS.tueren = async () => { const q = await echt.tueren(); return q; };
      const r = await TUEREN.wfKeinBett(D, wer); expect(r.text).toMatch(/^1 Person fährt täglich/); expect(liste.filter((e) => !e.zurueckgenommen).map((e) => [e.wahl, e.baustelle, e.von, e.bis])).toEqual([["fahrt", "Nordweg", von, bis]]);
      expect(await TUEREN.wfBettKann(D, wer)).toEqual([]);
      await TUEREN[r.zurueck.porte](r.zurueck.args, wer); expect(liste.filter((e) => !e.zurueckgenommen).map((e) => [e.wahl, e.von, e.bis])).toEqual([["unterkunft", von, bis]]); expect(await TUEREN.wfBettKann(D, wer)).toEqual([id]);   // die Knöpfe sind gleich wieder da
      liste = [{ ...liste[0], zurueckgenommen: false }]; W.haeuser[1].belegungen = [{ id: "y", maId: "a1", name, von, bis }]; expect(await TUEREN.wfBettKann(D, wer)).toEqual([]);   // das Bett steht schon da
      R.liste = async () => null; expect(await TUEREN.wfBettKann(D, wer)).toBeNull();   // nicht gelesen ist nie gelöst
    } finally { WF_HAUS.entscheidung = E0; WF_HAUS.tueren = T0; }
  });
  it("reicht das Haus nicht für alle : so viele wie Platz haben, die anderen stehen dabei ; volles Haus : ein klares Nein", async () => {
    const r = await TUEREN.wfBettBuchen({ dinge: [ZEILE], eingabe: "h2" }, wer); expect(rufe.filter((x) => x[0] === "unterkunftBelegen").flatMap((x) => x[1].leute.map((p) => p.name))).toEqual(["Ada Muster"]); expect(r.getan).toEqual([ZEILE]); expect(r.text).toMatch(/^1 Person wohnt in Haus Eng/u); expect(r.hinweis).toBe("Noch ohne Bett: Bo Muster.");
    rufe = []; W.haeuser[1].belegungen = [{ id: "y", maId: "d1", name: "Di Muster", bett: "Bett 1", von: heute, bis: "" }]; expect((await TUEREN.wfHaeuser({ dinge: [ZEILE] }, wer)).map((x) => x[0])).toEqual(["h1"]); const n = await TUEREN.wfBettBuchen({ dinge: [ZEILE], eingabe: "h2" }, wer); expect(n.getan).toEqual([]); expect(n.text).toBe("In Haus Eng ist kein Bett mehr frei."); expect(rufe).toEqual([]);
  });
  it("nach dem Druck liest der Beweis nach : wer noch kein Bett hat, steht mit Namen da ; nicht gelesen ist nie gelöst", async () => {
    const { lageLesen, leserFuer } = await import("../beweis-leser.js"), D = [{ id: "bedarf-ort:Testort Gleis" }]; expect(leserFuer("bett", D)).toBeTruthy(); expect((await lageLesen("bett", D)).get(D[0].id)).toEqual({ offen: true, grund: "Ada Muster, Bo Muster haben noch kein Bett." });
    W.weeks = [woche("Testort Gleis", [["Bo Muster", "b1"]])]; expect((await lageLesen("bett", D)).get(D[0].id).grund).toBe("Bo Muster hat noch kein Bett."); W.weeks = [woche("Anderswo", [["Bo Muster", "b1"]])]; expect((await lageLesen("bett", D)).get(D[0].id)).toEqual({ offen: false, eingetragen: true }); W = null; await expect(lageLesen("bett", D)).rejects.toThrow("nicht gelesen");
  });
  it("ist der Bedarf weg, geht der Knopf weg ; nicht gelesen : er bleibt", async () => { expect(await TUEREN.wfBettKann({ dinge: ["bedarf:z9:Testort Gleis"] }, wer)).toEqual([]); W = null; expect(await TUEREN.wfBettKann({ dinge: [ZEILE] }, wer)).toBeNull(); expect((await TUEREN.wfBettBuchen({ dinge: [ZEILE], eingabe: "h1" }, wer)).getan).toEqual([]); });
  it("Aufenthalt : bestätigen, ausziehen, nie vor dem Einzug", async () => {
    expect((await TUEREN.wfWohntNoch({ dinge: ["bett:h1:Bett 1"] }, wer)).text).toMatch(/^1 Person wohnt noch dort/); expect((await TUEREN.wfAuszug({ dinge: ["bett:h1:Bett 1"], eingabe: "2020-01-01" }, wer)).text).toBe("Der Tag liegt vor dem Einzug.");
    const r = await TUEREN.wfAuszug({ dinge: ["bett:h1:Bett 1"], eingabe: heute }, wer); expect(r.text).toMatch(/^Auszug eingetragen/); expect(r.zurueck).not.toBeNull(); expect(await TUEREN.wfAufenthaltKann({ dinge: ["bett:h1:Bett 9"] }, wer)).toEqual([]);
  });
  it("Fahrt : nur mit einem Auto, das fährt", async () => { const id = `ohnefahrt:${di}:testort-gleis`; expect((await TUEREN.wfFahrten({ dinge: [id] }, wer)).text).toMatch(/^1 Auto eingetragen/); WF_HAUS.fahrten = async () => ({ fest: 0, ziele: [], ohne: [] }); expect(await TUEREN.wfFahrtenKann({ dinge: [id] }, wer)).toEqual([]); });
  it("Fahrer wählen : wer dort arbeitet und noch kein Auto hat ; wer keinen gültigen Führerschein hat, fährt mit", async () => {
    const id = `ohnefahrt:${di}:testort-gleis`; Object.assign(WF_HAUS, { fahrtWelt: async () => ({ fgs: [], hand: [], fuhr: { fahrzeuge: [], zuordnungen: [], fuehrerscheine: { a1: { nummer: "T1" }, b1: { nummer: "T2", gueltigBis: "2020-01-01" } } } }) });
    expect((await TUEREN.wfFahrerWahl({ dinge: [id] }, wer)).map((x) => x[0])).toEqual(["a1"]); const r = await TUEREN.wfFahrer({ dinge: [id], eingabe: "a1" }, wer); expect(r.text).toMatch(/^Ada Muster fährt, 1 Person fährt mit, /); expect(rufe.at(-1)).toMatchObject(["fahrtAnlegen", { datum: di, baustelle: "Testort Gleis", fahrerId: "a1", mit: [{ maId: "b1" }] }]); expect(r.zurueck).not.toBeNull();
  });
  it("Adresse : steht sie schon da, geht der Knopf weg", async () => {
    const Z = { id: "zeile:Ada Muster", grund: "Es fehlt: PLZ/Ort der Baustelle." }; expect(knoepfeFuer("adresse", [Z], wer).knoepfe[0].id).toBe("adresse-zeile"); WF_HAUS.adresse = async (_t, x) => { rufe.push(["adresse", x]); return { getan: x.dinge, nicht: [], text: "ok" }; };
    expect(await TUEREN.wfZeileAdresse({ dinge: [Z.id], strasse: "Weg 1", plz: "79100", ort: "Freiburg" }, wer)).toMatchObject({ getan: [Z.id], nicht: [] }); expect(rufe[0][1]).toMatchObject({ baustelle: "Testort Gleis", plz: "79100" });
    expect(await TUEREN.wfAdressePersonKann({ dinge: ["bedarf:a1:Testort Gleis"] }, wer)).toEqual(["bedarf:a1:Testort Gleis"]);
    expect(await TUEREN.wfAdressePersonKann({ dinge: ["bedarf:b1:Testort Gleis"] }, wer)).toEqual([]);
  });
});
