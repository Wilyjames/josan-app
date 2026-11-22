// ============================================================
//  22.11.2026 · M8 nuit, lot « h3-fg-ecrasement » (audit E2 n°700/701/707/708) — LA GARDE CÔTÉ CLIENT,
//  sous la clé AUS `fahrgemeinschaft:keine_schreibung_ohne_lesung_1122`.
//  Scénario d'E2 (démo) : la lecture de state:fahrgemeinschaften est tombée (leseFehler posé), puis
//  `stornoKaskade` / `aktualitaetPruefen` passent. AUS = aujourd'hui, octet pour octet (la clé est réécrite,
//  `{ ...fg, status }`). AN = rien n'est écrit, le refus est rendu (`abgebrochen`) et dit en console.
//  Plus le mode équipe (faux window.storage à CAS, comme supabase.js) : AUS = la tentative part sous CAS,
//  AN = aucune tentative. Le banc n'importe PAS le module neuf : il se joue tel quel sur 1b24 (rouge AN).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { fahrgemeinschaftenRepository, FAHRGN_KEY } from "../../modules/fahrgemeinschaft/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const K = "fahrgemeinschaft:keine_schreibung_ohne_lesung_1122";
const TAG = "2026-12-10", BS = "Frankfurt West";
const FG = () => ({
  datum: TAG, baustelle: BS, uhrzeit: "07:00", plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton Test" },
  mitfahrer: [{ maId: "ma-b", name: "Bruno Test" }, { maId: "ma-c", name: "Carlo Test" }],
});
const planOhneFahrer = [{ name: "Bruno Test" }, { name: "Carlo Test" }];
const stornoPlan = ["Anton Test", "Bruno Test", "Carlo Test"].map((name) => ({ name, baustelle: BS, status: "Storniert" }));
const gefallen = () => leseFehlerMelden(FAHRGN_KEY, Object.assign(new TypeError("Failed to fetch (Bank)"), { status: 0 }));

let warn;
beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo(); _readFromFuerBank({});
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); _leseFehlerVergessen(); _readFromFuerBank(null); });

async function welt() {
  const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
  const vorher = JSON.parse(JSON.stringify(MEM[FAHRGN_KEY]));
  return { fg, vorher, avant: JSON.stringify(MEM[FAHRGN_KEY]) };
}

describe("AUS (clé absente ou autre valeur) — aujourd'hui, octet pour octet", () => {
  for (const wert of [undefined, "aus", "ein", "AN"]) {
    it(`stornoKaskade, lecture tombée, read_from=${String(wert)} : la clé est réécrite (statut Beendet), comme sur 1b24`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [K]: wert });
      const { fg, vorher } = await welt();
      gefallen();
      const r = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: stornoPlan }, "EL");
      expect(r).toEqual([{ id: fg.id, wirkung: "aufloesen" }]);
      expect(r.abgebrochen).toBeUndefined();
      expect(JSON.stringify(MEM[FAHRGN_KEY])).toBe(JSON.stringify({ fahrgemeinschaften: vorher.fahrgemeinschaften.map((x) => ({ ...x, status: "Beendet" })) }));
    });
  }
  it("aktualitaetPruefen, lecture tombée, AUS : la clé est réécrite (statut Problem), comme sur 1b24", async () => {
    const { vorher } = await welt();
    gefallen();
    const befunde = await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: planOhneFahrer, fahrzeuge: [] }, "System");
    expect(befunde.length).toBe(1);
    expect(befunde.abgebrochen).toBeUndefined();
    expect(JSON.stringify(MEM[FAHRGN_KEY])).toBe(JSON.stringify({ fahrgemeinschaften: vorher.fahrgemeinschaften.map((x) => ({ ...x, status: "Problem" })) }));
  });
});

