// JUMEAU-2 26.12.2026 — eine bestätigte Schicht ohne Feststellung : 0 h im echten Nachweis (nachweisMonat) ; nach dem Griff im Lohn-Monat sind die Stunden da, Rückgängig nimmt sie wieder weg.
//  Die Kette ist die der App : Repository → state:durchfuehrung → setDurchfuehrung → weekEinsaetze → nachweisMonat. Personen erfunden (Welt E2B).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setDurchfuehrung } from "../../../lib/woche.js";
import { durchfuehrungRepository as repo } from "../../durchfuehrung/repository.js";
import { nachweisMonat } from "../nachweis.js";
import { konstatOffenImMonat } from "../logic.js";
import { konstatOffenListe, konstatWochen, konstatFeststellen, konstatZuruecknehmen, namenMitZahl, konstatMonate, startMonat, wochenStuecke, ohneZusageWochen, ohneZusageAlle } from "../konstatMonat1226.js";
import KonstatMonat from "../components/KonstatMonat.jsx";
import { welt, einsaetzeVon, SD, MA_A, MA_B, WOCHE_TAG } from "./e2b-welt.js";

const monat = "2026-10", K = { nurBestaetigt: false };
const alle = () => einsaetzeVon(welt());
const stunden = (ma, ist = {}) => nachweisMonat({ monat, name: ma.name, sd: SD, einsaetze: alle(), ist, kategorien: [] }).zeilen.length;
const liste = (x = {}) => konstatOffenListe({ einsaetze: alle(), konfig: K, monat, ...x });
const laden = async () => setDurchfuehrung(await repo.list());

beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-26T10:00:00.000Z")); await laden(); });
afterEach(() => { vi.useRealTimers(); setDurchfuehrung({}); });

