// A5 · 24.12.2026 (ordre du Chef) : une lecture tombée se refait une fois toute seule ; « nicht gelesen » seulement si la seconde tombe aussi. Erfundene Daten.
import { it, expect, vi, beforeEach } from "vitest";
const S = vi.hoisted(() => ({ antworten: [], gelesen: 0, neu: [], monat: [] }));
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), sGetStand: async (k, leer) => { S.gelesen += 1; return S.antworten.shift() || { wert: leer, gefallen: null }; } }));
vi.mock("../../lib/leseFehler.js", async (o) => ({ ...(await o()), leseFehlerErneut: async (keys) => { S.neu.push(keys); return false; } }));
vi.mock("../../modules/lohn/kette1223/lesen.js", async (o) => ({ ...(await o()), lohnKetteLesen: async () => S.monat.shift() }));
const { stand } = await import("../../modules/assistent/handelnBueroHilfe.js"); const { lesenMonat } = await import("../../modules/assistent/voll1224/geldMonat.js");
beforeEach(() => { Object.assign(S, { antworten: [], gelesen: 0, neu: [], monat: [] }); });
const weg = { wert: null, gefallen: new Error("503") }; const voll = { darf: true, res: { rows: [] }, planFehlt: "", planFrueher: "", freigaben: {}, abschluss: {}, pruefung: {} };

it("ein Speicher : gelesen, einmal ; gefallen, noch einmal ; zweimal gefallen, null ; leer ist nicht gefallen", async () => {
  S.antworten = [{ wert: { a: 1 }, gefallen: null }]; expect(await stand("state:x")).toEqual({ a: 1 }); expect(S.gelesen).toBe(1); expect(S.neu).toEqual([]);
  S.antworten = [weg, { wert: { a: 2 }, gefallen: null }]; expect(await stand("state:x")).toEqual({ a: 2 }); expect(S.neu).toEqual([["state:x"]]);
  S.gelesen = 0; S.antworten = [weg, weg]; expect(await stand("state:x", {})).toBeNull(); expect(S.gelesen).toBe(2);
  S.gelesen = 0; expect(await stand("state:x", {})).toEqual({}); expect(S.gelesen).toBe(1);
});
it("der Lohn-Monat : fehlt eine Quelle, wird alles Gefallene neu gelesen und der Monat noch einmal gerechnet ; kein Recht : nichts", async () => {
  S.monat = [voll]; expect(await lesenMonat("2026-11", "lohn")).toBe(voll); expect(S.neu).toEqual([]);
  S.monat = [{ ...voll, planFrueher: "KW 45" }, voll]; expect(await lesenMonat("2026-11", "lohn")).toBe(voll); expect(S.neu).toEqual([null]);
  S.monat = [{ ...voll, res: null }, { ...voll, res: null }]; expect((await lesenMonat("2026-11", "lohn")).res).toBeNull();
  S.neu = []; S.monat = [{ darf: false }]; expect(await lesenMonat("2026-11", "fuhrpark")).toEqual({ darf: false }); expect(S.neu).toEqual([]);
});
