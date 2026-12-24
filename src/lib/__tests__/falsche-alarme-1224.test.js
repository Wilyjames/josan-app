// 24.12.2026 — DIE FALSCHEN ALARME DER DINGE UND DES GELDES. Jeder Fall war rot: die Regel sagte etwas, das nicht stimmt. Daneben steht immer der wahre Fall:
// er bleibt gemeldet. Alle Daten sind erfunden.
import { describe, it, expect } from "vitest";
import { rechnungUeberfaelligListe, rechnungFehltAlleWochen } from "../../modules/ln/rechnungKreis1213.js";
import { fahrzeugBedarfQuelle } from "../c2Quellen.js";
import { bedarfGlocken } from "../../modules/fuhrpark/planBedarf.js";
import { unterkunftFehltListe } from "../../modules/unterkunft/menue.js";
import { zahlungStatus, vertragFortgesetzt } from "../../modules/unterkunft/logic.js";
import { fahrtNachPlanaenderungListe } from "../../modules/fahrgemeinschaft/menue.js";
import { materialEngpass } from "../../modules/material/logic.js";
import { lvVerbrauchAlarme } from "../../modules/projekte/lvVerbrauch1213.js";
import { lvAlarmeTracker } from "../../modules/projekte/alarmZentrale.js";
import { lvAlarme } from "../../modules/projekte/lvLose.js";
import { projektFertig } from "../../modules/projekte/projektFertig1224.js";
import { lvSatz } from "../../modules/zwillingNeu/kern/worte.js";
import { emptyBlock, weekEinsaetze } from "../woche.js";
import { lnKey } from "../../modules/ln/logic.js";

const HEUTE = "2026-12-24";

describe("Rechnung überfällig", () => {
  const re = (x) => ({ nr: "R-1", netto: 1000, brutto: 1190, eingB: 0, eingNetto: 0, offen: 1190, status: "offen", faellig: "2026-12-01", baustelle: "Testbau", anr: "A-1", ...x });
  const nr = (rows) => rechnungUeberfaelligListe({ rows }, {}, HEUTE).map((x) => x.id);
  it("offen und fällig: bleibt gemeldet, auch halb bezahlt", () => {
    expect(nr([re()])).toEqual(["R-1"]);
    expect(nr([re({ eingB: 500, eingNetto: 420.17 })])).toEqual(["R-1"]);
    expect(nr([re({ brutto: 0, netto: 0, offen: 0 })])).toEqual(["R-1"]);   // Beträge nicht gelesen: nicht als bezahlt erraten
  });
  it("das Geld ist ganz da, nur das Wort im Register sagt noch « offen »", () => expect(nr([re({ eingB: 1190, eingNetto: 1000 })])).toEqual([]));
  it("eine Gutschrift schuldet uns niemand", () => expect(nr([re({ nr: "G-1", netto: -300, brutto: -357, status: "Gutschrift" })])).toEqual([]));
  it("eine Gutschrift hebt die ganze Rechnung auf; eine kleine nicht", () => {
    expect(nr([re(), re({ nr: "G-1", netto: -1000, brutto: -1190, status: "Gutschrift zu R-1" })])).toEqual([]);
    expect(nr([re(), re({ nr: "G-1", netto: -100, brutto: -119, status: "Gutschrift zu R-1" })])).toEqual(["R-1"]);
  });
});

