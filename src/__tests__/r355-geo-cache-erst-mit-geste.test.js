// ============================================================
//  R3.5.5 · 28.10.2026 — EXT-25 (Koordinator #34 19:36Z, Prod-Sweep 3.5.4):
//  POST `app_state geo:…` beim bloßen Öffnen (lage, fahrgemeinschaft …) in
//  6 Dispo-Rollen (qm, teamleiter, einsatzleiter, fuhrpark, fahrgemeinschaft,
//  unterkunft). Regel « Lesen schreibt nie » : der Cache bleibt lokal, bis eine
//  echte Geste im Inhalt kommt.
//   ① Geokodieren schreibt nichts an den Server (rot ohne Fix: sSet sofort) ;
//   ② eine synthetische Geste und ein Klick ausserhalb des Inhalts (Menü)
//     schreiben nichts ;
//   ③ die erste echte Geste im Inhalt sendet, je Schlüssel einmal ;
//   ④ die Wächter-Bank kennt `cache_fuellung` nicht mehr (geo zählt) ;
//   ⑤ verwaltung · POST admin-accounts {action:"list"} ist eine benannte
//     Lese-Funktion — Beleg: der list-Zweig der Edge-Funktion liest nur.
//  Boot-Bank: `--waechter --geo --rollen qm,teamleiter,einsatzleiter,fuhrpark,fahrgemeinschaft,unterkunft`.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { benannteAusnahme, istLeseFunktion } from "../lib/leseAufrufe.js";

vi.mock("../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));

let versuche;
beforeEach(() => {
  vi.resetModules();
  versuche = [];
  const speicher = (m) => ({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
  vi.stubGlobal("localStorage", speicher(new Map()));
  vi.stubGlobal("sessionStorage", speicher(new Map()));
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, storage: {
    async get() { return null; }, async set(key) { versuche.push(key); return { version: 1 }; }, subscribe() { return () => {}; } } });
  vi.stubGlobal("fetch", async () => ({ json: async () => ({ routes: [{ distance: 12300 }] }) }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const warte = () => new Promise((r) => setTimeout(r, 10));
const imInhalt = { isTrusted: true, target: { closest: (s) => s === "main.main" } };

describe("R3.5.5 · Geo-Cache erst mit Geste", () => {
  it("① + ② Öffnen, synthetische Geste, Menü-Klick: 0 Schreibungen", async () => {
    const G = await import("../lib/geo.js");
    expect(await G.routeKm({ lat: 49, lon: 8 }, { lat: 49.1, lon: 8.1 })).toBeCloseTo(12.3, 1);
    await warte();
    expect(versuche).toEqual([]);
    expect(typeof G.geoCacheGeste).toBe("function");
    G.geoCacheGeste({ ...imInhalt, isTrusted: false });
    G.geoCacheGeste({ isTrusted: true, target: { closest: () => null } });   // Menü (ausserhalb main.main)
    await warte();
    expect(versuche).toEqual([]);
  });
  it("③ die erste echte Geste im Inhalt sendet, je Schlüssel einmal", async () => {
    const G = await import("../lib/geo.js");
    await G.routeKm({ lat: 49, lon: 8 }, { lat: 49.1, lon: 8.1 });
    expect(G.geoCacheGeste(imInhalt)).toBe(1);
    await warte();
    expect(versuche.filter((k) => k.startsWith("route:"))).toHaveLength(1);
    expect(G.geoCacheGeste(imInhalt)).toBe(0);
    await warte();
    expect(versuche).toHaveLength(1);
  });
  it("④ Wächter: geo/route/geoadr zählen ohne Ausnahme", () => {
    const z = new Map();
    for (const k of ["geo:ab12", "route:cd34", "geoadr:ef56"]) expect(benannteAusnahme(k, { zaehler: z })).toBe(null);
  });
  it("⑤ admin-accounts list: benannte Lese-Funktion, der Zweig liest nur", () => {
    expect(istLeseFunktion("admin-accounts", { action: "list" })).toBe(true);
    const F = readFileSync("supabase/functions/admin-accounts/index.ts", "utf8");
    const i = F.indexOf('if (action === "list") {');
    const zweig = F.slice(i, F.indexOf("// --- INVITATION ---", i));
    // AUD-D01-G1-011 (04.11.2026) : colonnes nommées, plus `select *`.
    expect(zweig).toContain('admin.from("profiles").select(LISTE_SPALTEN)');
    expect(zweig).not.toContain('select("*")');
    expect(zweig).not.toMatch(/\.(insert|update|upsert|delete)\(|\.rpc\(|inviteUserByEmail|createUser|updateUserById|deleteUser/);
    const App = readFileSync("src/legacy/App.jsx", "utf8");
    expect(App).toContain('const loadKonten=async()=>{try{kontenCacheBinden(supabase);const d=await callAdmin({action:"list"});');   // + AUD-D01-G1-012 (cache 60 s)
  });
});
