// MA-2 · 24.12.2026 — deux personnes du même nom : la maId décide, le nom seulement là où elle manque. Monde inventé.
import { describe, it, expect } from "vitest";
import { tauschSchichten } from "../../modules/antraege/tauschSchichten.js";
import { schonEingeplantAmTag, tauschImPlan } from "../../modules/antraege/logic.js";
import { tauschSchichtLesen } from "../../modules/antraege/tauschPruefung1213.js";
import { eigeneZelle } from "../../modules/antraege/einreichenImpakt1213.js";
import { lohnZeilenAus } from "../../modules/lohn/pruefassistent.js";
import { krankAbSiebterWoche, urlaubKuerzungUnbezahlt } from "../../modules/lohn/abwesenheitHinweise.js";
import { vertragVerlaufAusJournal } from "../../modules/lohn/vertragVerlaufNachtrag.js";
import { abwesenheitLage } from "../../modules/verwaltung/personalLage.js";

const N = "Max Test", zelle = (maId, gemeldet = N) => ({ perDay: { 0: { gemeldet, maId } } });
const woche = (...pers) => ({ tag: "KW50", monday: new Date(2026, 11, 7), blocks: pers.map((p, i) => ({ titles: [`Bau ${i}`], days: [{ von: "07:00", bis: "15:00", status: "", auftraggeber: "X" }], pers: p })) });

describe("Schichttausch", () => {
  const w = woche([zelle("a")], [zelle("b")], [zelle("")]);
  it("proposer : seulement mes Schichten, et celles sans maId comme avant", () => {
    expect(tauschSchichten({ weeks: [w], me: { id: "a", name: N }, heute: "2026-12-07" }).map((x) => x.block)).toEqual([0, 2]);
    expect(tauschSchichten({ weeks: [w], me: { name: N }, heute: "2026-12-07" }).map((x) => x.block)).toEqual([0, 1, 2]);
  });
  it("reprendre : la Schicht de l'autre du même nom ne refuse pas ; la mienne refuse, même sous un ancien nom", () => {
    const p = woche([zelle("x", "Anna Test")], [zelle("b")]);
    expect(schonEingeplantAmTag(p, { block: 0, pi: 0, tag: 0 }, N, "a")).toBe("");
    expect(schonEingeplantAmTag(p, { block: 0, pi: 0, tag: 0 }, N, "b")).toBe("Bau 1"); expect(schonEingeplantAmTag(p, { block: 0, pi: 0, tag: 0 }, N)).toBe("Bau 1");
    expect(schonEingeplantAmTag(p, { block: 0, pi: 0, tag: 0 }, "Max Neu", "b")).toBe("Bau 1");
    expect(tauschImPlan(p, { block: 0, pi: 0, tag: 0 }, N, { maId: "a", vonName: "Anna Test", vonMaId: "x" }).ok).toBe(true);
  });
  it("la case de qui demande : jamais celle de l'autre", () => {
    const f = (id) => ({ name: N, mitarbeiterId: id });
    expect(tauschSchichtLesen(woche([zelle("b"), zelle("a")]), { block: 0, tag: 0 }, f("a")).gefunden).toBe(true);
    expect(eigeneZelle({ personen: [{ pi: 0, name: N, maId: "b" }] }, f("a"))).toBe(null);
    expect(eigeneZelle({ personen: [{ pi: 0, name: N }] }, f("a")).pi).toBe(0);
  });
});
describe("Lohn", () => {
  it("Prüfassistent : le Vorschuss et la retenue de l'un ne sont pas chez l'autre ; une maId sans ligne garde le nom", () => {
    const res = { monat: "2026-11", rows: [{ name: N, maId: "a", rows: [] }, { name: N, maId: "b", rows: [] }] };
    const z = lohnZeilenAus({ res, kraftstoff: [{ maId: "b", maName: N, betrag: 7 }], vorschuesse: [] });
    expect(z.map((x) => x.kraftstoffAbzugOffen)).toEqual([0, 7]);
    expect(lohnZeilenAus({ res: { ...res, rows: res.rows.slice(0, 1) }, kraftstoff: [{ maId: "b", maName: N, betrag: 7 }] })[0].kraftstoffAbzugOffen).toBe(7);
  });
  const krank = (maId, von, bis) => ({ typ: "krank", status: "genehmigt", name: N, maId, von, bis });
  it("7e semaine : deux maladies courtes de deux personnes ne font pas une longue", () => {
    const f = (l) => krankAbSiebterWoche({ antraege: l, monat: "2026-11", heute: "2026-11-30" });
    expect(f([krank("a", "2026-10-01", "2026-10-31"), krank("b", "2026-11-01", "2026-11-28")])).toEqual([]);
    expect(f([krank("a", "2026-10-01", "2026-10-31"), krank("a", "2026-11-01", "2026-11-28")])).toHaveLength(1);
    expect(f([krank("a", "2026-10-01", "2026-10-31"), krank(undefined, "2026-11-01", "2026-11-28")])).toHaveLength(1);
  });
  it("congé non payé : seulement les jours de la personne", () => {
    const l = [{ typ: "urlaub", art: "Unbezahlter Urlaub", status: "genehmigt", name: N, maId: "b", von: "2026-03-02", bis: "2026-03-06" }], o = { antraege: l, name: N, jahr: 2026, anspruch: 24 };
    expect(urlaubKuerzungUnbezahlt({ ...o, maId: "b" }).tage).toBe(5); expect(urlaubKuerzungUnbezahlt({ ...o, maId: "a" }).tage).toBe(0); expect(urlaubKuerzungUnbezahlt(o).tage).toBe(5);
  });
  it("contrat relu dans le journal, qui ne porte que le nom : partagé, rien n'est proposé", () => {
    const ev = [{ aktion: "vertragsart_geaendert", ts: "2026-05-10T10:00:00Z", ref: { mitarbeiter: N }, vorher: "vz", nachher: "tz" }];
    const f = (l) => vertragVerlaufAusJournal({ mitarbeiter: l }, ev);
    expect(f([{ id: "a", name: N, vertrag: "tz" }]).plan).toHaveLength(1);
    const r = f([{ id: "a", name: N, vertrag: "tz" }, { id: "b", name: N, vertrag: "tz" }]); expect(r.plan).toEqual([]); expect(r.konflikte).toHaveLength(2);
  });
});
it("Personal : l'absence de l'un ne met pas les Schichten de l'autre à remplacer", () => {
  const s = (maId) => ({ maId, name: N, datum: "2026-12-10", von: "07:00", bis: "15:00", baustelle: "Bau" }), p = (antragId) => ({ name: N, von: "2026-12-09", bis: "2026-12-11", antragId });
  const f = (liste, antraege) => abwesenheitLage({ liste, antraege, schichten: [s("a"), s("b")], heute: "2026-12-08", uhrzeit: "08:00" }).faelle.filter((x) => x.id.startsWith("weg|")).map((x) => x.anzahl);
  expect(f({ krank: [p("1")] }, [{ id: "1", maId: "a" }])).toEqual([1]);
  expect(f({ krank: [p("1"), p("2")] }, [{ id: "1", maId: "a" }, { id: "2", maId: "b" }])).toEqual([1, 1]);
  expect(f({ krank: [p("1")] }, [{ id: "1" }])).toEqual([2]);
});