describe("Rechnung fehlt", () => {
  const TAG = "07.12-13.12.26", MO = new Date(2026, 11, 7);
  const woche = (anr = "A-1") => { const b = emptyBlock(); for (const d of [0, 1]) { b.titles[d] = "Testbau"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", anr, ln: "X" }; } return { tag: TAG, monday: MO.toISOString(), blocks: [b] }; };
  const lnState = { [lnKey(TAG, 0, 0)]: { st: "geprueft" }, [lnKey(TAG, 0, 1)]: { st: "geprueft" } };
  const re = (x) => ({ nr: "R-7", anr: "A-1", netto: 100, von: "2026-12-07", bis: "2026-12-13", status: "offen", baustelle: "Anders geschrieben", ...x });
  const n = (rows, w = woche()) => rechnungFehltAlleWochen([w], { lnState, rechnreg: { rows }, heute: HEUTE }).length;
  it("ohne Rechnung: bleibt gemeldet", () => expect(n([])).toBe(1));
  it("die Rechnung liegt im Register und deckt die Tage, nur die Nummer fehlt am Kasten", () => { expect(n([re()])).toBe(0); expect(n([re({ anr: "", baustelle: "Testbau" })])).toBe(0); });
  it("nicht sicher: bleibt gemeldet", () => {
    expect(n([re({ von: null, bis: null })])).toBe(1);
    expect(n([re({ bis: "2026-12-07" })])).toBe(1);
    expect(n([re({ status: "Storniert" })])).toBe(1);
    expect(n([re({ anr: "A-1, A-2" })])).toBe(1);
    expect(n([re(), re({ nr: "R-8" })])).toBe(1);
    expect(n([re({ anr: "A-9" })])).toBe(1);
  });
});

describe("Fahrzeugbedarf", () => {
  const b = (x) => ({ schluessel: "fz-bedarf:x", status: "offen", von: "2026-12-21", bis: "2026-12-22", kw: 52, name: "Test Eins", motive: ["kein_fahrzeug"], baustellen: ["Testbau"],
    tage: [{ datum: "2026-12-21", baustelle: "Testbau" }, { datum: "2026-12-22", baustelle: "Testbau" }], ...x });
  const lang = b({ bis: "2026-12-26", tage: [{ datum: "2026-12-21", baustelle: "Testbau" }, { datum: "2026-12-26", baustelle: "Anderer Bau" }] });
  it("alle Tage sind vorbei: keine Zeile, keine Glocke", () => {
    expect(fahrzeugBedarfQuelle([b()], HEUTE)).toEqual([]);
    expect(bedarfGlocken([b()], (d) => d, HEUTE).soll).toEqual([]);
  });
  it("noch ein Tag offen: gemeldet, mit diesem Tag und seiner Baustelle", () => {
    expect(fahrzeugBedarfQuelle([lang], HEUTE)).toEqual([{ id: "fz-bedarf:x", tag: "2026-12-26", baustelle: "Anderer Bau" }]);
    expect(bedarfGlocken([lang], (d) => d, HEUTE).soll).toHaveLength(2);
  });
});

describe("Unterkunft", () => {
  const MO = "2026-12-21", startVon = () => "Berlin, 10115", adr = { Testbau: "Musterweg 1, 80331 München" };
  const woche = (tage) => { const b = emptyBlock(); b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    for (const d of tage) { b.titles[d] = "Testbau"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00" }; b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Test Eins", abgerechnet: "", auto: "" }; } return { tag: MO, monday: MO, blocks: [b] }; };
  const l = (tage, heute) => { const w = woche(tage); return unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w), unterkuenfte: [], baustellenAdr: adr, startVon, heute }).map((x) => x.tag); };
  it("die Nacht ist vorbei: kein Bett fehlt mehr; der nächste Tag wird genannt", () => {
    expect(l([0], MO)).toEqual(["2026-12-21"]);
    expect(l([0, 1], HEUTE)).toEqual([]);
    expect(l([0, 4], HEUTE)).toEqual(["2026-12-25"]);
  });
  it("eine andere Woche am Schirm wird ganz gelesen", () => expect(l([0], "2027-01-06")).toEqual(["2026-12-21"]));
  it("Miete ohne Betrag ist nicht überfällig; mit Betrag schon", () => {
    expect(zahlungStatus({ betragSoll: 0, betragIst: 0, faelligAm: "2026-12-01" }, HEUTE)).toBe("Geplant");
    expect(zahlungStatus({ betragSoll: 500, betragIst: 0, faelligAm: "2026-12-01" }, HEUTE)).toBe("Überfällig");
  });
  it("Vertrag endet, die Verlängerung ist schon da", () => {
    const v = { id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "2026-12-31" }, w = (x) => ({ id: "v2", unterkunftId: "u1", von: "2027-01-01", bis: "2027-06-30", ...x });
    expect(vertragFortgesetzt(v, [v, w()])).toBe(true);
    expect(vertragFortgesetzt(v, [v, w({ bis: "" })])).toBe(true);
    for (const x of [{ von: "2027-02-01" }, { unterkunftId: "u2" }, { status: "Storniert" }, { status: "Beendet" }, { von: "2026-06-01", bis: "2026-10-01" }, { von: "" }]) expect(vertragFortgesetzt(v, [v, w(x)])).toBe(false);
    expect(vertragFortgesetzt(v, [v])).toBe(false);
  });
});

describe("Fahrt nach Planänderung", () => {
  const MO = "2026-12-21", fg = (datum) => ({ id: "f" + datum, datum, baustelle: "Testbau", status: "Bestätigt", fahrer: { name: "Test Eins" }, plaetze: 3, mitfahrer: [{ name: "Test Zwei" }] });
  const e = (tag) => ({ name: "Test Eins", maId: "", baustelle: "Testbau", tag, status: "" });
  it("die Fahrt von gestern ist gefahren; die von morgen bleibt gemeldet", () => {
    const l = fahrtNachPlanaenderungListe({ week: { tag: MO, monday: MO }, einsaetze: [e(2), e(4)], fahrgemeinschaften: [fg("2026-12-23"), fg("2026-12-25")], heute: HEUTE });
    expect(l.map((x) => x.tag)).toEqual(["2026-12-25"]);
  });
});

