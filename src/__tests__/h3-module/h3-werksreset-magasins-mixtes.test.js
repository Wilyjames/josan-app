// ============================================================
//  H3 · tour 5 de la relecture (06.11.2026), décision du coordinateur —
//  `werksReset` NE RÉÉCRIT PLUS UN MAGASIN MIXTE DEPUIS UN REPLI.
//  Le relecteur (T3) : state:verwaltung lu en échec → repli `{}` → la sortie
//  d'usine réécrivait le registre sans catalogue ni pièces, et la photo prise
//  juste avant ne les portait pas. Même forme pour state:material,
//  state:fuhrpark, state:statistik (global.js l.751-774).
//  Aucun serveur : faux `window.storage` (mode équipe), supabase simulé.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));

const { MEM, setDemo, setGlobalDemo, sSet } = await import("../../lib/storage.js");
const { werksReset } = await import("../../modules/demo/global.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");

let LAGER; let KAPUTT; let GESCHRIEBEN; let NACH_LEEREN; let echterWindow;
const E401 = () => Object.assign(new Error("JWT expired (Bank)"), { status: 401, code: "PGRST301" });
const E503 = () => Object.assign(new Error("Netzabbruch (Bank)"), { status: 503 });
const lies = (k) => { const v = LAGER.get(k); return v == null ? null : JSON.parse(v); };
const VERWALTUNG = () => ({ dokumentTypen: [{ id: "t-ausweis", name: "Personalausweis" }], maDokumente: [{ id: "md1", mitarbeiterId: "m1" }],
  maFunktionen: { m1: ["150 SA"] }, psaArtikel: [{ id: "psa1", name: "Helm" }], kostenPositionen: [{ id: "kp1" }], schulungen: [{ id: "s1" }],
  urlaubKonto: { m1: { anspruch: 30, genommen: 12, gebuchteAntraege: { a1: { tage: 12 } } } } });
const MATERIAL = () => ({ inventar: [{ id: "i1", name: "Leitkegel", bestand: 200 }], bewegungen: [{ id: "b1" }] });

beforeEach(async () => {
  setDemo(false); setGlobalDemo(false); sitzungWiederDa(); _leseFehlerVergessen();
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); KAPUTT = new Map(); GESCHRIEBEN = []; NACH_LEEREN = null;
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      async get(key) {
        const f = KAPUTT.get(key); if (f) throw f();
        const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 };
      },
      async getPraefix(p) {
        return { zeilen: [...LAGER].filter(([k, v]) => k.startsWith(p) && v != null).map(([key, value]) => ({ key, value })), abgeschnitten: false };
      },
      async set(key, json) {
        GESCHRIEBEN.push(key);
        if (key === "state:antraege" && NACH_LEEREN) { NACH_LEEREN(); NACH_LEEREN = null; }
        if (json == null || json === "null") LAGER.set(key, null); else LAGER.set(key, json);
        return { version: 2 };
      },
      subscribe() { return () => {}; },
    } };
  await sSet("state:verwaltung", VERWALTUNG());
  await sSet("state:material", MATERIAL());
  await sSet("state:fuhrpark", { fahrzeuge: [{ id: "f1", kennzeichen: "KL-JO-1" }], ereignisse: [{ id: "e1" }] });
  await sSet("state:statistik", { kostenmodell: { satz: 1 }, eigeneKosten: [{ id: "ek1" }] });
  await sSet("state:antraege", [{ id: "a1", maId: "m1", typ: "urlaub" }]);
  for (const k of Object.keys(MEM)) delete MEM[k];
  GESCHRIEBEN = [];
});
afterEach(() => {
  globalThis.window = echterWindow; setDemo(true); sitzungWiederDa(); _leseFehlerVergessen();
  for (const k of Object.keys(MEM)) delete MEM[k];
});
const lauf = () => werksReset("Sarah Kim", "master", "Bank: Saisonstart").then((r) => ({ ok: true, r }), (e) => ({ ok: false, e }));

