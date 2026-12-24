// ============================================================
//  24.12.2026 (Z5-SERVER) — LES ADRESSES PASSENT PAR NOTRE SERVEUR (fix:adressen_server_1224). geo.js en vrai, la fonction Edge en vrai
//  (regeln.js), de faux services de cartes. ① ce qui part vers l'étranger, ouverture après ouverture, avant et après ; ② la même réponse
//  qu'hier ; ③ un refus n'est pas gardé et n'accuse pas l'adresse ; ④ aucun proxy ouvert ; ⑤ la file et la limite.  ADRESSES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("../storage.js", () => ({ sGet: async () => undefined, sGetViele: async () => ({}), sSet: async () => {}, istKollision: () => false, istVerweigert: () => false }));
vi.mock("../verlauf.js", () => ({ verlaufAkteur: () => null })); vi.mock("../roles.js", () => ({ istProfil: () => true })); vi.mock("../demoWeltNetz.js", () => ({ netzGesperrt: () => false }));
import { erlaubt, anfrageLesen, kuerzen, beantworten } from "../../../supabase/functions/adressen/regeln.js";

const GUT = ["Probeweg 1, 12345 Musterstadt", "Probeweg 2, 12345 Musterstadt", "Probeweg 3, 12345 Musterstadt"], WEG = ["Nirgendwo 9, 99999 Leerdorf"];
let fremd, stoerung;
const dienst = async (url) => { fremd.push(url); if (stoerung) return { ok: false, status: stoerung, json: async () => ({}) };
  const u = new URL(url), q = u.searchParams.get("q") || "", gut = GUT.some((g) => g === q);
  const j = u.hostname.startsWith("router") ? { code: "Ok", routes: [{ distance: 12340, geometry: "geheim" }] } : u.hostname.startsWith("photon") ? { features: [] }
    : gut ? [{ lat: "49.5", lon: "8.4", display_name: "lang", name: "", address: { country_code: "de", road: "Probeweg", house_number: q[9], postcode: "12345", city: "Musterstadt" } }] : [];
  return { ok: true, status: 200, json: async () => j }; };
const speicher = () => { const m = new Map(); return { m, gemerkt: async (k) => m.get(k) ?? null, merken: async (k, d) => { m.set(k, d); }, reihe: async () => 0 }; };
/** Une ouverture : modules neufs (rien en mémoire), comme une page rechargée. */
async function oeffnung(an, S) {
  vi.resetModules(); const { schalterLeserSetzen } = await import("../schalterKarte.js"), A = await import("../adressenServer1224.js"), geo = await import("../geo.js");
  schalterLeserSetzen(() => (an ? { [A.ADRESSEN_SERVER_SCHALTER]: "an" } : {}));
  A._kartenRufSetzen(async (url) => ({ data: await beantworten(anfrageLesen(JSON.stringify({ url })), { speicher: S, anrufen: dienst }), error: null }));
  return { geo, A };
}
const lauf = async (an, S) => { const { geo } = await oeffnung(an, S); const l = []; for (const a of [...GUT, ...WEG]) { const p = geo.geocodeMitGrund(a); l.push(await p); } return l; };

