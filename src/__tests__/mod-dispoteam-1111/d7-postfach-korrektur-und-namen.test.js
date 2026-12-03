// ============================================================
//  11.11.2026 · AUDIT dispoteam · D7 bis D10 — Postfach eines Mitarbeiters.
//
//  D7  « ↩ Check-in korrigieren » einer NACHTSCHICHT : die neue Uhrzeit landete immer auf dem
//      Kalendertag des Schichtbeginns — ein Feierabend um 06:10 wurde « 06.11. 06:10 » (vor dem
//      Beginn um 21:40), der Server wies ihn ab, und das Formular hat kein Datumsfeld : eine
//      Schicht über Mitternacht war nicht zu korrigieren. Jetzt : der Tag, der dem bisherigen
//      Wert des Feldes (sonst dem Schichtbeginn) am nächsten liegt.
//  D8  Das Formular trug beim Wechsel des Feldes die Uhrzeit von « Vor Ort » weiter.
//  D9  Zwei Mitarbeiter gleichen Namens : Funktion und « Anrufen » kamen vom ERSTEN der Liste,
//      auch wenn die Id des Fadens den anderen meinte.
//  D10 Der eigene Info-Text wurde geleert, bevor das Speichern gelungen war.
//  D11 Eine gescheiterte Lesung der markierten Nachrichten galt die ganze Sitzung als « nichts markiert ».
// ============================================================
import { describe, it, expect, vi, afterAll, beforeEach } from "vitest";
import process from "node:process";

const rpc = vi.hoisted(() => ({ f: null }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc.f(...a) } }));
vi.mock("../../lib/demo/kommWelt.js", () => ({ kommWelt: () => null }));

const { neuAm, korrekturVorgabe } = await import("../../modules/dispoteam/komm/postfachAktionen.js");
const { maFuer, eigenAbsenden } = await import("../../modules/dispoteam/komm/kommRubriken.js");
const { markiertBekannt, _bekanntVergessen } = await import("../../modules/dispoteam/komm/markiert.js");

// Le fuseau est fixé AU CHARGEMENT : les fixtures `lokal(...)` des blocs describe sont calculées à la collecte,
// avant tout beforeAll ; fixé dans beforeAll, elles naissaient en fuseau machine (UTC en CI → 17:02 au lieu de 16:02).
const TZ = process.env.TZ;
process.env.TZ = "Europe/Berlin";
afterAll(() => { process.env.TZ = TZ; });
const lokal = (tag, h, m) => new Date(2026, 10, tag, h, m, 0, 0).toISOString();

describe("dispoteam D7 · die korrigierte Uhrzeit liegt am richtigen Tag", () => {
  const nacht = { ref: "c1", startAm: lokal(6, 21, 40), unterwegsAm: lokal(6, 21, 0), vorOrtAm: lokal(6, 22, 10), feierabendAm: lokal(7, 6, 2) };
  it("Nachtschicht : Feierabend 06:10 ist der 07.11., nicht der 06.11.", () => {
    expect(neuAm(nacht, "06:10", "feierabend")).toBe(lokal(7, 6, 10));
  });
  it("Nachtschicht ohne Feierabend bisher : 06:10 liegt NACH dem Beginn (07.11.)", () => {
    expect(neuAm({ ...nacht, feierabendAm: null }, "06:10", "feierabend")).toBe(lokal(7, 6, 10));
  });
  it("Vor Ort 00:20 am 07.11., Unterwegs 23:40 am 06.11., kein startAm : Unterwegs 23:45 bleibt am 06.11.", () => {
    const z = { ref: "c2", unterwegsAm: lokal(6, 23, 40), vorOrtAm: lokal(7, 0, 20) };
    expect(neuAm(z, "23:45", "unterwegs")).toBe(lokal(6, 23, 45));
    expect(neuAm(z, "00:05", "vor_ort")).toBe(lokal(7, 0, 5));
    expect(neuAm(z, "23:55", "vor_ort")).toBe(lokal(6, 23, 55));   // über Mitternacht zurück korrigiert
  });
  it("Tagschicht : wie bisher, derselbe Tag ; ohne Feld (alter Aufruf) der Tag des Check-ins ; Unsinn → null", () => {
    const tag = { ref: "c3", startAm: lokal(6, 6, 30), unterwegsAm: lokal(6, 6, 40), vorOrtAm: lokal(6, 7, 24), feierabendAm: lokal(6, 16, 2) };
    expect(neuAm(tag, "07:05", "vor_ort")).toBe(lokal(6, 7, 5));
    expect(neuAm(tag, "16:30", "feierabend")).toBe(lokal(6, 16, 30));
    expect(neuAm(tag, "07:05")).toBe(lokal(6, 7, 5));
    expect(neuAm(tag, "7h", "vor_ort")).toBe(null);
    expect(neuAm({}, "07:05", "vor_ort")).toBe(null);
  });
});

