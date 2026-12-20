// ============================================================
//  13.11.2026 · TRAIN 37 (Prod a5949920d9, Telefon Android, Chats, 03:01Z) —
//  « Quelle fehlt — Chat (6) — die Daten konnten nicht gelesen werden » bei
//  gesundem Server (alle kv_tabellen_lesen in 200, 0 Postgres-Fehler).
//  Ursache : eine Lesung des CLIENTS fällt (Abbruch beim Aufwachen, « Failed to
//  fetch » Status 0, Leseborne 408 des Clients), navigator.onLine bleibt wahr.
//
//  Schalter read_from["lesen:fehler_gnade"] (AUS = wie vorher) :
//  ① AUS : der vorübergehende Ausfall geht sofort ans Band — Bit für Bit wie
//    heute (grün vorher wie nachher).
//  ② EIN : Abbruch, dann Seite wieder sichtbar, die Neulesung gelingt → KEIN
//    Band (ROT vorher).
//  ③ EIN : derselbe Ausfall wiederholt sich bei der Neulesung → das Band, mit
//    dem Text der Aufnahme.
//  ④ EIN : ein ECHTER Ausfall (503) geht sofort ans Band — nie versteckt.
//  ⑤ EIN : Status 0 und Client-408 (frist) sind vorübergehend, Server-408,
//    403, 5xx nicht.
//  ⑥ EIN : versteckt gefallen → keine Uhr ; sichtbar → neu gelesen.
//  ⑦ EIN : ohne Wecker liest die Uhr (GNADE_MS) neu ; Netz zurück weckt auch.
//  ⑧ die Verdrahtung liest genau den Schalter « lesen:fehler_gnade ».
//  Kein Netz : window.storage ist ein Stummel, die Ereignisse werden simuliert.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
const schalter = { an: false, gefragt: [] };
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (d) => { schalter.gefragt.push(d); return d === "lesen:fehler_gnade" ? schalter.an : echt.schalterAn(d); } };
});

const netz = { fehler: [], vieleFehler: null };
const zeile = () => ({ value: "{}", version: 1, da: true });
const ziehe = () => { if (netz.fehler.length) throw netz.fehler.shift(); };
const ereignisse = new EventTarget();
globalThis.window = Object.assign(globalThis.window || {}, {
  storage: {
    VIELE_MAX: 60,
    async get() { ziehe(); return zeile(); },
    async getViele(ks) { if (netz.vieleFehler) throw netz.vieleFehler; return Object.fromEntries(ks.map((k) => [k, zeile()])); },
    async set() { return { version: 2 }; },
  },
  addEventListener: ereignisse.addEventListener.bind(ereignisse),
  removeEventListener: ereignisse.removeEventListener.bind(ereignisse),
  dispatchEvent: ereignisse.dispatchEvent.bind(ereignisse),
});
const seite = new EventTarget();
let sichtbarkeit = "visible";
globalThis.document = globalThis.document || Object.assign(seite, {});
Object.defineProperty(globalThis.document, "visibilityState", { configurable: true, get: () => sichtbarkeit });

const storage = await import("../../lib/storage.js"); storage.setDemo(false);
const lf = await import("../../lib/leseFehler.js");
const { quelleFehltListe } = await import("../../lib/kvEigen.js");
const { setVerlaufAkteur, akteurErwarten } = await import("../../lib/verlauf.js");
const OfflineLeiste = (await import("../../components/OfflineLeiste.jsx")).default;   // lädt die Verdrahtung (lib/leseFehlerGnade.js)

