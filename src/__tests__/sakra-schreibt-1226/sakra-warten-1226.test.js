// Z3 26.12.2026 (netz:nicht_warten_1226) — ein Wort im Sakra-Kanal liegt auf dem Gerät, bevor es losgeht, und kommt einmal an. Erfundene Daten.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { sakraWarten } from "../../modules/ln/sakraWarten1226.js";
import { LISTEN } from "../../data/wartelistenWecken.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
let m, rufe, antwort; const E = { id: "ruf-12345678", text: "Zaun steht", dateien: null, am: "2026-12-26T08:00:00Z" };
const lager = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } };
beforeEach(() => { vi.useFakeTimers(); m = new Map(); rufe = []; schalterLeserSetzen(() => ({ "netz:nicht_warten_1226": "an" })); sakraWarten._banc({ lager, uid: "u1", senden: (e) => { rufe.push(e.id); return antwort(e); } }); });
afterEach(() => { sakraWarten._banc(null); vi.useRealTimers(); });
describe("Sakra-Kanal ohne Netz", () => {
  it("das Netz schweigt : das Wort liegt sofort da, nach 3 s sagt der Schirm « wartet » ; später geht dieselbe Kennung raus und nichts bleibt", async () => {
    antwort = () => new Promise(() => {}); let r = null; sakraWarten.sendenOderWarten(E).then((x) => { r = x; }); await vi.advanceTimersByTimeAsync(5); expect(await sakraWarten.wartende()).toMatchObject([{ id: E.id, text: "Zaun steht" }]);
    await vi.advanceTimersByTimeAsync(3100); expect(r).toEqual({ wartet: true });
  });
  it("kein Netz, dann Netz : einmal nachgeholt", async () => {
    const e = { ...E, id: "ruf-87654321" }; antwort = async () => { throw new TypeError("Failed to fetch"); }; expect(await sakraWarten.sendenOderWarten(e)).toEqual({ wartet: true });
    antwort = async () => ({ msg: { id: "k-1" } }); await sakraWarten.nachholen(); expect(await sakraWarten.wartende()).toEqual([]); expect(rufe).toEqual([e.id, e.id]);
  });
  it("Absage des Servers : der Aufrufer sieht sie, nichts bleibt liegen", async () => { antwort = async () => { throw Object.assign(new Error("Keine Berechtigung"), { code: "42501" }); }; await expect(sakraWarten.sendenOderWarten({ ...E, id: "ruf-00000001" })).rejects.toThrow("Keine Berechtigung"); expect(await sakraWarten.wartende()).toEqual([]); });
  it("nach einem Neustart weckt das Gerät diese Liste, auch wenn der Kanal zu bleibt", () => { expect(LISTEN.some(([v]) => v === "josan:ln:sakra:warten:")).toBe(true); });
});
