// 24.12.2026 — wer ausgetreten ist, bekommt beim Jahreswechsel keinen neuen Anspruch ; der Rest des Austrittsjahres bleibt. Alles erfunden.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { jahresUebergang, urlaubRest } from "../logic.js";
import { urlaubAnspruchStandardFest as std } from "../urlaubSaisieFest.js";
import { minimumImJahr } from "../urlaubAnteilig.js";
import { vollesJahrOpt } from "../urlaubJahresregeln.js";
const JETZT = new Date("2027-01-02T09:00:00Z"), ma = (o) => ({ id: "m1", name: "Anna Muster", vertrag: "vollzeit_168", eintritt: "2022-01-01", urlaubTage: 24, ...o });
const wechsel = (m, k) => { const { konto } = jahresUebergang({ jahr: 2026, uebertrag: 0, ...k }, 2027, { standard: std(m, 2026), belegtDurch: {}, ...vollesJahrOpt(m, 2026, std) }); return { uebertrag: konto.uebertrag, rest: urlaubRest(konto, JETZT, std(m, 2027), {}) }; };
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); _readFromFuerBank({ "verwaltung:urlaub_saisie_fest": "ein", "verwaltung:ad4_urlaub_anteilig": "ein", "lohn:urlaub_regel": "an", "lohn:urlaub_regel_tage": "an", "urlaub:jahreswechsel_18h": "an", "urlaub:volles_jahr_1223": "an", "urlaub:vertrag_am_1224": "an" }); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank({}); });
describe("Austritt und Jahreswechsel", () => {
  it("Austritt am 31.08.2026 : 23 − 10 bleiben, 2027 kommt nichts dazu", () => { expect(wechsel(ma({ austritt: "2026-08-31" }), { anspruch: "", genommen: 10 })).toEqual({ uebertrag: 13, rest: 13 }); });
  it("ebenso mit einer Zahl von Hand im Konto", () => { expect(wechsel(ma({ austritt: "2026-08-31" }), { anspruch: 20, genommen: 12 })).toEqual({ uebertrag: 8, rest: 8 }); });
  it("nach dem Austritt auch keine Warnung « unter 4 Wochen »", () => { expect(minimumImJahr(20, ma({ austritt: "2026-08-31" }), 2027)).toBe(0); expect(minimumImJahr(20, ma({ austritt: "2024-06-30", eintritt: "2025-01-01" }), 2027)).toBe(20); });
  it("Austritt am 31.12.2026 : dasselbe", () => { expect(wechsel(ma({ austritt: "2026-12-31" }), { anspruch: "", genommen: 24 })).toEqual({ uebertrag: 0, rest: 0 }); });
  it("wieder eingetreten, oder Austritt erst 2027 : das neue Jahr zählt", () => {
    expect(std(ma({ austritt: "2024-06-30", eintritt: "2025-01-01" }), 2027)).toBe(24); expect(std(ma({ austritt: "2027-03-31" }), 2027)).toBe(6); expect(wechsel(ma(), { anspruch: 24, genommen: 4 })).toEqual({ uebertrag: 20, rest: 44 });
  });
});