describe("H3 werksReset · tour 5 — les magasins mixtes ne se réécrivent jamais depuis un repli", () => {
  it("① state:verwaltung lu en échec dès la photo : refus nommé AVANT toute destruction ; rien n'est vidé", async () => {
    KAPUTT.set("state:verwaltung", E503);
    const x = await lauf();
    KAPUTT.clear();
    expect(x.ok, "la sortie d'usine est refusée").toBe(false);
    expect(x.e.verweigert).toBe(true);
    expect(x.e.message).toMatch(/Werksreset abgebrochen: Folgende Daten konnten nicht sicher gelesen werden: Verwaltung \(state:verwaltung\) — es wurde nichts gelöscht/);   // tour 6 : les données en clair, la clé entre parenthèses, au pluriel
    expect(GESCHRIEBEN).not.toContain("state:verwaltung");
    expect(GESCHRIEBEN).not.toContain("state:antraege");
    expect(lies("state:verwaltung")).toEqual(VERWALTUNG());
    expect(lies("state:antraege")).toEqual([{ id: "a1", maId: "m1", typ: "urlaub" }]);
  });
  it("① bis : state:material lu en échec : même refus, l'inventaire du Lager reste", async () => {
    KAPUTT.set("state:material", E503);
    const x = await lauf();
    KAPUTT.clear();
    expect(x.ok).toBe(false);
    expect(x.e.message).toContain("state:material");
    expect(lies("state:material")).toEqual(MATERIAL());
    expect(GESCHRIEBEN).not.toContain("state:antraege");
  });
  it("① ter : session expirée (401) sur state:verwaltung — le 401 ne pose pas de Lesefehler, la version manque : même refus", async () => {
    KAPUTT.set("state:verwaltung", E401);
    const x = await lauf();
    KAPUTT.clear();
    expect(x.ok).toBe(false);
    expect(x.e.message).toContain("state:verwaltung");
    expect(lies("state:verwaltung")).toEqual(VERWALTUNG());
    expect(GESCHRIEBEN).not.toContain("state:antraege");
  });
  it("② lecture sûre à la photo, TOMBÉE au moment d'écrire : CE magasin n'est pas réécrit et se nomme ; le reste est remis à zéro", async () => {
    NACH_LEEREN = () => KAPUTT.set("state:verwaltung", E503);
    const x = await lauf();
    KAPUTT.clear();
    expect(x.ok, x.ok ? "" : String(x.e && x.e.message)).toBe(true);
    expect(x.r.nichtGelesen).toEqual(["state:verwaltung"]);
    expect(GESCHRIEBEN).not.toContain("state:verwaltung");
    expect(lies("state:verwaltung")).toEqual(VERWALTUNG());
    expect(lies("state:material").bewegungen).toEqual([]);
    expect(lies("state:material").inventar).toEqual(MATERIAL().inventar);
  });
  it("③ témoin : tout est lu — la configuration reste, les opérations partent, aucun nichtGelesen", async () => {
    const x = await lauf();
    expect(x.ok, x.ok ? "" : String(x.e && x.e.message)).toBe(true);
    expect("nichtGelesen" in x.r).toBe(false);
    const V = lies("state:verwaltung");
    expect(V.dokumentTypen).toEqual(VERWALTUNG().dokumentTypen);
    expect(V.maDokumente).toEqual(VERWALTUNG().maDokumente);
    expect(V.kostenPositionen).toEqual([]);
    expect(V.urlaubKonto.m1.genommen).toBe(0);
    expect(lies("state:fuhrpark").fahrzeuge).toEqual([{ id: "f1", kennzeichen: "KL-JO-1" }]);
    expect(lies("state:fuhrpark").ereignisse).toEqual([]);
    expect(lies("state:statistik").eigeneKosten).toEqual([]);
  });
});