describe("Lohn-Monat : bestätigte Schichten ohne Feststellung", () => {
  it("ohne Feststellung und ohne Ist-Zeit steht die Schicht nicht im Nachweis ; eine freigegebene Ist-Zeit holt sie herein, eine nur gemeldete nicht", () => {
    expect(stunden(MA_A)).toBe(0); expect(stunden(MA_B)).toBe(0);
    const e = liste().find((x) => x.name === MA_A.name);
    expect(stunden(MA_A, { [e.id]: { von: "07:00", bis: "15:00", st: "offen" } })).toBe(0);
    expect(stunden(MA_A, { [e.id]: { von: "07:00", bis: "15:00", st: "ok" } })).toBe(1);
  });
  it("die Liste ist genau die Menge hinter der Zahl des Prüfassistenten", () => {
    const l = liste(); expect(l.length).toBeGreaterThan(0);
    expect(l.length).toBe(konstatOffenImMonat({ einsaetze: alle(), konfig: K, monat }));
    expect(liste({ monat: "2026-09" })).toHaveLength(0);   // vor dem 01.10. : wie bisher bezahlt
  });
  it("der Griff holt die Stunden in den Nachweis, wer abwesend war bleibt liegen, Rückgängig stellt es zurück", async () => {
    const wochen = konstatWochen(liste(), (e) => (e.name === MA_B.name ? { typ: "krank" } : null));
    expect(wochen.map((w) => w.tag)).toEqual([WOCHE_TAG]); const n = wochen[0].da.length; expect(wochen[0].weg.length).toBeGreaterThan(0);
    const r = await konstatFeststellen({ wochen, akteur: "Test Lohn", repo }); await laden();
    expect(r.posten).toHaveLength(n); expect(r.fehler).toBe(""); expect(stunden(MA_A)).toBe(n); expect(stunden(MA_B)).toBe(0);
    expect(liste().every((e) => e.name === MA_B.name)).toBe(true);
    const z = await konstatZuruecknehmen({ posten: r.posten, akteur: "Test Lohn", grund: "Test", repo }); await laden();
    expect(z).toEqual({ n, nicht: [] }); expect(stunden(MA_A)).toBe(0);
    const s = await konstatFeststellen({ wochen, akteur: "Test Lohn", repo });   // jemand anders hat es seither festgestellt : bleibt
    expect(await konstatZuruecknehmen({ posten: s.posten, akteur: "Jemand Anders", grund: "Test", repo })).toMatchObject({ n: 0 }); await laden(); expect(stunden(MA_A)).toBe(n);
  });
  it("der Schirm : Zahl, Stunden, Woche, ein Hauptknopf ; ohne Recht kein Knopf zum Feststellen ; nichts offen : nichts", () => {
    const wochen = konstatWochen(liste()), n = liste().length, bild = (x) => renderToStaticMarkup(h(KonstatMonat, { wochen, monat, maIdVon: () => null, ...x }));
    expect(bild({ darf: true })).toContain(`${n} bestätigte Schichten ohne Feststellung`); expect(bild({ darf: true })).toContain(`Alle ${n} als durchgeführt feststellen`);
    expect(bild({ darf: false })).not.toContain("als durchgeführt feststellen"); expect(bild({ wochen: [], darf: true })).toBe("");
    expect(namenMitZahl(liste())).toContain(`${MA_A.name} (`);
  });
  it("der Lohn-Monat geht mit dem ältesten offenen Monat auf ; abgeschlossene und der laufende Monat ziehen nicht", () => {
    const e = (d) => ({ date: new Date(d) }), l = [e("2026-11-20T12:00:00"), e("2026-10-05T12:00:00"), e("2026-11-21T12:00:00"), e("2026-12-02T12:00:00")];
    expect(konstatMonate(l, {})).toEqual([{ monat: "2026-10", n: 1, k: 1 }, { monat: "2026-11", n: 2, k: 2 }, { monat: "2026-12", n: 1, k: 1 }]);
    expect(startMonat(konstatMonate(l, {}), "2026-12")).toBe("2026-10"); expect(startMonat(konstatMonate(l, { "2026-10": { status: "geschlossen" } }), "2026-12")).toBe("2026-11");
    expect(startMonat(konstatMonate(l.slice(3), {}), "2026-12")).toBe(null);
  });
  it("Schichten ohne Zusage : Vergangenes je Woche und Person, Absagen getrennt ; sie zählen im Monat mit, bestimmen aber nicht den Einstieg", () => {
    const e = (id, d, x = {}) => ({ id, name: MA_A.name, maId: MA_A.id, weekTag: "w1", unbestaetigt: true, date: new Date(`${d}T12:00:00`), ...x });
    const l = [e("a", "2026-11-20"), e("b", "2026-11-19"), e("c", "2026-11-19", { name: MA_B.name, maId: MA_B.id }), e("d", "2026-11-18", { unbestaetigt: false }), e("f", "2026-12-28"), e("g", "2026-10-02")], statusMap = new Map([["c", { st: "abgelehnt" }]]);
    const r = ohneZusageWochen({ einsaetze: l, monat: "2026-11", statusMap, heute: "2026-12-26" });
    expect(r.nein.map((x) => x.id)).toEqual(["c"]); expect(r.wochen).toHaveLength(1); expect(r.wochen[0].personen).toHaveLength(1); expect(r.wochen[0].personen[0].l).toHaveLength(2);
    expect(ohneZusageWochen({ einsaetze: l, monat: "2026-12", statusMap, heute: "2026-12-26" }).wochen).toEqual([]);
    const m = konstatMonate([l[0]], {}, ohneZusageAlle({ einsaetze: l, statusMap, heute: "2026-12-26" })); expect(m).toEqual([{ monat: "2026-10", n: 1, k: 0 }, { monat: "2026-11", n: 3, k: 1 }]); expect(startMonat(m, "2026-12")).toBe("2026-11");
  });
  it("der Monat in Wochenstücken : lückenlos, nie über eine Woche hinaus", () => {
    expect(wochenStuecke("2026-12-01", "2026-12-26")).toEqual([{ ab: "2026-12-01", bis: "2026-12-06" }, { ab: "2026-12-07", bis: "2026-12-13" }, { ab: "2026-12-14", bis: "2026-12-20" }, { ab: "2026-12-21", bis: "2026-12-26" }]);
    expect(wochenStuecke("2026-11-01", "2026-11-02")).toEqual([{ ab: "2026-11-01", bis: "2026-11-01" }, { ab: "2026-11-02", bis: "2026-11-02" }]);
  });
});