const CHATS = ["chat:konv:a1", "chat:konv:a2", "chat:konv:a3", "chat:konv:a4", "chat:konv:a5", "chat:konv:a6"];
const leise = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0)); };
const band = () => renderToStaticMarkup(createElement(OfflineLeiste));
const TEXT = "die Daten konnten nicht gelesen werden";
const abbruch = () => { const e = new Error("Lesung abgebrochen"); e.name = "AbortError"; return e; };
const failedToFetch = () => new TypeError("Failed to fetch");
const frist408 = () => { const e = new Error("Lesen hat nicht geantwortet: chat:konv:a1"); e.status = 408; e.frist = true; return e; };
const mitStatus = (s) => { const e = new Error("HTTP " + s); e.status = s; return e; };
const sichtbarWerden = () => { sichtbarkeit = "visible"; globalThis.document.dispatchEvent(new Event("visibilitychange")); };
// Android wacht auf : das Bündel bricht ab, dann jede Einzel-Lesung (eine je Chat).
const aufwachenMit = (mk) => { netz.vieleFehler = mk(); netz.fehler = CHATS.map(() => mk()); };
const chatsLesen = () => storage.sGetViele(CHATS, null);
const inGnade = () => (typeof lf.leseFehlerInGnade === "function" ? lf.leseFehlerInGnade() : []);   // vorher fehlt die Ausfuhr : nichts in Gnade

beforeEach(() => {
  schalter.an = false; netz.fehler = []; netz.vieleFehler = null; sichtbarkeit = "visible";
  akteurErwarten(false); setVerlaufAkteur({ name: "x", rolle: "master", drole: "master", droles: ["master"] }); lf.leseFehlerRelesenSetzen(null);
  lf._leseFehlerVergessen();
});
afterEach(() => { vi.useRealTimers(); });

describe("① AUS : wie heute", () => {
  it("der Abbruch geht sofort ans Band, ohne Gnade, ohne Neulesung", async () => {
    aufwachenMit(abbruch);
    await chatsLesen();
    expect([...quelleFehltListe()].sort()).toEqual([...CHATS].sort());
    expect(inGnade()).toEqual([]);
    expect(band()).toContain(TEXT);
    expect(band()).toContain("Chat"); expect(band()).not.toMatch(/\(\d+\)/);   // PORTE-3 13.12 (prod 19:05) : plus de compteur à l'écran
    sichtbarWerden(); await leise();             // AUS : der Wecker tut nichts
    expect([...quelleFehltListe()].sort()).toEqual([...CHATS].sort());
  });
  it("ein Lesefehler über leseFehlerMelden direkt : sofort im Band (Status 0)", () => {
    lf.leseFehlerMelden("chat:konv:a1", failedToFetch());
    expect(quelleFehltListe()).toContain("chat:konv:a1");
  });
});

describe("② EIN : Abbruch, die Neulesung gelingt → kein Band", () => {
  it("Seite wieder sichtbar : neu gelesen, nichts zu sagen", async () => {
    schalter.an = true;
    aufwachenMit(abbruch);
    await chatsLesen();
    expect(lf.leseFehlerListe().map((f) => f.key).sort()).toEqual([...CHATS].sort());   // die Schirme kennen den Ausfall
    expect(quelleFehltListe()).toEqual([]);
    expect(band()).not.toContain(TEXT);
    sichtbarWerden(); await leise();
    expect(lf.leseFehlerListe()).toEqual([]);
    expect(inGnade()).toEqual([]);
    expect(quelleFehltListe()).toEqual([]);
    expect(band()).not.toContain(TEXT);
  });
});

describe("③ EIN : das Scheitern wiederholt sich → das Band", () => {
  it("Neulesung fällt wieder (Failed to fetch) : « Chat (6) — die Daten konnten nicht gelesen werden »", async () => {
    schalter.an = true;
    aufwachenMit(failedToFetch);
    await chatsLesen();
    expect(quelleFehltListe()).toEqual([]);
    netz.fehler = CHATS.map(() => failedToFetch());   // die Neulesung fällt auch
    sichtbarWerden(); await leise();
    expect([...quelleFehltListe()].sort()).toEqual([...CHATS].sort());
    expect(band()).toContain("Chat"); expect(band()).not.toMatch(/\(\d+\)/);   // PORTE-3 13.12 (prod 19:05) : plus de compteur à l'écran
    expect(band()).toContain(TEXT);
    expect(inGnade()).toEqual([]);
  });
});