describe("Material nicht bereit", () => {
  const woche = (menge, x = {}) => [{ tag: "KW52", monday: "2026-12-21", blocks: menge.map(([tage, m]) => ({ titles: Array(7).fill("").map((_, d) => (tage.includes(d) ? "Testbau" : "")), days: Array(7).fill(null).map((_, d) => (tage.includes(d) ? { uhrzeit: "07:00-15:00", status: "" } : {})), pers: [], mat: [{ name: "Testlampe", menge: m, tag: tage[0], ...x }] })) }];
  const inv = [{ id: "a1", name: "Testlampe", bestand: 5, einheit: "Stück" }], jetzt = new Date("2026-12-24T09:00:00+01:00");
  it("am Montag brauchte man 20, ab heute 3: nichts fehlt", () => expect(materialEngpass(inv, [], woche([[[0], 20], [[4], 3]]), { now: jetzt })).toEqual([]));
  it("morgen 20, im Lager 5: fehlt", () => expect(materialEngpass(inv, [], woche([[[4], 20]]), { now: jetzt })[0].fehlt).toBe(15));
  it("die Baustelle geht weiter: was am Montag hinsollte und nie ausgegeben wurde, fehlt noch; täglicher Verbrauch von gestern nicht", () => {
    expect(materialEngpass(inv, [], woche([[[0, 1, 2, 3, 4], 20]]), { now: jetzt })[0].fehlt).toBe(15);
    expect(materialEngpass(inv, [], woche([[[0, 1, 2, 3, 4], 20]], { tag: undefined }), { now: jetzt })[0].fehlt).toBe(15);
    expect(materialEngpass(inv, [], woche([[[0, 1, 2, 3, 4], 20]], { regel: "taeglich" }), { now: jetzt })).toEqual([]);
  });
});

describe("LV fast verbraucht", () => {
  const P = (menge, x = {}, abruf = {}) => ({ id: "p1", titel: "Test Nord", lose: [{ id: "l1", projektNr: "7", positionen: [{ nr: "1.1", kurztext: "Posten", mengeLV: 100, preis: 10 }],
    abrufe: [{ ln: "LN-1", datum: "2026-11-10", rechnungNr: "R-1", rechnungBrutto: menge * 11.9, bezahltAm: "2026-11-20", validiert: true, mengen: { "1.1": menge }, ...abruf }] }], ...x });
  const titel = (p, nachtraege = []) => lvVerbrauchAlarme([p], { nachtraege, heute: HEUTE }).meldungen.filter((m) => m.an === "dispo:chefin").map((m) => m.titel.split(": ")[1]);
  const FERTIG = { zeitraum: { von: "2026-01-01", bis: "2026-11-30" } }, LAEUFT = { zeitraum: { von: "2026-01-01", bis: "2027-11-30" } };
  it("genau verbraucht ist nicht « über dem LV »", () => {
    expect(titel(P(100))).toEqual(["LV ganz verbraucht — Nachtrag beantragen"]);
    expect(titel(P(101))).toEqual(["Leistung über dem LV — Nachtrag beantragen"]);
    expect(titel(P(90))).toEqual(["LV fast verbraucht (geleistet, LN, offene RE) — Nachtrag prüfen"]);
  });
  it("ein Nachtrag läuft schon: nachfassen, nicht noch einmal beantragen", () => {
    const n = (status) => [{ id: "n1", ref: "lv:l1", status, positionen: [{ nr: "1.1", menge: 50 }] }];
    for (const s of ["pruefung", "eingereicht"]) expect(titel(P(101), n(s))).toEqual(["Leistung über dem LV — Nachtrag läuft, nachfassen"]);
    for (const s of ["erfasst", "abgelehnt", "storniert"]) expect(titel(P(101), n(s))).toEqual(["Leistung über dem LV — Nachtrag beantragen"]);
  });
  it("das Projekt ist fertig: ein kleiner Rest ist kein Alarm, eine Überschreitung schon", () => {
    expect(titel(P(95, LAEUFT))).toHaveLength(1);
    expect(titel(P(95, FERTIG))).toEqual([]); expect(titel(P(100, FERTIG))).toEqual([]);
    expect(titel(P(120, FERTIG))).toHaveLength(1);
    expect(titel(P(95, FERTIG, { datum: "2026-12-10" }))).toHaveLength(1);   // nach dem Ende wird noch gearbeitet
    expect([projektFertig({}, HEUTE), projektFertig(FERTIG, ""), projektFertig(FERTIG, HEUTE)]).toEqual([false, false, true]);
  });
  it("dasselbe für die bezahlten Mengen, mit und ohne Tracker", () => {
    const reg = { rows: [] };
    for (const f of [lvAlarmeTracker, lvAlarme]) {
      const n = (p) => f([p], { reg: f === lvAlarme ? [{ nr: "R-1", netto: 950, status: "bezahlt", datum: "2026-11-12" }] : reg.rows, zuordnung: { k: { bestaetigt: true, nr: "R-1" } }, nachtraege: [], heute: HEUTE, trackerAn: f === lvAlarmeTracker }).soll.length;
      expect(n(P(95, LAEUFT))).toBeGreaterThan(0);
      expect(n(P(95, FERTIG))).toBe(0);
    }
  });
  it("die Lage sagt es in einfachen Worten", () => {
    expect(lvSatz("LV-Wächter · Test · Los 7: LV ganz verbraucht — Nachtrag beantragen")).toMatchObject({ was: "Alles Bestellte ist abgerufen", geste: "Nachtrag beantragen" });
    expect(lvSatz("LV-Wächter · Test · Los 7: Leistung über dem LV — Nachtrag läuft, nachfassen")).toMatchObject({ geste: "Beim Nachtrag nachfassen" });
  });
});
