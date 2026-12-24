// ============================================================
//  24.12.2026 (Z5-SERVER) — UNE MÉMOIRE COMMUNE POUR LES ADRESSES (fix:adressen_server_1224). geo.js en vrai, de faux services de cartes, une
//  fausse base (les règles de la base : adressen-server-1224-pglite). ① ce qui sort, ouverture après ouverture, avant et après ; ② la même
//  réponse qu'hier ; ③ un refus n'est pas rendu ; base muette ou refus de la base : le chemin d'hier ; ④ ce qui est rendu.  ADRESSES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("../storage.js", () => ({ sGet: async () => undefined, sGetViele: async () => ({}), sSet: async () => {}, istKollision: () => false, istVerweigert: () => false }));
vi.mock("../verlauf.js", () => ({ verlaufAkteur: () => null })); vi.mock("../roles.js", () => ({ istProfil: () => true })); vi.mock("../demoWeltNetz.js", () => ({ netzGesperrt: () => false }));
import { kuerzen } from "../adressenServer1224.js";

const GUT = ["Probeweg 1, 12345 Musterstadt", "Probeweg 2, 12345 Musterstadt", "Probeweg 3, 12345 Musterstadt"], WEG = ["Nirgendwo 9, 99999 Leerdorf"];
let fremd, stoerung;
const dienst = async (url) => { fremd.push(url); if (stoerung) return { ok: false, status: stoerung, json: async () => ({}) };
  const u = new URL(url), q = u.searchParams.get("q") || "", gut = GUT.some((g) => g === q);
  const j = u.hostname.startsWith("router") ? { code: "Ok", routes: [{ distance: 12340, geometry: "geheim" }] } : u.hostname.startsWith("photon") ? { features: [] }
    : gut ? [{ lat: "49.5", lon: "8.4", display_name: "lang", name: "", address: { country_code: "de", road: "Probeweg", house_number: q[9], postcode: "12345", city: "Musterstadt" } }] : [];
  return { ok: true, status: 200, json: async () => j }; };
/** La base : ce qui est gardé ne s'écrase pas. */
const basis = () => { const m = new Map(); return { m, ruf: async (name, a) => { if (name === "adressen_gemerkt_1224") return { data: m.get(a.p_schluessel) ?? null, error: null }; const neu = !m.has(a.p_schluessel); if (neu) m.set(a.p_schluessel, a.p_daten); return { data: neu, error: null }; } }; };
/** Une ouverture : modules neufs (rien en mémoire), comme une page rechargée ou un autre appareil. */
async function oeffnung(an, ruf) {
  vi.resetModules(); const { schalterLeserSetzen } = await import("../schalterKarte.js"), A = await import("../adressenServer1224.js"), geo = await import("../geo.js");
  schalterLeserSetzen(() => (an ? { [A.ADRESSEN_SERVER_SCHALTER]: "an" } : {})); A._basisRufSetzen(ruf); return { geo, A };
}
const lauf = async (an, ruf) => { const { geo } = await oeffnung(an, ruf); const l = []; for (const a of [...GUT, ...WEG]) l.push(await geo.geocodeMitGrund(a)); return l; };

