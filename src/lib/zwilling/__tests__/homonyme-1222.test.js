// D6 (RECETTE-60, R11) · fix:homonyme_1222 — l'identité est le maId, jamais le nom. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { kasten, woche, stand, quali } from "../../../__tests__/c2-echt-r-serie-1219/_welt.js";
import { machbarkeit, AUSNAHME_TEXT } from "../machbarkeit.js";
import { HOMONYME_SCHALTER, ZUORDNUNG_UNKLAR, ZUORDNUNG_UNKLAR_TEXT, personenRegister } from "../homonyme1222.js";
import { ersatzSimulieren, simulationsKontext } from "../../../modules/einsatzsteuerung/wochePruefen.js";

const RUHE = "hotfix:ruhe_wochengrenze_1215", PAAR = "hotfix:machbarkeit_paar_1215";
const an = (...k) => schalterLeserSetzen(() => Object.fromEntries(k.map((x) => [x, "an"])));
afterEach(() => schalterLeserSetzen(null));
const LEUTE = [{ id: "e01", name: "Alex Muster", kuerzel: "AM1" }, { id: "e02", name: "alex  muster", kuerzel: "AM2" }];
const JA = Object.fromEntries(["2026-12-14", "2026-12-15", "2026-12-16"].map((t) => [t, "ja"]));
const dienst = (tag, uhr, wer) => kasten("Nord", [[tag, uhr]], [["SIPO", wer]]);
const welt = (blocks, o = {}) => { const s = stand({ weeks: [woche("KW51", blocks)], personen: [1, 2], verf: { e01: JA, e02: JA }, qualis: [quali(1, "SIPO"), quali(2, "SIPO")], ...o }); s.sd.mitarbeiter = o.leute || LEUTE; return s; };
const pruef = (s, o = {}) => { const r = machbarkeit({ auftrag: { baustelle: "Süd", naechte: ["2026-12-15"], uhrzeit: "06:00-14:00", funktionen: [{ code: "SIPO", anzahl: 1 }], ...o },
  weeks: s.weeks, sd: s.sd, verf: s.verf, antraege: s.antraege, dokumente: { qualis: s.qualis, maDokumente: [], dokumentTypen: [], schulungen: [] }, jetzt: "2026-12-10T09:00:00.000Z" }); const z = r.zeilen[0]; return { ...z.naechte[0], status: z.status, optionen: r.optionen }; };
const dort = ["Alex Muster", "e01"];

