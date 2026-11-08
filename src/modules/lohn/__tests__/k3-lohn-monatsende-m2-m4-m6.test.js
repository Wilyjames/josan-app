// ============================================================
//  W2-e LOHN-MONATSENDE · K3 (Audit 15, #20 6523689966 / 6523758105) —
//  15-M2 · 15-M4 · 15-M6. ROT auf ad11ace5f, GRÜN mit dem Fix.
//   M2 : zwei Freigaben hintereinander lesen die Verwaltungs-Übersicht EINMAL
//        (Cache des Schirms, ["verwaltung","uebersicht"]), nicht je Klick.
//   M4 : ein Sammel-PDF : je freigegebenem Mitarbeiter eine Seite Nachweis
//        (Baustelle), dieselben Zahlen wie der Einzel-Nachweis.
//   M6 : je Mitarbeiter die Zahl der Schichten, die auf ihr Konstat warten —
//        dieselbe Porte wie die Paie (konstatOffen), Summe = Prüfassistent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { VERWALTUNG_KEY, verwaltungRepository } from "../../verwaltung/repository.js";
import { lohnRepository } from "../repository.js";
import * as logic from "../logic.js";
import * as monatsende from "../monatsende.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { FREIGEGEBEN, freigabeSchluessel } from "../repository.js";

const MA = "p-k3-m2";
beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  queryClient.clear();
  await sSet(STAMMDATEN_KEY, { mitarbeiter: [{ id: MA, name: "Test Zwei", funktionen: [] }] });
  await sSet(VERWALTUNG_KEY, { dokumentTypen: [], maDokumente: [], maFunktionen: {} });
});
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

// Die Schicht des Bancs pa-null-stunden (dieselbe Form wie weekEinsaetze).
const schicht = (name, tag, { offen = false } = {}) => ({ id: `s-${name}-${tag}`, name, date: new Date(2026, 9, tag),
  monday: new Date(2026, 9, tag - 1), tag: 1, funktion: "100 SI", von: "07:00", bis: "15:00", net: 450,
  uhrzeit: "07:00-15:00", baustelle: "B", status: "", wirk: statusWirkung(""), durchgefuehrt: !offen, konstatOffen: offen });
const SD2 = { mitarbeiter: [{ id: "u1", name: "Test Eins", vertrag: "vollzeit_168" }, { id: "u2", name: "Test Zwei", vertrag: "vollzeit_168" }],
  loehne: { u1: { std: 15 }, u2: { std: 16 } } };

describe("15-M2 · die Pforte liest frisch (Entscheidung 13), der Schirm-Cache bekommt ihren Stand", () => {
  it("jede Prüfung liest frisch — auch bei frischem Cache", async () => {
    const spy = vi.spyOn(verwaltungRepository, "uebersicht");
    await lohnRepository.dokumentSperre({ mitarbeiterId: MA });
    await lohnRepository.dokumentSperre({ mitarbeiterId: MA });
    expect(spy).toHaveBeenCalledTimes(2);
  });
  it("die frische Lesung landet im Cache des Schirms ([\"verwaltung\",\"uebersicht\"])", async () => {
    queryClient.setQueryData(["verwaltung", "uebersicht"], { veraltet: true });
    await lohnRepository.dokumentSperre({ mitarbeiterId: MA });
    const c = queryClient.getQueryData(["verwaltung", "uebersicht"]);
    expect(c.veraltet).toBeUndefined();
    expect(Array.isArray(c.maDokumente)).toBe(true);
  });
  // Der Fall « anderswo entfernt sperrt sofort » : vt-lns-lohn-klaerung-freigabe ③ (K3-PRÜFER-E 6524703398).
});

