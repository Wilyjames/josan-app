// ============================================================
//  W2-k · 01-B6 (Audit 30.10.2026) — die Teile des Mitarbeiters starten mit der Zeile.
//  Die echte Speicher-Tür (supabase.js) gegen einen Schein-Client, dessen
//  Antworten je 50 ms brauchen. Jeder Fall hat eigene Schlüssel : das Gedächtnis
//  « als Teil gelesen » (R3.5, supabase.js#get) gilt je Konto über die Fälle hinweg.
//  ① Hinweis « mitarbeiter » : getViele startet die Projektion GLEICHZEITIG mit
//     der Zeilen-Lesung — eine Welle statt zwei (die Bank misst die Startzeiten) ;
//  ② dieselbe Entscheidung wie heute : Zeile da → Zeile (Rechte je Profil : wer
//     mehr lesen darf, behält mehr) ; Zeile fehlt → Teil ;
//  ③ Vorab-Lesung schlägt fehl → der Teil wird wie bisher danach gelesen ;
//  ④ get (ein Schlüssel) : dasselbe ;
//  ⑤ ohne Hinweis (Dispo) : nichts vorab, Ablauf wie heute ;
//  ⑥ maStartVorladen meldet den Hinweis für jede Rolle (Wechsel schaltet ab).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const W = 50;
const log = [];
let t0 = 0;
let zeilen = {}; let teile = {}; let vieleFehler = 0;
const jetzt = () => Date.now() - t0;
const spaeter = (wert) => new Promise((r) => setTimeout(() => r(wert), W));

function abfrage() {
  const q = { _keys: null, _key: null,
    select() { return q; },
    in(_s, keys) { q._keys = keys; log.push(["zeilen", jetzt(), keys.join(",")]); return q; },
    eq(_s, key) { q._key = key; log.push(["zeile", jetzt(), key]); return q; },
    maybeSingle() { return spaeter({ data: zeilen[q._key] ? { value: zeilen[q._key], version: 1, updated_at: null } : null, error: null }); },
    then(ok, nein) { return spaeter({ data: q._keys.filter((k) => zeilen[k]).map((k) => ({ key: k, value: zeilen[k], version: 1, updated_at: null })), error: null }).then(ok, nein); },
  };
  return q;
}
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: () => abfrage(),
    rpc: (name, args) => {
      log.push([name, jetzt(), (args.p_keys || [args.p_key]).join(",")]);
      if (name === "app_state_eigen_viele_lesen" && vieleFehler > 0) { vieleFehler--; return spaeter({ data: null, error: { code: "57014", message: "timeout" }, status: 500 }); }
      const t = (k) => (teile[k] ? { value: teile[k], version: 2 } : null);
      return spaeter(name === "app_state_eigen_viele_lesen" ? { data: Object.fromEntries(args.p_keys.map((k) => [k, t(k)])), error: null } : { data: t(args.p_key), error: null });
    },
    auth: {
      onAuthStateChange: (f) => { f("INITIAL_SESSION", { user: { id: "konto-ma" } }); return { data: { subscription: { unsubscribe() {} } } }; },
      getSession: async () => ({ data: { session: { user: { id: "konto-ma" } } } }),
    },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    storage: { from: () => ({}) },
  }),
}));

globalThis.window = globalThis.window || {};   // supabase.js hängt die Tür an window.storage
const { supabaseSpeicher: tuer } = await import("../supabase.js");
const { teileVorabMelden } = await import("../lib/teilVorab.js");

beforeEach(() => { log.length = 0; zeilen = {}; teile = {}; vieleFehler = 0; t0 = Date.now(); teileVorabMelden(null); });
const start = (name) => log.filter((z) => z[0] === name).map((z) => z[1]);

describe("W2-k 01-B6 · der Teil startet mit der Zeile", () => {
  it("① getViele : Projektion und Zeilen in EINER Welle", async () => {
    teileVorabMelden("mitarbeiter");
    teile = { "state:fuhrpark": "[1]", "state:verwaltung": "{}" };
    const r = await tuer.getViele(["state:fuhrpark", "state:verwaltung"]);
    expect(r["state:fuhrpark"]).toEqual({ value: "[1]", version: 2, da: true });
    const [z] = start("zeilen"); const [e] = start("app_state_eigen_viele_lesen");
    expect(e - z).toBeLessThan(W / 2);   // vorher : e ≥ z + W
    expect(start("app_state_eigen_viele_lesen")).toHaveLength(1);
  });
  it("② Zeile da → Zeile ; Zeile fehlt → Teil (dieselbe Entscheidung wie heute)", async () => {
    teileVorabMelden("mitarbeiter");
    zeilen = { "state:notation": "VOLL" }; teile = { "state:notation": "TEIL", "state:personalakte": "TEIL-P" };
    const r = await tuer.getViele(["state:notation", "state:personalakte"]);
    expect(r["state:notation"].value).toBe("VOLL");
    expect(r["state:personalakte"].value).toBe("TEIL-P");
    expect(tuer.alsTeilGelesen("state:notation")).toBe(false);
    expect(tuer.alsTeilGelesen("state:personalakte")).toBe(true);
  });
  it("③ Vorab-Lesung schlägt fehl → der Teil wird danach gelesen", async () => {
    teileVorabMelden("mitarbeiter");
    vieleFehler = 1; teile = { "state:fuelreq": "TEIL-F" };
    const r = await tuer.getViele(["state:fuelreq"]);
    expect(r["state:fuelreq"].value).toBe("TEIL-F");
    expect(start("app_state_eigen_viele_lesen")).toHaveLength(2);
  });
  it("④ get : der Teil startet mit der Zeile, dieselbe Entscheidung", async () => {
    teileVorabMelden("mitarbeiter");
    teile = { "state:material": "[7]" };
    expect((await tuer.get("state:material")).value).toBe("[7]");
    const [z] = start("zeile"); const [e] = start("app_state_eigen_lesen");
    expect(e - z).toBeLessThan(W / 2);
    zeilen = { "state:anwesen": "VOLL" }; teile = { "state:anwesen": "TEIL" }; log.length = 0;
    expect((await tuer.get("state:anwesen")).value).toBe("VOLL");
    expect(tuer.alsTeilGelesen("state:anwesen")).toBe(false);
  });
  it("⑤ ohne Hinweis (Dispo) : nichts vorab", async () => {
    teileVorabMelden("disposition");
    teile = { "state:psaq": "TEIL-Q" };
    await tuer.getViele(["state:psaq"]);
    const [z] = start("zeilen"); const [e] = start("app_state_eigen_viele_lesen");
    expect(e - z).toBeGreaterThanOrEqual(W - 5);
    zeilen = { "state:ln": "VOLL" }; log.length = 0;
    await tuer.getViele(["state:ln"]);
    expect(start("app_state_eigen_viele_lesen")).toHaveLength(0);
  });
  it("⑥ maStartVorladen meldet den Hinweis für jede Rolle", async () => {
    const { maStartVorladen, _maStartVergessen } = await import("../lib/maStartVorladen.js");
    const { teileVorab } = await import("../lib/teilVorab.js");
    _maStartVergessen();
    maStartVorladen("mitarbeiter", async () => ({}));
    expect(teileVorab()).toBe(true);
    maStartVorladen("disposition", async () => ({}));
    expect(teileVorab()).toBe(false);
  });
});