beforeEach(() => { fremd = []; stoerung = 0; const T0 = setTimeout; vi.stubGlobal("setTimeout", (f) => T0(f, 0)); vi.stubGlobal("fetch", vi.fn(dienst)); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("fix:adressen_server_1224", () => {
  it("① AUS : chaque ouverture redemande tout, depuis l'appareil ; AN : une fois en tout, depuis le serveur", async () => {
    const hier = []; for (let i = 0; i < 3; i++) { fremd = []; await lauf(false, speicher()); hier.push(fremd.length); }
    expect(hier).toEqual([6, 6, 6]); expect(fetch).toHaveBeenCalledTimes(18);
    fetch.mockClear(); const S = speicher(), neu = []; for (let i = 0; i < 3; i++) { fremd = []; await lauf(true, S); neu.push(fremd.length); }
    expect(neu).toEqual([6, 0, 0]); expect(fetch).not.toHaveBeenCalled();
  });
  it("② la même réponse qu'hier : point, introuvable, adresse, route ; rien de plus dans le magasin", async () => {
    const S = speicher(), a = await lauf(false, S), b = await lauf(true, S); expect(b).toEqual(a); expect(a.map((x) => !!x.punkt)).toEqual([true, true, true, false]); expect(a[3]).toEqual({ punkt: null, grund: null, beantwortet: true });
    const x = [], P = { lat: 49.1, lon: 8.1 }, Q = { lat: 49.2, lon: 8.2 };
    for (const an of [false, true]) { const { geo } = await oeffnung(an, S); const p = geo.adresseAusText(GUT[0]); x.push([await p, await geo.routeKm(P, Q)]); }
    expect(x[1]).toEqual(x[0]); expect(x[0][0].adresse.anzeige).toBe("Probeweg 1, 12345 Musterstadt"); expect(x[0][1]).toBe(12.3);
    expect(JSON.stringify([...S.m])).not.toMatch(/geheim|display_name/); expect([...S.m.keys()].every((k) => /^[0-9a-f]{64}$/.test(k))).toBe(true);
  });
  it("③ un refus n'est pas gardé ; la fonction muette : « ne répond pas », jamais le chemin direct", async () => {
    const S = speicher(); stoerung = 429; const l = await lauf(true, S); expect(l.every((r) => !r.punkt && r.grund === "zu_viele_anfragen")).toBe(true); expect(S.m.size).toBe(0);
    stoerung = 0; expect((await lauf(true, S)).map((r) => !!r.punkt)).toEqual([true, true, true, false]);
    const { geo, A } = await oeffnung(true, S); fetch.mockClear();
    for (const [f, grund] of [[async () => ({ data: null, error: { context: { status: 404 } } }), "abgelehnt"], [async () => ({ data: null, error: { context: { status: 500 } } }), "server"], [async () => ({ data: null, error: new Error("weg") }), "netz"]]) {
      A._kartenRufSetzen(f); expect(await geo.geocodeMitGrund(WEG[0])).toMatchObject({ punkt: null, grund }); }
    expect(fetch).not.toHaveBeenCalled();
  });
  it("④ aucun proxy ouvert : autre hôte, autre chemin, autre paramètre, trop grand", () => {
    const N = "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q=";
    expect(erlaubt(N + "x")).toMatchObject({ dienst: "nominatim" });
    for (const u of [N, N + "x&q=y", N + "x&extra=1", N.replace("limit=1", "limit=50") + "x", N.replace("de&", "fr&") + "x", N.replace("https", "http") + "x", "https://nominatim.openstreetmap.org/details?q=x",
      "https://nominatim.openstreetmap.org.evil.test/search?q=x", "https://a:b@photon.komoot.io/api/?limit=1&q=x", "https://photon.komoot.io:8443/api/?limit=1&q=x", "http://169.254.169.254/", "https://router.project-osrm.org/route/v1/driving/1,2;3,4;5,6?overview=false",
      "https://nominatim.openstreetmap.org/reverse?format=json&lat=1&lon=x", "", null]) expect(erlaubt(u), String(u)).toBeNull();
    expect(anfrageLesen(JSON.stringify({ url: N + "x".repeat(1100) }))).toBeNull(); expect(anfrageLesen("{")).toBeNull(); expect(kuerzen("photon", { error: 1 })).toBeNull(); expect(kuerzen("osrm", { message: "?" })).toBeNull();
  });
  it("⑥ au dehors, un nom neutre : ni entreprise, ni domaine, ni mail (kartenlink aussi)", async () => {
    let kopf; await beantworten(erlaubt("https://photon.komoot.io/api/?limit=1&lang=de&q=x"), { speicher: speicher(), anrufen: async (u, o) => { kopf = o.headers; return dienst(u); } });
    expect(kopf).toEqual({ "User-Agent": "adress-abfrage/1", Accept: "application/json" });
    const { kurzLinkAufloesen } = await import("../../../supabase/functions/kartenlink/regeln.js"); let k2; await kurzLinkAufloesen("https://maps.app.goo.gl/x", { fetchFn: async (u, o) => { k2 = o.headers; return { status: 404, headers: { get: () => null } }; } });
    expect(k2).toEqual({ "User-Agent": "adress-abfrage/1" });
  });
  it("⑤ la file : on attend son tour, puis on regarde d'abord si la réponse est venue ; file pleine ou limite : 429, rien ne part", async () => {
    const f = erlaubt("https://photon.komoot.io/api/?limit=1&lang=de&q=x"), S = speicher(), warten = vi.fn(async () => { S.gemerkt = async () => ({ features: [] }); });
    expect(await beantworten(f, { speicher: { ...S, gemerkt: (k) => S.gemerkt(k), reihe: async () => 1100 }, anrufen: dienst, warten })).toMatchObject({ status: 200, neu: false }); expect(warten).toHaveBeenCalledWith(1100);
    for (const n of [-1, -2, null]) expect(await beantworten(f, { speicher: { ...speicher(), reihe: async () => n }, anrufen: dienst })).toEqual({ status: 429, neu: false });
    expect(fremd).toEqual([]);
  });
});
