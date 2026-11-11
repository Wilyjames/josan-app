// ============================================================
//  r29c-05 (11.11.2026) — EINE KOSTENZEILE LÖSCHEN ODER ZURÜCKHOLEN LEERT
//  NICHT DIE STATISTIK.
//  Familie H3 (Audit Prod 06.11) : `sGet` wirft nie ; eine gefallene Lesung
//  gibt den Rückfall `null`. `kostenLoeschen` und `kostenWiederherstellen`
//  lesen `state:statistik` (die Zuordnung des Statistikers reist mit der
//  Zeile) und schrieben `{ ...(null || {}), zuordnungen }` zurück : Kosten-
//  modell und eigene Kosten des Statistikers waren weg — für eine Zeile im
//  Papierkorb. Entscheid (a) wie H3 : die Geste wird ABGELEHNT, mit Satz,
//  nichts wird geschrieben.
//  Alles simuliert (falsches window.storage im Team-Modus). ERFUNDENE DATEN.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabaseSpeicher: { bank: "nicht der echte Speicher" },
  supabase: {
    rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { verwaltungRepository, VERWALTUNG_KEY } = await import("../../modules/verwaltung/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");

const STAT = "state:statistik";
const SERVER = new Map();
let GESCHRIEBEN = [];
let KAPUTT = new Map();
let echterWindow, echterLS, LS;
const lies = (k) => { const r = SERVER.get(k); return r ? JSON.parse(r.value) : undefined; };
const setz = (k, v) => SERVER.set(k, { value: JSON.stringify(v), version: 1 });
const E503 = () => Object.assign(new Error("Netzabbruch (Bank)"), { status: 503 });

const ZEILE = { id: "kp-1", kategorie: "steuern", bezeichnung: "Kfz-Steuer Muster", betrag: 1240, datum: "2026-11-02" };
const IM_KORB = { ...ZEILE, id: "kp-9", geloescht: true, deletedAt: "2026-11-05T08:00:00.000Z", geloeschtGrund: "erfunden", zuordnungVorher: "B-MUSTER-1" };
const REGISTER = () => ({ dokumentTypen: [], maDokumente: [], kostenPositionen: [ZEILE], kostenPapierkorb: [IM_KORB] });
const STATISTIK = () => ({ kostenmodell: { satz: 1 }, eigeneKosten: [{ id: "ek1", betrag: 99 }], zuordnungen: { "kp-1": "B-MUSTER-2", x: "B-MUSTER-3" } });
const NOMMÉ = /Die Statistikdaten konnten nicht sicher gelesen werden — es wurde nichts geändert\./;

beforeEach(() => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  SERVER.clear(); GESCHRIEBEN = []; KAPUTT = new Map();
  try { _leseFehlerVergessen(); } catch { /* nichts */ }
  setVerlaufAkteur({ name: "Verwaltung Muster", drole: "master" });
  LS = new Map();
  echterWindow = globalThis.window; echterLS = globalThis.localStorage;
  globalThis.localStorage = {
    get length() { return LS.size; },
    key: (i) => [...LS.keys()][i] ?? null,
    getItem: (k) => (LS.has(k) ? LS.get(k) : null),
    setItem: (k, v) => LS.set(k, String(v)),
    removeItem: (k) => LS.delete(k),
  };
  globalThis.window = { ...(echterWindow || {}), localStorage: globalThis.localStorage,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      get: async (key) => {
        const f = KAPUTT.get(key);
        if (f) throw f();
        const r = SERVER.get(key);
        return r ? { value: r.value, version: r.version } : null;
      },
      set: async (key, json) => {
        GESCHRIEBEN.push(key);
        const v = ((SERVER.get(key) || {}).version || 0) + 1;
        if (json == null || json === "null") SERVER.delete(key); else SERVER.set(key, { value: json, version: v });
        return { version: v };
      },
    } };
  setz(VERWALTUNG_KEY, REGISTER()); setz(STAT, STATISTIK());
});
afterEach(() => {
  globalThis.window = echterWindow; globalThis.localStorage = echterLS;
  setVerlaufAkteur(null); sitzungWiederDa();
  try { _leseFehlerVergessen(); } catch { /* nichts */ }
});

const loeschen = () => verwaltungRepository.kostenLoeschen("kp-1", { grund: "erfunden", akteur: "Verwaltung Muster" });
const holen = () => verwaltungRepository.kostenWiederherstellen({ id: "kp-9", grund: "erfunden", akteur: "Verwaltung Muster", drole: "master" });

describe("r29c-05 · Statistik gefallen (503) : Ablehnung mit Satz, nichts geschrieben", () => {
  for (const [name, geste] of [["kostenLoeschen", loeschen], ["kostenWiederherstellen", holen]]) {
    it(`${name} : weder Register noch Statistik werden angefasst`, async () => {
      KAPUTT.set(STAT, E503);
      const e = await geste().then(() => null, (x) => x);
      expect(e && e.statistikUnlesbar, `${name} : die Ablehnung ist BENANNT`).toBe(true);
      expect(String(e.message)).toMatch(NOMMÉ);
      expect(GESCHRIEBEN.filter((k) => k === STAT || k === VERWALTUNG_KEY)).toEqual([]);
      expect(lies(STAT)).toEqual(STATISTIK());
      expect(lies(VERWALTUNG_KEY)).toEqual(REGISTER());
    });
  }
});

describe("r29c-05 · Statistik lesbar : alles wie zuvor", () => {
  it("kostenLoeschen : die Zeile geht in den Papierkorb, NUR ihre Zuordnung geht", async () => {
    await loeschen();
    expect(lies(VERWALTUNG_KEY).kostenPositionen).toEqual([]);
    expect(lies(VERWALTUNG_KEY).kostenPapierkorb.find((x) => x.id === "kp-1").zuordnungVorher).toBe("B-MUSTER-2");
    expect(lies(STAT)).toEqual({ ...STATISTIK(), zuordnungen: { x: "B-MUSTER-3" } });
  });
  it("kostenWiederherstellen : die Zeile kommt mit ihrer Zuordnung, der Rest bleibt", async () => {
    await holen();
    expect(lies(VERWALTUNG_KEY).kostenPositionen.map((x) => x.id)).toEqual(["kp-1", "kp-9"]);
    expect(lies(STAT)).toEqual({ ...STATISTIK(), zuordnungen: { ...STATISTIK().zuordnungen, "kp-9": "B-MUSTER-1" } });
  });
  it("eine Zeile OHNE Zuordnung kommt zurück, auch wenn die Statistik gefallen ist", async () => {
    setz(VERWALTUNG_KEY, { ...REGISTER(), kostenPapierkorb: [{ ...IM_KORB, zuordnungVorher: null }] });
    KAPUTT.set(STAT, E503);
    await holen();
    expect(lies(VERWALTUNG_KEY).kostenPositionen.map((x) => x.id)).toEqual(["kp-1", "kp-9"]);
    expect(lies(STAT)).toEqual(STATISTIK());
  });
});
