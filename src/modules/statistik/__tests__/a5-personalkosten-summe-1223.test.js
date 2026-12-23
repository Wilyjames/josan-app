// 23.12.2026 · A5 — Personalkosten ab drei Personen : wer zählt, was abgelegt wird, was das Planspiel zeigt. ERFUNDENE DATEN.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const S = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => S.an.has(k) }));
import { rentabilitaetJeBaustelle } from "../logic.js";
import { agregatVon, gleich, normLohnkosten } from "../lohnkosten.js";
import { PERSONALKOSTEN_SUMME, jahrAus, personalkostenJeJahr, istVerborgen, NICHT_EINZELN } from "../personalkostenSumme1223.js";
import { zeilenZusammen } from "../../planspiel1215/host/wirtschaftModell1222.js";
import { wirtschaftAuszug, ergebnisseAuszug } from "../../planspiel1215/host/innenW3Auszug1222.js";
import { liestGruppe } from "../../planspielFassung/direkt/lesesicht.js";
beforeEach(() => S.an.clear()); afterEach(() => S.an.clear());

const e = (id, name, baustelle, mehr = {}) => ({ id, name, baustelle, date: new Date(2026, 9, 5, 12), wi: 0, tag: 0, net: 8, wirk: { zaehlt: true }, ...mehr });
const rent = (einsaetze, lohnBy) => rentabilitaetJeBaustelle({ einsaetze, lohnBy, fuelBy: {}, erloes: {}, kostenPositionen: [], decisions: {}, periode: "jahr", ankerIso: "2026-10-05" }).zeilen;

