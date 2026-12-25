// RECETTE, 24.12.2026 : beide Schalter an, und kein Auftrag. Die fünf Abläufe hatten keine Stufe, der Server lehnte ab, der Bildschirm schwieg.
import { beforeEach, describe, expect, it, vi } from "vitest";
const R = vi.hoisted(() => ({ an: true, darf: true, st: null, geladen: 0, nachher: null }));
vi.mock("../../../../lib/vernetzung/lauf.js", () => ({ wirkungAn: () => R.an, wirkungLaden: async () => {} }));
vi.mock("../../../../lib/vernetzung/gesten.js", () => ({ gesteVon: (g) => ({ ablauf: `A.${g}` }) }));
vi.mock("../../../../lib/vernetzung/leser.js", () => ({ ablaufStufen: () => R.st, ablaufStufenLaden: async () => { R.geladen += 1; if (R.nachher) R.st = R.nachher; } }));
vi.mock("../../../../lib/vernetzung/wirkung/paieMonat1223.js", () => ({ darfLohn: () => R.darf, LOHN_FAELLE: { kraftstoff: "k", fuhrpark: "f", vorschuss: "v", klaerung: "l", freigabe: "g", abschluss: "a", datev: "d" } }));
const P = vi.hoisted(() => ({ rechte: false, profil: "lohn" }));
vi.mock("../../../../lib/planspielRecht1223.js", () => ({ planspielRechteAn: () => P.rechte, tiefDarf: (gestern) => (P.rechte ? P.profil === "master" : gestern) }));
import { lohnSelbstLesen, lohnStufeWaehlen, lohnStufenFehlen, lohnStufenSetzen, LOHN_WAHL, wahlVon, LOHN_STUFE, stufenDarf, stufenWer } from "../lohnStufen.js";
const alle = (stufe) => Object.fromEntries(["k", "f", "v", "l", "g", "a"].map((x) => [`A.${x}`, { stufe, quelle: "eigen" }]));
beforeEach(() => Object.assign(R, { an: true, darf: true, st: null, geladen: 0, nachher: null }));

describe("die Stufen der sechs Lohn-Abläufe", () => {
  it("nie eingestellt : alle sechs mit Namen ; eine einzelne Lücke : nur sie", async () => { R.st = {}; expect(await lohnStufenFehlen()).toHaveLength(6); const rest = alle(3); delete rest["A.v"]; R.st = rest; expect(await lohnStufenFehlen()).toEqual([{ ablauf: "A.v", name: "Vorschuss abziehen" }]); });
  it("eingestellt, auch bewusst niedrig : nichts zu sagen, keine zweite Lesung", async () => { for (const s of [3, 1, 0]) { R.st = alle(s); expect(await lohnStufenFehlen()).toEqual([]); } expect(R.geladen).toBe(0); });
  it("auf einem anderen Gerät eingestellt : neu gelesen ; nicht lesbar : null, nicht « fehlt »", async () => { R.st = {}; R.nachher = alle(3); expect(await lohnStufenFehlen()).toEqual([]); R.st = null; R.nachher = null; expect(await lohnStufenFehlen()).toBe(null); });
  it("Schalter aus oder ohne Beträge je Person : nichts", async () => { R.st = {}; R.an = false; expect(await lohnStufenFehlen()).toEqual([]); R.an = true; R.darf = false; expect(await lohnStufenFehlen()).toEqual([]); });
  it("wer einstellt : mit planspiel:rechte_1223 der Administrator, ohne die Geschäftsführung ; Knopf, Satz und Nein sagen dasselbe", async () => {
    const nein = { ablauf: async () => ({ fehler: true, code: "42501" }), fertig: async () => {} }, darf = (p) => { P.profil = p; return stufenDarf(p); };
    expect(["master", "chefin", "lohn"].map(darf)).toEqual([false, true, false]); expect(stufenWer()).toMatch(/^Die Geschäftsführung/); expect((await lohnStufenSetzen([{ ablauf: "A.k" }], nein)).text).toBe("Nur die Geschäftsführung stellt das ein.");
    P.rechte = true;
    try { expect(["master", "chefin", "lohn"].map(darf)).toEqual([true, false, false]); expect(stufenWer()).toMatch(/^Der Administrator/); expect((await lohnStufenSetzen([{ ablauf: "A.k" }], nein)).text).toBe("Nur der Administrator stellt das ein."); } finally { P.rechte = false; }
  });
  it("jede Zeile hat ihre eigene Wahl, auch « Selbst » ; nicht lesbar ist null", async () => {
    R.st = { ...alle(3), "A.g": { stufe: 4 } }; delete R.st["A.a"]; const z = await lohnSelbstLesen(); expect(z.map((x) => wahlVon(x.stufe))).toEqual([3, 3, 3, 3, 4, null]); expect(LOHN_WAHL.map((x) => x.stufe)).toEqual([1, 3, 4]);
    const p = { ablauf: vi.fn(async () => ({ stufe: 4 })), fertig: vi.fn(async () => {}) }; expect(await lohnStufeWaehlen(z[0], 4, p)).toEqual({ ok: true, text: "Gespeichert." }); expect(p.ablauf.mock.calls[0][0]).toMatchObject({ ablauf: "A.k", stufe: 4 });
    p.ablauf.mockResolvedValueOnce({ fehler: true, code: "42501" }); expect((await lohnStufeWaehlen(z[0], 4, p)).ok).toBe(false); R.st = null; expect(await lohnSelbstLesen()).toBe(null);
  });
  it("« Vorbereiten lassen » setzt höchstens « nach Ja » ; ein Nein des Servers wird gesagt, mit dem, was schon gilt", async () => {
    const l = [{ ablauf: "A.k", name: "x" }, { ablauf: "A.f", name: "y" }], p = { ablauf: vi.fn(async () => ({ stufe: 3 })), fertig: vi.fn(async () => {}) };
    expect(await lohnStufenSetzen(l, p)).toMatchObject({ ok: true }); expect(p.ablauf.mock.calls.map(([x]) => [x.ablauf, x.stufe])).toEqual([["A.k", 3], ["A.f", 3]]); expect(LOHN_STUFE).toBe(3); expect(p.fertig).toHaveBeenCalledTimes(1);
    p.ablauf.mockResolvedValueOnce({ stufe: 3 }).mockResolvedValueOnce({ fehler: true, code: "42501" }); const r = await lohnStufenSetzen(l, p); expect(r.ok).toBe(false); expect(r.text).toMatch(/Nur die Geschäftsführung.*1 von 2/);
  });
});