describe("AN : par l'id", () => {
  it("même jour ailleurs : seul e01 est pris ; les deux noms se distinguent par le Kürzel", () => {
    an(HOMONYME_SCHALTER); const n = pruef(welt([dienst(1, "06:00-14:00", dort)]));
    expect([n.fehlt, n.mobilisierbar, n.ausgeschlossen.map((x) => [x.name, x.maId, x.grund])]).toEqual([0, ["alex muster (AM2)"].map((x) => expect.stringContaining("(AM2)")), [["Alex Muster (AM1)", "e01", "anderweitig_eingeplant"]]]);
  });
  it("le repos ne bloque que la personne qui a travaillé, avec et sans le repos de semaine à semaine", () => {
    for (const k of [[], [RUHE]]) {
      an(HOMONYME_SCHALTER, PAAR, ...k); const n = pruef(welt([dienst(0, "14:00-22:00", dort)]));
      expect(n.ausgeschlossen.map((x) => [x.maId, x.grund]), k.join()).toEqual([["e01", "arbzg_ruhe"]]); expect(n.fehlt).toBe(0);
    }
  });
  it("Schicht sans id et nom porté par deux : à confirmer pour les deux, jamais « sûr », jamais un faux manque", () => {
    an(HOMONYME_SCHALTER);
    for (const [tag, uhr] of [[1, "06:00-14:00"], [0, "14:00-22:00"]]) {
      const n = pruef(welt([dienst(tag, uhr, ["Alex Muster", ""])]));
      expect(n.unsicher.map((x) => [x.maId, x.grund])).toEqual([["e01", ZUORDNUNG_UNKLAR], ["e02", ZUORDNUNG_UNKLAR]]); expect([n.fehlt, n.status]).toEqual([0, "zu_bestaetigen"]);
    }
    expect(AUSNAHME_TEXT[ZUORDNUNG_UNKLAR]).toBe(ZUORDNUNG_UNKLAR_TEXT);
  });
  it("sans id mais nom unique : rattaché comme hier ; id inconnu : par le nom unique", () => {
    an(HOMONYME_SCHALTER); const leute = [LEUTE[0], { id: "e02", name: "Kim Probe", kuerzel: "KP" }];
    for (const id of ["", "alt9"]) { const n = pruef(welt([dienst(1, "06:00-14:00", ["ALEX MUSTER", id])], { leute })); expect(n.ausgeschlossen.map((x) => [x.name, x.grund])).toEqual([["Alex Muster", "anderweitig_eingeplant"]]); expect(n.mobilisierbar).toEqual(["Kim Probe"]); }
  });
  it("option A : le déplacé et le remplaçant sont deux personnes", () => {
    an(HOMONYME_SCHALTER); const n = pruef(welt([dienst(1, "06:00-14:00", dort)]), { funktionen: [{ code: "SIPO", anzahl: 2 }] });
    expect(n.fehlt).toBe(1); expect(n.optionen.A[0].kandidaten.map((k) => k.name)).toEqual(["Alex Muster (AM1)"]);
  });
  it("remplacement : l'id décide ; sans id et à deux, à confirmer ; personne inconnue dite", () => {
    an(HOMONYME_SCHALTER); const s = welt([dienst(1, "06:00-14:00", dort)]);
    const e = (k) => { const r = ersatzSimulieren({ weeks: s.weeks, sd: s.sd, verf: s.verf, antraege: [], dokumente: { qualis: s.qualis, maDokumente: [], dokumentTypen: [], schulungen: [] }, kontext: { ...simulationsKontext({ datum: "2026-12-15", funktion: "SIPO", baustelle: "Süd", ersatz: "Alex Muster", ...k }), uhrzeit: "06:00-14:00" } }); return [r.konflikte.map((x) => x.grund), r.unsicher]; };
    expect(e({ ersatzMaId: "e02" })).toEqual([[], []]); expect(e({ ersatzMaId: "e01" })).toEqual([["anderweitig_eingeplant"], []]);
    expect(e({})).toEqual([[], [ZUORDNUNG_UNKLAR]]); expect(e({ ersatz: "Niemand Da" })).toEqual([["person_unbekannt"], []]);
    schalterLeserSetzen(null); expect(e({ ersatzMaId: "e02" })[0]).toEqual(["anderweitig_eingeplant", "anderweitig_eingeplant"]);
  });
  it("registre : deux fiches sans id et de même nom restent une seule clé, sans planter", () => {
    const r = personenRegister([{ name: "A B" }, { name: "a b" }, null]); expect(r.vonSchicht({ name: "A B" })).toEqual({ schluessel: [r.personKey({ name: "A B" })], unklar: false });
  });
});

describe("AUS, ou personne n'a le même nom : hier", () => {
  it("AUS : les deux sont pris", () => { schalterLeserSetzen(null); const n = pruef(welt([dienst(1, "06:00-14:00", dort)])); expect([n.fehlt, n.ausgeschlossen.length, "maId" in n.ausgeschlossen[0]]).toEqual([1, 2, false]); });
  it("noms différents : AN et AUS rendent le même verdict", () => {
    const leute = [LEUTE[0], { id: "e02", name: "Kim Probe", kuerzel: "KP" }];
    const ohneId = (n) => { const { ausgeschlossen, unsicher, ...x } = n; const o = (l) => l.map(({ maId, ...y }) => y); return { ...x, ausgeschlossen: o(ausgeschlossen), unsicher: o(unsicher) }; };
    for (const k of [[], [RUHE]]) for (const b of [[1, "06:00-14:00"], [0, "14:00-22:00"], [2, "02:00-08:00"], [0, "08:00-16:00"]]) {
      const s = () => welt([dienst(b[0], b[1], dort)], { leute });
      an(PAAR, ...k); const aus = pruef(s()); an(PAAR, HOMONYME_SCHALTER, ...k); expect(ohneId(pruef(s())), `${k} ${b}`).toEqual(ohneId(aus));
    }
  });
});
