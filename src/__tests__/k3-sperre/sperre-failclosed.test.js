// ============================================================
//  30.10.2026 · K3 SPERRE-FAILCLOSED (Audit Business 17-M4, 16-K5 ;
//  GESAMT-K3 Welle 3) — DER VERSCHLOSSENE MONAT ÖFFNET SICH NICHT, WEIL DIE
//  LESUNG FÄLLT.
//
//  Team-Modus mit einem Speicher im Kleinen (`window.storage`) ; die Lesung
//  einer Sperr-Zeile fällt mit 401 oder Zeitlimit (kein Netzfehler), oder das
//  Gerät ist offline.
//   ① Monatsabschluss, Lesung fällt (online) : `istGeschlossen` → true,
//     `sperrStand` → "unbekannt", Ereignis `josan:sperre-unbekannt`
//     (vorher : false — fail-open) ;
//   ② ein Wächter, der den Fehler fängt (kraftstoff/verwaltung-Muster), lässt
//     nichts mehr durch ;
//   ③ offline mit bekanntem Stand : der letzte Stand gilt (offen bleibt offen,
//     zu bleibt zu) — 17-M4 « dort unkritisch » ;
//   ④ frische Lesung : offen → false, zu → true (Parität) ;
//   ⑤ Büro (16-K5) : Lesung von state:bueroabschluss fällt → die Buchung wird
//     ABGELEHNT, nichts in der Warteschlange ; auch offline (streng) ; mit
//     frischer Lesung geht sie durch ;
//   ⑥ Lohn-Freigabe unlesbar → `freigabeSperre` nennt den Grund statt null.
//  Ohne den Fix : ①, ②, ⑤, ⑥ rot.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const DB = new Map();
const FAELLT = new Set();
const fehler401 = () => Object.assign(new Error("JWT expired"), { status: 401, code: "PGRST301" });

function speicher() {
  return {
    async get(key) {
      if (FAELLT.has(key)) throw fehler401();
      const r = DB.get(key);
      return r ? { value: r.value, version: r.version, am: null, da: true } : null;
    },
    async set(key, value) {
      const r = DB.get(key);
      const v = (r ? r.version : 0) + 1;
      DB.set(key, { value, version: v });
      return { version: v };
    },
    async delete(key) { DB.delete(key); return {}; },
    async list() { return { keys: [...DB.keys()] }; },
  };
}

