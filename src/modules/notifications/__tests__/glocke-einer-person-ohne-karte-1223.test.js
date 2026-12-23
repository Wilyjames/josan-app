// app_config tombé à l'ouverture : la cloche envoyée par une PERSONNE partait dans state:notifv2, que la production (« tables ») ne lit pas. Elle n'arrivait à personne.
// Elle attend maintenant dans la file de l'appareil et part une seule fois avec la carte. Le vrai repository, la vraie file, un faux serveur qui tient une ligne par quelle_id.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const S = vi.hoisted(() => ({ karte: null, uid: "u1", zeilen: new Map(), rufe: 0, kv: [] }));
vi.mock("../../../supabase.js", () => ({ supabase: {
  from: () => ({ select: () => ({ in: async () => S.karte ? { data: [{ key: "read_from", value: S.karte }], error: null, status: 200 } : { data: null, error: { message: "Störung" }, status: 503 } }) }),
  auth: { getSession: async () => ({ data: { session: S.uid ? { user: { id: S.uid } } : null } }), onAuthStateChange: () => ({ data: { subscription: {} } }) },
  rpc: async (name, arg) => { if (name !== "glocke_senden") return { data: null, error: { code: "PGRST202", message: "fehlt" } }; S.rufe += 1; await null; for (const n of arg.p_liste) S.zeilen.set(n.id, { ...n, von: S.uid }); return { data: { geschrieben: arg.p_liste.length, empfaenger: 1 }, error: null }; },
} }));
const TABELLEN = { notifications: "tables", "notifications:kv": "aus" };
const N = (o = {}) => ({ an: "dispo:chefin", typ: "aufgabe_zugewiesen", titel: "Bitte prüfen", text: "Baustelle Muster", ziel: { view: "todo", id: "a-1" }, ...o });
let speicher, app;
/** Eine Seite : eigene Module, derselbe Speicher des Geräts. */
async function seite() {
  vi.resetModules(); (await import("../../../lib/storage.js")).setDemo(false);
  const R = await import("../repository.js"), F = await import("../../../data/backendFlag.js"), T = await import("../../../lib/automatikTor.js"); F.schalterAn("x"); await ruhe(50);
  return { R, F, T, senden: (n) => R.notificationsRepository.sende(n), karte: async () => { F.karteNachholen(); await ruhe(4000); F.karteNachholen(); await ruhe(200); } };
}
const ruhe = async (ms) => { await vi.advanceTimersByTimeAsync(ms); };
const schlange = () => JSON.parse(speicher.get("josan.glocke.warteschlange") || "[]");
beforeEach(async () => {
  vi.useFakeTimers(); Object.assign(S, { karte: null, uid: "u1", rufe: 0, kv: [] }); S.zeilen.clear(); speicher = new Map();
  const ls = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k), key: () => null, length: 0 };
  const magazin = { get: async (k) => { S.kv.push("lesen " + k); return null; }, set: async (k) => { S.kv.push("schreiben " + k); return { version: 1 }; }, subscribe: () => () => {} };
  vi.stubGlobal("localStorage", ls); vi.stubGlobal("window", { localStorage: ls, storage: magazin, addEventListener() {}, removeEventListener() {}, atob: globalThis.atob, btoa: globalThis.btoa });
  vi.spyOn(console, "warn").mockImplementation(() => {}); app = await seite();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const insMagazin = () => S.kv.filter((x) => x.startsWith("schreiben") && /notifv2/.test(x));