let wartend;
beforeEach(() => { fremd = []; stoerung = 0; wartend = []; const T0 = setTimeout; vi.stubGlobal("setTimeout", (f, ms) => { wartend.push(ms); return T0(f, 0); }); vi.stubGlobal("fetch", vi.fn(dienst)); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("fix:adressen_server_1224", () => {
  it("① trois ouvertures. AUS : tout ressort chaque fois ; AN : chaque question sort une fois, « introuvable » compris, et la mémoire n'attend pas", async () => {
    const hier = []; for (let i = 0; i < 3; i++) { fremd = []; await lauf(false); hier.push(fremd.length); } expect(hier).toEqual([6, 6, 6]);
    const B = basis(), neu = [], alle = []; for (let i = 0; i < 3; i++) { fremd = []; wartend = []; await lauf(true, B.ruf); neu.push(fremd.length); alle.push(...fremd); }
    expect(neu).toEqual([6, 0, 0]); expect(new Set(alle).size).toBe(alle.length); expect(wartend.filter((ms) => ms > 100)).toEqual([]);
  });
  it("② la même réponse qu'hier, venue du service ou de la mémoire ; la base ne reçoit que ce que l'app relit", async () => {
    const B = basis(), a = await lauf(false), b = await lauf(true, B.ruf), c = await lauf(true, B.ruf); expect(b).toEqual(a); expect(c).toEqual(a);
    expect(a.map((x) => !!x.punkt)).toEqual([true, true, true, false]); expect(a[3]).toEqual({ punkt: null, grund: null, beantwortet: true });
    const x = [], P = { lat: 49.1, lon: 8.1 }, Q = { lat: 49.2, lon: 8.2 };
    for (const an of [false, true, true]) { const { geo } = await oeffnung(an, B.ruf); x.push([await geo.adresseAusText(GUT[0]), await geo.routeKm(P, Q)]); }
    expect(x[1]).toEqual(x[0]); expect(x[2]).toEqual(x[0]); expect(x[0][0].adresse.anzeige).toBe("Probeweg 1, 12345 Musterstadt"); expect(x[0][1]).toBe(12.3);
    expect(JSON.stringify([...B.m])).not.toMatch(/geheim|display_name/); expect([...B.m.keys()].every((k) => /^[0-9a-f]{64}$/.test(k))).toBe(true);
  });
  it("③ un refus du service n'est pas rendu ; base muette ou refus de la base (Mitarbeiter) : le chemin d'hier, la même réponse", async () => {
    const B = basis(); stoerung = 429; const l = await lauf(true, B.ruf); expect(l.every((r) => !r.punkt && r.grund === "zu_viele_anfragen")).toBe(true); expect(B.m.size).toBe(0); stoerung = 0;
    const a = await lauf(false), rufe = [];
    expect(await lauf(true, async (n) => { rufe.push(n); return { data: null, error: { code: "PGRST202" } }; })).toEqual(a); expect(new Set(rufe)).toEqual(new Set(["adressen_gemerkt_1224"]));   // rien rendu à une base qui ne répond pas
    expect(await lauf(true, async (n) => (n === "adressen_gemerkt_1224" ? { data: null, error: null } : { data: null, error: { code: "42501" } }))).toEqual(a);
    fetch.mockImplementation(async () => { throw new Error("weg"); }); expect((await lauf(true, B.ruf))[0]).toMatchObject({ punkt: null, grund: "netz" });
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => { throw new Error("html"); } })); expect((await lauf(true, B.ruf))[0]).toMatchObject({ punkt: null, grund: "antwort_unlesbar" }); expect(B.m.size).toBe(0);
  });
  it("④ deux écrans, la même question au même moment : une seule demande", async () => {
    const { A } = await oeffnung(true, basis().ruf), u = "https://photon.komoot.io/api/?limit=1&lang=de&q=x"; await Promise.all([A.kartenFrage(u), A.kartenFrage(u)]); expect(fremd).toHaveLength(1);
  });
  it("⑤ hors d'Allemagne = rien trouvé ; ce qui n'est pas une réponse n'est pas gardé", () => {
    expect(kuerzen("photon", { features: [{ geometry: { coordinates: [2.3, 48.8] }, properties: { countrycode: "FR" } }] })).toEqual({ features: [] });
    expect(kuerzen("nominatim", { lat: "48.8", lon: "2.3", address: { country_code: "fr" } })).toEqual({}); expect(kuerzen("nominatim", { error: "Unable to geocode" })).toEqual({});
    for (const [d, j] of [["nominatim", { error: "Zu viel" }], ["photon", { error: 1 }], ["osrm", { message: "?" }], ["osrm", null]]) expect(kuerzen(d, j)).toBeNull();
  });
  it("⑥ kartenlink : au dehors, un nom neutre, ni entreprise, ni domaine, ni mail", async () => {
    const { kurzLinkAufloesen } = await import("../../../supabase/functions/kartenlink/regeln.js"); let k; await kurzLinkAufloesen("https://maps.app.goo.gl/x", { fetchFn: async (u, o) => { k = o.headers; return { status: 404, headers: { get: () => null } }; } });
    expect(k).toEqual({ "User-Agent": "adress-abfrage/1" });
  });
});