describe("15-M6 · Konstat offen je Mitarbeiter", () => {
  it("die Funktion gibt es, und die Summe ist die Zahl des Prüfassistenten", () => {
    expect(typeof logic.konstatOffenJeName).toBe("function");
    expect(logic.konstatOffenJeName({ einsaetze: [], monat: "2026-10" })).toEqual({});
  });
  it("je Mitarbeiter gezählt ; Summe = konstatOffenImMonat ; eine Ist-Zeit nimmt die Schicht heraus", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-27T10:00:00.000Z"));
    const ein = [schicht("Test Eins", 13, { offen: true }), schicht("Test Eins", 14, { offen: true }),
      schicht("Test Zwei", 14, { offen: true }), schicht("Test Zwei", 15)];
    const je = logic.konstatOffenJeName({ einsaetze: ein, monat: "2026-10" });
    expect(je).toEqual({ "test eins": 2, "test zwei": 1 });
    expect(Object.values(je).reduce((a, b) => a + b, 0)).toBe(logic.konstatOffenImMonat({ einsaetze: ein, monat: "2026-10" }));
    expect(logic.konstatOffenJeName({ einsaetze: ein, monat: "2026-10", ist: { "s-Test Eins-13": { von: "07:00", bis: "15:00", st: "ok" } } })["test eins"]).toBe(1);
  });
  it("die zweite Rückfrage : nur wenn Schichten warten", () => {
    expect(monatsende.konstatRueckfrage("Test Zwei", 0)).toBe(null);
    const f = monatsende.konstatRueckfrage("Test Zwei", 3);
    expect(f.text).toContain("3");
    expect(f.titel).toContain("Test Zwei");
  });
});

describe("15-M4 · Sammel-PDF", () => {
  const ein = [schicht("Test Eins", 13), schicht("Test Eins", 14), schicht("Test Zwei", 14)];
  const frei = (...ids) => Object.fromEntries(ids.map((id) => [freigabeSchluessel("2026-10", id), { status: FREIGEGEBEN }]));
  it("nur freigegebene Mitarbeiter", () => {
    expect(monatsende.sammelNachweise({ sd: SD2, monat: "2026-10", einsaetze: ein, freigaben: {} })).toEqual([]);
    const l = monatsende.sammelNachweise({ sd: SD2, monat: "2026-10", einsaetze: ein, freigaben: frei("u2") });
    expect(l.map((x) => x.ma.id)).toEqual(["u2"]);
    expect(monatsende.sammelNachweise({ sd: SD2, monat: "2026-10", einsaetze: ein,
      freigaben: { ...frei("u1"), [freigabeSchluessel("2026-10", "u2")]: { status: "zurückgenommen" } } }).map((x) => x.ma.id)).toEqual(["u1"]);
  });
  it("dieselben Zahlen wie der Einzel-Nachweis", () => {
    const [x] = monatsende.sammelNachweise({ sd: SD2, monat: "2026-10", einsaetze: ein, freigaben: frei("u1") });
    const einzeln = nachweisMonat({ monat: "2026-10", name: "Test Eins", sd: SD2, einsaetze: ein, kategorien: [], azkVormonat: 0, azkKorrekturen: [] });
    expect(x.n.lohnkosten).toEqual(einzeln.lohnkosten);
    expect(x.n.zeilen).toEqual(einzeln.zeilen);
    expect(x.n.bereich).toBe("baustelle");
  });
  it("ein PDF, je Mitarbeiter ein Blatt", async () => {
    const l = monatsende.sammelNachweise({ sd: SD2, monat: "2026-10", einsaetze: ein, freigaben: frei("u1", "u2") });
    const { nachweisSammelPdfErzeugen } = await import("../nachweisSammelPdf.js");
    const r = await nachweisSammelPdfErzeugen(l.map((y) => y.n), { monat: "2026-10", bytes: true });
    expect(r.blaetter).toBe(2);
    expect(r.seiten).toBeGreaterThanOrEqual(2);
    expect(String.fromCharCode(...r.bytes.slice(0, 5))).toBe("%PDF-");
    await expect(nachweisSammelPdfErzeugen([], { monat: "2026-10", bytes: true })).rejects.toThrow();
  });
});