describe("die Glocke einer Person ohne Schalterkarte", () => {
  it("wartet auf dem Gerät, nie in state:notifv2 ; mit der Karte kommt sie genau einmal an", async () => {
    const p = app.senden(N()); await ruhe(4100); const r = await p; expect(r.titel).toBe("Bitte prüfen"); expect(S.zeilen.size).toBe(0); expect(schlange()).toHaveLength(1); expect(insMagazin()).toEqual([]);
    S.karte = TABELLEN; await app.karte(); expect(S.zeilen.size).toBe(1); expect(S.rufe).toBe(1); expect(schlange()).toEqual([]); expect(insMagazin()).toEqual([]);
    await app.R.glockenNachholen(); await ruhe(100); expect(S.zeilen.size).toBe(1); expect(S.rufe).toBe(1);
  });
  it("ein Lot : dasselbe, und die Reihenfolge bleibt", async () => {
    const p = app.R.notificationsRepository.sendeAlle([N(), N({ an: "dispo:qm", ziel: { view: "todo", id: "a-2" } })]); await ruhe(4100); expect((await p).map((x) => x.an)).toEqual(["dispo:chefin", "dispo:qm"]);
    S.karte = TABELLEN; await app.karte(); expect(S.zeilen.size).toBe(2); expect(schlange()).toEqual([]);
  });
  it("nach einem Neuladen : die neue Seite sendet sie, einmal ; solange die Karte fehlt, nicht", async () => {
    const p = app.senden(N()); await ruhe(4100); await p; const neu = await seite(); await neu.R.glockenNachholen(); await ruhe(100); expect(S.zeilen.size).toBe(0);
    S.karte = TABELLEN; await neu.karte(); expect(S.zeilen.size).toBe(1); expect(schlange()).toEqual([]);
  });
  it("zwei Fenster spielen dieselbe Schlange : eine Zeile", async () => {
    const p = app.senden(N()); await ruhe(4100); await p; const zwei = await seite(); zwei.R.glockenNachholen();
    S.karte = TABELLEN; app.F.karteNachholen(); zwei.F.karteNachholen(); await ruhe(4000); app.F.karteNachholen(); zwei.F.karteNachholen(); await ruhe(300);
    expect(S.zeilen.size).toBe(1); expect(schlange()).toEqual([]);
  });
  it("mit glocke:erledigt_raeumt_1123 trägt sie danach ihre stabile Kennung (sie bleibt zurückziehbar)", async () => {
    const p = app.senden(N()); await ruhe(4100); await p; S.karte = { ...TABELLEN, "glocke:erledigt_raeumt_1123": "an" }; await app.karte(); expect([...S.zeilen.keys()]).toEqual(["gx:aufgabe_zugewiesen:dispo:chefin:id=a-1"]);
  });
  it("ein anderes Konto auf demselben Gerät sendet sie nicht ; das erste danach schon", async () => {
    const p = app.senden(N()); await ruhe(4100); await p; S.uid = "u2"; S.karte = TABELLEN; const andere = await seite(); await andere.R.glockenNachholen(); await ruhe(200); expect(S.zeilen.size).toBe(0); expect(schlange()).toHaveLength(1);
    S.uid = "u1"; const wieder = await seite(); await wieder.R.glockenNachholen(); await ruhe(200); expect([...S.zeilen.values()].map((z) => z.von)).toEqual(["u1"]); expect(schlange()).toEqual([]);
  });
  it("vor der Karte zurückgezogen : sie geht nie los", async () => {
    const p = app.senden(N({ id: "fest-1" })); await ruhe(4100); await p; app.R.notificationsRepository.zurueckziehen("fest-1").catch(() => {}); await ruhe(4100); S.karte = TABELLEN; await app.karte(); expect(S.zeilen.size).toBe(0);
  });
  it("ohne Speicher des Geräts : ein Fehler, den die Person sieht, nie ein stilles « gesendet »", async () => {
    globalThis.localStorage.setItem = () => { throw new Error("voll"); }; const p = app.senden(N()).then(() => "gesendet", (e) => e.message); await ruhe(4100); expect(await p).toMatch(/nicht gesendet/);
  });
  it("die Karte sagt « altes Magazin » : dorthin, nicht in die Tabelle", async () => {
    const p = app.senden(N()); await ruhe(4100); await p; S.karte = { andere: "an" }; await app.karte(); await ruhe(500); expect(S.zeilen.size).toBe(0); expect(schlange()).toEqual([]); expect(insMagazin().length).toBeGreaterThan(0);
  });
  it("mit gelesener Karte ändert sich nichts : sofort in die Tabelle, nichts in der Schlange", async () => {
    S.karte = TABELLEN; const s = await seite(); const p = s.senden(N({ id: "g-1" })); await ruhe(200); await p; expect([...S.zeilen.keys()]).toEqual(["g-1"]); expect(schlange()).toEqual([]);
  });
  it("« Bestand niedrig » nach einer Geste am Lager : ohne Karte entscheidet niemand, wer läutet ; mit der Karte führt der Server, das Gerät schweigt", async () => {
    const fs = await import("node:fs"), q = fs.readFileSync(new URL("../../material/repository.js", import.meta.url), "utf8");
    expect(q).toMatch(/const meldeNiedrigenBestand = \(artikel\) => \{ if \(!automatikDarf\(\)\) \{ automatikWarten\(\)\.then\(\(\) => meldeNiedrigenBestand\(artikel\)\); return; \} if \(materialBestandServerSchalterAn\(\)\) return;/);
  });
});
