// ZWILLING-SMART-2 (COORD, 25.12.2026, 19:10) · der gemeinsame Leser des Plans : Gewünschtes × Filter × Zeitraum. Erfundene Welt.
import { describe, expect, it } from "vitest";
import { planLesen, planFiltern, planTage, planMass, planEinheit, planNach, planSpitze, planUhr, planUm, planReihe, planFrei, planMitWem, planFahrzeuge, istNachtEinsatz } from "../planLeser1225.js";
import { schichtenIn } from "../../assistent/wissen/fragen/werkzeug.js";
import { istNachtEinsatz as ausWily } from "../../assistent/wissen/fragen/leser/planung.js";

const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
/** Ein Kasten : Name, Tage, Uhrzeit, Leute [[Funktion, Name, Kennung]] ; Name null : der Platz ist leer. */
const kasten = (name, tage, uhrzeit, leute, status = "") => ({ titles: sieben((d) => (tage.includes(d) ? name : "")), days: sieben((d) => (tage.includes(d) ? { uhrzeit, status } : {})),
  pers: leute.map(([funktion, wer, maId]) => ({ perDay: sieben((d) => (tage.includes(d) ? { funktion, gemeldet: wer || "", maId: maId || "" } : {})) })) });
const woche = (tag, monday, blocks) => ({ tag, monday, blocks });
const KW51 = woche("14.12-20.12.2026", "2026-12-14", [
  kasten("Nordfeld Bf", [0, 1, 2, 3], "22:00-06:00", [["100 SI", "Ada Eins", "a1"], ["100 SI", "Ben Zwei", "b2"]]),
  kasten("Suedheim", [1, 2, 4], "08:00-16:00", [["150 SA", "Cem Drei", "c3"], ["100 SI", "Dea Vier", ""], ["100 SI", null]]),
]);
const KW52 = woche("21.12-27.12.2026", "2026-12-21", [
  kasten("Suedheim", [0, 1], "08:00-16:30", [["150 SA", "Cem Drei", ""], ["100 SI", "Ada Eins", "a1"]]),
  kasten("Nordfeld Bf", [2], "06:00-14:00", [["100 SI", "Ben Zwei", "b2"]], "Storniert"),
]);
const W = [KW51, KW52], A = planLesen(W, { von: "2026-12-14", bis: "2026-12-27" });