describe("dispoteam D8 · das Formular zeigt die Uhrzeit des gewählten Feldes", () => {
  const z = { vorOrtAm: lokal(6, 7, 24), feierabendAm: lokal(6, 16, 2), unterwegsAm: null };
  it("Feierabend → 16:02 ; Vor Ort → 07:24 ; ein leeres Feld → \"\" (nie « – », kein gültiger Wert eines Zeitfelds)", () => {
    expect(korrekturVorgabe(z, "feierabend")).toBe("16:02");
    expect(korrekturVorgabe(z, "vor_ort")).toBe("07:24");
    expect(korrekturVorgabe(z, "unterwegs")).toBe("");
    expect(korrekturVorgabe(null, "vor_ort")).toBe("");
  });
});

describe("dispoteam D9 · zwei Mitarbeiter gleichen Namens", () => {
  const ma = [{ id: "leo-braun-2", name: "Leo Braun", tel: "0170 1111111", funktion: "SIPO" }, { id: "leo-braun", name: "Leo Braun", tel: "0170 2222222", funktion: "SAKRA" }];
  it("die Id des Fadens gewinnt vor dem Namen", () => {
    expect(maFuer(ma, { id: "leo-braun", wer: "Leo Braun" })).toMatchObject({ tel: "0170 2222222", funktion: "SAKRA" });
    expect(maFuer(ma, { id: "leo-braun-2", wer: "Leo Braun" }).tel).toBe("0170 1111111");
  });
  it("ohne passende Id : der Name, wie bisher ; nichts → null", () => {
    expect(maFuer(ma, { id: "x", wer: "Leo Braun" }).id).toBe("leo-braun-2");
    expect(maFuer(ma, { id: "x", wer: "Niemand" })).toBe(null);
    expect(maFuer(null, { id: "x" })).toBe(null);
  });
});

describe("dispoteam D10 · der eigene Info-Text bleibt stehen, wenn das Speichern scheitert", () => {
  it("gescheitert : nicht geleert ; gelungen : geleert ; leer : nichts gesendet", async () => {
    const leeren = vi.fn();
    await eigenAbsenden("  Im Lager  ", async () => false, leeren);
    expect(leeren).not.toHaveBeenCalled();
    const setzen = vi.fn(async () => true);
    await eigenAbsenden("  Im Lager  ", setzen, leeren);
    expect(setzen).toHaveBeenCalledWith("Im Lager");
    expect(leeren).toHaveBeenCalledWith("");
    setzen.mockClear();
    await eigenAbsenden("   ", setzen, leeren);
    expect(setzen).not.toHaveBeenCalled();
  });
});

describe("dispoteam D11 · eine gescheiterte Lesung der Markierten wird nicht für die Sitzung gemerkt", () => {
  beforeEach(() => { _bekanntVergessen(); vi.spyOn(console, "warn").mockImplementation(() => {}); });
  it("erst kein Netz, dann wieder : die zweite Frage liest neu und kennt die Markierung", async () => {
    let ruf = 0;
    rpc.f = async () => (++ruf === 1 ? { data: null, error: { message: "Failed to fetch" } } : { data: [{ quelle: "alle", id: "x1" }], error: null });
    expect((await markiertBekannt({})).has("alle:x1")).toBe(false);
    expect((await markiertBekannt({})).has("alle:x1")).toBe(true);
    await markiertBekannt({});
    expect(ruf).toBe(2);   // eine gelungene Lesung bleibt gemerkt
  });
});
