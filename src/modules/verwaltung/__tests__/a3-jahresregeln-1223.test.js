// A3-PERSONAL · 23.12.2026 — die drei Regeln des Urlaubskontos über den Jahreswechsel, durch die echten Türen.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository as V, VERWALTUNG_KEY } from "../repository.js";
import { urlaubRest, uebertragWirksam } from "../logic.js";
import { luSchalterSetzen, LU_SCHALTER } from "../../abwesenheit/luSchalter.js";
import { DEZEMBER_KORREKTUR, VOLLES_JAHR, UEBERTRAG_MINUS, jahresregelSetzen, vollesJahrOpt } from "../urlaubJahresregeln.js";
import { kontoJahrWaehlen } from "../kontoJahrFormular.js";

const ALLE = [DEZEMBER_KORREKTUR, VOLLES_JAHR, UEBERTRAG_MINUS];
const lies = () => JSON.parse(JSON.stringify(MEM[VERWALTUNG_KEY].urlaubKonto.m1));
const konto = (k) => V.urlaubSpeichern("m1", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026, ...k }, "V");
const wechsel = (opts = {}) => V.urlaubJahrUebernehmen("m1", 2027, "V", { standard: 24, belegtDurch: {}, ...opts });
const dezember = (id = "a1", von = "2026-12-21", bis = "2026-12-24") => V.urlaubVerbuchen({ maId: "m1", antragId: id, von, bis, akteur: "V" });   // Mo–Do : 4 Tage
const storno = (id = "a1") => V.urlaubStornieren({ maId: "m1", antragId: id, akteur: "V", grund: "Probe", korrektur: { rolle: "chefin", grund: "Probe" } });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); luSchalterSetzen(LU_SCHALTER.JAHRESWECHSEL, "an"); });
afterEach(() => { ALLE.forEach((k) => jahresregelSetzen(k, null)); luSchalterSetzen(LU_SCHALTER.JAHRESWECHSEL, null); });

describe("① Dezember-Urlaub, im Januar korrigiert", () => {
  it("AUS : wie gestern, der Übertrag bleibt stehen", async () => {
    await konto(); await dezember(); await wechsel(); expect(lies().uebertrag).toBe(20);
    await storno(); expect(lies().uebertrag).toBe(20); expect("dezemberStand" in lies()).toBe(false);
  });
  it("AN : 4 Tage zurück → Übertrag 20 → 24 ; nachgetragen → wieder 20 ; 2027 bleibt unberührt", async () => {
    jahresregelSetzen(DEZEMBER_KORREKTUR, true);
    await konto(); await dezember(); await wechsel(); expect(lies()).toMatchObject({ uebertrag: 20, genommen: 0, dezemberStand: { jahr: 2026, rest: 20, verdraengt: [] } });
    await storno(); expect(lies()).toMatchObject({ uebertrag: 24, genommen: 0, genommenJahre: { 2026: 0 } });
    await dezember("a2"); expect(lies()).toMatchObject({ uebertrag: 20, genommen: 0, genommenJahre: { 2026: 4 } });
    await V.urlaubVerbuchen({ maId: "m1", antragId: "a3", von: "2027-02-01", bis: "2027-02-02", akteur: "V" });
    expect(lies()).toMatchObject({ uebertrag: 20, genommen: 2 });
  });
  it("AN : mehr genommen als vorhanden — nur was über 0 liegt, wird Übertrag", async () => {
    jahresregelSetzen(DEZEMBER_KORREKTUR, true);
    await konto({ genommen: 22 }); await dezember(); await wechsel(); expect(lies()).toMatchObject({ uebertrag: 0, dezemberStand: { rest: -2 } });
    await storno(); expect(lies().uebertrag).toBe(2);
  });
  it("AN : ein Tag, der wegen Krankheit schon zurückkam, kommt nicht zweimal", async () => {
    jahresregelSetzen(DEZEMBER_KORREKTUR, true);
    await konto(); await dezember(); await wechsel({ belegtDurch: { "2026-12-22": "Krank" } }); expect(lies().uebertrag).toBe(21);
    await storno(); expect(lies().uebertrag).toBe(24);
  });
  it("AN : von Hand geänderter Übertrag behält seine Änderung ; ohne Merker wird nichts geraten", async () => {
    await konto(); await dezember(); await wechsel(); jahresregelSetzen(DEZEMBER_KORREKTUR, true);
    await storno(); expect(lies().uebertrag).toBe(20);
    for (const k of Object.keys(MEM)) delete MEM[k];
    await konto(); await dezember(); await wechsel();
    await V.urlaubSpeichern("m1", { anspruch: 24, genommen: 0, uebertrag: 10, jahr: 2027, basis: { anspruch: 24, genommen: 0, uebertrag: 20 } }, "V");
    await storno(); expect(lies().uebertrag).toBe(14);
  });
});

