// ============================================================
//  K1-ABGEMELDET-POLL (30.10.2026) — FEHLER aus der Deploy-Meldung 22:22Z.
//
//  Gemessen : ein ABGEMELDETER Tab (Windows-Gerät) schickt seit 21:10Z genau
//  1× GET je 5 min mit 401 an `/rest/v1/app_config`. Die Quelle ist die
//  Relektüre der `read_from`-Karte in `src/data/backendFlag.js` : sie lief
//  einmal beim ersten `backendFuer()` an und dann für immer alle 5 min, ohne
//  je nach der Sitzung zu fragen — auch nach der Abmeldung, auch nach 401.
//
//  Regel : kein Polling ohne gültige Session. 401 → der Poll stoppt (keine
//  Schleife), erst `SIGNED_IN` / `TOKEN_REFRESHED` startet ihn wieder. Kein
//  Zwangs-Logout, keine Datenlöschung. Angemeldet : wie bisher (sofort eine
//  Lesung, danach alle 5 min).
//
//  Simuliert mit Fake-Timern und einem Fake-Client : (a) abgemeldet 30 min →
//  0 Requests ; (b) angemeldet → Polling wie bisher ; (c) 401 → genau 1
//  Request, danach 0 ; (d) erneutes Anmelden → Polling läuft wieder.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const MIN = 60 * 1000;

// Le faux client : compte chaque GET app_config, rend 401 sans session (rôle
// anon, comme la production) ou sur commande, et parle comme `auth-js`.
const welt = { sitzung: null, antwort401: false, requests: 0, abos: [] };

const fauxClient = () => {
  const supabase = {
    from(tabelle) {
      return {
        select() {
          return {
            in: async () => {
              if (tabelle === "app_config") welt.requests += 1;
              if (!welt.sitzung || welt.antwort401) {
                return { data: null, status: 401, error: { code: "42501", message: "permission denied for table app_config" } };
              }
              return { data: [{ key: "read_from", value: { chat: "kv" } }], status: 200, error: null };
            },
          };
        },
      };
    },
    auth: {
      async getSession() { return { data: { session: welt.sitzung } }; },
      onAuthStateChange(cb) {
        welt.abos.push(cb);
        return { data: { subscription: { unsubscribe() { welt.abos = welt.abos.filter((x) => x !== cb); } } } };
      },
    },
  };
  return { supabase };
};

const SITZUNG = { access_token: "a.b.c", user: { id: "konto-1" } };
// Les imports dynamiques (`sb()`) se résolvent hors des faux minuteurs : on les laisse se poser.
const echtImmediate = globalThis.setImmediate;
const ruhe = async () => { for (let i = 0; i < 20; i++) { await vi.dynamicImportSettled(); await new Promise((r) => echtImmediate(r)); } };
const ereignis = async (ev, s) => { for (const cb of [...welt.abos]) cb(ev, s); await ruhe(); };

async function frisch() {
  vi.resetModules();
  welt.requests = 0; welt.abos = []; welt.antwort401 = false;
  globalThis.window = { storage: { sitzungBeenden: () => Promise.resolve(false) } };
  vi.doMock("../../supabase.js", fauxClient);   // posé après resetModules : chaque import dynamique rend le faux client
  const m = await import("../../data/backendFlag.js");
  m.backendFuer("chat");                     // le premier lecteur arme la relecture
  await ruhe();
  return m;
}

beforeEach(() => { vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date"] }); });
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); delete globalThis.window; welt.sitzung = null; });

describe("K1-ABGEMELDET-POLL — kein Polling ohne Sitzung", () => {
  it("(a) abgemeldet : 0 Requests an app_config in 30 min", async () => {
    welt.sitzung = null;
    await frisch();
    await vi.advanceTimersByTimeAsync(30 * MIN);
    expect(welt.requests).toBe(0);
  });

  it("(b) angemeldet : sofort eine Lesung, dann alle 5 min — wie bisher", async () => {
    welt.sitzung = SITZUNG;
    await frisch();
    expect(welt.requests).toBe(1);
    await vi.advanceTimersByTimeAsync(30 * MIN);
    expect(welt.requests).toBe(7);
    // Ein TOKEN_REFRESHED während der Poll läuft : kein zweiter Takt, keine Extra-Lesung.
    await ereignis("TOKEN_REFRESHED", SITZUNG);
    await vi.advanceTimersByTimeAsync(5 * MIN);
    expect(welt.requests).toBe(8);
  });

  it("(c) 401 : genau 1 Request, danach 0 — keine Schleife", async () => {
    welt.sitzung = SITZUNG; welt.antwort401 = false;
    await frisch();
    expect(welt.requests).toBe(1);
    welt.antwort401 = true;                  // le jeton meurt côté serveur, la session locale reste
    await vi.advanceTimersByTimeAsync(5 * MIN);
    expect(welt.requests).toBe(2);           // le seul 401
    await vi.advanceTimersByTimeAsync(30 * MIN);
    expect(welt.requests).toBe(2);
  });

  it("(c') abgemeldet während der Poll läuft : SIGNED_OUT stoppt ihn, 0 weitere Requests", async () => {
    welt.sitzung = SITZUNG;
    await frisch();
    expect(welt.requests).toBe(1);
    welt.sitzung = null;
    await ereignis("SIGNED_OUT", null);
    await vi.advanceTimersByTimeAsync(30 * MIN);
    expect(welt.requests).toBe(1);
  });

  it("(d) erneut angemeldet : SIGNED_IN startet das Polling wieder", async () => {
    welt.sitzung = SITZUNG;
    await frisch();
    welt.antwort401 = true;
    await vi.advanceTimersByTimeAsync(5 * MIN);
    await vi.advanceTimersByTimeAsync(30 * MIN);
    expect(welt.requests).toBe(2);
    welt.antwort401 = false;
    await ereignis("SIGNED_IN", SITZUNG);
    expect(welt.requests).toBe(3);           // sofort eine Lesung
    await vi.advanceTimersByTimeAsync(10 * MIN);
    expect(welt.requests).toBe(5);           // und wieder alle 5 min
  });

  it("(d') abgemeldet gestartet, dann SIGNED_IN : Polling beginnt erst jetzt", async () => {
    welt.sitzung = null;
    await frisch();
    await vi.advanceTimersByTimeAsync(10 * MIN);
    expect(welt.requests).toBe(0);
    welt.sitzung = SITZUNG;
    await ereignis("SIGNED_IN", SITZUNG);
    expect(welt.requests).toBe(1);
    await vi.advanceTimersByTimeAsync(5 * MIN);
    expect(welt.requests).toBe(2);
  });
});
