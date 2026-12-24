// 24.12.2026 — urlaub:einheit_jahreswechsel_1224 : un compte vide garde les jours de la personne au passage d'année. Monde inventé.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { verwaltungRepository } from "../repository.js";

const KEY = "urlaub:einheit_jahreswechsel_1224";
const schalte = (an) => _readFromFuerBank({ "verwaltung:urlaub_saisie_fest": "ein", "lohn:urlaub_regel": "an", "lohn:urlaub_regel_tage": "an",
  "urlaub:jahreswechsel_18h": "an", "urlaub:dezember_korrektur_1223": "an", "urlaub:volles_jahr_1223": "an", ...(an ? { [KEY]: "an" } : {}) });
const ma = { id: "m3", name: "Dora Probe", vertrag: "teilzeit_80", arbeitstage: [1, 2, 3] };
const leer = { jahr: 2026, anspruch: "", genommen: 0, uebertrag: 0 };
const konto = async () => (await sGet("state:verwaltung", null)).urlaubKonto.m3;
const setze = (k) => sSet("state:verwaltung", { urlaubKonto: { m3: k } });
const wechsel = () => verwaltungRepository.urlaubJahrUebernehmen("m3", 2027, "Test", { standard: 12, belegtDurch: {} });
const woche = async () => (await verwaltungRepository.urlaubVerbuchen({ maId: "m3", ma, antragId: "u1", von: "2027-02-01", bis: "2027-02-05", akteur: "Test" })).tage;

beforeEach(async () => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2027-01-04T10:00:00Z")); await setze(leer); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank({}); setDemo(false); });

describe("semaine lu-me, compte 2026 sans congé, passage à 2027", () => {
  it("sans passage : la semaine coûte 3 jours", async () => { schalte(false); expect(await woche()).toBe(3); });
  it("AUS : le compte écrit est celui d'hier, la semaine coûte 5", async () => {
    schalte(false); await wechsel(); const k = await konto();
    expect(k).not.toHaveProperty("einheit"); expect(k).not.toHaveProperty("convertiRegel"); expect(await woche()).toBe(5);
  });
  it("AN : la semaine coûte 3 après le passage, le report ne change pas", async () => {
    schalte(true); await wechsel(); expect(await konto()).toMatchObject({ jahr: 2027, uebertrag: 12, einheit: "personne" }); expect(await woche()).toBe(3);
  });
  it("AN : par le formulaire aussi, et sur deux ans", async () => {
    schalte(true);
    await verwaltungRepository.urlaubSpeichern("m3", { anspruch: "", genommen: 0, uebertrag: 0, jahr: 2027, basis: { anspruch: "", genommen: 0, uebertrag: 0 }, standard: 12, belegtDurch: {} }, "Test");
    expect((await konto()).einheit).toBe("personne");
    await setze({ ...leer, jahr: 2025 }); await wechsel(); expect((await konto()).einheit).toBe("personne");
  });
  it("AN : un compte lundi-vendredi qui porte déjà un congé reste dans son unité", async () => {
    schalte(true); await setze({ ...leer, genommen: 5, gebuchteAntraege: { a: { tage: 5, tageListe: ["2026-06-01", "2026-06-02", "2026-06-03", "2026-06-04", "2026-06-05"], von: "2026-06-01", bis: "2026-06-05" } } });
    await wechsel(); expect(await konto()).not.toHaveProperty("einheit"); expect(await woche()).toBe(5);
  });
});
