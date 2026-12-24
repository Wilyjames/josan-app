// MA-3 · 24.12.2026 — serveur en panne (503), téléphone « en ligne » : Unfall, Bautagebuch et Tagesbericht attendent et repartent seuls.
// Avant : le texte brut du serveur à l'écran, et rien de gardé. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { sende: async () => {} } }));
vi.mock("../verlauf.js", async (o) => ({ ...(await o()), logEreignis: async () => {}, ohneWarten: async (x) => x }));
import { rpcPanne } from "../netzAusfall.js";
import * as W from "../../modules/arbeitsunfall/warteschlange.js";
import * as U from "../../modules/arbeitsunfall/repository.js";
import * as B from "../../modules/bautagebuch/repository.js";
import * as T from "../../modules/tagesbericht/repository.js";

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const PANNE = { data: null, error: { message: "Störung" }, status: 503 }, REGEL = { data: null, error: { message: "Der Monat ist abgeschlossen", code: "55000" }, status: 500 };
let antwort, rufe;
const client = { auth: { getSession: async () => ({ data: { session: { user: { id: "uid-a" } } } }) }, rpc: async (name, args) => { rufe.push(name); return antwort || { data: { id: args.p_id || "x", neue_behinderungen: [] }, error: null, status: 200 }; } };
const F = { id: "u-1", am: "2026-12-24T07:40", baustelle: "Musterstadt", hergang: "Probe", koerperteil: "Hand", zeuge: "", ersteHilfe: false, arbeitsunfaehig: false };
beforeEach(() => { vi.useFakeTimers(); rufe = []; antwort = PANNE; globalThis.localStorage = mem(); W._lagerSetzen(globalThis.localStorage); U._bancClientSetzen(client); B._bancClientSetzen(client); T._bancClientSetzen(client); });
afterEach(async () => { antwort = null; await vi.advanceTimersByTimeAsync(61000); vi.useRealTimers(); U._bancClientSetzen(null); B._bancClientSetzen(null); T._bancClientSetzen(null); W._lagerSetzen(null); delete globalThis.localStorage; });

describe("Was eine Panne ist", () => {
  it("503 ohne Code, Datenbank nicht erreichbar, zu viele Anfragen : Panne", () => { for (const [status, code] of [[503], [502], [429], [503, "PGRST000"], [500, "57014"], [503, "53300"], [504, "504"]]) expect(rpcPanne({ status, error: { message: "x", code } })).toBe(true); });
  it("eine Regel des Hauses oder ein Recht ist keine Panne, auch nicht als 500", () => { for (const [status, code] of [[500, "55000"], [400, "P0001"], [403, "42501"], [409, "PT409"], [500, "XX000"]]) expect(rpcPanne({ status, error: { message: "x", code } })).toBe(false); expect(rpcPanne({ status: 200, error: null })).toBe(false); expect(rpcPanne(null)).toBe(false); });
});
describe("Unfall", () => {
  it("wartet auf dem Telefon, sagt warum, und geht von allein genau einmal raus", async () => {
    expect(await U.arbeitsunfallRepository.meldenOderWarten(F)).toMatchObject({ wartet: true, serverPanne: true, id: "u-1" });
    await vi.advanceTimersByTimeAsync(31000); expect(W.wartende("uid-a")).toHaveLength(1); expect(W.wartende("uid-a")[0].fehler).toBeUndefined();   // toujours en panne : pas marqué « refusé »
    antwort = null; rufe = []; await vi.advanceTimersByTimeAsync(31000); expect(W.wartende("uid-a")).toHaveLength(0); expect(rufe).toEqual(["arbeitsunfall_melden"]);
    await vi.advanceTimersByTimeAsync(90000); expect(rufe).toHaveLength(1);
  });
  it("eine Ablehnung bleibt eine Ablehnung : nichts wartet", async () => { antwort = REGEL; await expect(U.arbeitsunfallRepository.meldenOderWarten(F)).rejects.toThrow("Der Monat ist abgeschlossen"); expect(W.wartende("uid-a")).toHaveLength(0); });
});
describe("Bautagebuch", () => {
  const X = { id: "b-1", weekTag: "21.12-27.12.", block: 0, tag: 3, eintrag: { wetter: "sonnig", arbeiten: "Probe", behinderungen: [], fotos: [] } };
  it("wartet und geht von allein raus", async () => {
    expect(await B.bautagebuchRepository.speichern(X)).toEqual({ gespeichert: false, wartet: true }); expect(B.ausstehend()).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(31000); expect(B.ausstehend()).toHaveLength(1); expect(B.abgelehnt()).toHaveLength(0);
    antwort = null; rufe = []; await vi.advanceTimersByTimeAsync(31000); expect(B.ausstehend()).toHaveLength(0); expect(rufe).toEqual(["bautagebuch_schreiben"]);
  });
});
describe("Tagesbericht", () => {
  it("Panne = « Keine Verbindung », der Tag bleibt im Gerät ; eine Regel bleibt eine Regel", async () => {
    expect(await T.tagesberichtRepository.tagSchreiben({ datum: "2026-12-24", tag: {} })).toMatchObject({ ohneNetz: true, serverPanne: true });
    antwort = REGEL; expect((await T.tagesberichtRepository.tagSchreiben({ datum: "2026-12-24", tag: {} })).ohneNetz).toBeUndefined();
  });
});