describe("AN — pas d'écriture sans lecture sûre", () => {
  beforeEach(() => { _readFromFuerBank({ [K]: "an" }); });
  it("stornoKaskade : lecture tombée → rien n'est écrit, refus rendu et dit", async () => {
    const { avant } = await welt();
    gefallen();
    const r = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: stornoPlan }, "EL");
    expect(JSON.stringify(MEM[FAHRGN_KEY])).toBe(avant);
    expect(Array.isArray(r) && r.length).toBe(0);
    expect(String(r.abgebrochen)).toMatch(/nicht sicher gelesen.*state:fahrgemeinschaften/);
    expect(warn.mock.calls.some((c) => /stornoKaskade übersprungen/.test(String(c[0])))).toBe(true);
  });
  it("aktualitaetPruefen : lecture tombée → rien n'est écrit, refus rendu et dit", async () => {
    const { avant } = await welt();
    gefallen();
    const r = await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: planOhneFahrer, fahrzeuge: [] }, "System");
    expect(JSON.stringify(MEM[FAHRGN_KEY])).toBe(avant);
    expect(Array.isArray(r) && r.length).toBe(0);
    expect(String(r.abgebrochen)).toMatch(/nicht sicher gelesen/);
    expect(warn.mock.calls.some((c) => /aktualitaetPruefen übersprungen/.test(String(c[0])))).toBe(true);
  });
  it("témoin : lecture saine → les deux écrivent comme avant", async () => {
    const { fg } = await welt();
    const b = await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: planOhneFahrer, fahrzeuge: [] }, "System");
    expect(b.length).toBe(1);
    expect(MEM[FAHRGN_KEY].fahrgemeinschaften[0].status).toBe("Problem");
    const fg2 = await fahrgemeinschaftenRepository.bestaetigen({ ...FG(), datum: "2026-12-11" }, "EL");
    const r = await fahrgemeinschaftenRepository.stornoKaskade({ datum: "2026-12-11", baustelle: BS, eintraege: stornoPlan }, "EL");
    expect(r).toEqual([{ id: fg2.id, wirkung: "aufloesen" }]);
    expect(fg.id).not.toBe(fg2.id);
  });
});

// ---------- mode équipe : faux window.storage à CAS (même règle que src/supabase.js set) ----------
describe("mode équipe — AUS : tentative sous CAS ; AN : aucune tentative", () => {
  const SERVER = new Map(); let SETS = []; let KAPUTT = new Set(); let echterWindow;
  const LS = new Map(); let echterLs;
  beforeEach(() => {
    echterLs = globalThis.localStorage;
    globalThis.localStorage = { getItem: (k) => (LS.has(k) ? LS.get(k) : null), setItem: (k, v) => { LS.set(k, String(v)); },
      removeItem: (k) => { LS.delete(k); }, key: (i) => [...LS.keys()][i] ?? null, get length() { return LS.size; }, clear: () => LS.clear() };
    LS.clear(); SERVER.clear(); SETS = []; KAPUTT = new Set();
    echterWindow = globalThis.window;
  });
  afterEach(() => { globalThis.window = echterWindow; globalThis.localStorage = echterLs; setDemo(true); });
  async function team() {
    const { fg } = await welt();
    const wert = JSON.stringify(MEM[FAHRGN_KEY]);
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    setDemo(false);
    SERVER.set(FAHRGN_KEY, { value: wert, version: 1 });
    globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      storage: {
        get: async (key) => { if (KAPUTT.has(key)) throw Object.assign(new TypeError("Failed to fetch (Bank)"), { status: 0 }); const r = SERVER.get(key); return r ? { value: r.value, version: r.version } : null; },
        set: async (key, json, erw) => {
          SETS.push({ key, erw: erw ? { ...erw } : null });
          const r = SERVER.get(key);
          if (erw && erw.da && erw.v != null && (!r || r.version !== erw.v)) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          const v = ((r || {}).version || 0) + 1; SERVER.set(key, { value: json, version: v }); return { version: v };
        },
      } };
    await fahrgemeinschaftenRepository.liste();
    KAPUTT.add(FAHRGN_KEY);
    return { fg, wert };
  }
  it("AUS : lecture tombée → l'écriture part (sous CAS v1)", async () => {
    await team();
    await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: stornoPlan }, "EL").catch(() => null);
    expect(SETS.filter((s) => s.key === FAHRGN_KEY).map((s) => s.erw)[0]).toEqual({ da: true, v: 1 });
  });
  it("AN : lecture tombée → aucune tentative d'écriture, le serveur reste octet pour octet", async () => {
    _readFromFuerBank({ [K]: "an" });
    const { wert } = await team();
    const r = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: stornoPlan }, "EL");
    const b = await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: planOhneFahrer, fahrzeuge: [] }, "System");
    expect(SETS.filter((s) => s.key === FAHRGN_KEY)).toEqual([]);
    expect(SERVER.get(FAHRGN_KEY)).toEqual({ value: wert, version: 1 });
    expect(r.abgebrochen && b.abgebrochen).toBeTruthy();
  });
});