describe("② nach einem unvollständigen Jahr gilt der ganze Anspruch", () => {
  const ma = { id: "m1", eintritt: "2026-07-01", urlaubTage: 24 }; const voll = (m, j = 2026) => vollesJahrOpt(m, j, () => 24);
  it("AUS : die 12 bleibt stehen", async () => { expect(voll(ma)).toEqual({}); await konto({ anspruch: 12 }); await wechsel({ vollesJahr: 24 }); expect(lies().anspruch).toBe(12); });
  it("AN : 12 → Anspruch der Fiche (24) ; zurück auf 2026 : wieder 12", async () => {
    jahresregelSetzen(VOLLES_JAHR, true); expect(voll(ma)).toEqual({ vollesJahr: 24 });
    await konto({ anspruch: 12 }); await wechsel(voll(ma));
    expect(lies()).toMatchObject({ anspruch: "", uebertrag: 12, anspruchJahre: { 2026: 12 } }); expect(urlaubRest(lies(), new Date("2027-02-01"), 24)).toBe(36);
    await V.urlaubJahrUebernehmen("m1", 2026, "V", { standard: 24 }); expect(lies()).toMatchObject({ jahr: 2026, anspruch: 12, uebertrag: 0 });
  });
  it("AN : nichts bei ganzem Jahr, großzügigerer Absprache oder unbekanntem Anspruch", async () => {
    jahresregelSetzen(VOLLES_JAHR, true);
    expect(voll({ ...ma, eintritt: "2026-01-01" })).toEqual({}); expect(voll({ ...ma, eintritt: "2020-03-15" })).toEqual({}); expect(vollesJahrOpt(ma, 2026, () => null)).toEqual({});
    await konto({ anspruch: 28 }); await wechsel(voll(ma)); expect(lies().anspruch).toBe(28);
  });
  it("AN, durch das Formular : das Feld wird leer (Fiche gilt), hin und zurück", async () => {
    jahresregelSetzen(VOLLES_JAHR, true); await konto({ anspruch: 12 });
    const o = { standard: 24, ...voll(ma) }; const form = (k, j) => kontoJahrWaehlen({ anspruch: k.anspruch, genommen: k.genommen, uebertrag: k.uebertrag, jahr: k.jahr, basis: { anspruch: k.anspruch, genommen: k.genommen, uebertrag: k.uebertrag } }, k, String(j), o);
    let f = form(lies(), 2027); expect(f).toMatchObject({ anspruch: "", uebertrag: 12, genommen: 0 });
    await V.urlaubSpeichern("m1", { ...f, jahr: 2027, ...o }, "V"); expect(lies()).toMatchObject({ jahr: 2027, anspruch: "", uebertrag: 12, anspruchJahre: { 2026: 12 } });
    f = form(lies(), 2026); expect(f.anspruch).toBe(12); await V.urlaubSpeichern("m1", { ...f, jahr: 2026, ...o }, "V"); expect(lies()).toMatchObject({ jahr: 2026, anspruch: 12 });
  });
});

describe("③ negativer Übertrag", () => {
  it("AUS : wie gestern, abgelehnt", async () => { await expect(konto({ uebertrag: -2 })).rejects.toThrow("Werte dürfen nicht negativ sein"); });
  it("AN : gespeichert, zählt im Rest, verfällt nicht ; Anspruch und Genommen bleiben ≥ 0", async () => {
    jahresregelSetzen(UEBERTRAG_MINUS, true);
    await konto({ jahr: 2027, genommen: 3 });
    await V.urlaubSpeichern("m1", { anspruch: 24, genommen: 3, uebertrag: -2, jahr: 2027, basis: { anspruch: 24, genommen: 3, uebertrag: 0 } }, "V");
    expect(lies().uebertrag).toBe(-2);
    for (const t of ["2027-02-01", "2027-06-01"]) { expect(uebertragWirksam(lies(), new Date(t))).toBe(-2); expect(urlaubRest(lies(), new Date(t))).toBe(19); }
    await expect(konto({ anspruch: -1 })).rejects.toThrow("negativ"); await expect(konto({ genommen: -1 })).rejects.toThrow("negativ");
  });
});
