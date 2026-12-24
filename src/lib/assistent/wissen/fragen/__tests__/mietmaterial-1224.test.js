// Z0 (24.12.2026) — Recht 9 : « Was kostet das Mietmaterial? » ; die Rechnung ist die des Materials ; ohne Preis : gesagt, nie 0 €. Alles erfunden, heute ist der 16.12.2026.
import { describe, it, expect } from "vitest";
import { frag, mit, id, text } from "./hilfe-neu-1224.js"; import { darfFrage } from "../index.js";
import { quellen } from "./welt-wirtschaft.js";
const M = quellen().mietmaterial;
describe("wi-f17", () => {
  it("jede Art, es zu sagen", () => { for (const t of ["Was kostet das Mietmaterial?", "Was hat das Mietmaterial gekostet?", "Wie hoch sind die Kosten für das Mietmaterial?", "Zeig mir die Preise vom Mietmaterial", "Was kostet das gemietete Material?"]) expect([t, id(frag("statistiker", t))]).toEqual([t, "wi-f17"]); });
  it("bis heute : 2 Stück × 10 Tage × 10 € + 50 € Lieferung, und 300 € pauschal ; ohne Preis wird gezählt, nicht gerechnet", () => {
    const a = frag("statistiker", "Was kostet das Mietmaterial?").antwort, t = text({ antwort: a });
    expect(a.kopf).toBe("Das Mietmaterial kostet bis heute 550,00 €."); expect(a.zeilen.map((z) => z.text)).toEqual(["Zaun: 300,00 €, zurück am 30.11.2026", "Bagger: 250,00 €, läuft seit 07.12.2026, davon 50,00 € Nebenkosten"]);
    expect(t).toContain("Bei 1 Miete kenne ich keinen Preis, sie fehlt in der Summe."); expect(t).toContain("Kaution zählt nicht");
  });
  it("ein Monat : nur sein Teil", () => { expect(frag("chefin", "Was kostet das Mietmaterial im November?").antwort.kopf).toBe("Das Mietmaterial kostet im November 2026 300,00 €."); });
  it("kein Preis da : keine Summe ; nichts gemietet : gesagt", () => {
    const a = frag("statistiker", "Was kostet das Mietmaterial?", mit("mietmaterial", [M[2]])).antwort; expect(a.gemessen).toBe(false); expect(a.kopf).toMatch(/weiß ich nicht/); expect(a.kopf).not.toMatch(/€/);
    expect(frag("statistiker", "Was kostet das Mietmaterial?", mit("mietmaterial", [])).antwort.kopf).toBe("Es ist kein Mietmaterial eingetragen.");
  });
  it("dieselbe Summe wie die Statistik, auch abgelegt ; storniert zählt nie", async () => {
    const { kostenAusMietmaterial } = await import("../../../../../modules/statistik/sammler.js");
    const L = [M[0], M[1], { ...M[0], id: "x4", archiv: { art: "archiviert", am: "2026-12-09T10:00:00Z" } }, { ...M[1], id: "x5", archiv: { art: "storniert", am: "2026-12-01T10:00:00Z" } }], a = frag("chefin", "Was kostet das Mietmaterial?", mit("mietmaterial", L)).antwort;
    const s = kostenAusMietmaterial({ miete: L }, { heute: "2026-12-16" }).reduce((n, p) => n + p.betrag, 0); expect(s).toBe(660); expect(a.kopf).toContain("660,00 €");
  });
  it("wer die Preise am Server nicht hat, fragt vergeblich", () => {
    for (const p of ["statistiker", "chefin", "master", "material", "lohn", "einsatzleiter"]) expect([p, darfFrage("wi-f17", { drole: p })]).toEqual([p, true]);
    for (const p of ["teamleiter", "projektmanager", "qm", "verwaltung", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "lnb"]) expect([p, darfFrage("wi-f17", { drole: p })]).toEqual([p, false]);
  });
});
