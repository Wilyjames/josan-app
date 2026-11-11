// ============================================================
//  AUDIT 11.11.2026 · mod-notifications — D2 : ERST NACHGESPIELT, DANN NOCH
//  EINMAL GETIPPT (« Tabelle allein »).
//  Die andere Reihenfolge der Bank « warteschlange-ohne-kennung » : ① Senden im
//  Funkloch (Fehler am Schirm, das Lot wartet), ② das Netz kommt, die
//  Warteschlange spielt nach — die Glocke IST angekommen —, ③ der Mensch, der
//  nur den Fehler gesehen hat, tippt noch einmal. Unter « Tabelle allein »
//  bekam jeder Versuch eine neue erfundene Kennung : zweite Zeile, doppelte
//  Glocke. Jetzt weiß das Gerät 15 Minuten lang, was es eben nachgespielt hat.
//  NICHT gewählt : die Kennung aus dem Inhalt ableiten — der Server hielte dann
//  jede spätere, gleichlautende Glocke für « unverändert » und stellte sie nie
//  wieder zu (ein verlorener Hinweis statt eines doppelten).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const netz = vi.hoisted(() => ({ rufe: [], antwort: null }));
vi.mock("../../../supabase.js", () => ({ supabase: {
  auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }) },
  rpc: async (name, arg) => { netz.rufe.push([name, JSON.parse(JSON.stringify(arg || null))]); return netz.antwort(name, arg); },
} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: () => "tables", kvAus: () => true, konfigWarten: () => null }));

const W = await import("../warteschlange.js");
const { notificationsRepository, glockenNachholen, _gesendetVergessen } = await import("../repository.js");
const { setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");

const FUNKLOCH = { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" };
const OK = (name) => (name === "glocke_senden" ? { data: { geschrieben: 1, empfaenger: 1, unveraendert: 0 }, error: null } : { data: null, error: { code: "PGRST202", message: "fehlt" } });
const BERICHT = { an: "dispo:verwaltung", typ: "statistik_bericht", titel: "Monatsbericht Oktober", text: "Der Bericht liegt bereit." };
const gesendet = () => netz.rufe.filter((r) => r[0] === "glocke_senden").map((r) => r[1].p_liste.map((n) => n.titel)).flat();

let speicher;
beforeEach(() => {
  speicher = new Map(); netz.rufe = []; netz.antwort = OK;
  vi.stubGlobal("window", { localStorage: { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null),
    setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) }, addEventListener() {}, removeEventListener() {} });
  setDemo(false); setVerlaufAkteur({ name: "Test", drole: "master" }); _gesendetVergessen(); W._nachgespieltVergessen();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); setVerlaufAkteur(null); });

describe("Funkloch → Nachspielen → derselbe Tipp noch einmal", () => {
  it("sende : EINE Glocke beim Server", async () => {
    netz.antwort = (name) => (name === "glocke_senden" ? { data: null, error: FUNKLOCH } : OK(name));
    await expect(notificationsRepository.sende(BERICHT)).rejects.toThrow();
    expect(W.anzahl()).toBe(1);
    netz.rufe = []; netz.antwort = OK;
    await glockenNachholen();
    expect(gesendet()).toEqual(["Monatsbericht Oktober"]);
    const r = await notificationsRepository.sende(BERICHT);
    expect(gesendet(), "kein zweites Senden").toEqual(["Monatsbericht Oktober"]);
    expect(String(r.id), "der Sender bekommt die Glocke, die angekommen ist").toMatch(/^nx-/);
  });
  it("sendeAlle : dasselbe, und eine ANDERE Glocke im selben Lot geht durch", async () => {
    netz.antwort = (name) => (name === "glocke_senden" ? { data: null, error: FUNKLOCH } : OK(name));
    await expect(notificationsRepository.sendeAlle([BERICHT])).rejects.toThrow();
    netz.rufe = []; netz.antwort = OK;
    await glockenNachholen();
    const r = await notificationsRepository.sendeAlle([BERICHT, { ...BERICHT, titel: "Monatsbericht November" }]);
    expect(gesendet()).toEqual(["Monatsbericht Oktober", "Monatsbericht November"]);
    expect(r.map((n) => n.titel)).toEqual(["Monatsbericht Oktober", "Monatsbericht November"]);
  });
  it("nach 15 Minuten ist es eine NEUE Glocke (nichts wird für immer verschluckt)", async () => {
    netz.antwort = (name) => (name === "glocke_senden" ? { data: null, error: FUNKLOCH } : OK(name));
    await expect(notificationsRepository.sende(BERICHT)).rejects.toThrow();
    netz.rufe = []; netz.antwort = OK;
    await glockenNachholen();
    const echt = Date.now;
    vi.spyOn(Date, "now").mockImplementation(() => echt() + 16 * 60_000);
    await notificationsRepository.sende(BERICHT);
    expect(gesendet()).toEqual(["Monatsbericht Oktober", "Monatsbericht Oktober"]);
  });
  it("Kontrolle : ohne Funkloch gehen zwei gleichlautende Glocken beide hinaus, wie bisher", async () => {
    await notificationsRepository.sende(BERICHT);
    await notificationsRepository.sende(BERICHT);
    expect(gesendet().length).toBe(2);
  });
});