describe("wer trägt die Summe", () => {
  it("nur bezahlte Personen zählen, jede einmal ; drei geplant und eine bezahlt = eine", () => {
    const z = rent([e("1", "Anna Probe", "Nord"), e("2", "anna  probe", "Nord"), e("3", "Bert Probe", "Nord"), e("4", "Cara Probe", "Nord"), e("5", "Dora Probe", "Süd"), e("6", "Emil Probe", "Süd"), e("7", "Falk Probe", "Süd")], { 1: 100, 2: 100, 3: 0, 4: 0, 5: 10, 6: 10, 7: 10 });
    expect(Object.fromEntries(z.map((x) => [x.baustelle, [x.personen, x.bezahltePersonen]]))).toEqual({ Nord: [3, 1], Süd: [3, 3] });
  });
});
describe("die Ablage", () => {
  const Z = [{ baustelle: "Nord", lohn: 10, bezahltePersonen: 1 }, { baustelle: "Nord", lohn: 5, bezahltePersonen: 2 }, { baustelle: "Süd", lohn: 3, bezahltePersonen: 4 }];
  it("AUS : Zeichen für Zeichen wie gestern ; AN : die Zahl der Personen dazu, die größere und nie die Summe", () => {
    expect(agregatVon(Z)).toEqual({ Nord: 1500, Süd: 300 }); S.an.add(PERSONALKOSTEN_SUMME); expect(agregatVon(Z)).toEqual({ Nord: 1500, Süd: 300, _koepfe: { Nord: 2, Süd: 4 } });
  });
  it("die Zahl überlebt Lesen und Schreiben ; dieselbe Ablage wird nicht zweimal geschrieben, eine andere Zahl schon", () => {
    S.an.add(PERSONALKOSTEN_SUMME); const a = agregatVon(Z), n = normLohnkosten({ 2026: { ...a, _ts: "x" } })[2026];
    expect(n).toEqual({ ...a, _ts: "x" }); expect(gleich(n, a)).toBe(true); expect(gleich(n, { ...a, _koepfe: { Süd: 4, Nord: 2 } })).toBe(true); expect(gleich(n, { ...a, _koepfe: { Nord: 3, Süd: 4 } })).toBe(false); expect(gleich({ Nord: 1500, Süd: 300 }, a)).toBe(false);
    expect(normLohnkosten({ 2026: { Nord: 1, _koepfe: { Nord: "3", Süd: 2.5 } } })[2026]).toEqual({ Nord: 1, _koepfe: {} });
  });
});
describe("die Lesung", () => {
  const D = [{ baustelle: "Nord", summe_ct: 1500, gezeigt: true }, { baustelle: "Süd", summe_ct: null, gezeigt: false }];
  it("eine verborgene Summe ist kein Null-Betrag ; ein Fehler wirft", async () => {
    const a = jahrAus(D); expect(a).toEqual({ Nord: 1500, _verborgen: ["Süd"] }); expect([istVerborgen(a, "Süd"), istVerborgen(a, "Nord"), istVerborgen(null, "x")]).toEqual([true, false, false]); expect(jahrAus([])).toBe(null);
    const rpc = vi.fn(async (_, { p_jahr }) => (p_jahr === "2026" ? { data: D } : { data: [] })); expect(await personalkostenJeJahr(["2025", 2026, "2026-11"], { rpc, monat: "2027-01" })).toEqual({ 2026: a }); expect(rpc).toHaveBeenCalledTimes(2);
    await expect(personalkostenJeJahr(["2026"], { rpc: async () => ({ error: { message: "zu" } }) })).rejects.toThrow("planspiel_personalkosten_lesen: zu");
  });
  it("wer : außerhalb der Leitung, wer alles liest, mit dem Schalter", () => {
    const an = (...k) => (x) => k.includes(x), beide = an(PERSONALKOSTEN_SUMME, "planspiel:alles_lesen_1223");
    expect(["fuhrpark", "statistiker", "chefin", "master", "mitarbeiter"].map((p) => liestGruppe(p, { an: beide }))).toEqual([true, true, false, false, false]);
    expect([liestGruppe("fuhrpark", { an: an("planspiel:alles_lesen_1223") }), liestGruppe("fuhrpark", { an: an(PERSONALKOSTEN_SUMME) })]).toEqual([false, false]);
  });
});
describe("was die Seite sagt", () => {
  const z = (mehr) => ({ baustelle: "Süd", anzahl: 3, kosten: 5, erloes: 0, _ct: { kosten: 500, erloes: 0 }, ...mehr });
  it("verborgen nur, wenn jedes fehlende Jahr verborgen ist ; sonst « nicht hinterlegt »", () => {
    const V = { arbeitFehlt: true, arbeitVerborgen: true };
    expect(zeilenZusammen([{ jahr: "2026", zeilen: [z(V)] }])[0]).toMatchObject({ kosten: null, arbeitVerborgen: true });
    expect("arbeitVerborgen" in zeilenZusammen([{ jahr: "2025", zeilen: [z({ arbeitFehlt: true })] }, { jahr: "2026", zeilen: [z(V)] }])[0]).toBe(false);
    expect("arbeitVerborgen" in zeilenZusammen([{ jahr: "2026", zeilen: [z({})] }])[0]).toBe(false);
  });
  it("der Auszug trägt den Grund ; das Wort ist überall dasselbe", async () => {
    const p = { projektId: "p", titel: "P", projektBaustellen: [], baustellen: ["Süd"], geteilt: [], vertrag: null, erloes: null, ergebnis: null, kosten: { betrag: null, nichtEinzeln: true } };
    expect(wirtschaftAuszug({ projekte: [p], jahre: ["2026"], wochenFehlen: 0 })[0]).toMatchObject({ kostenFehlen: true, nichtEinzeln: true }); expect("nichtEinzeln" in wirtschaftAuszug({ projekte: [p], jahre: ["2026"], wochenFehlen: 1 })[0]).toBe(false);
    const f = { stufen: () => [], luecken: () => [], vollstaendigkeit: () => ({}), urteil: () => ({ urteil: "unbekannt" }), zeitraum: "Jahr 2026" };
    expect(ergebnisseAuszug({ zeilen: [{ baustelle: "Süd", kosten: 5, lohnkostenFehlen: true, arbeitVerborgen: true }] }, [], f)[0].nichtEinzeln).toBe(true);
    const { ergebnisObjekt } = await import("../../planspiel1215/lesen/innen/modell1222/domaenen/finanzen.js"), k = { q: {}, bau: () => null, geste: () => null };
    const g = (mehr) => JSON.stringify(ergebnisObjekt(k, { baustelle: "Süd", urteil: "unbekannt", kostenFehlen: true, zeitraum: "Jahr 2026", ...mehr }, { alle: true })); expect(g({ nichtEinzeln: true })).toContain(NICHT_EINZELN); expect(g({ nichtEinzeln: true })).not.toContain("Noch nicht alle Kosten erfasst, das Ergebnis kann noch schlechter werden"); expect(g({})).toContain("Noch nicht alle Kosten erfasst");
  });
});