describe("④ EIN : ein echter Ausfall wird nie versteckt", () => {
  it("503 : sofort im Band", async () => {
    schalter.an = true;
    aufwachenMit(() => mitStatus(503));
    await chatsLesen();
    expect([...quelleFehltListe()].sort()).toEqual([...CHATS].sort());
    expect(inGnade()).toEqual([]);
    expect(band()).toContain(TEXT);
  });
});

describe("⑤ was vorübergehend ist", () => {
  it("Status 0, AbortError, Client-408 ja ; Server-408, 403, 500, 503 nein", () => {
    expect(lf.leseFehlerVoruebergehend(failedToFetch())).toBe(true);
    expect(lf.leseFehlerVoruebergehend(abbruch())).toBe(true);
    expect(lf.leseFehlerVoruebergehend(frist408())).toBe(true);
    expect(lf.leseFehlerVoruebergehend(mitStatus(408))).toBe(false);
    for (const s of [403, 500, 503]) expect(lf.leseFehlerVoruebergehend(mitStatus(s))).toBe(false);
  });
  it("EIN : Client-408 in Gnade, Server-500 sofort im Band", () => {
    schalter.an = true;
    lf.leseFehlerMelden("chat:konv:a1", frist408());
    lf.leseFehlerMelden("chat:konv:a2", mitStatus(500));
    expect(lf.leseFehlerInGnade()).toEqual(["chat:konv:a1"]);
    expect(quelleFehltListe()).toEqual(["chat:konv:a2"]);
  });
});

describe("⑥ EIN : versteckt gefallen", () => {
  it("keine Uhr, solange versteckt ; sichtbar → neu gelesen", async () => {
    schalter.an = true;
    vi.useFakeTimers();
    sichtbarkeit = "hidden";
    lf.leseFehlerMelden("chat:konv:a1", abbruch());
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
    expect(lf.leseFehlerInGnade()).toEqual(["chat:konv:a1"]);
    sichtbarWerden(); await leise();
    expect(lf.leseFehlerListe()).toEqual([]);
    expect(quelleFehltListe()).toEqual([]);
  });
});

describe("⑦ EIN : die Uhr und das Netz wecken", () => {
  it("nach GNADE_MS neu gelesen, ohne Ereignis ; vorher nicht", async () => {
    schalter.an = true;
    vi.useFakeTimers();
    lf.leseFehlerMelden("chat:konv:a1", failedToFetch());
    expect(quelleFehltListe()).toEqual([]);
    await vi.advanceTimersByTimeAsync(lf.GNADE_MS - 1);
    expect(lf.leseFehlerInGnade()).toEqual(["chat:konv:a1"]);   // die Uhr läuft noch
    expect(lf.leseFehlerListe().length).toBe(1);
    await vi.advanceTimersByTimeAsync(5);
    vi.useRealTimers(); await leise();
    expect(lf.leseFehlerListe()).toEqual([]);
    expect(quelleFehltListe()).toEqual([]);
  });
  it("online-Ereignis weckt sofort", async () => {
    schalter.an = true;
    lf.leseFehlerMelden("chat:konv:a1", failedToFetch());
    window.dispatchEvent(new Event("online")); await leise();
    expect(lf.leseFehlerListe()).toEqual([]);
    expect(inGnade()).toEqual([]);
  });
});

describe("⑧ die Verdrahtung", () => {
  it("fragt genau « lesen:fehler_gnade »", async () => {
    schalter.gefragt = [];
    lf.leseFehlerMelden("chat:konv:a1", failedToFetch());
    expect(lf.GNADE_SCHALTER).toBe("lesen:fehler_gnade");
    expect(schalter.gefragt).toContain("lesen:fehler_gnade");
  });
});
