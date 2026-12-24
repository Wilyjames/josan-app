// MA-3 · 24.12.2026 — serveur en panne (503), téléphone « en ligne » : Unfall, Bautagebuch et Tagesbericht attendent et repartent seuls.
// Avant : le texte brut du serveur à l'écran, et rien de gardé. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { sende: async () => {} } }));
vi.mock("../verlauf.js", async (o) => ({ ...(await o()), logEreignis: async () => {}, ohneWarten: async (x) => x }));
import { istPanne, rpcFehler, rpcPanne } from "../netzAusfall.js"; import { warteliste } from "../warteliste.js"; import { wasWartet } from "../netzTraegtWieder.js";
import * as W from "../../modules/arbeitsunfall/warteschlange.js";
import * as U from "../../modules/arbeitsunfall/repository.js";
import * as B from "../../modules/bautagebuch/repository.js";
import * as T from "../../modules/tagesbericht/repository.js";

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const PANNE = { data: null, error: { message: "Störung" }, status: 503 }, REGEL = { data: null, error: { message: "Der Monat ist abgeschlossen", code: "55000" }, status: 500 };
let antwort, rufe;
const client = { auth: { getSession: async () => ({ data: { session: { user: { id: "uid-a" } } } }) }, rpc: async (name, args) => { rufe.push(name); return antwort || { data: { id: args.p_id || "x", neue_behinderungen: [] }, error: null, status: 200 }; } };
const F = { id: "u-1", am: "2026-12-24T07:40", baustelle: "Musterstadt", hergang: "Probe", koerperteil: "Hand", zeuge: "", ersteHilfe: false, arbeitsunfaehig: false };
beforeEach(() => { rufe = []; antwort = PANNE; globalThis.localStorage = mem(); W._lagerSetzen(globalThis.localStorage); U._bancClientSetzen(client); B._bancClientSetzen(client); T._bancClientSetzen(client); });
afterEach(() => { U._bancClientSetzen(null); B._bancClientSetzen(null); T._bancClientSetzen(null); W._lagerSetzen(null); delete globalThis.localStorage; });

describe("Was eine Panne ist", () => {
  it("503 ohne Code, Datenbank nicht erreichbar, zu viele Anfragen : Panne", () => { for (const [status, code] of [[503], [502], [429], [503, "PGRST000"], [500, "57014"], [503, "53300"], [504, "504"]]) expect(rpcPanne({ status, error: { message: "x", code } })).toBe(true); });
  it("eine Regel des Hauses oder ein Recht ist keine Panne, auch nicht als 500", () => { for (const [status, code] of [[500, "55000"], [400, "P0001"], [403, "42501"], [409, "PT409"], [500, "XX000"]]) expect(rpcPanne({ status, error: { message: "x", code } })).toBe(false); expect(rpcPanne({ status: 200, error: null })).toBe(false); expect(rpcPanne(null)).toBe(false); });
});
describe("Unfall", () => {
  it("wartet auf dem Telefon, sagt warum, und geht genau einmal raus (netzTraegtWieder.js weckt die Liste)", async () => {
    expect(await U.arbeitsunfallRepository.meldenOderWarten(F)).toMatchObject({ wartet: true, serverPanne: true, id: "u-1" }); expect(wasWartet(globalThis.localStorage)).toContain("arbeitsunfall");
    await U.arbeitsunfallRepository.nachholen(); expect(W.wartende("uid-a")).toHaveLength(1); expect(W.wartende("uid-a")[0].fehler).toBeUndefined();   // toujours en panne : pas marqué « refusé »
    antwort = null; rufe = []; await U.arbeitsunfallRepository.nachholen(); expect(W.wartende("uid-a")).toHaveLength(0); expect(rufe).toEqual(["arbeitsunfall_melden"]);
  });
  it("eine Ablehnung bleibt eine Ablehnung : nichts wartet", async () => { antwort = REGEL; await expect(U.arbeitsunfallRepository.meldenOderWarten(F)).rejects.toThrow("Der Monat ist abgeschlossen"); expect(W.wartende("uid-a")).toHaveLength(0); });
});
describe("Bautagebuch", () => {
  const X = { id: "b-1", weekTag: "21.12-27.12.", block: 0, tag: 3, eintrag: { wetter: "sonnig", arbeiten: "Probe", behinderungen: [], fotos: [] } };
  it("wartet, wird nicht als abgelehnt gezeigt, und geht raus", async () => {
    expect(await B.bautagebuchRepository.speichern(X)).toEqual({ gespeichert: false, wartet: true }); expect(B.ausstehend()).toHaveLength(1);
    await B.bautagebuchRepository.ausstehendeSenden(); expect(B.ausstehend()).toHaveLength(1); expect(B.abgelehnt()).toHaveLength(0);
    antwort = null; rufe = []; await B.bautagebuchRepository.ausstehendeSenden(); expect(B.ausstehend()).toHaveLength(0); expect(rufe).toEqual(["bautagebuch_schreiben"]);
  });
});
describe("Tagesbericht", () => {
  it("Panne = « Keine Verbindung », der Tag bleibt im Gerät ; eine Regel bleibt eine Regel", async () => {
    expect(await T.tagesberichtRepository.tagSchreiben({ datum: "2026-12-24", tag: {} })).toMatchObject({ ohneNetz: true, serverPanne: true });
    antwort = REGEL; expect((await T.tagesberichtRepository.tagSchreiben({ datum: "2026-12-24", tag: {} })).ohneNetz).toBeUndefined();
  });
});
describe("Die gemeinsame Warteliste (Unterschrift PSA, Material, Schaden, Profil, Team)", () => {
  const bauen = () => { const w = warteliste({ vor: "josan:probe:warten:", senden: async () => { if (antwort) throw rpcFehler(antwort, "x"); rufe.push("da"); return { ok: true }; } }); w._banc({ lager: globalThis.localStorage, uid: "uid-a" }); return w; };
  it("Panne : wartet, bleibt ohne Fehler, kommt einmal an", async () => {
    const w = bauen(); expect(await w.sendenOderWarten({ id: "s-1" })).toEqual({ wartet: true }); await w.nachholen(); expect(await w.wartende()).toEqual([{ id: "s-1" }]);
    antwort = null; expect(await w.nachholen()).toBe(1); expect(await w.wartende()).toEqual([]); expect(rufe).toEqual(["da"]);
  });
  it("Regel des Hauses, auch als 500 : sofort gesagt, nichts wartet", async () => { antwort = REGEL; const w = bauen(); await expect(w.sendenOderWarten({ id: "s-1" })).rejects.toMatchObject({ code: "55000" }); expect(await w.wartende()).toEqual([]); expect(istPanne(rpcFehler(REGEL, "x"))).toBe(false); expect(istPanne({ status: 503 })).toBe(true); expect(istPanne(new Error("x"))).toBe(false); });
});
