// A4 · 23.12.2026 — « a-t-il un lit ? » se juge sur les jours qui viennent ; « Gedeckt » voit qui dort déjà là ;
// une semaine à venir n'a pas d'« Ist ». Données inventées.
import { describe, it, expect } from "vitest";
import { faelleAusPlan, signalFuerFall } from "../pruefung.js";
import { bedarfJeBaustelle } from "../logic.js";
import { prognoseGegenIst, unterkunftNaechte, prognoseCsv } from "../buchhaltung.js";
const T = [0, 1, 2, 3, 4, 5, 6];
const woche = (monday, name = "Anna Probe") => ({ tag: monday, monday, blocks: [{ titles: T.map((t) => (t < 5 ? "Übungsbau" : "")), days: T.map((t) => (t < 5 ? { uhrzeit: "07:00-15:00" } : {})),
  pers: [{ perDay: T.map((t) => (t < 5 ? { gemeldet: name, maId: "m1" } : {})) }] }] });
const haus = (bis) => [{ id: "u1", name: "Haus Probe", baustelle: "Übungsbau", plaetze: 2, kostenMonat: 310, belegungen: [{ id: "b", maId: "m1", name: "Anna Probe", von: "2026-12-14", bis }] }];
const MA = [{ id: "m1", name: "Anna Probe" }];
const fall = (bis, heute, weeks = [woche("2026-08-03"), woche("2026-12-21"), woche("2026-12-28")]) => faelleAusPlan({ weeks, mitarbeiter: MA, unterkuenfte: haus(bis), heute })[0];

describe("Bett ab heute", () => {
  it("« Tage in Folge täglich hin und zurück » zählt nur die Tage ohne Bett", () => {
    const eine = [woche("2026-12-21")], text = (f) => (signalFuerFall({ fall: f }).signal.gruende || []).join(" | ");
    expect(text(fall("2026-12-20", "2026-12-21", eine))).toMatch(/5 Tage in Folge täglich/);   // kein Bett mehr in dieser Woche
    const teils = fall("2026-12-24", "2026-12-21", eine);
    expect(teils.teilBett.ohneTage.length).toBeLessThan(3);
    expect(text(teils)).not.toMatch(/täglich hin und zurück/);
  });
  it("ein Einsatz im August macht aus der untergebrachten Person keinen offenen Fall", () => {
    expect(fall("", "2026-12-23").vorhandeneUnterkunft).toMatchObject({ id: "u1" });
  });
  it("fehlt das Bett an einem kommenden Tag, bleibt der Fall offen", () => {
    expect(fall("2026-12-26", "2026-12-23").vorhandeneUnterkunft).toBeNull();
  });
  it("und der Fall sagt, wo sie schläft und ab wann nicht mehr", () => {
    expect(fall("2026-12-26", "2026-12-23").teilBett).toEqual({ name: "Haus Probe", tageMitBett: 3, tage: 8, ohneAb: "2026-12-28", ohneTage: ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"] });
    expect(fall("", "2026-12-23").teilBett).toBeUndefined();
  });
  it("ein ganz vergangener Einsatz: seine Tage wie bisher", () => {
    expect(fall("", "2026-12-23", [woche("2026-08-03")]).vorhandeneUnterkunft).toBeNull();
  });
});
it("bedarfJeBaustelle nennt, wer schon hier schläft; gedeckt, fehlt und Glocken bleiben gleich", () => {
  const r = bedarfJeBaustelle({ baustelle: "Übungsbau", von: "2026-12-23", bis: "", eintraege: [{ name: "Anna Probe" }, { name: "Bert Probe" }], unterkuenfte: haus("") });
  expect(r.mitBett.map((p) => p.name)).toEqual(["Anna Probe"]);
  expect(r).toMatchObject({ gedeckt: 0, fehlt: 0 });
  expect(bedarfJeBaustelle({ baustelle: "Anderer Bau", von: "2026-12-23", eintraege: [{ name: "Anna Probe" }], unterkuenfte: haus("") }).mitBett).toEqual([]);
});
it("Prognose gegen Ist: nur Tage des Monats, keine Abweichung für laufende und kommende Wochen", () => {
  const p = { von: "2026-12-01", bis: "2026-12-31", unterkuenfte: haus("") };
  const { naechte } = unterkunftNaechte(p);
  const r = prognoseGegenIst({ ...p, naechte, weeks: [woche("2026-11-30"), woche("2026-12-14"), woche("2026-12-21"), woche("2026-12-28")], mitarbeiter: MA, heute: "2026-12-23" });
  const w = Object.fromEntries(r.wochen.map((x) => [x.kw, x]));
  expect(w["2026-W49"].planNaechte).toBe(4);   // Mo 30.11. gehört zum November
  expect(w["2026-W53"]).toMatchObject({ planNaechte: 4, stand: "kommt", abweichung: null, abweichungPz: null });
  expect(w["2026-W52"]).toMatchObject({ stand: "laeuft", abweichung: null });
  expect(w["2026-W51"].stand).toBe("vorbei"); expect(w["2026-W51"].abweichung).not.toBeNull();
  expect(prognoseCsv(r)).toMatch(/KW 53 · 28\.12\.2026–03\.01\.2027;4;[\d,]+;4;[\d,]+;;\n/);
});