describe("lesen", () => {
  it("dieselben besetzten Plätze wie Wily, dazu die leeren ; storniert zählt nicht", () => {
    const wily = schichtenIn({ weeks: W }, { von: "2026-12-14", bis: "2026-12-27" });
    expect(A.zeilen.filter((z) => !z.offen).map((z) => z.e.id).sort()).toEqual(wily.map((e) => e.id).sort());
    expect(planMass(A.zeilen)).toMatchObject({ schichten: 21, personen: 4, offen: 3, tage: 7 }); expect(A.zeilen.some((z) => z.iso === "2026-12-23")).toBe(false);
  });
  it("eine Woche, die nicht geladen ist, steht unter « fehlen » und nicht unter den leeren Tagen", () => {
    const x = planLesen(W, { von: "2026-12-24", bis: "2027-01-05" }); expect(x.fehlen).toEqual(["2026-12-28", "2027-01-04"]); expect(x.tage).toEqual(["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]); expect(planFrei(x)).toEqual(x.tage);
  });
  it("ohne Zeitraum, verkehrt oder ohne Wochen : leer, kein Fehler", () => { expect(planLesen(W, {}).zeilen).toEqual([]); expect(planLesen(W, { von: "2026-12-20", bis: "2026-12-14" }).tage).toEqual([]); expect(planLesen(null, { von: "2026-12-14" }).fehlen).toEqual(["2026-12-14"]); });
  it("die Nacht ist überall dieselbe Regel", () => { expect(ausWily).toBe(istNachtEinsatz); expect(planFiltern(A, { nacht: true }).every((z) => z.baustelle === "Nordfeld Bf" && z.ueberNacht)).toBe(true); expect(planFiltern(A, { nacht: true })).toHaveLength(8); });
});

describe("Gewünschtes × Filter × Zeitraum", () => {
  it("welcher Tag hatte die meisten Leute : alle, die gleichauf liegen", () => { const s = planSpitze(planNach(planFiltern(A), "tag")); expect(s.wert).toBe(4); expect(s.gruppen.map((g) => g.key)).toEqual(["2026-12-15", "2026-12-16"]); });
  it("welcher Tag hatte die meisten Nachtstunden", () => { const s = planSpitze(planNach(planFiltern(A, { nacht: true }), "tag"), "stunden"); expect(s.gruppen.map((g) => g.key)).toEqual(["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"]); expect(s.wert).toBe(planEinheit(planMass(planFiltern(A, { nacht: true, ab: "2026-12-14", bis: "2026-12-14" })), "stunden")); });
  it("welcher Tag hatte am wenigsten : die leeren Tage zählen mit, wenn sie gelesen sind", () => { const s = planSpitze(planNach(planFiltern(A), "tag", planTage(A, { wtag: [0, 1, 2, 3, 4] })), "personen", { wenig: true }); expect(s).toMatchObject({ wert: 0 }); expect(s.gruppen.map((g) => g.key)).toEqual(["2026-12-23", "2026-12-24", "2026-12-25"]); });
  it("eine Funktion an einem Tag auf einer Baustelle, als Code oder als Wort", () => { const f = { baustelle: "suedheim", ab: "2026-12-15", bis: "2026-12-15" }; expect(planFiltern(A, { ...f, funktion: "150" }).map((z) => z.person)).toEqual(["Cem Drei"]); expect(planFiltern(A, { ...f, funktion: "100 SI" }).map((z) => z.person)).toEqual(["Dea Vier"]); expect(planFiltern(A, { ...f, funktion: "100", offen: "alle" })).toHaveLength(2); expect(planFiltern(A, { ...f, offen: true })).toHaveLength(1); });
  it("wo war jemand, mit und ohne Kennung im Plan", () => { expect(planNach(planFiltern(A, { person: { id: "c3", name: "Cem Drei" } }), "baustelle").map((g) => [g.wort, g.mass.tage])).toEqual([["Suedheim", 5]]); expect(planFiltern(A, { person: "Cem Drei" })).toHaveLength(5); const p = planNach(planFiltern(A), "person"); expect(p.map((g) => g.wort).sort()).toEqual(["Ada Eins", "Ben Zwei", "Cem Drei", "Dea Vier"]); expect(planMass(planFiltern(A)).personen).toBe(p.length); });
  it("zwei Menschen mit demselben Namen bleiben zwei", () => { const x = planLesen([woche("14.12-20.12.2026", "2026-12-14", [kasten("Nordfeld Bf", [0], "08:00-16:00", [["100 SI", "Ada Eins", "a1"], ["100 SI", "Ada Eins", "a9"]])])], { von: "2026-12-14" }); expect(planMass(x.zeilen).personen).toBe(2); expect(planNach(x.zeilen, "person")).toHaveLength(2); expect(planFiltern(x, { person: { id: "a9", name: "Ada Eins" } })).toHaveLength(1); });
  it("Baustellen ohne jemanden", () => { const g = planNach(planFiltern(A, { ab: "2026-12-21", bis: "2026-12-21" }), "baustelle", ["Nordfeld Bf", "Suedheim", "Westtal"]); expect(g.filter((x) => !x.mass.schichten).map((x) => x.wort)).toEqual(["Nordfeld Bf", "Westtal"]); });
  it("eine Art, die es nicht gibt, fällt auf", () => { expect(() => planNach([], "laune")).toThrow(/laune/); expect(planSpitze([])).toBeNull(); });
});

describe("Uhr, Reihen, Kollegen", () => {
  it("die letzte Schicht am Dienstag endet am Mittwoch um 06:00", () => { const u = planUhr(planFiltern(A, { ab: "2026-12-15", bis: "2026-12-15" })); expect(u.anfang).toMatchObject({ uhr: "08:00", iso: "2026-12-15" }); expect(u.schluss).toMatchObject({ uhr: "06:00", iso: "2026-12-16" }); expect(u.schluss.zeilen.map((z) => z.person)).toEqual(["Ada Eins", "Ben Zwei"]); expect(planUhr([])).toBeNull(); });
  it("wer arbeitet um 3 Uhr : die Nacht von gestern", () => { expect(planUm(planFiltern(A), "2026-12-18", "03:00").map((z) => z.iso)).toEqual(["2026-12-17", "2026-12-17"]); expect(planUm(planFiltern(A), "2026-12-18", "06:00")).toEqual([]); expect(planUm(planFiltern(A), "2026-12-18", "08:00").map((z) => z.person)).toEqual(["Cem Drei", "Dea Vier"]); });
  it("wie viele Tage am Stück, und welche Tage frei", () => { expect(planReihe(planFiltern(A, { person: "Ada Eins" }))).toMatchObject({ tage: 4, reihen: [{ von: "2026-12-14", bis: "2026-12-17" }] }); expect(planFrei(A, { person: "Ada Eins", wtag: [0, 1, 2, 3, 4] })).toEqual(["2026-12-18", "2026-12-23", "2026-12-24", "2026-12-25"]); expect(planReihe([])).toBeNull(); });
  it("mit wem", () => { expect(planMitWem(A, "Ada Eins").map((g) => [g.wort, g.mass.tage])).toEqual([["Ben Zwei", 4], ["Cem Drei", 2]]); });
  it("ein Platz ohne lesbare Uhrzeit wird genannt, nicht als null Stunden versteckt", () => { const x = planLesen([woche("14.12-20.12.2026", "2026-12-14", [kasten("Nordfeld Bf", [0], "", [["100 SI", "Ada Eins", "a1"]])])], { von: "2026-12-14" }); expect(planMass(x.zeilen)).toMatchObject({ schichten: 1, minuten: 0, ohneUhr: 1 }); expect(planUhr(x.zeilen)).toBeNull(); });
});

it("welches Fahrzeug steht wann wo : die Zuordnung des Tages vor der festen Person", () => {
  const fp = { fahrzeuge: [{ id: "f1", kennzeichen: "XX-A 1", mitarbeiterId: "a1" }, { id: "f2", kennzeichen: "XX-B 2" }, { id: "f3", kennzeichen: "XX-C 3" }], zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "c3", mitarbeiterName: "Cem Drei", von: "2026-12-21", bis: "2026-12-21" }, { fahrzeugId: "f2", mitarbeiterId: "d4", von: "2026-12-01", bis: null }] };
  const l = planFahrzeuge(planFiltern(A), fp, [{ id: "d4", name: "Dea Vier" }]), am = (iso) => l.filter((x) => x.iso === iso).map((x) => `${x.kennzeichen} ${x.baustelle} ${x.person}`);
  expect(am("2026-12-15")).toEqual(["XX-A 1 Nordfeld Bf Ada Eins", "XX-B 2 Suedheim Dea Vier"]); expect(am("2026-12-21")).toEqual(["XX-A 1 Suedheim Cem Drei"]); expect(am("2026-12-22")).toEqual(["XX-A 1 Suedheim Ada Eins"]); expect(planFahrzeuge(A.zeilen, null)).toEqual([]);
});