let S, A, B, L, ereignisse;
async function laden({ online = true } = {}) {
  vi.resetModules();
  DB.clear(); FAELLT.clear(); ereignisse = [];
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: online });
  vi.stubGlobal("window", {
    storage: speicher(), addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: (e) => { ereignisse.push(e); return true; }, location: { search: "" }, localStorage: globalThis.localStorage,
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  A = (await import("../../modules/abschluss/repository.js")).abschlussRepository;
  B = await import("../../modules/lohn/buero.js");
  L = (await import("../../modules/lohn/repository.js")).lohnRepository;
}
const setze = (key, wert) => DB.set(key, { value: JSON.stringify(wert), version: 3 });
const ZU = { "2026-09": { monat: "2026-09", status: "geschlossen" } };
const OFFEN = { "2026-09": { monat: "2026-09", status: "offen" } };

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("K3 SPERRE-FAILCLOSED · Monatsabschluss (17-M4)", () => {
  beforeEach(async () => { await laden(); });

  it("① Lesung fällt (401), der Monat ist auf dem Server zu : istGeschlossen → true, Stand « unbekannt »", async () => {
    setze("state:monatsabschluss", ZU);
    FAELLT.add("state:monatsabschluss");
    expect(await A.istGeschlossen("2026-09"), "fail-closed").toBe(true);
    expect(typeof A.sperrStand, "sperrStand").toBe("function");
    expect(await A.sperrStand("2026-09")).toBe("unbekannt");
    expect(ereignisse.some((e) => e && e.type === "josan:sperre-unbekannt"), "der Zweifel wird gemeldet").toBe(true);
  });

  it("② ein Wächter, der den Fehler fängt (Muster kraftstoff/verwaltung), lässt nichts mehr durch", async () => {
    FAELLT.add("state:monatsabschluss");
    const waechter = async (monat) => {
      let zu; try { zu = await A.istGeschlossen(monat); } catch { zu = false; }
      if (zu) throw new Error(`Monat ${monat} ist abgeschlossen`);
      return "durch";
    };
    await expect(waechter("2026-09")).rejects.toThrow(/2026-09/);
  });

  it("④ frische Lesung : offen → false, zu → true", async () => {
    setze("state:monatsabschluss", OFFEN);
    expect(await A.istGeschlossen("2026-09")).toBe(false);
    expect(await A.sperrStand("2026-09")).toBe("offen");
    setze("state:monatsabschluss", ZU);
    expect(await A.istGeschlossen("2026-09")).toBe(true);
    expect(await A.sperrStand("2026-09")).toBe("zu");
    expect(await A.istGeschlossen("2026-10"), "ein anderer Monat bleibt offen").toBe(false);
  });
});

describe("K3 SPERRE-FAILCLOSED · offline gilt der letzte Stand (17-M4)", () => {
  it("③ zuerst frisch gelesen, dann offline : offen bleibt offen, zu bleibt zu", async () => {
    await laden();
    setze("state:monatsabschluss", { ...OFFEN, "2026-08": { monat: "2026-08", status: "geschlossen" } });
    expect(await A.istGeschlossen("2026-09")).toBe(false);
    globalThis.navigator.onLine = false;
    FAELLT.add("state:monatsabschluss");
    expect(await A.istGeschlossen("2026-09"), "offline, bekannt offen").toBe(false);
    expect(await A.istGeschlossen("2026-08"), "offline, bekannt zu").toBe(true);
  });
});

describe("K3 SPERRE-FAILCLOSED · Büro und Freigabe (16-K5)", () => {
  const offen = () => S.ausstehendeSchreibungen().filter((e) => e.key === B.BUERO_KEY);

  it("⑤ Büro-Abschluss unlesbar : Buchung abgelehnt, nichts in der Warteschlange", async () => {
    await laden();
    setze(B.BUERO_ABSCHLUSS_KEY, {});
    FAELLT.add(B.BUERO_ABSCHLUSS_KEY);
    let f = null;
    try { await B.bueroRepository.eintragen({ maId: "m1", datum: "2026-09-14", stunden: 8, akteur: "Lohnbuero" }); } catch (e) { f = e; }
    expect(f, "abgelehnt").toBeTruthy();
    expect(f.sperreUnbekannt, String(f && f.message)).toBe(true);
    expect(offen(), "keine Buchung in der Warteschlange").toEqual([]);
    expect(DB.has(B.BUERO_KEY), "nichts geschrieben").toBe(false);
  });

  it("⑤ auch offline (streng) : abgelehnt statt eingereiht", async () => {
    await laden({ online: false });
    FAELLT.add(B.BUERO_ABSCHLUSS_KEY);
    await expect(B.bueroRepository.eintragen({ maId: "m1", datum: "2026-09-14", stunden: 8, akteur: "Lohnbuero" })).rejects.toThrow(/Sperrstand nicht lesbar/);
    expect(offen()).toEqual([]);
  });

  it("⑤ frische Lesung, Monat offen : die Buchung geht durch (Parität)", async () => {
    await laden();
    setze(B.BUERO_ABSCHLUSS_KEY, {});
    setze("state:lohnfreigabe", {});
    const e = await B.bueroRepository.eintragen({ maId: "m1", datum: "2026-09-14", stunden: 8, akteur: "Lohnbuero" });
    expect(e).toBeTruthy();
    expect(JSON.parse(DB.get(B.BUERO_KEY).value)).toHaveLength(1);
  });

  it("⑥ Lohn-Freigabe unlesbar : freigabeSperre nennt den Grund statt null", async () => {
    await laden();
    FAELLT.add("state:lohnfreigabe");
    const s = await L.freigabeSperre({ monat: "2026-09", mitarbeiterId: "m1" });
    expect(s, "kein null bei unlesbarer Freigabe").toMatch(/Sperrstand nicht lesbar/);
    FAELLT.delete("state:lohnfreigabe");
    setze("state:lohnfreigabe", {});
    expect(await L.freigabeSperre({ monat: "2026-09", mitarbeiterId: "m1" }), "lesbar, nicht freigegeben").toBe(null);
  });
});
