// JOSAN · « Welche Krankmeldungen sind heute seit 12:00 Uhr eingegangen? » (A6, 25.12.2026) : nur Krankmeldungen, nach der Uhr von Berlin. Erfundene Namen, heute ist Mittwoch, 16.12.2026.
import { describe, expect, it } from "vitest";
import { id, text } from "./hilfe-neu-1224.js"; import { fragenStellen } from "../index.js"; import { schriftlich } from "../../../gesprochen.js"; import { welt } from "./welt.js";
const frag = (t, drole = "verwaltung", antraege = null) => { const w = welt(); if (antraege) w.antraege = antraege; const s = schriftlich(t, { personen: ["Max Muster"], baustellen: [] }, drole); return fragenStellen(s, { drole, person: { name: "Vera Büro" } }, w, { roh: t }); };
const K = (i, name, uhr, mehr = {}) => ({ id: i, typ: "krank", name, von: "2026-12-16", bis: "2026-12-18", status: "eingereicht", erstellt: `2026-12-16T${uhr}:00Z`, ...mehr });
const L = [K("a", "Max Muster", "07:30"), K("b", "Anna Musterfrau", "11:15"), K("c", "Beispiel Ben", "10:30", { typ: "urlaub" })];
describe("Eingang der Krankmeldungen", () => {
  it("seit Mittag : nur die eine, mit ihrer Uhrzeit in Berlin", () => { const e = frag("Welche Krankmeldungen sind heute seit 12:00 Uhr eingegangen?", "verwaltung", L), t = text(e); expect(id(e)).toBe("pers-f6"); expect(t).toContain("Heute seit 12:00 Uhr ist eine Krankmeldung eingegangen."); expect(t).toContain("Anna Musterfrau: 16.12.2026 bis 18.12.2026, eingegangen um 12:15 Uhr"); expect(t).not.toContain("Max Muster"); });
  it("heute : beide, nie der Urlaub ; keine : gesagt", () => { const t = text(frag("Welche Krankmeldungen sind heute eingegangen?", "verwaltung", L)); expect(t).toContain("Heute sind"); expect(t).not.toContain("Beispiel Ben"); expect(text(frag("Welche Krankmeldungen sind heute eingegangen?", "verwaltung", []))).toContain("Heute ist keine Krankmeldung eingegangen."); });
  it("wer Krankmeldungen nicht liest, bekommt keinen Namen daraus", () => { expect(text(frag("Welche Krankmeldungen sind heute eingegangen?", "fuhrpark", L)) || "").not.toMatch(/Krankmeldung eingegangen|Anna Musterfrau: 16/u); });
});
