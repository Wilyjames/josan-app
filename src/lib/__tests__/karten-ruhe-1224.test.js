// 24.12.2026 (Z5) — fix:karte_ruhig_1224 : un service de cartes qui refuse n'est pas redemandé à chaque ouverture.  De faux services, ADRESSES INVENTÉES.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("../storage.js", () => ({ sGet: async () => undefined, sGetViele: async () => ({}), sSet: async () => {}, istKollision: () => false, istVerweigert: () => false }));
vi.mock("../verlauf.js", () => ({ verlaufAkteur: () => null })); vi.mock("../roles.js", () => ({ istProfil: () => true })); vi.mock("../demoWeltNetz.js", () => ({ netzGesperrt: () => false }));

const ORTE = ["Bahnhof Nirgendwo", "Bahnhof Leer", "Bahnhof Fern", "Bahnhof Weit", "Probeweg 1, 12345 Musterstadt"];
let raus, photon, online, jetzt;
const T0 = setTimeout;
beforeEach(() => { raus = []; photon = "cors"; online = true; jetzt = 1.8e12; const m = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }); vi.stubGlobal("navigator", { get onLine() { return online; } });
  vi.stubGlobal("setTimeout", (f) => T0(f, 0)); vi.spyOn(Date, "now").mockImplementation(() => jetzt);
  vi.stubGlobal("fetch", vi.fn(async (url) => { const h = new URL(url).hostname; raus.push(h.split(".")[0]); if (h.startsWith("photon")) { if (photon === "cors") throw new TypeError("Failed to fetch"); return { ok: photon === 200, status: photon, json: async () => ({ features: [] }) }; }
    return { ok: true, status: 200, json: async () => (url.includes("Probeweg") ? [{ lat: "49.5", lon: "8.4" }] : []) }; })); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
/** Une ouverture de Fahrgemeinschaft : modules neufs, le même appareil. */
async function oeffnen(an) {
  vi.resetModules(); const { schalterLeserSetzen } = await import("../schalterKarte.js"); schalterLeserSetzen(() => (an ? { "fix:karte_ruhig_1224": "an" } : {}));
  const { adressenOrten } = await import("../../modules/fahrgemeinschaft/adressenOrten1224.js"), R = await import("../kartenRuhe1224.js"), gefunden = []; raus = [];
  const stumm = await adressenOrten(ORTE, { fund: (a, p) => { if (p) gefunden.push(a); } }); return { stumm, gefunden, photon: raus.filter((x) => x === "photon").length, R };
}
describe("fix:karte_ruhig_1224", () => {
  it("AUS : photon refuse trois fois par ouverture, et trois adresses vagues arrêtent la recherche ; AN : une fois, puis plus, et la bonne adresse est trouvée", async () => {
    for (let i = 0; i < 2; i++) expect(await oeffnen(false)).toMatchObject({ stumm: 5, gefunden: [], photon: 3 });
    expect(await oeffnen(true)).toMatchObject({ stumm: 4, gefunden: [ORTE[4]], photon: 1 });
    for (let i = 0; i < 3; i++) expect(await oeffnen(true)).toMatchObject({ stumm: 4, gefunden: [ORTE[4]], photon: 0 });   // « répond pas », jamais « introuvable »
  });
  it("la pause s'allonge : 10 min, 1 h, 6 h, 24 h, pas plus ; une réponse remet à zéro", async () => {
    for (const min of [10, 60, 360, 1440, 1440]) { expect((await oeffnen(true)).photon).toBe(1); jetzt += (min - 1) * 60000; expect((await oeffnen(true)).photon, String(min)).toBe(0); jetzt += 2 * 60000; }
    photon = 200; expect(await oeffnen(true)).toMatchObject({ stumm: 0, photon: 4 });
    expect(await oeffnen(true)).toMatchObject({ stumm: 0, photon: 0 });   // 25.12.2026 : dites inconnues par tous, elles ne sont plus redemandées (adresseEinmal1225.js)
    localStorage.setItem("josan:geo:unbekannt", "{}"); photon = 429; expect((await oeffnen(true)).photon).toBe(1); jetzt += 11 * 60000; expect((await oeffnen(true)).photon).toBe(1);
  });
  it("hors ligne n'accuse aucun service ; une horloge reculée ne bloque pas ; stockage cassé : la page s'en souvient", async () => {
    const { R } = await oeffnen(true); expect(R.karteRuht("photon")).toBe(true); expect(R.karteRuht("nominatim")).toBe(false); jetzt -= 30 * 86400000; expect(R.karteRuht("photon")).toBe(false);
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); } }); online = false; vi.resetModules(); const { schalterLeserSetzen } = await import("../schalterKarte.js"); schalterLeserSetzen(() => ({ "fix:karte_ruhig_1224": "an" })); const N = await import("../kartenRuhe1224.js");
    await N.karteHolen("https://photon.komoot.io/api/?q=x").catch(() => {}); expect(N.karteRuht("photon")).toBe(false); online = true; await N.karteHolen("https://photon.komoot.io/api/?q=x").catch(() => {}); expect(N.karteRuht("photon")).toBe(true);
  });
});
